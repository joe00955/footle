import raw from '../data/images.json';

export interface ImageInfo { url: string; file: string; artist?: string; license?: string; free: boolean }
interface ImageDb { players: Record<string, ImageInfo>; clubs: Record<string, ImageInfo>; stadiums: Record<string, ImageInfo> }

export const IMAGES = raw as ImageDb;

export const playerImage = (id: string) => IMAGES.players[id];
export const clubImage = (id: string) => IMAGES.clubs[id];
export const stadiumImage = (id: string) => IMAGES.stadiums[id];
export const commonsPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;
export const enwikiFilePage = (file: string) => `https://en.wikipedia.org/wiki/File:${encodeURIComponent(file)}`;
