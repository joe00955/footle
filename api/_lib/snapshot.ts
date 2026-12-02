/**
 * Builds the daily API-Football snapshot. It's shared by the Vercel Schedules functions
 * (api/schedules/*) and the local script (scripts/fetch-football.ts).
 *
 * The work is split into two parts that run at different times. Each part makes at most
 * 9 requests in a quick burst, staying under the free plan's per-minute limit and
 * finishing in a few seconds:
 *   part 1: yesterday's + today's fixtures (2) and 7 league tables
 *   part 2: 4 more league tables and the big-five top scorers (5)
 * That's 18 requests a day out of the free plan's 100.
 *
 * Guards: a part is skipped (0 requests) if it ran in the last 20 hours. The quota is
 * checked first via /status (free). The run stops on a bad key, an exhausted quota or a
 * plan/season restriction. Any section that fails keeps its previous data.
 */
import type { LiveData, LiveLeague, LiveMatch, LiveRow, LiveScorer } from '../../src/lib/liveTypes.js';

export type Part = 1 | 2;
export const BLOB_PATH = 'footle/football.json';
const TZ = 'Europe/London';
const MIN_AGE_HOURS = 20;
const MAX_CALLS_PER_PART = 10;
/** After the plan rejects the season, skip season calls (tables/scorers) for this long. */
const SEASON_RECHECK_DAYS = 3;
const FINISHED = new Set(['FT', 'AET', 'PEN', 'AWD', 'WO']);

/** Leagues we track, with the part that fetches each table. */
const LEAGUES: { id: number; key: string; part: Part; scorers?: boolean; cup?: boolean }[] = [
  { id: 39, key: 'premier-league', part: 1, scorers: true },
  { id: 140, key: 'la-liga', part: 1, scorers: true },
  { id: 135, key: 'serie-a', part: 1, scorers: true },
  { id: 78, key: 'bundesliga', part: 1, scorers: true },
  { id: 61, key: 'ligue-1', part: 1, scorers: true },
  { id: 2, key: 'champions-league', part: 1, cup: true },
  { id: 40, key: 'championship', part: 1 },
  { id: 179, key: 'scottish-premiership', part: 2 },
  { id: 88, key: 'eredivisie', part: 2 },
  { id: 94, key: 'primeira-liga', part: 2 },
  { id: 3, key: 'europa-league', part: 2, cup: true },
];
const KEY_OF = new Map(LEAGUES.map((l) => [l.id, l.key]));

export interface RunOptions {
  key: string;
  part: Part;
  prev: LiveData | null;
  force?: boolean;
  base?: string;
  gapMs?: number;
  now?: Date;
}
export interface RunResult { data: LiveData | null; calls: number; log: string[] }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;

/** API-Football calls the season that runs Aug 2026 to May 2027 "2026". */
export const currentSeason = (d: Date) => (d.getUTCMonth() >= 6 ? d.getUTCFullYear() : d.getUTCFullYear() - 1);
const isoDate = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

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

export async function runPart(o: RunOptions): Promise<RunResult> {
  const now = o.now ?? new Date();
  const base = o.base ?? process.env.API_FOOTBALL_BASE ?? 'https://v3.football.api-sports.io';
  const gap = o.gapMs ?? 400;
  const log: string[] = [];
  const notes: string[] = [];
  const say = (s: string) => { log.push(s); console.log(s); };

  const last = o.prev?.parts?.[o.part];
  if (last && !o.force) {
    const ageH = (now.getTime() - Date.parse(last)) / 3_600_000;
    if (ageH < MIN_AGE_HOURS) {
      say(`Part ${o.part} ran ${ageH.toFixed(1)}h ago, so skipping. 0 requests used.`);
      return { data: null, calls: 0, log };
    }
  }

  let calls = 0;
  let budget = MAX_CALLS_PER_PART;
  let blocked = false;

  async function api(path: string, params: Record<string, string | number> = {}, counts = true): Promise<Json | null> {
    if (counts && (calls >= budget || blocked)) return null;
    if (counts && calls > 0) await new Promise((r) => setTimeout(r, gap));
    if (counts) calls++;
    const url = `${base}/${path}?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}`;
    try {
      const res = await fetch(url, { headers: { 'x-apisports-key': o.key } });
      const body: Json = await res.json();
      const errs: string[] = body.errors && (Array.isArray(body.errors) ? body.errors : Object.entries(body.errors).map(([k, v]) => `${k}: ${v}`));
      if (!res.ok || errs?.length) {
        const msg = `${path} ${JSON.stringify(params)} → ${res.status} ${errs?.join('; ') ?? ''}`;
        say(`⚠️ ${msg}`);
        notes.push(msg);
        const text = (errs ?? []).join(' ').toLowerCase();
        if (/season/.test(text)) blocked = true; // season not on this plan: every table/scorer call would fail too
        else if (/request|limit|token|key|many/.test(text)) budget = calls; // bad key, quota or rate limit: stop
        return null;
      }
      const left = res.headers.get('x-ratelimit-requests-remaining');
      if (counts) say(`✓ ${path} ${JSON.stringify(params)} · ${body.results} results${left ? ` · ${left} left today` : ''}`);
      if (res.headers.get('x-ratelimit-remaining') === '0') budget = calls; // per-minute limit hit
      return body.response;
    } catch (e) {
      say(`⚠️ ${path}: ${(e as Error).message}`);
      notes.push(`${path}: ${(e as Error).message}`);
      if (counts) budget = calls; // API unreachable: stop rather than retry every call
      return null;
    }
  }

  const status = await api('status', {}, false);
  if (status?.requests) {
    const left = status.requests.limit_day - status.requests.current;
    say(`Plan ${status.subscription?.plan ?? '?'} · ${status.requests.current}/${status.requests.limit_day} used today`);
    budget = Math.max(0, Math.min(budget, left - 2)); // keep 2 spare
    if (budget === 0) { say('No requests left today, so keeping existing data.'); return { data: null, calls: 0, log }; }
  }

  const season = currentSeason(now);
  const prevLeague = new Map((o.prev?.leagues ?? []).map((l) => [l.key, l]));
  const leagues: LiveLeague[] = LEAGUES.map((l) => ({ ...(prevLeague.get(l.key) ?? { key: l.key, id: l.id, name: l.key, country: '', logo: '' }), cup: !!l.cup }));
  const byKey = new Map(leagues.map((l) => [l.key, l]));
  let results = o.prev?.results ?? [];
  let fixtures = o.prev?.fixtures ?? [];
  const today = isoDate(now);
  let gotSomething = false;

  if (o.part === 1) {
    const wanted = new Set(LEAGUES.map((l) => l.id));
    const all: LiveMatch[] = [];
    let ok = 0;
    for (const date of [isoDate(new Date(now.getTime() - 86_400_000)), today]) {
      const r = await api('fixtures', { date, timezone: TZ });
      if (r) { ok++; all.push(...r.filter((f: Json) => wanted.has(f.league.id)).map(toMatch)); }
    }
    if (ok) {
      gotSomething = true;
      all.sort((a, b) => a.kickoff.localeCompare(b.kickoff));
      results = all.filter((m) => FINISHED.has(m.status));
      fixtures = all.filter((m) => m.kickoff.startsWith(today) && !FINISHED.has(m.status));
    }
  }

  // Free plans only cover old seasons. Once rejected, don't spend a request (and log a failed run) on it every day.
  const knownBlock = o.prev?.seasonBlockedAt;
  const skipSeason = !o.force && !!knownBlock && now.getTime() - Date.parse(knownBlock) < SEASON_RECHECK_DAYS * 86_400_000;
  if (skipSeason) {
    blocked = true;
    say(`Season ${season} was rejected by the API plan on ${knownBlock!.slice(0, 10)}, so skipping tables and top scorers (rechecked every ${SEASON_RECHECK_DAYS} days).`);
  }
  let gotSeason = false;
  for (const l of LEAGUES.filter((x) => x.part === o.part)) {
    const r = await api('standings', { league: l.id, season });
    const lg = r?.[0]?.league;
    if (!lg) continue;
    gotSomething = gotSeason = true;
    Object.assign(byKey.get(l.key)!, {
      name: lg.name, country: lg.country, logo: lg.logo, season: lg.season, tableUpdated: now.toISOString(),
      table: (lg.standings?.[0] ?? []).map((s: Json): LiveRow => ({
        rank: s.rank, team: s.team.name, logo: s.team.logo, played: s.all.played, won: s.all.win, drawn: s.all.draw, lost: s.all.lose,
        gf: s.all.goals.for, ga: s.all.goals.against, gd: s.goalsDiff, points: s.points, form: s.form ?? '', note: s.description ?? undefined,
      })),
    });
  }

  if (o.part === 2) {
    for (const l of LEAGUES.filter((x) => x.scorers)) {
      const r = await api('players/topscorers', { league: l.id, season });
      if (!r) continue;
      gotSomething = gotSeason = true;
      byKey.get(l.key)!.scorers = r.slice(0, 10).map((p: Json): LiveScorer => {
        const s = p.statistics?.[0] ?? {};
        return { name: p.player.name, photo: p.player.photo, nationality: p.player.nationality ?? '', team: s.team?.name ?? '', teamLogo: s.team?.logo ?? '', goals: s.goals?.total ?? 0, assists: s.goals?.assists ?? 0, apps: s.games?.appearences ?? 0 };
      });
    }
  }
  const newlyBlocked = blocked && !skipSeason;
  if (blocked) notes.push(`Season ${season} isn’t available on this API plan, so tables and top scorers weren’t updated.`);
  if (newlyBlocked) gotSomething = true; // save the block so later runs skip it

  if (!gotSomething) {
    say(calls ? `Part ${o.part}: every request failed (${calls} used), so the existing data was left untouched.` : `Part ${o.part}: nothing to fetch today. 0 requests used.`);
    return { data: null, calls, log };
  }
  const data: LiveData = {
    source: 'API-Football',
    updatedAt: now.toISOString(),
    season,
    date: today,
    results,
    fixtures,
    leagues: leagues.filter((l) => l.table?.length || l.scorers?.length),
    parts: { ...(o.prev?.parts ?? {}), [o.part]: now.toISOString() },
    seasonBlockedAt: newlyBlocked ? now.toISOString() : gotSeason ? undefined : knownBlock,
    requestsUsed: calls,
    notes,
  };
  say(`Part ${o.part} done: ${results.length} results, ${fixtures.length} fixtures, ${data.leagues.length} leagues · ${calls} requests used`);
  return { data, calls, log };
}
