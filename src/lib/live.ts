import { useEffect, useState } from 'react';
import type { LiveData } from './liveTypes';

export type { LiveData, LiveLeague, LiveMatch, LiveRow, LiveScorer } from './liveTypes';

/**
 * Loads the daily snapshot once per page load. Vercel cron jobs refresh it once a day
 * (see api/_lib/snapshot.ts), so visitors never call API-Football themselves.
 */
let cache: Promise<LiveData | null> | null = null;

async function getJson(url: string): Promise<LiveData | null> {
  try {
    const r = await fetch(url);
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return null;
    const d = (await r.json()) as LiveData | null;
    return d && Array.isArray(d.leagues) ? d : null;
  } catch {
    return null;
  }
}

export function loadLive(): Promise<LiveData | null> {
  // /api/football in production; /data/football.json is the local-dev fallback written by `npm run football`.
  cache ??= getJson('/api/football').then((d) => d ?? getJson('/data/football.json'));
  return cache;
}

export function useLive(): { data: LiveData | null; loading: boolean } {
  const [state, setState] = useState<{ data: LiveData | null; loading: boolean }>({ data: null, loading: true });
  useEffect(() => {
    let alive = true;
    loadLive().then((data) => alive && setState({ data, loading: false }));
    return () => { alive = false; };
  }, []);
  return state;
}

export const SHORT_LEAGUE: Record<string, string> = {
  'premier-league': 'Premier League', 'la-liga': 'La Liga', 'serie-a': 'Serie A', bundesliga: 'Bundesliga', 'ligue-1': 'Ligue 1',
  'champions-league': 'Champions League', 'europa-league': 'Europa League', championship: 'Championship',
  'scottish-premiership': 'Scottish Prem', eredivisie: 'Eredivisie', 'primeira-liga': 'Primeira Liga',
};

export const kickoffTime = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

export function updatedLabel(iso: string): string {
  const h = Math.round((Date.now() - Date.parse(iso)) / 3_600_000);
  return h < 1 ? 'just now' : h < 24 ? `${h}h ago` : new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
