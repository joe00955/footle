import { useCallback, useEffect, useMemo, useState } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Flag, PlayerPhoto } from '../../components/Media';
import { surnameOf, NOTABLE_PLAYERS } from '../../data/players';
import { dailyRng } from '../../lib/daily';
import { poolPlayers } from '../../lib/pool';
import { pick } from '../../lib/rng';
import { useSettings } from '../../lib/settings';
import { sfx } from '../../lib/sound';

const MAX = 6;
type Mark = 'good' | 'near' | 'bad';

function score(guess: string, answer: string): Mark[] {
  const res: Mark[] = Array(guess.length).fill('bad');
  const left: Record<string, number> = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) res[i] = 'good';
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < guess.length; i++) {
    if (res[i] !== 'good' && left[guess[i]]) { res[i] = 'near'; left[guess[i]]--; }
  }
  return res;
}

const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export default function Surname() {
  const { settings } = useSettings();
  const { day, state, setState } = useDaily<{ guesses: string[] }>(`surname-${settings.pool}`, { guesses: [] });
  const answerPlayer = useMemo(() => {
    const ok = poolPlayers(settings.pool, NOTABLE_PLAYERS).filter((p) => { const s = surnameOf(p); return s.length >= 4 && s.length <= 8 && p.rating >= 72; });
    return pick(dailyRng(`surname-${settings.pool}`, day), ok);
  }, [day, settings.pool]);
  const answer = surnameOf(answerPlayer);
  const [cur, setCur] = useState('');
  const [msg, setMsg] = useState('');

  const won = state.guesses.includes(answer);
  const over = won || state.guesses.length >= MAX;

  const keyMarks = useMemo(() => {
    const m: Record<string, Mark> = {};
    const rank = { bad: 0, near: 1, good: 2 };
    for (const g of state.guesses) score(g, answer).forEach((s, i) => { if (!m[g[i]] || rank[s] > rank[m[g[i]]]) m[g[i]] = s; });
    return m;
  }, [state.guesses, answer]);

  const press = useCallback((k: string) => {
    if (over) return;
    if (k === 'ENTER') {
      if (cur.length !== answer.length) { setMsg(`Needs ${answer.length} letters`); setTimeout(() => setMsg(''), 1200); return; }
      setState({ guesses: [...state.guesses, cur] });
      (cur === answer ? sfx.good : sfx.flip)();
      setCur('');
    } else if (k === 'DEL') setCur((c) => c.slice(0, -1));
    else if (/^[A-Z]$/.test(k) && cur.length < answer.length) { setCur((c) => c + k); sfx.click(); }
  }, [over, cur, answer, state.guesses, setState]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'Enter') press('ENTER');
      else if (e.key === 'Backspace') press('DEL');
      else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toUpperCase());
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [press]);

  const rows = Array.from({ length: MAX }, (_, i) => state.guesses[i] ?? (i === state.guesses.length ? cur : ''));
  const E: Record<Mark, string> = { good: '🟩', near: '🟨', bad: '⬛' };
  const share = [`${shareHeader('Surname', day)} ${won ? state.guesses.length : 'X'}/${MAX}`, ...state.guesses.map((g) => score(g, answer).map((m) => E[m]).join('')), location.origin].join('\n');

  return (
    <DailyShell game="surname" day={day} help={<>
      <p>Guess the footballer’s <b>surname</b> in {MAX} tries. It is {answer.length} letters long.</p>
      <ul><li>🟩 right letter, right spot. 🟨 in the name, wrong spot. ⬛ not in it.</li><li>Accents are removed (Özil → OZIL).</li><li>After 3 misses you get a nationality hint.</li></ul>
    </>}>
      <p className="center muted small">{answer.length} letters{state.guesses.length >= 3 && !over && <> · Hint: <Flag code={answerPlayer.nat} withName /></>}</p>
      <div className="word-grid">
        {rows.map((r, i) => {
          const marks = i < state.guesses.length ? score(r, answer) : null;
          return (
            <div className="word-row" key={i}>
              {Array.from({ length: answer.length }, (_, j) => (
                <div key={j} className={`letter ${marks ? marks[j] : r[j] ? 'filled' : ''}`} style={marks ? { animation: `flip .4s ${j * 0.08}s both` } : undefined}>{r[j] ?? ''}</div>
              ))}
            </div>
          );
        })}
      </div>
      <p className="center small" style={{ minHeight: 20 }}>{msg}</p>
      {!over && (
        <div className="keyboard">
          {ROWS.map((row, i) => (
            <div className="krow" key={row}>
              {i === 2 && <button className="key wide" onClick={() => press('ENTER')}>ENTER</button>}
              {row.split('').map((k) => <button key={k} className={`key ${keyMarks[k] ?? ''}`} onClick={() => press(k)}>{k}</button>)}
              {i === 2 && <button className="key wide" onClick={() => press('DEL')}>⌫</button>}
            </div>
          ))}
        </div>
      )}
      {over && (
        <DailyResult game="surname" day={day} won={won} score={won ? MAX + 1 - state.guesses.length : 0} guesses={state.guesses.length}
          headline={won ? 'Name on the back!' : 'Unlucky'}
          answer={<div className="row center gap"><PlayerPhoto player={answerPlayer} size={56} /><b>{answerPlayer.name}</b></div>} shareText={share} />
      )}
    </DailyShell>
  );
}
