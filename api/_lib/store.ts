/** Reads and writes the snapshot in Vercel Blob. Needs a Blob store connected to the project. */
import { get, put } from '@vercel/blob';
import type { LiveData } from '../../src/lib/liveTypes.js';
import { BLOB_PATH, runPart, type Part } from './snapshot.js';

/** The snapshot, null if it hasn't been written yet. Throws on storage errors. */
export async function readSnapshot(useCache: boolean): Promise<LiveData | null> {
  const r = await get(BLOB_PATH, { access: 'public', useCache });
  if (!r || r.statusCode !== 200) return null;
  return JSON.parse(await new Response(r.stream).text()) as LiveData;
}

/** Shared handler for the two daily cron jobs. */
export async function handleCron(req: Request, part: Part): Promise<Response> {
  // Vercel cron sends "Authorization: Bearer $CRON_SECRET" when CRON_SECRET is set.
  // Even without it, an outside caller can't burn quota: a part that ran within 20h makes 0 requests.
  const secret = process.env.CRON_SECRET;
  const authed = !!secret && req.headers.get('authorization') === `Bearer ${secret}`;
  if (secret && !authed) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) return Response.json({ error: 'API_FOOTBALL_KEY is not set in the Vercel project’s environment variables.' }, { status: 500 });

  try {
    const prev = await readSnapshot(false);
    const force = authed && new URL(req.url).searchParams.has('force');
    const res = await runPart({ key, part, prev, force });
    if (res.data) {
      await put(BLOB_PATH, JSON.stringify(res.data), {
        access: 'public', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60,
      });
    }
    return Response.json({ part, saved: !!res.data, requestsUsed: res.calls, log: res.log });
  } catch (e) {
    const msg = (e as Error).message;
    console.error(msg);
    return Response.json({ error: msg, hint: 'Is a Blob store connected to this project? (Vercel → Storage → Blob)' }, { status: 500 });
  }
}
