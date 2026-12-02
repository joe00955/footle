// Shared simulation helpers for the Play randomisers.
import { CLUBS, CLUB_BY_ID } from '../data/clubs';
import { PLAYERS } from '../data/players';
import type { Club, Player } from '../data/types';
import { pick, type Rng } from './rng';

export const TIER1 = ['realmadrid', 'barcelona', 'bayern', 'mancity', 'liverpool', 'arsenal', 'psg', 'manutd', 'chelsea', 'inter', 'juventus', 'milan', 'atletico', 'dortmund'];
export const TIER2 = ['spurs', 'newcastle', 'astonvilla', 'napoli', 'roma', 'lazio', 'leverkusen', 'leipzig', 'marseille', 'lyon', 'monaco', 'sevilla', 'valencia', 'villarreal', 'realsociedad', 'athletic', 'benfica', 'porto', 'sporting', 'ajax', 'psv', 'feyenoord', 'westham', 'galatasaray', 'fenerbahce', 'atalanta', 'fiorentina'];
export const TIER3 = CLUBS.filter((c) => ['EPL', 'LALIGA', 'SERIEA', 'BUNDES', 'LIGUE1'].includes(c.league) && !TIER1.includes(c.id) && !TIER2.includes(c.id)).map((c) => c.id);
export const TIER4 = CLUBS.filter((c) => c.league === 'EFL' || c.league === 'SPFL' || c.league === 'ERED' || c.league === 'PRIM').filter((c) => !TIER2.includes(c.id)).map((c) => c.id);
export const SAUDI = CLUBS.filter((c) => c.league === 'SAUDI').map((c) => c.id);
export const MLS = CLUBS.filter((c) => c.league === 'MLS').map((c) => c.id);
export const SUNDAY = ['Dog & Duck FC', 'Red Lion Rovers', 'AFC Hangover', 'Real Ale Madrid', 'Inter Your Mum', 'Sporting Lisbon’t', 'Borussia Munchengladbach Wanderers', 'Kebab United', 'Athletico Lethargico', 'Norfolk Enchants'];

export function tierOf(id: string): 1 | 2 | 3 | 4 | 5 {
  if (TIER1.includes(id)) return 1;
  if (TIER2.includes(id)) return 2;
  if (TIER3.includes(id)) return 3;
  if (CLUB_BY_ID[id]) return 4;
  return 5;
}

export const clubName = (id: string) => CLUB_BY_ID[id]?.name ?? id;
export const tierPool = (t: number) => (t <= 1 ? TIER1 : t === 2 ? TIER2 : t === 3 ? TIER3 : TIER4);
export const randomClubOfTier = (rng: Rng, t: number) => pick(rng, tierPool(Math.max(1, Math.min(4, t))));

/** Poisson-distributed goals. */
export function poisson(rng: Rng, lambda: number): number {
  const L = Math.exp(-lambda);
  let k = 0, p = 1;
  do { k++; p *= rng(); } while (p > L && k < 12);
  return k - 1;
}

/** Simulate a match between two strengths (~60–95). Returns goals. */
export function simMatch(rng: Rng, a: number, b: number): [number, number] {
  const diff = (a - b) / 10;
  return [poisson(rng, Math.max(0.3, 1.4 + diff * 0.55)), poisson(rng, Math.max(0.3, 1.4 - diff * 0.55))];
}

export function playersAt(clubId: string): Player[] {
  return PLAYERS.filter((p) => p.career.some((s) => s.club === clubId && !s.loan));
}

export const strengthOfClub = (c: Club) => ({ 1: 88, 2: 81, 3: 75, 4: 68, 5: 50 })[tierOf(c.id)];

// ── Fictional names for Career Roulette & Agent's Phone ──
const NAMES: Record<string, [string[], string[]]> = {
  ENG: [['Jack', 'Harry', 'Alfie', 'Callum', 'Mason', 'Tyler', 'Reece', 'Kai', 'Jordan', 'Lewis', 'Rhys', 'Archie'], ['Whitlock', 'Penrose', 'Ashdown', 'Hollins', 'Marchbank', 'Thwaite', 'Kettering', 'Bramwell', 'Oldroyd', 'Fairclough', 'Stansfield', 'Pilbeam']],
  ESP: [['Iker', 'Pablo', 'Álvaro', 'Unai', 'Hugo', 'Mateo', 'Dani', 'Javi'], ['Arrieta', 'Montoya', 'Zubeldia', 'Carrasquilla', 'Ibarrola', 'Velasco', 'Ortuño', 'Garrido']],
  FRA: [['Kylian', 'Théo', 'Lucas', 'Enzo', 'Mathys', 'Rayan', 'Nolan', 'Bastien'], ['Delacroix', 'Fournel', 'Marchetti', 'Bonnard', 'Lefebvre', 'Mbengue', 'Roussel', 'Garnier']],
  BRA: [['Gabriel', 'Vitor', 'Endrick', 'Thiago', 'Matheus', 'Rafael', 'Kaio', 'Wesley'], ['Souza', 'Lima', 'Carvalhinho', 'Ribamar', 'Paixão', 'Teixeira', 'Bastos', 'Moura']],
  ITA: [['Lorenzo', 'Matteo', 'Federico', 'Alessio', 'Nicolò', 'Davide', 'Tommaso'], ['Ferrandi', 'Castellucci', 'Bellotti', 'Marangoni', 'Santoro', 'Gallizzi', 'Pellegatti']],
  GER: [['Leon', 'Jonas', 'Niklas', 'Felix', 'Lukas', 'Maximilian', 'Timo'], ['Brandauer', 'Kessler', 'Hoffstetter', 'Wendland', 'Ziegler', 'Baumgart', 'Kranz']],
  NED: [['Daan', 'Sem', 'Jesper', 'Ruben', 'Thijs', 'Milan'], ['van Houten', 'de Kuyper', 'Brouwers', 'van der Zand', 'Kloosterman', 'Smeets']],
  POR: [['João', 'Diogo', 'Rúben', 'Tiago', 'Gonçalo', 'Nuno'], ['Fonseca', 'Albuquerque', 'Meireles', 'Sarmento', 'Calado', 'Pires']],
  ARG: [['Thiago', 'Valentín', 'Franco', 'Nicolás', 'Santiago', 'Facundo'], ['Benedetto', 'Quiroga', 'Almirón', 'Saravia', 'Echeverri', 'Domínguez']],
  NGA: [['Samuel', 'Victor', 'Tolu', 'Chidi', 'Emeka', 'Ademola'], ['Okonkwo', 'Adeyemi', 'Nwankwo', 'Balogun', 'Eze', 'Ogunleye']],
};
export const NATIONS = Object.keys(NAMES);

export function fakeName(rng: Rng, nat: string): string {
  const [first, last] = NAMES[nat] ?? NAMES.ENG;
  return `${pick(rng, first)} ${pick(rng, last)}`;
}

export const money = (m: number) => (m >= 1 ? `£${m.toFixed(m >= 100 ? 0 : 1)}m` : `£${Math.round(m * 1000)}k`);
