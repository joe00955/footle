import { useMemo } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Crest, StadiumPhoto } from '../../components/Media';
import { ClubSearch } from '../../components/UI';
import { CLUBS, CLUB_BY_ID } from '../../data/clubs';
import { country } from '../../data/countries';
import type { Club } from '../../data/types';
import { dailyRng } from '../../lib/daily';
import { IMAGES } from '../../lib/images';
import { pick } from '../../lib/rng';
import { sfx } from '../../lib/sound';

const MAX = 6;
const PIXEL = [28, 18, 11, 6, 3, 0]; // blur in px per stage

export default function Ground() {
  const { day, state, setState } = useDaily<{ guesses: string[] }>('ground', { guesses: [] });
  // Shared grounds (San Siro, Olimpico, Ferraris) accept either club.
  const candidates = useMemo(() => {
    const seen = new Set<string>();
    return CLUBS.filter((c) => IMAGES.stadiums[c.id] && c.stadium && !seen.has(c.stadium) && seen.add(c.stadium));
  }, []);
  const answer = useMemo(() => (candidates.length ? pick(dailyRng('ground', day), candidates) : CLUBS[0]), [candidates, day]);
  const isRight = (id: string) => CLUB_BY_ID[id].stadium === answer.stadium;
  const won = state.guesses.some(isRight);
  const over = won || state.guesses.length >= MAX;
  const blur = over ? 0 : PIXEL[Math.min(state.guesses.length, PIXEL.length - 1)];

  const guess = (c: Club) => {
    if (over || state.guesses.includes(c.id)) return;
    setState({ guesses: [...state.guesses, c.id] });
    (isRight(c.id) ? sfx.good : sfx.bad)();
  };
  const share = [`${shareHeader('Ground', day)} ${won ? state.guesses.length : 'X'}/${MAX}`, state.guesses.map((g) => (isRight(g) ? '🟩' : '🟥')).join(''), location.origin].join('\n');

  if (!candidates.length) {
    return <DailyShell game="ground" day={day} help={<p>Name the club from its stadium.</p>}><p className="panel">Stadium photos haven’t been downloaded yet. Run <code>npm run images</code>.</p></DailyShell>;
  }

  return (
    <DailyShell game="ground" day={day} help={<>
      <p>Whose stadium is this? Name the club that plays there. Each wrong guess sharpens the photo.</p>
      <ul><li>{MAX} guesses. After 2 misses you get the country, after 4 the capacity.</li><li>Shared grounds accept either club.</li></ul>
    </>}>
      <div className="reveal-box photo">
        <StadiumPhoto clubId={answer.id} style={{ width: '100%', height: '100%', filter: `blur(${blur}px) saturate(1.2)`, transform: `scale(${1 + blur / 60})`, transition: 'all .6s' }} />
      </div>
      {!over && (
        <p className="center small muted">
          {state.guesses.length >= 2 && <>Country: {country(answer.country).flag} {country(answer.country).name}</>}
          {state.guesses.length >= 4 && <> · Capacity: {answer.capacity?.toLocaleString()}</>}
        </p>
      )}
      <div className="guess-list">{state.guesses.map((g) => <span key={g} className={`guess-chip ${isRight(g) ? '' : 'wrong'}`}><Crest clubId={g} size={22} />{CLUB_BY_ID[g].name}</span>)}</div>
      {!over && <ClubSearch onPick={guess} pool={CLUBS.filter((c) => c.stadium)} placeholder={`Guess ${state.guesses.length + 1} of ${MAX}…`} />}
      {over && <DailyResult game="ground" day={day} won={won} score={won ? MAX + 1 - state.guesses.length : 0} guesses={state.guesses.length}
        headline={won ? 'Home ground!' : 'Lost on the way'} answer={<><b>{answer.stadium}</b><div className="muted small">{answer.name} · {answer.city} · {answer.capacity?.toLocaleString()} seats</div></>} shareText={share} />}
    </DailyShell>
  );
}
