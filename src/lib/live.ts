import { useEffect, useState } from 'react';
import type { LiveData } from './liveTypes';

export type { LiveData, LiveLeague, LiveMatch, LiveRow, LiveScorer } from './liveTypes';

/**
 * Loads /data/football.json once per page load. The file is refreshed once a day by a
 * GitHub Action (see scripts/fetch-football.ts), so visitors never call API-Football themselves.
 */
let cache: Promise<LiveData | null> | null = null;

export function loadLive(): Promise<LiveData | null> {
  cache ??= fetch('/data/football.json', { cache: 'no-cache' })
    .then(async (r) => {
      if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return null;
      const d = (await r.json()) as LiveData;
      return d && Array.isArray(d.leagues) ? d : null;
    })
    .catch(() => null);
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
