import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CLUBS } from '../data/clubs';
import { PLAYERS, searchPlayers, slug } from '../data/players';
import type { Club, Player } from '../data/types';
import { msUntilTomorrow } from '../lib/daily';
import { shareText } from '../lib/share';
import { sfx } from '../lib/sound';
import { summarise, useStatsVersion } from '../lib/storage';
import { Crest, Flag, PlayerPhoto } from './Media';

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Autocomplete for players. */
export function PlayerSearch({ onPick, pool = PLAYERS, placeholder = 'Type a player…', disabled, exclude = [] }: {
  onPick: (p: Player) => void; pool?: Player[]; placeholder?: string; disabled?: boolean; exclude?: string[];
}) {
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const results = useMemo(() => searchPlayers(q, pool).filter((p) => !exclude.includes(p.id)), [q, pool, exclude]);
  const choose = (p: Player) => { onPick(p); setQ(''); setHi(0); sfx.click(); };
  return (
    <div className="search">
      <input
        value={q} disabled={disabled} placeholder={placeholder} autoComplete="off" spellCheck={false}
        onChange={(e) => { setQ(e.target.value); setHi(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
          if (e.key === 'Enter' && results[hi]) choose(results[hi]);
        }}
      />
      {results.length > 0 && (
        <ul className="search-results">
          {results.map((p, i) => (
            <li key={p.id} className={i === hi ? 'hi' : ''} onMouseDown={(e) => { e.preventDefault(); choose(p); }}>
              <PlayerPhoto player={p} size={32} />
              <span className="grow">{p.name}</span>
              <Flag code={p.nat} />
              <span className="muted small">{p.pos}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Autocomplete for clubs. */
export function ClubSearch({ onPick, pool = CLUBS, placeholder = 'Type a club…', disabled }: {
  onPick: (c: Club) => void; pool?: Club[]; placeholder?: string; disabled?: boolean;
}) {
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const results = useMemo(() => {
    const n = slug(q);
    if (n.length < 2) return [];
    return pool.filter((c) => slug(c.name).split('-').some((w) => w.startsWith(n)) || slug(c.name).startsWith(n) || slug(c.city).startsWith(n)).slice(0, 8);
  }, [q, pool]);
  const choose = (c: Club) => { onPick(c); setQ(''); setHi(0); sfx.click(); };
  return (
    <div className="search">
      <input value={q} disabled={disabled} placeholder={placeholder} autoComplete="off" spellCheck={false}
        onChange={(e) => { setQ(e.target.value); setHi(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
          if (e.key === 'Enter' && results[hi]) choose(results[hi]);
        }} />
      {results.length > 0 && (
        <ul className="search-results">
          {results.map((c, i) => (
            <li key={c.id} className={i === hi ? 'hi' : ''} onMouseDown={(e) => { e.preventDefault(); choose(c); }}>
              <Crest clubId={c.id} size={28} />
              <span className="grow">{c.name}</span>
              <Flag code={c.country} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Countdown() {
  const [ms, setMs] = useState(msUntilTomorrow());
  useEffect(() => { const t = setInterval(() => setMs(msUntilTomorrow()), 1000); return () => clearInterval(t); }, []);
  const s = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return <span className="mono">{pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}</span>;
}

export function ShareButton({ text, label = 'Share result' }: { text: string; label?: string }) {
  const [msg, setMsg] = useState('');
  return (
    <button className="btn primary" onClick={async () => {
      const r = await shareText(text);
      setMsg(r === 'copied' ? 'Copied!' : r === 'shared' ? 'Shared!' : 'Copy failed');
      setTimeout(() => setMsg(''), 1800);
    }}>{msg || label}</button>
  );
}

export function StatsBlock({ game, today, maxGuesses }: { game: string; today: number; maxGuesses?: number }) {
  useStatsVersion();
  const s = summarise(game, today);
  const top = Math.max(1, ...Object.values(s.dist));
  return (
    <div>
      <div className="stat-row">
        <div><b>{s.played}</b><span>Played</span></div>
        <div><b>{s.winPct}</b><span>Win %</span></div>
        <div><b>{s.streak}</b><span>Streak</span></div>
        <div><b>{s.best}</b><span>Best</span></div>
      </div>
      {maxGuesses && (
        <div className="dist">
          {Array.from({ length: maxGuesses }, (_, i) => i + 1).map((g) => (
            <div key={g} className="dist-row"><span>{g}</span><div className="bar" style={{ width: `${((s.dist[g] ?? 0) / top) * 100}%` }}>{s.dist[g] ?? 0}</div></div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Answer that can be hidden in streamer "hide spoilers" mode. */
export function Spoiler({ hidden, children }: { hidden: boolean; children: ReactNode }) {
  const [show, setShow] = useState(!hidden);
  if (show) return <>{children}</>;
  return <button className="btn ghost" onClick={() => setShow(true)}>👀 Reveal answer</button>;
}

export function useInterval(fn: () => void, ms: number | null) {
  const ref = useRef(fn);
  useEffect(() => { ref.current = fn; });
  useEffect(() => {
    if (ms === null) return;
    const t = setInterval(() => ref.current(), ms);
    return () => clearInterval(t);
  }, [ms]);
}
