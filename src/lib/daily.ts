import { rngFrom, type Rng } from './rng';

/** Puzzle #1 is on this date. Puzzles change at local midnight. */
export const LAUNCH = new Date(2026, 11, 1); // 1 Dec 2026

const MS_DAY = 86_400_000;
const localMidnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function todayNumber(now = new Date()): number {
  return Math.round((localMidnight(now).getTime() - LAUNCH.getTime()) / MS_DAY) + 1;
}

export function dateOf(day: number): Date {
  return new Date(LAUNCH.getFullYear(), LAUNCH.getMonth(), LAUNCH.getDate() + day - 1);
}

export function formatDay(day: number): string {
  return dateOf(day).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

/** The day being played: ?day=N from the archive (only past days), otherwise today. */
export function activeDay(search: string): number {
  const today = todayNumber();
  const n = Number(new URLSearchParams(search).get('day'));
  return Number.isInteger(n) && n >= 1 && n <= today ? n : today;
}

export const dailyRng = (game: string, day: number): Rng => rngFrom(`footle:${game}:${day}`);

/** Pick an index into a hand-written list so consecutive days don't repeat until the list is exhausted. */
export function rotate(game: string, day: number, length: number): number {
  const cycle = Math.floor((day - 1) / length);
  const order = [...Array(length).keys()];
  const rng = rngFrom(`footle:${game}:cycle${cycle}`);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order[(day - 1) % length];
}

export function msUntilTomorrow(now = new Date()): number {
  return localMidnight(now).getTime() + MS_DAY - now.getTime();
}
