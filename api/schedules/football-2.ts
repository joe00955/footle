// Vercel Schedules target "football-2" (see vercel.json): 4 league tables + top scorers, 9 API-Football requests.
// Private function: only Vercel's scheduler can invoke it, so there's no public URL or secret.
import { handleSchedule } from '@vercel/schedules';
import { refresh } from '../_lib/store.js';

export const POST = handleSchedule((meta) => refresh(2, meta));
