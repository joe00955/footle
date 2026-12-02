import { useMemo, useState } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { FOUR_FOURS } from '../../data/puzzles';
import { dailyRng, rotate } from '../../lib/daily';
import { shuffle } from '../../lib/rng';
import { sfx } from '../../lib/sound';

const COLORS = ['🟨', '🟩', '🟦', '🟪'];
const LIVES = 4;

export default function FourFours() {
  const { day, state, setState } = useDaily<{ solved: number[]; history: number[][]; mistakes: number }>('fourfours', { solved: [], history: [], mistakes: 0 });
  const puzzle = FOUR_FOURS[rotate('fourfours', day, FOUR_FOURS.length)];
  const items = useMemo(() => puzzle.flatMap((g, gi) => g.items.map((t) => ({ t, gi }))), [puzzle]);
  const [order, setOrder] = useState(() => shuffle(dailyRng('fourfours-order', day), items.map((_, i) => i)));
  const [sel, setSel] = useState<number[]>([]);
  const [shake, setShake] = useState(false);
  const [toast, setToast] = useState('');

  const won = state.solved.length === 4;
  const lost = state.mistakes >= LIVES;
  const over = won || lost;
  const remaining = order.filter((i) => !state.solved.includes(items[i].gi));

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 1600); };

  const submit = () => {
    if (sel.length !== 4) return;
    const groups = sel.map((i) => items[i].gi);
    const attempt = [...sel].sort().join(',');
    if (state.history.some((h) => [...h].sort().join(',') === attempt)) { flash('Already guessed!'); return; }
    const counts = groups.reduce<Record<number, number>>((m, g) => ({ ...m, [g]: (m[g] ?? 0) + 1 }), {});
    const best = Math.max(...Object.values(counts));
    const history = [...state.history, sel];
    if (best === 4) {
      sfx.good();
      setState({ ...state, solved: [...state.solved, groups[0]], history });
      setSel([]);
    } else {
      sfx.bad();
      setShake(true); setTimeout(() => setShake(false), 350);
      if (best === 3) flash('One away…');
      const mistakes = state.mistakes + 1;
      // On losing, reveal the rest in difficulty order.
      setState({ ...state, mistakes, history, solved: mistakes >= LIVES ? [...state.solved, ...[0, 1, 2, 3].filter((g) => !state.solved.includes(g))] : state.solved });
    }
  };

  const share = [
    `${shareHeader('Four Fours', day)} ${won ? `${state.mistakes} mistake${state.mistakes === 1 ? '' : 's'}` : 'X'}`,
    ...state.history.map((h) => h.map((i) => COLORS[items[i].gi]).join('')),
    location.origin,
  ].join('\n');

  return (
    <DailyShell game="fourfours" day={day} help={<>
      <p>Find <b>four groups of four</b> that share something in common.</p>
      <ul>
        <li>Select four tiles and hit <b>Submit</b>.</li>
        <li>Groups go from 🟨 easy to 🟪 devious. Watch for red herrings: some tiles look like they fit two groups.</li>
        <li>You can make {LIVES} mistakes.</li>
      </ul>
    </>}>
      <div className="ff-grid">
        {state.solved.map((gi) => (
          <div key={gi} className={`ff-solved ff-${gi}`}><b>{puzzle[gi].name}</b>{puzzle[gi].items.join(' · ')}</div>
        ))}
        {!over && remaining.map((i) => (
          <button key={i} className={`ff-item ${sel.includes(i) ? 'sel' : ''} ${shake && sel.includes(i) ? 'shake' : ''}`}
            onClick={() => { sfx.click(); setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : s.length < 4 ? [...s, i] : s)); }}>
            {items[i].t}
          </button>
        ))}
      </div>
      {!over && (
        <>
          <div className="dots" aria-label={`${LIVES - state.mistakes} mistakes left`}>{Array.from({ length: LIVES }, (_, i) => <i key={i} className={i < state.mistakes ? 'used' : ''} />)}</div>
          <p className="center small" style={{ minHeight: 20 }}>{toast}</p>
          <div className="row center gap">
            <button className="btn" onClick={() => setOrder((o) => shuffle(Math.random, o))}>Shuffle</button>
            <button className="btn" onClick={() => setSel([])} disabled={!sel.length}>Deselect</button>
            <button className="btn primary" onClick={submit} disabled={sel.length !== 4}>Submit</button>
          </div>
        </>
      )}
      {over && (
        <DailyResult game="fourfours" day={day} won={won} score={won ? LIVES - state.mistakes : 0} guesses={state.mistakes + 1}
          headline={won ? (state.mistakes === 0 ? 'Flawless!' : 'Sorted!') : 'Red card'} shareText={share} />
      )}
    </DailyShell>
  );
}
