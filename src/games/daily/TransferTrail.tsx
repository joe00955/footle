import { useMemo } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Crest, Flag, PlayerPhoto } from '../../components/Media';
import { PlayerSearch } from '../../components/UI';
import { CLUB_BY_ID } from '../../data/clubs';
import { country } from '../../data/countries';
import { PLAYER_BY_ID, NOTABLE_PLAYERS } from '../../data/players';
import type { Player } from '../../data/types';
import { dailyRng } from '../../lib/daily';
import { pick } from '../../lib/rng';
import { sfx } from '../../lib/sound';

const MAX = 6;

export default function TransferTrail() {
  const { day, state, setState } = useDaily<{ guesses: string[] }>('trail', { guesses: [] });
  const answer = useMemo(() => {
    const ok = NOTABLE_PLAYERS.filter((p) => p.career.filter((s) => !s.loan).length >= 4 && p.rating >= 72);
    return pick(dailyRng('trail', day), ok);
  }, [day]);
  const spells = answer.career;
  const guesses = state.guesses.map((id) => PLAYER_BY_ID[id]);
  const won = guesses.some((g) => g?.id === answer.id);
  const over = won || guesses.length >= MAX;
  // Reveal 2 clubs to start, then 1 more per wrong guess. Once all clubs are out, extra hints.
  const shown = over ? spells.length : Math.min(spells.length, 2 + guesses.length);
  const extraHints = over ? 2 : Math.max(0, 2 + guesses.length - spells.length);

  const guess = (p: Player) => {
    if (over) return;
    setState({ guesses: [...state.guesses, p.id] });
    (p.id === answer.id ? sfx.good : sfx.bad)();
  };

  const yrs = (s: typeof spells[number]) => `${s.from}${s.to === s.from ? '' : `–${s.to === null ? 'now' : String(s.to).slice(2)}`}`;
  const share = [`${shareHeader('Transfer Trail', day)} ${won ? guesses.length : 'X'}/${MAX}`, guesses.map((g) => (g.id === answer.id ? '🟩' : '🟥')).join('') + '⬜'.repeat(MAX - guesses.length), location.origin].join('\n');

  return (
    <DailyShell game="trail" day={day} help={<>
      <p>Here is a player’s career, club by club. Name the player in <b>{MAX}</b> guesses.</p>
      <ul><li>You start with two clubs. Each wrong guess reveals the next move.</li><li>“Loan” spells are marked.</li><li>Run out of clubs and you get bonus hints: nationality, then position.</li></ul>
    </>}>
      <div className="trail">
        {spells.map((s, i) => i < shown ? (
          <div className="trail-step" key={i}>
            <span className="trail-years">{yrs(s)}</span>
            <Crest clubId={s.club} size={36} />
            <b className="grow">{CLUB_BY_ID[s.club].name}</b>
            {s.loan && <span className="pill">Loan</span>}
          </div>
        ) : <div className="trail-step locked" key={i}>🔒 Next club</div>)}
        {extraHints >= 1 && <div className="trail-step"><span className="trail-years">Nation</span><Flag code={answer.nat} withName /></div>}
        {extraHints >= 2 && <div className="trail-step"><span className="trail-years">Position</span><b>{answer.pos}</b><span className="muted">· born {answer.born}</span></div>}
      </div>
      <div className="guess-list">
        {guesses.map((g) => <span key={g.id} className={`guess-chip ${g.id === answer.id ? '' : 'wrong'}`}><PlayerPhoto player={g} size={24} />{g.name}</span>)}
      </div>
      {!over && <PlayerSearch onPick={guess} exclude={state.guesses} placeholder={`Guess ${guesses.length + 1} of ${MAX}…`} />}
      {over && (
        <DailyResult game="trail" day={day} won={won} score={won ? MAX + 1 - guesses.length : 0} guesses={guesses.length}
          headline={won ? 'Deal done!' : 'Deal collapsed'}
          answer={<div className="row center gap"><PlayerPhoto player={answer} size={64} /><div><b>{answer.name}</b><div className="small muted">{country(answer.nat).name}</div></div></div>}
          shareText={share} />
      )}
    </DailyShell>
  );
}
