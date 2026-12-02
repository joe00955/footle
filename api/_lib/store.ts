/** Reads and writes the snapshot in Vercel Blob. Needs a Blob store connected to the project. */
import { get, put } from '@vercel/blob';
import type { ScheduleMetadata } from '@vercel/schedules';
import type { LiveData } from '../../src/lib/liveTypes.js';
import { BLOB_PATH, runPart, type Part } from './snapshot.js';

/** Must match the Blob store's access setting. New stores default to private, and the site reads through /api/football anyway. */
const BLOB_ACCESS = (process.env.FOOTLE_BLOB_ACCESS === 'public' ? 'public' : 'private') as 'public' | 'private';

/** The snapshot, null if it hasn't been written yet. Throws on storage errors. */
export async function readSnapshot(useCache: boolean): Promise<LiveData | null> {
  const r = await get(BLOB_PATH, { access: BLOB_ACCESS, useCache });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text()) as LiveData;
}

/**
 * Runs one part of the daily refresh. It's called by the private Vercel Schedules functions in
 * api/schedules/. A thrown error shows as a failed run in the project's Schedules history
 * (function targets aren't retried; the next day's run catches up).
 *
 * Idempotent: a repeated delivery of the same occurrence, a manual "Run Schedule", or a burst
 * of runs after an outage all hit runPart's 20-hour guard and make 0 API requests.
 */
export async function refresh(part: Part, meta: ScheduleMetadata): Promise<void> {
  console.log(`${meta.name} · execution ${meta.executionId} · scheduled ${meta.scheduledAt.toISOString()}`);
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) throw new Error('API_FOOTBALL_KEY is not set in the Vercel project’s environment variables.');

  let prev: LiveData | null;
  try {
    prev = await readSnapshot(false);
  } catch (e) {
    throw new Error(`Couldn't read the snapshot from Vercel Blob. Is a Blob store connected to this project? (${(e as Error).message})`);
  }
  const res = await runPart({ key, part, prev });
  if (res.data) {
    await put(BLOB_PATH, JSON.stringify(res.data), {
      access: BLOB_ACCESS, contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60,
    });
  } else if (res.calls > 0) {
    throw new Error(`Part ${part}: no data saved (${res.calls} API-Football requests used). See the log lines above.`);
  }
}
