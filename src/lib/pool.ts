import { CLUB_BY_ID } from '../data/clubs';
import { PLAYERS } from '../data/players';
import type { Player } from '../data/types';
import type { Pool } from './settings';

const playedInPL = (p: Player) => p.career.some((s) => !s.loan && CLUB_BY_ID[s.club].league === 'EPL');

export function poolPlayers(pool: Pool): Player[] {
  switch (pool) {
    case 'pl': return PLAYERS.filter(playedInPL);
    case 'retro': return PLAYERS.filter((p) => p.retired);
    case 'current': return PLAYERS.filter((p) => !p.retired);
    default: return PLAYERS;
  }
}

export const POOL_LABEL: Record<Pool, string> = {
  all: 'All of Europe',
  pl: 'Premier League',
  retro: 'Retro (retired)',
  current: 'Current players',
};
