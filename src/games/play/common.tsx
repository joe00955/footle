import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { gameById } from '../registry';
import { newRunCode, normaliseRunCode, rngFrom, type Rng } from '../../lib/rng';
import { useSettings } from '../../lib/settings';
import { downloadCard, type CardSpec } from '../../lib/shareCard';
import { shareText } from '../../lib/share';
import { sfx } from '../../lib/sound';
import { useChatVotes } from '../../lib/twitch';
import { Modal } from '../../components/UI';

/** A replayable run: the code lives in the URL (?run=FOOT-XXXX) so links reproduce the same luck. */
export function useRun(game: string) {
  const [params, setParams] = useSearchParams();
  const code = normaliseRunCode(params.get('run') ?? '') ?? '';
  const start = (c?: string) => { sfx.whoosh(); setParams({ run: c ?? newRunCode() }, { replace: false }); };
  const reset = () => setParams({});
  /** A fresh RNG for a named step, so outcomes don't depend on render order. */
  const rng = (step: string | number = 'main'): Rng => rngFrom(`${game}:${code}:${step}`);
  return { code, start, reset, rng };
}

export function PlayShell({ game, help, children }: { game: string; help: ReactNode; children: ReactNode }) {
  const meta = gameById(game)!;
  const [showHelp, setShowHelp] = useState(false);
  return (
    <div className="game" style={{ ['--accent' as string]: meta.accent }}>
      <header className="game-head">
        <Link to="/play" className="icon-btn" aria-label="Back">←</Link>
        <div className="grow"><h1>{meta.emoji} {meta.name}</h1><div className="muted small">{meta.tagline}</div></div>
        <button className="icon-btn" onClick={() => setShowHelp(true)} aria-label="How to play">?</button>
      </header>
      {children}
      <Modal open={showHelp} onClose={() => setShowHelp(false)} title={`How to play ${meta.name}`}>
        <div className="help">{help}</div>
        <p className="small muted">Every run has a code like <b>FOOT-7K2Q</b>. Enter someone’s code to get exactly the same luck and challenge them to beat it.</p>
        <button className="btn primary" onClick={() => setShowHelp(false)}>Got it</button>
      </Modal>
    </div>
  );
}

/** Start screen with "new run" + "enter a code". */
export function StartPanel({ onStart, title, children, cta = 'Start' }: { onStart: (code?: string) => void; title: string; children?: ReactNode; cta?: string }) {
  const [code, setCode] = useState('');
  const valid = normaliseRunCode(code);
  return (
    <div className="stage">
      <h2 className="neon">{title}</h2>
      {children}
      <button className="btn primary big" onClick={() => onStart()}>{cta}</button>
      <div className="code-row">
        <span className="small muted">or replay a code:</span>
        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="FOOT-XXXX" maxLength={9} />
        <button className="btn" disabled={!valid} onClick={() => valid && onStart(valid)}>Load</button>
      </div>
    </div>
  );
}

export function RunBar({ code, onNew, card, text }: { code: string; onNew: () => void; card?: CardSpec; text?: string }) {
  const [msg, setMsg] = useState('');
  const link = `${location.origin}${location.pathname}?run=${code}`;
  return (
    <div className="code-row">
      <span className="code-badge" title="Run code">{code}</span>
      <button className="btn" onClick={async () => { const r = await shareText(`${text ? text + '\n' : ''}Can you beat my run? ${link}`); setMsg(r === 'failed' ? '' : 'Copied!'); setTimeout(() => setMsg(''), 1500); }}>{msg || '🔗 Challenge link'}</button>
      {card && <button className="btn" onClick={() => downloadCard({ ...card, code })}>📱 9:16 card</button>}
      <button className="btn primary" onClick={onNew}>🎲 New run</button>
    </div>
  );
}

/** Reveals items one by one with a delay; `skip` shows everything. */
export function useReveal(total: number, ms: number, key: string, onStep?: (i: number) => void) {
  const [n, setN] = useState(0);
  const [lastKey, setLastKey] = useState(key);
  if (lastKey !== key) { setLastKey(key); setN(0); }
  const step = useRef(onStep);
  useEffect(() => { step.current = onStep; });
  useEffect(() => {
    if (n >= total) return;
    const t = setTimeout(() => { setN((x) => x + 1); step.current?.(n); }, n === 0 ? 400 : ms);
    return () => clearTimeout(t);
  }, [n, total, ms]);
  return { shown: n, done: n >= total, skip: () => setN(total) };
}

export interface Option { label: ReactNode; desc?: ReactNode; disabled?: boolean }

/**
 * Multiple-choice prompt with optional countdown and Twitch chat voting.
 * `qid` identifies the question; changing it resets the timer and votes.
 * When the timer ends: chat's top pick (if any votes), else `defaultPick`, else random.
 */
export function Choices({ qid, options, onPick, seconds, chatEnabled = true, defaultPick }: {
  qid: string | number; options: Option[]; onPick: (i: number) => void; seconds?: number; chatEnabled?: boolean; defaultPick?: number;
}) {
  const { settings } = useSettings();
  const [chatOn, setChatOn] = useState(false);
  const useChat = chatEnabled && chatOn && !!settings.twitchChannel;
  const { status, counts, total, leader, reset } = useChatVotes(settings.twitchChannel, options.length, useChat);
  const [deadline, setDeadline] = useState(() => Date.now() + (seconds ?? 0) * 1000);
  const [now, setNow] = useState(() => Date.now());
  const done = useRef(false);
  const lastTick = useRef(99);
  const pickRef = useRef(onPick);
  useEffect(() => { pickRef.current = onPick; });

  useEffect(() => {
    done.current = false;
    lastTick.current = 99;
    setDeadline(Date.now() + (seconds ?? 0) * 1000);
    setNow(Date.now());
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qid]);

  useEffect(() => {
    if (!seconds) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [seconds]);

  const left = seconds ? Math.max(0, (deadline - now) / 1000) : 0;
  const choose = (i: number) => { if (done.current) return; done.current = true; sfx.click(); pickRef.current(i); };

  useEffect(() => {
    if (!seconds || done.current) return;
    const whole = Math.ceil(left);
    if (whole <= 3 && whole < lastTick.current && whole > 0) { lastTick.current = whole; sfx.flip(); }
    if (left <= 0) {
      const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
      choose(useChat && leader >= 0 ? leader : defaultPick ?? enabled[Math.floor(Math.random() * enabled.length)]);
    }
  });

  return (
    <div>
      {seconds ? <div className="timer"><div style={{ width: `${(left / seconds) * 100}%` }} /></div> : null}
      <div className="choice-grid">
        {options.map((o, i) => (
          <button key={i} className={`choice ${useChat && leader === i ? 'lead' : ''}`} disabled={o.disabled} onClick={() => choose(i)}>
            <span className="num">{i + 1}</span>
            <b>{o.label}</b>
            {o.desc && <div className="small muted">{o.desc}</div>}
            {useChat && <><div className="votes" style={{ width: `${total ? (counts[i] / total) * 100 : 0}%` }} /><div className="small">{counts[i]} vote{counts[i] === 1 ? '' : 's'}</div></>}
          </button>
        ))}
      </div>
      {chatEnabled && settings.twitchChannel && (
        <p className="chat-status">
          <label><input type="checkbox" checked={chatOn} onChange={(e) => setChatOn(e.target.checked)} /> Let Twitch chat vote (#{settings.twitchChannel})</label>
          {useChat && <> · <b className={status === 'live' ? 'live' : ''}>{status}</b> · chat types 1–{options.length}</>}
        </p>
      )}
      {chatEnabled && !settings.twitchChannel && <p className="chat-status">Streaming? Add your Twitch channel in <Link to="/settings">Settings</Link> and chat can vote.</p>}
    </div>
  );
}
