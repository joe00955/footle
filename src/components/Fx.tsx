import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../lib/sound';

const KIT = ['#e03127', '#1f5bd6', '#f0b400', '#1f8a4c', '#f06a1a', '#6a3fd0', '#fffaf0'];
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Ticker-tape burst from the bottom corners (or a point). Self-cleaning canvas. */
export function celebrate(opts: { count?: number; colors?: string[]; from?: 'sides' | 'top' } = {}) {
  if (typeof document === 'undefined' || reduced()) return;
  const c = document.createElement('canvas');
  c.className = 'confetti';
  const dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight;
  c.width = W * dpr; c.height = H * dpr;
  document.body.appendChild(c);
  const ctx = c.getContext('2d')!;
  ctx.scale(dpr, dpr);
  const colors = opts.colors ?? KIT;
  const n = opts.count ?? 140;
  const bits = Array.from({ length: n }, (_, i) => {
    const side = opts.from === 'top' ? 0 : i % 2 ? 1 : -1;
    return {
      x: opts.from === 'top' ? Math.random() * W : side < 0 ? -10 : W + 10,
      y: opts.from === 'top' ? -20 - Math.random() * H * 0.4 : H * (0.55 + Math.random() * 0.3),
      vx: opts.from === 'top' ? (Math.random() - 0.5) * 2 : -side * (4 + Math.random() * 7),
      vy: opts.from === 'top' ? 1 + Math.random() * 2 : -(9 + Math.random() * 8),
      w: 6 + Math.random() * 6, h: 10 + Math.random() * 10,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
      flip: Math.random() * Math.PI, vf: 0.08 + Math.random() * 0.15,
      color: colors[i % colors.length],
    };
  });
  const start = performance.now();
  const frame = (t: number) => {
    const age = t - start;
    ctx.clearRect(0, 0, W, H);
    for (const b of bits) {
      b.vy += 0.28; b.vx *= 0.985; b.vy = Math.min(b.vy, 4.5 + Math.sin(b.flip) * 1.5);
      b.x += b.vx + Math.sin(b.flip) * 0.8; b.y += b.vy; b.r += b.vr; b.flip += b.vf;
      ctx.save();
      ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.scale(1, Math.cos(b.flip));
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 2600) / 900);
      ctx.fillStyle = b.color; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.strokeStyle = 'rgba(22,24,29,0.6)'; ctx.lineWidth = 1; ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    }
    if (age < 3500) requestAnimationFrame(frame); else c.remove();
  };
  requestAnimationFrame(frame);
}

/** Kit colours lifted so they read on the dark green pitch panels. */
const ON_PITCH: Record<string, string> = { '#e03127': '#ff6b5f', '#1f5bd6': '#a9c6ff', '#1f8a4c': '#bdf0cb', '#f0b400': '#ffd23f', '#df4a85': '#ffa3c7', '#6a3fd0': '#cdb8ff', '#16181d': '#fffaf0', '#8a8577': '#e6dfcc', '#f06a1a': '#ffb07a' };

/** Referee's stamp that slams onto the page. */
export function Stamp({ children, color, size = 1.6, sound = true, onPitch = true }: { children: ReactNode; color?: string; size?: number; sound?: boolean; onPitch?: boolean }) {
  if (color && onPitch) color = ON_PITCH[color.toLowerCase()] ?? color;
  useEffect(() => { if (sound) { const t = setTimeout(sfx.stamp, 260); return () => clearTimeout(t); } }, [sound]);
  return <span className="stamp" style={{ ['--stamp' as string]: color, fontSize: `${size}em` }}>{children}</span>;
}

/** One split-flap character. Flips (with a clack) whenever `value` changes. */
export function Flap({ value, quiet }: { value: string | number; quiet?: boolean }) {
  const v = String(value);
  const [shown, setShown] = useState(v);
  const [prev, setPrev] = useState(v);
  const [n, setN] = useState(0);
  if (v !== shown) { setPrev(shown); setShown(v); setN((x) => x + 1); }
  useEffect(() => { if (n && !quiet) sfx.flap(); }, [n, quiet]);
  const flipping = n > 0 && prev !== shown;
  return (
    <span className="flap" aria-label={shown}>
      <span className="half top"><span>{shown}</span></span>
      <span className="half bottom"><span>{flipping ? prev : shown}</span></span>
      {flipping && <span key={`f${n}`} className="fold"><span>{prev}</span></span>}
      {flipping && <span key={`u${n}`} className="unfold" onAnimationEnd={() => setPrev(shown)}><span>{shown}</span></span>}
    </span>
  );
}

/** Stadium scoreboard with split-flap digits. */
export function Scoreboard({ home, away, hs, as, homeBadge, awayBadge, note }: {
  home: ReactNode; away: ReactNode; hs: number | string; as: number | string; homeBadge?: ReactNode; awayBadge?: ReactNode; note?: ReactNode;
}) {
  return (
    <div className="scoreboard-wrap">
      <div className="scoreboard">
        <div className="sb-team">{homeBadge}<span>{home}</span></div>
        <div className="sb-digits">
          {String(hs).split('').map((d, i) => <Flap key={`h${i}`} value={d} />)}
          <span className="sb-dash">–</span>
          {String(as).split('').map((d, i) => <Flap key={`a${i}`} value={d} />)}
        </div>
        <div className="sb-team">{awayBadge}<span>{away}</span></div>
      </div>
      {note && <div className="sb-note">{note}</div>}
    </div>
  );
}

/** Counts up from 0 to `to` over `ms`, ticking flaps if wanted. */
export function useCountUp(to: number, ms = 900, run = true) {
  const [v, setV] = useState(run ? 0 : to);
  const raf = useRef(0);
  useEffect(() => {
    if (!run) { setV(to); return; }
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [to, ms, run]);
  return v;
}
