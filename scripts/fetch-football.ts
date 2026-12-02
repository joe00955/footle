/**
 * Local helper: builds the same snapshot the Vercel cron jobs make and writes it to
 * public/data/football.json. The site falls back to that file when /api/football isn't
 * available (e.g. under `npm run dev`). The file is git-ignored; production uses Vercel Blob.
 *
 * Usage: API_FOOTBALL_KEY=xxx npm run football [-- --force]   (~18 requests; 0 if run again within 20h)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { runPart } from '../api/_lib/snapshot.js';
import type { LiveData } from '../src/lib/liveTypes.js';

const OUT = 'public/data/football.json';
const key = process.env.API_FOOTBALL_KEY;
if (!key) { console.log('Set API_FOOTBALL_KEY first. Nothing was fetched.'); process.exit(0); }

let data: LiveData | null = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null;
let total = 0;
for (const part of [1, 2] as const) {
  if (part === 2 && total > 0) await new Promise((r) => setTimeout(r, Number(process.env.PART_GAP_MS ?? 61_000))); // per-minute limit
  const res = await runPart({ key, part, prev: data, force: process.argv.includes('--force'), base: process.env.API_FOOTBALL_BASE, gapMs: process.env.API_FOOTBALL_GAP_MS ? Number(process.env.API_FOOTBALL_GAP_MS) : undefined });
  total += res.calls;
  if (res.data) data = res.data;
}
if (data) { mkdirSync('public/data', { recursive: true }); writeFileSync(OUT, JSON.stringify(data)); }
console.log(`${total} requests used${data ? ` · wrote ${OUT}` : ''}`);
