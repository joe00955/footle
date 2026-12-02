// Daily cron, part 1: fixtures + 7 league tables (9 API-Football requests). Schedule is in vercel.json.
import { handleCron } from '../_lib/store.js';

export const GET = (req: Request) => handleCron(req, 1);
