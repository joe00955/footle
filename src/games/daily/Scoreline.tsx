import { useState } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { MATCHES } from '../../data/puzzles';
import { rotate } from '../../lib/daily';
import { sfx } from '../../lib/sound';

const MAX = 6;

export default function Scoreline() {
  const { day, state, setState } = useDaily<{ guesses: [number, number][] }>('scoreline', { guesses: [] });
  const m = MATCHES[rotate('scoreline', day, MATCHES.length)];
  const [h, setH] = useState('');
  const [a, setA] = useState('');
  const won = state.guesses.some(([x, y]) => x === m.hs && y === m.as);
  const over = won || state.guesses.length >= MAX;

  const submit = () => {
    const x = Number(h), y = Number(a);
    if (h === '' || a === '' || x < 0 || y < 0 || x > 15 || y > 15) return;
    setState({ guesses: [...state.guesses, [x, y]] });
    (x === m.hs && y === m.as ? sfx.good : sfx.flip)();
    setH(''); setA('');
  };

  const mark = (g: number, t: number) => (g === t ? 'good' : Math.abs(g - t) === 1 ? 'near' : 'bad');
  const dir = (g: number, t: number) => (g < t ? '▲' : g > t ? '▼' : '');
  const resultLine = (x: number, y: number) => Math.sign(x - y) === Math.sign(m.hs - m.as);
  const E = { good: '🟩', near: '🟨', bad: '⬛' } as const;
  const share = [`${shareHeader('Scoreline', day)} ${won ? state.guesses.length : 'X'}/${MAX}`, ...state.guesses.map(([x, y]) => E[mark(x, m.hs)] + E[mark(y, m.as)] + (resultLine(x, y) ? '✅' : '❌')), location.origin].join('\n');
  const date = new Date(m.date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <DailyShell game="scoreline" day={day} help={<>
      <p>Guess the exact final score of a famous match in {MAX} tries (score after extra time, before penalties).</p>
      <ul><li>🟩 right number, 🟨 one away, ⬛ further. Arrows point to the right number.</li><li>✅ means you got the result right (home win, draw or away win).</li></ul>
    </>}>
      <div className="panel center">
        <div className="small muted">{m.comp} · {date}</div>
        <h2 style={{ margin: '6px 0' }}>{m.home} <span className="muted">vs</span> {m.away}</h2>
      </div>
      {state.guesses.map(([x, y], i) => (
        <div className="score-guess" key={i}>
          <div className={`letter ${mark(x, m.hs)}`}>{x}<small>{dir(x, m.hs)}</small></div>
          <div className="letter">–</div>
          <div className={`letter ${mark(y, m.as)}`}>{y}<small>{dir(y, m.as)}</small></div>
          <div className="letter">{resultLine(x, y) ? '✅' : '❌'}</div>
        </div>
      ))}
      {!over && (
        <form className="score-input" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <input type="number" min={0} max={15} value={h} onChange={(e) => setH(e.target.value)} aria-label={`${m.home} goals`} />
          <b>–</b>
          <input type="number" min={0} max={15} value={a} onChange={(e) => setA(e.target.value)} aria-label={`${m.away} goals`} />
          <button className="btn primary">Guess</button>
        </form>
      )}
      {over && (
        <DailyResult game="scoreline" day={day} won={won} score={won ? MAX + 1 - state.guesses.length : 0} guesses={state.guesses.length}
          headline={won ? 'Called it!' : 'Wrong scoreline'}
          answer={<><h2>{m.home} {m.hs}–{m.as} {m.away}</h2>{m.note && <p className="muted">{m.note}</p>}</>} shareText={share} />
      )}
    </DailyShell>
  );
}
