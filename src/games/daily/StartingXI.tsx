import { useState } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { LINEUPS } from '../../data/puzzles';
import { slug } from '../../data/players';
import { rotate } from '../../lib/daily';
import { sfx } from '../../lib/sound';

const norm = (s: string) => slug(s).replace(/-/g, '');

export default function StartingXI() {
  const { day, state, setState } = useDaily<{ found: string[]; gaveUp: boolean; hints: number; wrong: number }>('xi', { found: [], gaveUp: false, hints: 0, wrong: 0 });
  const lineup = LINEUPS[rotate('xi', day, LINEUPS.length)];
  const all = lineup.rows.flatMap((row, r) => row.map((names, c) => ({ key: `${r}-${c}`, names, display: names[0] })));
  const [text, setText] = useState('');
  const [flash, setFlash] = useState('');

  const total = all.length;
  const won = state.found.length === total;
  const over = won || state.gaveUp;

  const submit = () => {
    const t = norm(text);
    if (!t) return;
    const hit = all.find((p) => !state.found.includes(p.key) && p.names.some((n) => {
      const nn = norm(n);
      // Accept full name or surname.
      return nn === t || norm(n.split(' ').slice(-1)[0]) === t;
    }));
    if (hit) { sfx.good(); setState({ ...state, found: [...state.found, hit.key] }); setFlash(`✓ ${hit.display}`); }
    else { sfx.bad(); setState({ ...state, wrong: state.wrong + 1 }); setFlash('✗ Not in this XI'); }
    setText('');
    setTimeout(() => setFlash(''), 1400);
  };

  const hintFor = (p: typeof all[number]) => {
    const n = p.display;
    if (state.hints >= 2) return n.slice(0, 2) + '…';
    if (state.hints >= 1) return n[0] + '…';
    return '';
  };

  const [c1, c2] = lineup.colors;
  const share = [`${shareHeader('Starting XI', day)} ${state.found.length}/${total}${state.hints ? ` (${state.hints} hint${state.hints > 1 ? 's' : ''})` : ''}`, lineup.rows.map((row) => row.map((_, c) => (state.found.includes(`${lineup.rows.indexOf(row)}-${c}`) ? '🟢' : '⚫')).join('')).reverse().join('\n'), location.origin].join('\n');

  return (
    <DailyShell game="xi" day={day} help={<>
      <p>Name every player in today’s famous starting XI. Type a surname (or full name) and press Enter.</p>
      <ul><li>Stuck? Take a hint to reveal first letters (it shows on your share).</li><li>Give up any time to see the full team.</li></ul>
    </>}>
      <div className="panel center"><b>{lineup.title}</b><div className="small muted">{lineup.formation} · {state.found.length}/{total} found</div></div>
      <div className="pitch">
        {lineup.rows.map((row, r) => (
          <div className="pitch-row" key={r}>
            {row.map((names, c) => {
              const key = `${r}-${c}`;
              const found = state.found.includes(key);
              return (
                <div key={key} className={`slot ${found ? 'found' : over ? 'missed' : ''}`}>
                  <div className="shirt" style={{ background: c1, borderColor: c2, color: c2 }}>{found || over ? '✓' : '?'}</div>
                  <span className="label">{found || over ? names[0] : hintFor({ key, names, display: names[0] }) || '???'}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {!over && (
        <>
          <form className="row gap" style={{ marginTop: 12 }} onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <input className="grow" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a surname…" autoComplete="off" />
            <button className="btn primary">Enter</button>
          </form>
          <p className="center small" style={{ minHeight: 20 }}>{flash}</p>
          <div className="row center gap">
            <button className="btn" disabled={state.hints >= 2} onClick={() => setState({ ...state, hints: state.hints + 1 })}>💡 Hint ({2 - state.hints} left)</button>
            <button className="btn ghost" onClick={() => setState({ ...state, gaveUp: true })}>Give up</button>
          </div>
        </>
      )}
      {over && (
        <DailyResult game="xi" day={day} won={won} score={state.found.length} guesses={state.wrong + 1}
          headline={won ? (state.hints ? 'Full team!' : 'Perfect XI!') : `${state.found.length}/${total}: decent shift`} shareText={share} />
      )}
    </DailyShell>
  );
}
