export type LeagueId =
  | 'EPL' | 'EFL' | 'SPFL' | 'LALIGA' | 'SERIEA' | 'BUNDES' | 'LIGUE1'
  | 'ERED' | 'PRIM' | 'SUPERLIG' | 'SAUDI' | 'MLS' | 'OTHER';

export type Pos = 'GK' | 'DF' | 'MF' | 'FW';

export type Honour = 'UCL' | 'EL' | 'WC' | 'EURO' | 'COPA' | 'AFCON' | 'BDO' | 'ENG' | 'ESP' | 'ITA' | 'GER' | 'FRA';

export interface Club {
  id: string;
  name: string;
  short: string;
  league: LeagueId;
  country: string;
  city: string;
  colors: [string, string];
  stadium?: string;
  capacity?: number;
  founded?: number;
  wiki: string;
  stadiumWiki?: string;
}

export interface Spell {
  club: string;
  from: number;
  to: number | null; // null = current
  loan: boolean;
}

export interface Player {
  id: string;
  name: string;
  nat: string;
  pos: Pos;
  born: number;
  num: number;
  caps: number;
  intlGoals: number;
  career: Spell[];
  honours: Honour[];
  wiki: string;
  retired: boolean;
  mainClub: string;
  currentClub: string | null;
  rating: number; // derived 60–99, used by randomisers
  /** Generated from Wikipedia squad lists (not hand-curated). Never a daily-puzzle answer. */
  gen?: boolean;
}
