/**
 * Fetches today's football data from API-Football (api-sports.io) and writes it to
 * public/data/football.json, which the site loads at runtime.
 *
 * Built to stay well inside the free plan (100 requests/day):
 *   - one run makes ~18 requests (11 tables + 5 top-scorer lists + 2 fixture days)
 *   - hard budget: MAX_CALLS (default 20, can never exceed 90)
 *   - skips entirely if the file was updated less than 20 hours ago (use --force to override)
 *   - checks /status first (free, doesn't count) and trims the plan to what's left today
 *   - stops all season-based calls the moment the API reports a plan/season restriction
 *   - a failed section keeps yesterday's data instead of blanking it
 *
 * Usage: API_FOOTBALL_KEY=xxx npm run football [-- --force]
 * The key is only ever used here (GitHub Actions secret / your shell); it never reaches the browser.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { LiveData, LiveLeague, LiveMatch, LiveRow, LiveScorer } from '../src/lib/liveTypes';

const OUT = 'public/data/football.json';
const BASE = process.env.API_FOOTBALL_BASE ?? 'https://v3.football.api-sports.io';
const KEY = process.env.API_FOOTBALL_KEY;
const FORCE = process.argv.includes('--force');
const MAX_CALLS = Math.min(90, Number(process.env.MAX_CALLS ?? 20));
const MIN_AGE_HOURS = 20;
const GAP_MS = Number(process.env.API_FOOTBALL_GAP_MS ?? 6500); // free plan: ~10 requests/minute
const TZ = 'Europe/London';

/** Leagues we track. `scorers` = also fetch the top-scorer list. */
const LEAGUES: { id: number; key: string; scorers?: boolean; cup?: boolean }[] = [
  { id: 39, key: 'premier-league', scorers: true },
  { id: 140, key: 'la-liga', scorers: true },
  { id: 135, key: 'serie-a', scorers: true },
  { id: 78, key: 'bundesliga', scorers: true },
  { id: 61, key: 'ligue-1', scorers: true },
  { id: 2, key: 'champions-league', cup: true },
  { id: 40, key: 'championship' },
  { id: 179, key: 'scottish-premiership' },
  { id: 88, key: 'eredivisie' },
  { id: 94, key: 'primeira-liga' },
  { id: 3, key: 'europa-league', cup: true },
];
const KEY_OF = new Map(LEAGUES.map((l) => [l.id, l.key]));

// ---------------------------------------------------------------------------

if (!KEY) {
  console.log('API_FOOTBALL_KEY is not set, so nothing was fetched.');
  process.exit(0);
}

const prev: LiveData | null = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null;
if (prev && !FORCE) {
  const ageH = (Date.now() - Date.parse(prev.updatedAt)) / 3_600_000;
  if (ageH < MIN_AGE_HOURS) {
    console.log(`Data is only ${ageH.toFixed(1)}h old, so skipping (use --force to fetch anyway). 0 requests used.`);
    process.exit(0);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let calls = 0;
let budget = MAX_CALLS;
let blockedSeason = false;
const notes: string[] = [];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;

async function api(path: string, params: Record<string, string | number> = {}, counts = true): Promise<Json[] | null> {
  if (counts && calls >= budget) { notes.push(`Budget reached, skipped ${path}`); return null; }
  if (counts && calls > 0) await sleep(GAP_MS);
  if (counts) calls++;
  const url = `${BASE}/${path}?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}`;
  try {
    const res = await fetch(url, { headers: { 'x-apisports-key': KEY! } });
    const left = res.headers.get('x-ratelimit-requests-remaining');
    const body: Json = await res.json();
    const errs = body.errors && (Array.isArray(body.errors) ? body.errors : Object.entries(body.errors).map(([k, v]) => `${k}: ${v}`));
    if (!res.ok || (errs && errs.length)) {
      const msg = `${path} ${JSON.stringify(params)} → ${res.status} ${errs?.join('; ') ?? ''}`;
      console.warn('⚠️ ', msg);
      notes.push(msg);
      const text = String(errs?.join(' ') ?? '').toLowerCase();
      if (/season|plan|subscription/.test(text)) blockedSeason = true;
      if (/request|limit|token|key/.test(text) && !/season/.test(text)) budget = calls; // out of quota or bad key: stop
      return null;
    }
    console.log(`✓ ${path} ${JSON.stringify(params)} · ${body.results} results${left ? ` · ${left} requests left today` : ''}`);
    return body.response as Json[];
  } catch (e) {
    console.warn('⚠️ ', path, (e as Error).message);
    notes.push(`${path}: ${(e as Error).message}`);
    return null;
  }
}

/** The season API-Football calls "2026" runs Aug 2026 to May 2027. */
function currentSeason(d = new Date()) { return d.getUTCMonth() >= 6 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; }
function isoDate(d: Date) { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }

function toMatch(f: Json): LiveMatch {
  return {
    id: f.fixture.id,
    league: KEY_OF.get(f.league.id) ?? String(f.league.id),
    round: f.league.round ?? '',
    kickoff: f.fixture.date,
    status: f.fixture.status?.short ?? '',
    home: f.teams.home.name, homeLogo: f.teams.home.logo,
    away: f.teams.away.name, awayLogo: f.teams.away.logo,
    hg: f.goals.home, ag: f.goals.away,
    pens: f.score?.penalty?.home != null ? [f.score.penalty.home, f.score.penalty.away] : undefined,
  };
}

// ---------------------------------------------------------------------------

const status = await api('status', {}, false);
// /status returns an object, not an array, under `response`.
const st = status as unknown as Json;
if (st?.requests) {
  const left = st.requests.limit_day - st.requests.current;
  console.log(`Plan: ${st.subscription?.plan ?? '?'} · ${st.requests.current}/${st.requests.limit_day} used today`);
  budget = Math.max(0, Math.min(budget, left - 2)); // keep 2 spare
  if (budget === 0) { console.log('No requests left today, keeping existing data.'); process.exit(0); }
}
const season = currentSeason();
console.log(`Season ${season} · budget ${budget} requests`);

const now = new Date();
const today = isoDate(now);
const yesterday = isoDate(new Date(now.getTime() - 86_400_000));
const wanted = new Set(LEAGUES.map((l) => l.id));

// 1) Fixtures: one request per day covers every league in the world, so filter to ours.
const fixtures: LiveMatch[] = [];
let gotFixtures = 0;
for (const date of [yesterday, today]) {
  const r = await api('fixtures', { date, timezone: TZ });
  if (r) { gotFixtures++; fixtures.push(...r.filter((f: Json) => wanted.has(f.league.id)).map(toMatch)); }
}
fixtures.sort((a, b) => a.kickoff.localeCompare(b.kickoff));
const FINISHED = new Set(['FT', 'AET', 'PEN', 'AWD', 'WO']);

// 2) Tables, then top scorers (priority order, so a tight budget keeps the most useful bits).
const prevLeague = new Map((prev?.leagues ?? []).map((l) => [l.key, l]));
const leagues: LiveLeague[] = LEAGUES.map((l) => ({ ...(prevLeague.get(l.key) ?? { key: l.key, id: l.id, name: l.key, country: '', logo: '' }), cup: !!l.cup }));
const byKey = new Map(leagues.map((l) => [l.key, l]));

for (const l of LEAGUES) {
  if (blockedSeason || calls >= budget) break;
  const r = await api('standings', { league: l.id, season });
  const lg = r?.[0]?.league;
  if (!lg) continue;
  const target = byKey.get(l.key)!;
  Object.assign(target, { name: lg.name, country: lg.country, logo: lg.logo, season: lg.season, tableUpdated: now.toISOString() });
  const group: Json[] = lg.standings?.[0] ?? [];
  target.table = group.map((s: Json): LiveRow => ({
    rank: s.rank, team: s.team.name, logo: s.team.logo, played: s.all.played, won: s.all.win, drawn: s.all.draw, lost: s.all.lose,
    gf: s.all.goals.for, ga: s.all.goals.against, gd: s.goalsDiff, points: s.points, form: s.form ?? '', note: s.description ?? undefined,
  }));
}
for (const l of LEAGUES.filter((x) => x.scorers)) {
  if (blockedSeason || calls >= budget) break;
  const r = await api('players/topscorers', { league: l.id, season });
  if (!r) continue;
  byKey.get(l.key)!.scorers = r.slice(0, 10).map((p: Json): LiveScorer => {
    const s = p.statistics?.[0] ?? {};
    return { name: p.player.name, photo: p.player.photo, nationality: p.player.nationality ?? '', team: s.team?.name ?? '', teamLogo: s.team?.logo ?? '', goals: s.goals?.total ?? 0, assists: s.goals?.assists ?? 0, apps: s.games?.appearences ?? 0 };
  });
}
if (blockedSeason) notes.push(`Season ${season} is not available on this API plan. Tables/scorers kept from the last successful run.`);

const out: LiveData = {
  source: 'API-Football',
  updatedAt: now.toISOString(),
  season,
  date: today,
  // Keep yesterday's results if the fixtures calls failed.
  results: gotFixtures ? fixtures.filter((m) => FINISHED.has(m.status)) : prev?.results ?? [],
  fixtures: gotFixtures ? fixtures.filter((m) => m.kickoff.startsWith(today) && !FINISHED.has(m.status)) : prev?.fixtures ?? [],
  leagues: leagues.filter((l) => l.table?.length || l.scorers?.length),
  requestsUsed: calls,
  notes,
};

if (calls > 0 && !gotFixtures && !out.leagues.some((l) => l.tableUpdated === now.toISOString())) {
  console.error(`Every request failed (${calls} used), so the existing file was left untouched.`);
  process.exit(1);
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(out));
console.log(`Saved ${OUT}: ${out.results.length} results, ${out.fixtures.length} fixtures, ${out.leagues.length} leagues · ${calls} requests used`);
