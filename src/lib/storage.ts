import { useCallback, useEffect, useState } from 'react';

const PREFIX = 'footle:v1:';

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* storage blocked */ }
}

/** useState that persists to localStorage under `key`, re-reading when the key changes. */
export function usePersistent<T>(key: string, initial: T): [T, (v: T | ((prev: T) => T)) => void] {
  const [state, setState] = useState<T>(() => load(key, initial));
  const [loadedKey, setLoadedKey] = useState(key);
  if (loadedKey !== key) {
    setLoadedKey(key);
    setState(load(key, initial));
  }
  const set = useCallback((v: T | ((prev: T) => T)) => {
    setState((prev) => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v;
      save(key, next);
      return next;
    });
  }, [key]);
  return [state, set];
}

// ── Daily stats & streaks ──
export interface DayResult { won: boolean; score: number; guesses: number }
export interface GameStats { results: Record<number, DayResult> }

export function getStats(game: string): GameStats {
  return load<GameStats>(`stats:${game}`, { results: {} });
}

export function recordResult(game: string, day: number, r: DayResult) {
  const s = getStats(game);
  if (s.results[day]) return; // first finish counts
  s.results[day] = r;
  save(`stats:${game}`, s);
  window.dispatchEvent(new CustomEvent('footle:stats'));
}

export function summarise(game: string, today: number) {
  const { results } = getStats(game);
  const days = Object.keys(results).map(Number).sort((a, b) => a - b);
  const played = days.length;
  const won = days.filter((d) => results[d].won).length;
  // Current streak: consecutive won days ending today or yesterday.
  let streak = 0;
  for (let d = results[today] ? today : today - 1; results[d]?.won; d--) streak++;
  let best = 0, run = 0, prev = -1;
  for (const d of days) {
    if (results[d].won && d === prev + 1) run++;
    else run = results[d].won ? 1 : 0;
    best = Math.max(best, run);
    prev = d;
  }
  const dist: Record<number, number> = {};
  for (const d of days) if (results[d].won) dist[results[d].guesses] = (dist[results[d].guesses] ?? 0) + 1;
  return { played, won, winPct: played ? Math.round((won / played) * 100) : 0, streak, best, dist };
}

export function useStatsVersion() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const on = () => setV((x) => x + 1);
    window.addEventListener('footle:stats', on);
    return () => window.removeEventListener('footle:stats', on);
  }, []);
  return v;
}
