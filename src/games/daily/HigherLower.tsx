import { useMemo, useState } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Crest, PlayerPhoto } from '../../components/Media';
import { CLUBS } from '../../data/clubs';
import { PLAYERS } from '../../data/players';
import { dailyRng } from '../../lib/daily';
import { shuffle } from '../../lib/rng';
import { sfx } from '../../lib/sound';
import type { ReactNode } from 'react';

interface Item { key: string; name: string; value: number; visual: ReactNode; sub: string }
interface Round { stat: string; unit: string; items: Item[] }

const ROUNDS = 12;

function build(day: number): Round {
  const rng = dailyRng('higherlower', day);
  const kind = Math.floor(rng() * 4);
  if (kind === 0) {
    const ps = shuffle(rng, PLAYERS.filter((p) => p.retired && p.caps >= 20)).slice(0, ROUNDS + 1);
    return { stat: 'International caps', unit: 'caps', items: ps.map((p) => ({ key: p.id, name: p.name, value: p.caps, visual: <PlayerPhoto player={p} size={96} />, sub: 'retired' })) };
  }
  if (kind === 1) {
    const ps = shuffle(rng, PLAYERS.filter((p) => p.retired && p.intlGoals >= 5)).slice(0, ROUNDS + 1);
    return { stat: 'International goals', unit: 'goals', items: ps.map((p) => ({ key: p.id, name: p.name, value: p.intlGoals, visual: <PlayerPhoto player={p} size={96} />, sub: 'retired' })) };
  }
  const withCap = CLUBS.filter((c) => c.capacity && c.founded);
  if (kind === 2) {
    const cs = shuffle(rng, withCap).slice(0, ROUNDS + 1);
    return { stat: 'Stadium capacity', unit: 'seats', items: cs.map((c) => ({ key: c.id, name: c.name, value: c.capacity!, visual: <Crest clubId={c.id} size={96} />, sub: c.stadium! })) };
  }
  const cs = shuffle(rng, withCap).slice(0, ROUNDS + 1);
  return { stat: 'Year founded', unit: '', items: cs.map((c) => ({ key: c.id, name: c.name, value: c.founded!, visual: <Crest clubId={c.id} size={96} />, sub: c.city })) };
}

export default function HigherLower() {
  const { day, state, setState } = useDaily<{ answers: boolean[] }>('higherlower', { answers: [] });
  const round = useMemo(() => build(day), [day]);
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
    setTimeout(() => { setReveal(null); setState({ answers: [...state.answers, right] }); }, 1300);
  };

  const fmt = (n: number) => (round.unit === '' ? String(n) : n.toLocaleString());
  const share = [`${shareHeader('Higher or Lower', day)} ${streak}/${ROUNDS} · ${round.stat}`, state.answers.map((x) => (x ? '🟩' : '🟥')).join(''), location.origin].join('\n');

  return (
    <DailyShell game="higherlower" day={day} help={<>
      <p>Today’s stat is <b>{round.stat}</b>. Is the right-hand one <b>higher or lower</b> than the left?</p>
      <ul><li>One run per day. One wrong answer ends it.</li><li>Get all {ROUNDS} for a perfect day.</li></ul>
    </>}>
      <div className="panel center"><b>{round.stat}</b> · streak <b>{streak}</b>/{ROUNDS}</div>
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
