/** Deterministic RNG so everyone gets the same daily puzzle and runs can be replayed from a code. */
export type Rng = () => number;

export function hashString(s: string): number {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rngFrom = (key: string): Rng => mulberry32(hashString(key));

export const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
export const int = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
export const chance = (rng: Rng, p: number) => rng() < p;

export function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function weighted<T>(rng: Rng, items: readonly [T, number][]): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [it, w] of items) { if ((r -= w) <= 0) return it; }
  return items[items.length - 1][0];
}

// Run codes like FOOT-7K2Q — readable, no 0/O/1/I confusion.
const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export function newRunCode(): string {
  let s = '';
  for (let i = 0; i < 4; i++) s += ALPHA[Math.floor(Math.random() * ALPHA.length)];
  return `FOOT-${s}`;
}
export function normaliseRunCode(input: string): string | null {
  const c = input.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const body = c.startsWith('FOOT') ? c.slice(4) : c;
  return /^[2-9A-HJ-NP-Z]{4}$/.test(body) ? `FOOT-${body}` : null;
}
