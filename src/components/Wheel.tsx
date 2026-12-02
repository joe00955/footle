import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sound';
import { Ball } from './Brand';

const R = 190, HUB = 42, C = 200;

/** Splits a label into at most two lines of roughly equal length. */
function lines(s: string, max = 17): string[] {
  if (s.length <= max) return [s];
  const words = s.split(' ');
  let best: [string, string] = [s, ''], score = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const sc = Math.max(a.length, b.length);
    if (sc < score) { score = sc; best = [a, b]; }
  }
  return best.map((l) => (l.length > max + 3 ? l.slice(0, max + 2) + '…' : l)).filter(Boolean);
}

const pt = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};

/** Rotation (deg) of the wheel, a spin() that eases to land on segment `target`, and the pointer deflection. */
export function useWheel(segments: number) {
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const rotRef = useRef(0);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const spin = (target: number, jitter: number, onDone: () => void, ms = 4600) => {
    const seg = 360 / segments;
    const from = rotRef.current;
    // Wheel rotated by θ clockwise puts wheel-angle (360 - θ) under the pointer.
    const want = 360 - (target * seg + seg / 2 + jitter * seg * 0.35);
    const base = from - (((from % 360) + 360) % 360);
    const to = base + 360 * 6 + ((want % 360) + 360) % 360;
    const t0 = performance.now();
    let lastPeg = Math.floor(from / seg);
    setSpinning(true);
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      const e = 1 - (1 - p) ** 4; // ease-out: fast start, long creeping finish
      const r = from + (to - from) * e;
      rotRef.current = r;
      setRot(r);
      const peg = Math.floor(r / seg);
      if (peg !== lastPeg) { lastPeg = peg; sfx.tick(); }
      if (p < 1) raf.current = requestAnimationFrame(step);
      else { setSpinning(false); onDone(); }
    };
    sfx.whoosh();
    raf.current = requestAnimationFrame(step);
  };

  const seg = 360 / segments;
  const phase = ((rot % seg) + seg) % seg;
  // A peg has just passed under the pointer when phase is small, so the flapper is pushed sideways.
  const pointer = spinning && phase < seg * 0.3 ? -(1 - phase / (seg * 0.3)) * 26 : 0;
  return { rot, spin, spinning, pointer };
}

export function Wheel({ labels, colors, rot, pointer, highlight }: { labels: string[]; colors: string[]; rot: number; pointer: number; highlight?: number }) {
  const n = labels.length;
  const seg = 360 / n;
  return (
    <div className="wheel-wrap">
      <svg className="wheel-pointer" viewBox="0 0 34 46" style={{ transform: `rotate(${pointer}deg)` }} aria-hidden="true">
        <path d="M17 44 L4 12 A13 13 0 1 1 30 12 Z" fill="#e03127" stroke="#16181d" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="17" cy="13" r="4.5" fill="#fffaf0" stroke="#16181d" strokeWidth="2" />
      </svg>
      <svg className="wheel-svg" viewBox="0 0 400 400" role="img" aria-label="Rule wheel">
        <circle cx={C} cy={C} r={R + 8} fill="#16181d" />
        <g style={{ transform: `rotate(${rot}deg)`, transformOrigin: '200px 200px' }}>
          {labels.map((label, i) => {
            const [x1, y1] = pt(i * seg, R), [x2, y2] = pt((i + 1) * seg, R);
            const mid = i * seg + seg / 2;
            const ls = lines(label);
            const hi = highlight === i;
            return (
              <g key={i}>
                <path d={`M${C} ${C} L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z`} fill={colors[i % colors.length]} stroke="#16181d" strokeWidth="3" className={hi ? 'wheel-hit' : ''} />
                <g transform={`rotate(${mid - 90} ${C} ${C})`}>
                  {ls.map((l, k) => (
                    <text key={k} x={C + HUB + 14} y={C + (k - (ls.length - 1) / 2) * 15 + 5} fill="#fffdf5" stroke="#16181d" strokeWidth="3" paintOrder="stroke"
                      style={{ font: '800 14px var(--display)', textTransform: 'uppercase', letterSpacing: '0.02em' }}>{l}</text>
                  ))}
                </g>
              </g>
            );
          })}
          {labels.map((_, i) => { const [x, y] = pt(i * seg, R - 2); return <circle key={`p${i}`} cx={x} cy={y} r="5.5" fill="#f0b400" stroke="#16181d" strokeWidth="2.5" />; })}
        </g>
        <circle cx={C} cy={C} r={R} fill="none" stroke="#16181d" strokeWidth="4" />
      </svg>
      <div className="wheel-hub"><Ball /></div>
    </div>
  );
}
