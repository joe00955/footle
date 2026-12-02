import { useMemo } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Crest } from '../../components/Media';
import { ClubSearch } from '../../components/UI';
import { CLUBS, CLUB_BY_ID } from '../../data/clubs';
import type { Club } from '../../data/types';
import { dailyRng } from '../../lib/daily';
import { IMAGES } from '../../lib/images';
import { pick } from '../../lib/rng';
import { sfx } from '../../lib/sound';

const MAX = 6;
// Zoom and blur per stage: starts as a blurry close-up, ends fully visible.
const STAGES = [{ z: 4.2, b: 10 }, { z: 3.2, b: 7 }, { z: 2.4, b: 4 }, { z: 1.7, b: 2 }, { z: 1.25, b: 1 }, { z: 1, b: 0 }];

export default function Badge() {
  const { day, state, setState } = useDaily<{ guesses: string[] }>('badge', { guesses: [] });
  // Only clubs with a real crest image make sense here (a generated badge would show the initials).
  const candidates = useMemo(() => CLUBS.filter((c) => IMAGES.clubs[c.id] && c.capacity), []);
  const answer = useMemo(() => (candidates.length ? pick(dailyRng('badge', day), candidates) : CLUBS[0]), [candidates, day]);
  const won = state.guesses.includes(answer.id);
  const over = won || state.guesses.length >= MAX;
  const stage = over ? STAGES[STAGES.length - 1] : STAGES[Math.min(state.guesses.length, STAGES.length - 1)];
  const seed = dailyRng('badge-focus', day);
  const ox = 25 + seed() * 50, oy = 25 + seed() * 50;

  const guess = (c: Club) => {
    if (over || state.guesses.includes(c.id)) return;
    setState({ guesses: [...state.guesses, c.id] });
    (c.id === answer.id ? sfx.good : sfx.bad)();
  };
  const share = [`${shareHeader('Badge', day)} ${won ? state.guesses.length : 'X'}/${MAX}`, state.guesses.map((g) => (g === answer.id ? '🟩' : '🟥')).join(''), location.origin].join('\n');

  if (!candidates.length) {
    return <DailyShell game="badge" day={day} help={<p>Name the club from its crest.</p>}><p className="panel">Crest images haven’t been downloaded yet. Run <code>npm run images</code>.</p></DailyShell>;
  }

  return (
    <DailyShell game="badge" day={day} help={<>
      <p>Name the club from a zoomed-in, blurred crest. Every wrong guess zooms out and sharpens it.</p>
      <ul><li>{MAX} guesses.</li><li>Hint after 3 misses: the club’s country.</li></ul>
    </>}>
      <div className="reveal-box">
        <div style={{ width: '100%', height: '100%', transform: `scale(${stage.z})`, transformOrigin: `${ox}% ${oy}%`, filter: `blur(${stage.b}px)`, transition: 'all .5s' }}>
          <Crest clubId={answer.id} size={360} style={{ width: '100%', height: '100%' }} />
        </div>
      </div>
      {state.guesses.length >= 3 && !over && <p className="center small muted">Hint: {answer.country}</p>}
      <div className="guess-list">{state.guesses.map((g) => <span key={g} className={`guess-chip ${g === answer.id ? '' : 'wrong'}`}><Crest clubId={g} size={22} />{CLUB_BY_ID[g].name}</span>)}</div>
      {!over && <ClubSearch onPick={guess} placeholder={`Guess ${state.guesses.length + 1} of ${MAX}…`} />}
      {over && <DailyResult game="badge" day={day} won={won} score={won ? MAX + 1 - state.guesses.length : 0} guesses={state.guesses.length}
        headline={won ? 'Badge kisser!' : 'Not recognised'} answer={<b>{answer.name}</b>} shareText={share} />}
    </DailyShell>
  );
}
