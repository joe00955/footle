import { useMemo, useState } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Crest, PlayerPhoto } from '../../components/Media';
import { CLUBS, CLUB_BY_ID } from '../../data/clubs';
import { country } from '../../data/countries';
import { NOTABLE_PLAYERS } from '../../data/players';
import { dailyRng } from '../../lib/daily';
import { rngFrom, shuffle, type Rng } from '../../lib/rng';
import { sfx } from '../../lib/sound';
import type { ReactNode } from 'react';
import type { Player } from '../../data/types';

interface Item { key: string; name: string; value: number; visual: ReactNode; sub: string }
interface Round { stat: string; unit: string; hint?: string; items: Item[] }

const ROUNDS = 12;

const playerItem = (p: Player, value: number): Item => ({
  key: p.id, name: p.name, value, visual: <PlayerPhoto player={p} size={96} />,
  sub: [country(p.nat).name, p.mainClub ? CLUB_BY_ID[p.mainClub]?.name : ''].filter(Boolean).join(' · '),
});
const clubsPlayedFor = (p: Player) => new Set(p.career.filter((s) => !s.loan).map((s) => s.club)).size;
const withCap = () => CLUBS.filter((c) => c.capacity && c.founded);

/** Every stat the game can be played on. Add more here: the rotation picks them up automatically. */
const STATS: { stat: string; unit: string; hint?: string; items: (rng: Rng) => Item[] }[] = [
  { stat: 'International caps', unit: 'caps', items: (rng) => shuffle(rng, NOTABLE_PLAYERS.filter((p) => p.caps >= 20)).slice(0, ROUNDS + 1).map((p) => playerItem(p, p.caps)) },
  { stat: 'International goals', unit: 'goals', items: (rng) => shuffle(rng, NOTABLE_PLAYERS.filter((p) => p.intlGoals >= 5)).slice(0, ROUNDS + 1).map((p) => playerItem(p, p.intlGoals)) },
  { stat: 'Stadium capacity', unit: 'seats', items: (rng) => shuffle(rng, withCap()).slice(0, ROUNDS + 1).map((c) => ({ key: c.id, name: c.name, value: c.capacity!, visual: <Crest clubId={c.id} size={96} />, sub: c.stadium! })) },
  { stat: 'Year founded', unit: '', hint: 'Higher means founded later.', items: (rng) => shuffle(rng, withCap()).slice(0, ROUNDS + 1).map((c) => ({ key: c.id, name: c.name, value: c.founded!, visual: <Crest clubId={c.id} size={96} />, sub: c.city })) },
  { stat: 'Year born', unit: '', hint: 'Higher means born later (younger).', items: (rng) => shuffle(rng, NOTABLE_PLAYERS.filter((p) => p.rating >= 72)).slice(0, ROUNDS + 1).map((p) => playerItem(p, p.born)) },
  { stat: 'Clubs played for', unit: 'clubs', hint: 'Senior clubs, not counting loans.', items: (rng) => shuffle(rng, NOTABLE_PLAYERS.filter((p) => p.rating >= 72 && clubsPlayedFor(p) >= 2)).slice(0, ROUNDS + 1).map((p) => playerItem(p, clubsPlayedFor(p))) },
  { stat: 'Major trophies won', unit: 'trophies', hint: 'League titles, Champions League, Europa League and international tournaments.', items: (rng) => shuffle(rng, NOTABLE_PLAYERS.filter((p) => p.honours.length >= 1)).slice(0, ROUNDS + 1).map((p) => playerItem(p, p.honours.length)) },
];

/**
 * Which stat a day uses: each cycle of STATS.length days uses every stat once in a shuffled order,
 * and a stat never repeats on consecutive days (even across cycles).
 */
function statIndex(day: number): number {
  const n = STATS.length;
  const order = (cycle: number): number[] => {
    if (cycle < 0) return [];
    const o = shuffle(rngFrom(`footle:higherlower:stats:${cycle}`), [...Array(n).keys()]);
    const prev = order(cycle - 1);
    // Don't start a cycle with the stat the previous one ended on.
    if (prev.length && o[0] === prev[n - 1]) o.push(o.shift()!);
    return o;
  };
  return order(Math.floor((day - 1) / n))[(day - 1) % n];
}

/** The stat the original four-stat picker used for a day, so runs saved before the rotation can be matched up. */
const legacyStat = (day: number) => ['International caps', 'International goals', 'Stadium capacity', 'Year founded'][Math.floor(dailyRng('higherlower', day)() * 4)];

function build(day: number): Round {
  const s = STATS[statIndex(day)];
  return { stat: s.stat, unit: s.unit, hint: s.hint, items: s.items(dailyRng('higherlower', day)) };
}

export default function HigherLower() {
  const { day, state: saved, setState } = useDaily<{ answers: boolean[]; stat?: string }>('higherlower', { answers: [] });
  const round = useMemo(() => build(day), [day]);
  // A run saved before the stat rotation changed belongs to a different stat: start afresh.
  const state = (saved.stat ?? legacyStat(day)) === round.stat ? saved : { answers: [] };
  const [reveal, setReveal] = useState<null | boolean>(null);
  const i = state.answers.length;
  const lost = state.answers.includes(false);
  const over = lost || i >= ROUNDS;
  const streak = state.answers.filter(Boolean).length;
  const a = round.items[Math.min(i, ROUNDS - 1)], b = round.items[Math.min(i + 1, ROUNDS)];

  const answer = (higher: boolean) => {
    if (reveal !== null || over) return;
    const right = b.value === a.value || (higher ? b.value > a.value : b.value < a.value);
    setReveal(right);
    (right ? sfx.good : sfx.bad)();
    setTimeout(() => { setReveal(null); setState({ answers: [...state.answers, right], stat: round.stat }); }, 1300);
  };

  const fmt = (n: number) => (round.unit === '' ? String(n) : n.toLocaleString());
  const share = [`${shareHeader('Higher or Lower', day)} ${streak}/${ROUNDS} · ${round.stat}`, state.answers.map((x) => (x ? '🟩' : '🟥')).join(''), location.origin].join('\n');

  return (
    <DailyShell game="higherlower" day={day} help={<>
      <p>Today’s stat is <b>{round.stat}</b>. Is the right-hand one <b>higher or lower</b> than the left?{round.hint && <> {round.hint}</>}</p>
      <ul><li>One run per day. One wrong answer ends it.</li><li>Get all {ROUNDS} for a perfect day.</li></ul>
    </>}>
      <div className="panel center"><b>{round.stat}</b> · streak <b>{streak}</b>/{ROUNDS}{round.hint && <div className="small muted">{round.hint}</div>}</div>
      {!over && (
        <div className="hl">
          <div className="hl-card">{a.visual}<b>{a.name}</b><span className="small muted">{a.sub}</span><span className="hl-value">{fmt(a.value)}</span></div>
          <div className="hl-card" style={reveal === null ? undefined : { borderColor: reveal ? 'var(--good)' : 'var(--red)' }}>
            {b.visual}<b>{b.name}</b><span className="small muted">{b.sub}</span>
            {reveal === null ? (
              <div className="row gap center"><button className="btn primary" onClick={() => answer(true)}>▲ Higher</button><button className="btn" onClick={() => answer(false)}>▼ Lower</button></div>
            ) : <span className="hl-value">{fmt(b.value)}</span>}
          </div>
        </div>
      )}
      {over && (
        <DailyResult game="higherlower" day={day} won={!lost} score={streak} guesses={streak}
          headline={!lost ? 'Perfect run!' : streak >= 8 ? 'Great run!' : `Streak: ${streak}`} shareText={share} />
      )}
    </DailyShell>
  );
}
