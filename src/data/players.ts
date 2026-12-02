import { RAW_PLAYERS } from './players.raw';
import { GEN_PLAYERS } from './players.gen';
import { CLUB_BY_ID } from './clubs';
import type { Honour, Player, Pos, Spell } from './types';

export const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const HONOUR_WEIGHT: Record<Honour, number> = {
  BDO: 9, WC: 5, UCL: 5, EURO: 3, COPA: 3, AFCON: 2, EL: 1, ENG: 2, ESP: 2, ITA: 2, GER: 2, FRA: 1,
};

function parseCareer(s: string, who: string): Spell[] {
  return s.split(',').filter(Boolean).map((tok) => {
    const loan = tok.startsWith('~');
    const [club, years] = tok.replace(/^~/, '').split(':');
    if (!CLUB_BY_ID[club]) throw new Error(`Unknown club "${club}" for ${who}`);
    const [a, b] = years.split('-');
    const from = Number(a);
    const to = b === undefined ? from : b === '' ? null : Number(b);
    return { club, from, to, loan };
  });
}

function mainClubOf(career: Spell[]): string {
  const totals: Record<string, number> = {};
  for (const sp of career) {
    if (sp.loan) continue;
    const yrs = (sp.to ?? 2026) - sp.from + 1;
    totals[sp.club] = (totals[sp.club] ?? 0) + yrs;
  }
  let best = career[0].club, bestYrs = -1;
  for (const sp of career) {
    const t = totals[sp.club] ?? 0;
    if (t >= bestYrs) { best = sp.club; bestYrs = t; }
  }
  return best;
}

function rate(p: Omit<Player, 'rating'>): number {
  let r = 68;
  for (const h of p.honours) r += HONOUR_WEIGHT[h];
  r += Math.min(10, p.caps / 14);
  if (p.pos === 'FW') r += Math.min(4, p.intlGoals / 15);
  return Math.max(62, Math.min(97, Math.round(r)));
}

function parse(raw: string, gen = false): Player[] {
  const out: Player[] = [];
  for (const line of raw.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('//')) continue;
    const [name, nat, pos, born, num, caps, goals, career, honours, wiki, rating] = t.split('|');
    let spells: Spell[];
    try { spells = parseCareer(career, name); } catch (e) {
      // A bad generated row is skipped (and logged); a bad hand-curated one should fail loudly.
      if (gen) { console.warn(e); continue; } else throw e;
    }
    const open = spells.filter((s) => s.to === null && !s.loan);
    const openLoan = spells.find((s) => s.to === null && s.loan);
    const base: Omit<Player, 'rating'> = {
      id: slug(name),
      name,
      nat,
      pos: pos as Pos,
      born: Number(born),
      num: Number(num),
      caps: Number(caps),
      intlGoals: Number(goals),
      career: spells,
      honours: (honours ?? '').split(' ').filter(Boolean) as Honour[],
      wiki: wiki || name.replace(/ /g, '_'),
      retired: open.length === 0,
      // Generated players are current squad members: their club is the one they're registered with now.
      mainClub: (gen && open.length ? open[open.length - 1].club : null) ?? mainClubOf(spells),
      currentClub: openLoan?.club ?? open[open.length - 1]?.club ?? null,
    };
    out.push(gen ? { ...base, rating: Number(rating) || 65, gen: true } : { ...base, rating: rate(base) });
  }
  return out;
}

/** Hand-curated players (legends and stars, with hand-checked careers). */
export const CORE_PLAYERS: Player[] = parse(RAW_PLAYERS);
const coreIds = new Set(CORE_PLAYERS.map((p) => p.id));
/** Every current player in the leagues Footle follows, generated from Wikipedia squad lists. */
export const GEN_PLAYER_LIST: Player[] = parse(GEN_PLAYERS, true).filter((p) => !coreIds.has(p.id));
/** Everyone: what search, guesses and answer-checking use. */
export const PLAYERS: Player[] = [...CORE_PLAYERS, ...GEN_PLAYER_LIST];
export const PLAYER_BY_ID: Record<string, Player> = Object.fromEntries(PLAYERS.map((p) => [p.id, p]));

/**
 * Recognisable players, used to pick daily answers (so nobody gets an unknown reserve keeper as the
 * day's puzzle): the curated set plus current players established at a decent level, and every
 * current Premier League first-teamer. Every game still accepts any player in PLAYERS.
 */
export const NOTABLE_PLAYERS: Player[] = [
  ...CORE_PLAYERS,
  ...GEN_PLAYER_LIST.filter((p) => p.rating >= 74 || (p.rating >= 66 && p.currentClub != null && CLUB_BY_ID[p.currentClub]?.league === 'EPL')),
];

const BY_CLUB = new Map<string, Player[]>();
for (const p of PLAYERS) for (const c of new Set(p.career.filter((s) => !s.loan).map((s) => s.club))) {
  const l = BY_CLUB.get(c);
  if (l) l.push(p); else BY_CLUB.set(c, [p]);
}
/** Everyone who played for a club (not on loan). */
export const playersOfClub = (clubId: string): Player[] => BY_CLUB.get(clubId) ?? [];

/** Surname used for word games: last token, accents stripped, A–Z only. */
export function surnameOf(p: Player): string {
  const known: Record<string, string> = { 'cristiano-ronaldo': 'RONALDO', 'ronaldo-nazario': 'NAZARIO', 'son-heung-min': 'SON', 'park-ji-sung': 'PARK' };
  if (known[p.id]) return known[p.id];
  const parts = p.name.split(' ');
  const last = parts[parts.length - 1];
  return last.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
}

/** Clubs a player played for (unique, in order). */
export function clubsOf(p: Player, includeLoans = true): string[] {
  const seen: string[] = [];
  for (const s of p.career) if ((includeLoans || !s.loan) && !seen.includes(s.club)) seen.push(s.club);
  return seen;
}

/** Were two players at the same club in an overlapping year? Returns the club id or null. */
export function sharedClub(a: Player, b: Player): string | null {
  for (const x of a.career) for (const y of b.career) {
    if (x.club !== y.club) continue;
    const xe = x.to ?? 2026, ye = y.to ?? 2026;
    if (x.from <= ye && y.from <= xe) return x.club;
  }
  return null;
}

const SLUGS = new Map<Player, string>();
const slugOf = (p: Player) => { let s = SLUGS.get(p); if (s === undefined) SLUGS.set(p, (s = slug(p.name))); return s; };

/** Simple fuzzy search over player names (accent/case-insensitive, any word prefix). */
export function searchPlayers(q: string, pool: Player[] = PLAYERS, limit = 8): Player[] {
  const n = slug(q);
  if (n.length < 2) return [];
  const scored: [number, Player][] = [];
  for (const p of pool) {
    const s = slugOf(p);
    let score = -1;
    if (s === n) score = 100;
    else if (s.startsWith(n)) score = 80;
    else if (s.split('-').some((w) => w.startsWith(n))) score = 60;
    else if (s.includes(n)) score = 40;
    if (score >= 0) scored.push([score + p.rating / 10, p]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map((x) => x[1]);
}
