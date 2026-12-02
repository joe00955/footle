import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { gameById } from '../games/registry';
import { activeDay, formatDay, todayNumber } from '../lib/daily';
import { useSettings } from '../lib/settings';
import { sfx } from '../lib/sound';
import { recordResult, usePersistent } from '../lib/storage';
import { Countdown, Modal, ShareButton, Spoiler, StatsBlock } from './UI';

/** Per-day persisted state for a daily game. */
export function useDaily<T>(game: string, initial: T) {
  const { search } = useLocation();
  const day = activeDay(search);
  const [state, setState] = usePersistent<T>(`daily:${game}:${day}`, initial);
  return { day, isToday: day === todayNumber(), state, setState };
}

export function DailyShell({ game, day, help, children }: { game: string; day: number; help: ReactNode; children: ReactNode }) {
  const meta = gameById(game)!;
  const [showHelp, setShowHelp] = useState(false);
  const [showStats, setShowStats] = useState(false);
  useEffect(() => {
    const k = `seenhelp:${game}`;
    try { if (!localStorage.getItem(k)) { setShowHelp(true); localStorage.setItem(k, '1'); } } catch { /* ignore */ }
  }, [game]);
  return (
    <div className="game" style={{ ['--accent' as string]: meta.accent }}>
      <header className="game-head">
        <Link to="/" className="icon-btn" aria-label="Back to games">←</Link>
        <div className="grow">
          <h1>{meta.emoji} {meta.name}</h1>
          <div className="muted small">#{day} · {formatDay(day)}{day !== todayNumber() && <> · <Link to="/archive">archive</Link></>}</div>
        </div>
        <button className="icon-btn" onClick={() => setShowStats(true)} aria-label="Stats">📊</button>
        <button className="icon-btn" onClick={() => setShowHelp(true)} aria-label="How to play">?</button>
      </header>
      {children}
      <Modal open={showHelp} onClose={() => setShowHelp(false)} title={`How to play ${meta.name}`}>
        <div className="help">{help}</div>
        <button className="btn primary" onClick={() => setShowHelp(false)}>Let’s go</button>
      </Modal>
      <Modal open={showStats} onClose={() => setShowStats(false)} title="Your stats">
        <StatsBlock game={game} today={todayNumber()} maxGuesses={meta.maxGuesses} />
      </Modal>
    </div>
  );
}

/** Shown when a daily game finishes. Records the result once. */
export function DailyResult({ game, day, won, score, guesses, headline, answer, shareText, extra }: {
  game: string; day: number; won: boolean; score: number; guesses: number;
  headline: string; answer?: ReactNode; shareText: string; extra?: ReactNode;
}) {
  const meta = gameById(game)!;
  const { settings } = useSettings();
  useEffect(() => {
    recordResult(game, day, { won, score, guesses });
  }, [game, day, won, score, guesses]);
  useEffect(() => { (won ? sfx.fanfare : sfx.sad)(); }, [won]);
  return (
    <section className={`result ${won ? 'win' : 'lose'}`}>
      <h2 className="neon">{headline}</h2>
      {answer && <div className="answer"><Spoiler hidden={settings.hideSpoilers}>{answer}</Spoiler></div>}
      {extra}
      <div className="row center gap">
        <ShareButton text={shareText} />
        <Link className="btn" to="/">More games</Link>
      </div>
      {day === todayNumber() && <p className="muted small center">Next {meta.name} in <Countdown /></p>}
      <StatsBlock game={game} today={todayNumber()} maxGuesses={meta.maxGuesses} />
    </section>
  );
}

export const shareHeader = (name: string, day: number) => `FOOTLE · ${name} #${day}`;
