import { CLUB_BY_ID } from '../data/clubs';
import { PLAYERS } from '../data/players';
import type { Player } from '../data/types';
import type { Pool } from './settings';

const playedInPL = (p: Player) => p.career.some((s) => !s.loan && CLUB_BY_ID[s.club].league === 'EPL');

/** Players in a pool. `from` defaults to everyone; daily answers pass NOTABLE_PLAYERS so the answer is someone people know. */
export function poolPlayers(pool: Pool, from: Player[] = PLAYERS): Player[] {
  switch (pool) {
    case 'pl': return from.filter(playedInPL);
    case 'retro': return from.filter((p) => p.retired);
    case 'current': return from.filter((p) => !p.retired);
    default: return from;
  }
}

export const POOL_LABEL: Record<Pool, string> = {
  all: 'All of Europe',
  pl: 'Premier League',
  retro: 'Retro (retired)',
  current: 'Current players',
};
