import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface GameMeta {
  id: string;
  kind: 'daily' | 'play';
  name: string;
  tagline: string;
  emoji: string;
  accent: string;
  maxGuesses?: number; // for stats distribution
  live?: boolean; // uses the daily API-Football data, so it has no archive
  Component: LazyExoticComponent<ComponentType>;
}

export const DAILY: GameMeta[] = [
  { id: 'footle', kind: 'daily', name: 'Footle', tagline: 'Guess the mystery player in 8', emoji: '🕵️', accent: '#e03127', maxGuesses: 8, Component: lazy(() => import('./daily/Footle')) },
  { id: 'fourfours', kind: 'daily', name: 'Four Fours', tagline: 'Sort 16 into 4 hidden groups', emoji: '🧩', accent: '#6a3fd0', maxGuesses: 4, Component: lazy(() => import('./daily/FourFours')) },
  { id: 'trail', kind: 'daily', name: 'Transfer Trail', tagline: 'Name the player from their clubs', emoji: '🧳', accent: '#1f5bd6', maxGuesses: 6, Component: lazy(() => import('./daily/TransferTrail')) },
  { id: 'xi', kind: 'daily', name: 'Starting XI', tagline: 'Fill in a famous lineup', emoji: '📋', accent: '#1f8a4c', Component: lazy(() => import('./daily/StartingXI')) },
  { id: 'surname', kind: 'daily', name: 'Surname', tagline: 'Crack the player surname, letter by letter', emoji: '🔤', accent: '#f06a1a', maxGuesses: 6, Component: lazy(() => import('./daily/Surname')) },
  { id: 'grid', kind: 'daily', name: 'Grid', tagline: 'Club × condition: fill all nine', emoji: '#️⃣', accent: '#0e93a0', Component: lazy(() => import('./daily/Grid')) },
  { id: 'higherlower', kind: 'daily', name: 'Higher or Lower', tagline: 'One run. How far can you go?', emoji: '📈', accent: '#df4a85', Component: lazy(() => import('./daily/HigherLower')) },
  { id: 'scoreline', kind: 'daily', name: 'Scoreline', tagline: 'Guess the score of a classic', emoji: '⚽', accent: '#e03127', maxGuesses: 6, Component: lazy(() => import('./daily/Scoreline')) },
  { id: 'badge', kind: 'daily', name: 'Badge', tagline: 'Name the club from a zoomed crest', emoji: '🛡️', accent: '#1f5bd6', maxGuesses: 6, Component: lazy(() => import('./daily/Badge')) },
  { id: 'ground', kind: 'daily', name: 'Ground', tagline: 'Whose stadium is this?', emoji: '🏟️', accent: '#1f8a4c', maxGuesses: 6, Component: lazy(() => import('./daily/Ground')) },
  { id: 'quiz', kind: 'daily', name: 'Mini Quiz', tagline: 'Five quick questions', emoji: '❓', accent: '#f06a1a', Component: lazy(() => import('./daily/MiniQuiz')) },
  { id: 'table', kind: 'daily', name: 'Table Shuffle', tagline: 'Order five clubs by the live league table', emoji: '📊', accent: '#6a3fd0', maxGuesses: 4, live: true, Component: lazy(() => import('./daily/TableShuffle')) },
  { id: 'linkup', kind: 'daily', name: 'Link Up', tagline: 'Connect two players via teammates', emoji: '🔗', accent: '#0e93a0', Component: lazy(() => import('./daily/LinkUp')) },
];

export const PLAY: GameMeta[] = [
  { id: 'career', kind: 'play', name: 'Career Roulette', tagline: 'Legend or pub-team hero? Spin a whole career', emoji: '🎰', accent: '#e03127', Component: lazy(() => import('./play/CareerRoulette')) },
  { id: 'wonderkid', kind: 'play', name: 'Wonderkid or Washout', tagline: 'Steer a real youngster’s next five years', emoji: '🌟', accent: '#1f8a4c', Component: lazy(() => import('./play/Wonderkid')) },
  { id: 'agent', kind: 'play', name: 'Agent’s Phone', tagline: 'Offers are flooding in. Pick fast', emoji: '📱', accent: '#6a3fd0', Component: lazy(() => import('./play/AgentsPhone')) },
  { id: 'packs', kind: 'play', name: 'Scout Pack', tagline: 'Rip packs, build a five-a-side', emoji: '🃏', accent: '#f06a1a', Component: lazy(() => import('./play/ScoutPack')) },
  { id: 'spin', kind: 'play', name: 'Spin the XI', tagline: 'The wheel picks the rule, you pick the player', emoji: '🎡', accent: '#1f5bd6', Component: lazy(() => import('./play/SpinXI')) },
  { id: 'draft', kind: 'play', name: 'Draft Chaos', tagline: 'Random formation, random budget, 1v1', emoji: '⚔️', accent: '#df4a85', Component: lazy(() => import('./play/DraftChaos')) },
  { id: 'manager', kind: 'play', name: 'Manager Sim 60', tagline: 'Five decisions. Sixty seconds', emoji: '⏱️', accent: '#0e93a0', Component: lazy(() => import('./play/ManagerSim')) },
  { id: 'penalties', kind: 'play', name: 'Penalty Fate', tagline: 'Pick five takers. Pray', emoji: '🥅', accent: '#e03127', Component: lazy(() => import('./play/PenaltyFate')) },
  { id: 'headlines', kind: 'play', name: 'Headline Generator', tagline: 'Your season, as told by the back pages', emoji: '📰', accent: '#b8202a', Component: lazy(() => import('./play/Headlines')) },
];

export const ALL_GAMES = [...DAILY, ...PLAY];
export const gameById = (id: string) => ALL_GAMES.find((g) => g.id === id);
