/** Shape of public/data/football.json, written daily by scripts/fetch-football.ts. */
export interface LiveRow {
  rank: number; team: string; logo: string;
  played: number; won: number; drawn: number; lost: number;
  gf: number; ga: number; gd: number; points: number;
  form: string; note?: string;
}

export interface LiveScorer {
  name: string; photo: string; nationality: string;
  team: string; teamLogo: string;
  goals: number; assists: number; apps: number;
}

export interface LiveMatch {
  id: number; league: string; round: string;
  kickoff: string; status: string;
  home: string; homeLogo: string; away: string; awayLogo: string;
  hg: number | null; ag: number | null;
  pens?: [number, number];
}

export interface LiveLeague {
  key: string; id: number; name: string; country: string; logo: string;
  cup?: boolean; season?: number; tableUpdated?: string;
  table?: LiveRow[]; scorers?: LiveScorer[];
}

export interface LiveData {
  source: string;
  updatedAt: string;
  season: number;
  date: string;
  results: LiveMatch[];
  fixtures: LiveMatch[];
  leagues: LiveLeague[];
  /** When each part of the daily refresh last succeeded (ISO). */
  parts?: Partial<Record<1 | 2, string>>;
  /** Set when the API plan rejected the current season (tables/scorers); re-checked every few days. */
  seasonBlockedAt?: string;
  requestsUsed: number;
  notes: string[];
}
