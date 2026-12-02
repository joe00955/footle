// Serves the daily snapshot to the site. It never calls API-Football, only reads the stored
// file, and Vercel's CDN caches the response so most visits don't even run this function.
import { readSnapshot } from './_lib/store.js';

export async function GET(): Promise<Response> {
  try {
    const data = await readSnapshot(true);
    if (!data) return Response.json(null, { status: 404, headers: { 'cache-control': 'public, s-maxage=300' } });
    return new Response(JSON.stringify(data), {
      headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=0, s-maxage=900, stale-while-revalidate=86400' },
    });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 503 });
  }
}
