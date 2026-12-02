import { useMemo } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { QUIZ } from '../../data/puzzles';
import { dailyRng } from '../../lib/daily';
import { shuffle } from '../../lib/rng';
import { sfx } from '../../lib/sound';

const N = 5;

export default function MiniQuiz() {
  const { day, state, setState } = useDaily<{ picks: string[] }>('quiz', { picks: [] });
  const qs = useMemo(() => {
    // Rotate through the bank 5 at a time, in a shuffled order that's fixed per cycle.
    const per = Math.floor(QUIZ.length / N);
    const cycle = Math.floor((day - 1) / per);
    const order = shuffle(dailyRng('quiz-cycle', cycle), QUIZ.map((_, i) => i));
    const start = ((day - 1) % per) * N;
    const rng = dailyRng('quiz-opts', day);
    return order.slice(start, start + N).map((i) => {
      const [q, right, ...wrong] = QUIZ[i];
      return { q, right, opts: shuffle(rng, [right, ...wrong]) };
    });
  }, [day]);

  const i = state.picks.length;
  const over = i >= N;
  const score = state.picks.filter((p, k) => p === qs[k].right).length;
  const last = i > 0 ? { pick: state.picks[i - 1], q: qs[i - 1] } : null;

  const choose = (opt: string) => {
    if (over) return;
    (opt === qs[i].right ? sfx.good : sfx.bad)();
    setState({ picks: [...state.picks, opt] });
  };

  const share = [`${shareHeader('Mini Quiz', day)} ${score}/${N}`, state.picks.map((p, k) => (p === qs[k].right ? '🟩' : '🟥')).join(''), location.origin].join('\n');

  return (
    <DailyShell game="quiz" day={day} help={<p>Five multiple-choice questions. One shot at each. No googling!</p>}>
      <div className="dots">{qs.map((q, k) => <i key={k} style={k < i ? { background: state.picks[k] === q.right ? 'var(--good)' : 'var(--red)', boxShadow: 'none' } : k === i ? undefined : { background: 'var(--bad)', boxShadow: 'none' }} />)}</div>
      {last && !over && (
        <p className="center small">{last.pick === last.q.right ? '✓ Correct!' : <>✗ It was <b>{last.q.right}</b></>}</p>
      )}
      {!over && (
        <>
          <div className="quiz-q">Q{i + 1}. {qs[i].q}</div>
          <div className="quiz-opts">{qs[i].opts.map((o) => <button key={o} className="quiz-opt" onClick={() => choose(o)}>{o}</button>)}</div>
        </>
      )}
      {over && (
        <DailyResult game="quiz" day={day} won={score >= 3} score={score} guesses={N - score + 1}
          headline={score === N ? 'Full marks!' : `${score}/${N}`} shareText={share}
          extra={<div className="quiz-opts" style={{ textAlign: 'left', margin: '12px 0' }}>{qs.map((q, k) => (
            <div key={k} className="panel small"><b>{q.q}</b><br />{state.picks[k] === q.right ? '✓' : '✗'} {q.right}</div>
          ))}</div>} />
      )}
    </DailyShell>
  );
}
