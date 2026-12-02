/**
 * Builds src/data/images.json: player photos, club crests and stadium photos.
 *
 * Source: each Wikipedia article's lead image (pageimages API). Player and stadium
 * photos are almost always free-licensed Commons files; the photographer and licence
 * are pulled from Commons so the Credits page can attribute them. Club crests on
 * English Wikipedia are usually non-free logos (trademarks) — see README "Images".
 *
 * Run: npm run images   (safe to re-run; it only fetches what's missing unless --all)
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { PLAYERS } from '../src/data/players';
import { CLUBS } from '../src/data/clubs';

const OUT = new URL('../src/data/images.json', import.meta.url);
const UA = 'FootleImageBuilder/1.0 (fan quiz site build script)';
const ALL = process.argv.includes('--all');

export interface ImageInfo { url: string; file: string; artist?: string; license?: string; free: boolean }
interface ImageDb { players: Record<string, ImageInfo>; clubs: Record<string, ImageInfo>; stadiums: Record<string, ImageInfo> }

const db: ImageDb = existsSync(OUT) && !ALL
  ? JSON.parse(readFileSync(OUT, 'utf8'))
  : { players: {}, clubs: {}, stadiums: {} };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function api(host: string, params: Record<string, string>): Promise<any> {
  const url = `https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params });
  for (let attempt = 0; attempt < 8; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } });
    if (res.status === 429 || res.status >= 500) {
      const wait = Number(res.headers.get('retry-after')) * 1000 || 5000 * 2 ** attempt;
      process.stdout.write(`[${res.status} wait ${Math.round(wait / 1000)}s]`);
      await sleep(Math.min(wait, 90_000));
      continue;
    }
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return res.json();
  }
  throw new Error(`gave up on ${url}`);
}

/** title -> { thumb url, file name } via pageimages, batched 50 at a time. */
async function leadImages(titles: string[], size: number): Promise<Record<string, { url: string; file: string }>> {
  const out: Record<string, { url: string; file: string }> = {};
  for (let i = 0; i < titles.length; i += 20) {
    const batch = titles.slice(i, i + 20);
    let j: any;
    try { j = await api('en.wikipedia.org', {
      action: 'query', prop: 'pageimages', piprop: 'thumbnail|name', pithumbsize: String(size), pilicense: 'any',
      redirects: '1', titles: batch.map((t) => decodeURIComponent(t).replace(/_/g, ' ')).join('|'),
    }); } catch (e) { console.warn('\nskipped batch:', (e as Error).message.slice(0, 80)); continue; }
    // Map normalised/redirected titles back to the requested ones.
    const back: Record<string, string> = {};
    for (const t of batch) back[decodeURIComponent(t).replace(/_/g, ' ')] = t;
    for (const n of j.query?.normalized ?? []) back[n.to] = back[n.from] ?? n.from;
    for (const r of j.query?.redirects ?? []) back[r.to] = back[r.from] ?? r.from;
    for (const page of j.query?.pages ?? []) {
      const orig = back[page.title];
      if (orig && page.thumbnail?.source && page.pageimage) out[orig] = { url: page.thumbnail.source, file: page.pageimage };
    }
    process.stdout.write('.');
    await sleep(1500);
  }
  return out;
}

/** file name -> { artist, licence, free } from Commons (or enwiki for local non-free files). */
async function credits(files: string[]): Promise<Record<string, { artist?: string; license?: string; free: boolean }>> {
  const out: Record<string, { artist?: string; license?: string; free: boolean }> = {};
  const strip = (h?: string) => h?.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 120);
  for (const host of ['commons.wikimedia.org', 'en.wikipedia.org']) {
    const todo = files.filter((f) => !out[f]);
    for (let i = 0; i < todo.length; i += 20) {
      const batch = todo.slice(i, i + 20);
      let j: any;
      try { j = await api(host, { action: 'query', prop: 'imageinfo', iiprop: 'extmetadata', titles: batch.map((f) => 'File:' + f).join('|') }); }
      catch (e) { console.warn('\nskipped credits batch:', (e as Error).message.slice(0, 80)); continue; }
      for (const page of j.query?.pages ?? []) {
        const meta = page.imageinfo?.[0]?.extmetadata;
        if (!meta) continue;
        const file = page.title.replace(/^File:/, '').replace(/ /g, '_');
        const lic = strip(meta.LicenseShortName?.value);
        const nonFree = meta.NonFree?.value === 'true' || /non-free|fair use/i.test(lic ?? '');
        out[file] = { artist: strip(meta.Artist?.value), license: lic, free: !nonFree };
      }
      process.stdout.write('+');
      await sleep(1500);
    }
  }
  return out;
}

async function fill(kind: keyof ImageDb, items: { id: string; title: string }[], size: number) {
  const todo = items.filter((x) => !db[kind][x.id]);
  console.log(`\n${kind}: ${todo.length} to fetch`);
  if (!todo.length) return;
  const imgs = await leadImages([...new Set(todo.map((x) => x.title))], size);
  const files = [...new Set(Object.values(imgs).map((x) => x.file))];
  const cred = await credits(files);
  for (const x of todo) {
    const im = imgs[x.title];
    if (!im) continue;
    // Skip SVG "no image" placeholders and maps.
    if (/silhouette|placeholder|location_map|map\.svg/i.test(im.file)) continue;
    db[kind][x.id] = { url: im.url, file: im.file, ...(cred[im.file] ?? { free: false }) };
  }
  writeFileSync(OUT, JSON.stringify(db, null, 1));
}

await fill('players', PLAYERS.map((p) => ({ id: p.id, title: p.wiki })), 400);
await fill('clubs', CLUBS.map((c) => ({ id: c.id, title: c.wiki })), 256);
await fill('stadiums', CLUBS.filter((c) => c.stadiumWiki).map((c) => ({ id: c.id, title: c.stadiumWiki! })), 960);

writeFileSync(OUT, JSON.stringify(db, null, 1));
const count = (k: keyof ImageDb) => Object.keys(db[k]).length;
console.log(`\nSaved: ${count('players')}/${PLAYERS.length} players, ${count('clubs')}/${CLUBS.length} crests, ${count('stadiums')} stadiums`);
