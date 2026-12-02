import raw from '../data/images.json';
import { GEN_CRESTS, GEN_IMAGES } from '../data/players.gen';

export interface ImageInfo { url: string; file: string; artist?: string; license?: string; free: boolean }
interface ImageDb { players: Record<string, ImageInfo>; clubs: Record<string, ImageInfo>; stadiums: Record<string, ImageInfo> }

export const IMAGES = raw as ImageDb;
// Photos for generated players (free-licensed Commons files only) and crests for generated clubs.
for (const [id, [url, file, artist, license]] of Object.entries(GEN_IMAGES)) IMAGES.players[id] ??= { url, file, artist, license, free: true };
for (const [id, [url, file]] of Object.entries(GEN_CRESTS)) IMAGES.clubs[id] ??= { url, file, license: 'Fair use', free: false };

export const playerImage = (id: string) => IMAGES.players[id];
export const clubImage = (id: string) => IMAGES.clubs[id];
export const stadiumImage = (id: string) => IMAGES.stadiums[id];
export const commonsPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;
export const enwikiFilePage = (file: string) => `https://en.wikipedia.org/wiki/File:${encodeURIComponent(file)}`;
