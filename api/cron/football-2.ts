// Daily cron, part 2: 4 league tables + top scorers (9 API-Football requests). Schedule is in vercel.json.
import { handleCron } from '../_lib/store.js';

export const GET = (req: Request) => handleCron(req, 2);
