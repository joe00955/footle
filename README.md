# Footle

Daily football puzzles plus stream-ready randomisers for European and English football. The puzzles work like a newspaper games page, and the randomisers are built for TikTok and Twitch. Static site: Vite + React + TypeScript, with no backend. Stats and streaks are saved in each player's browser.

## Games

**Daily** (new puzzles at local midnight; everyone gets the same puzzle; streaks, stats, share grids, archive)

| Game | What you do |
|---|---|
| Footle | Guess the mystery player in 8. Tiles compare nation, league, club, position, birth year and shirt number |
| Four Fours | Sort 16 tiles into 4 hidden groups (hand-written, with red herrings) |
| Transfer Trail | Name the player from their career path, revealed one club at a time |
| Starting XI | Fill in a famous lineup (World Cup and Champions League finals, title winners) |
| Surname | Wordle-style surname guessing |
| Grid | 3×3 club × condition grid, with rarity scoring |
| Higher or Lower | One daily run on caps, goals, stadium capacity or year founded |
| Scoreline | Guess the exact score of a classic match |
| Badge | A zoomed, blurred club crest that sharpens with each miss |
| Ground | A blurred stadium photo |
| Mini Quiz | Five multiple-choice questions |
| Link Up | Connect two players through teammates |
| Table Shuffle | Put five clubs in order using the **live** league table (needs live data; no archive) |

**Play** (unlimited; every run has a replay code like `FOOT-7K2Q`, a challenge link and a downloadable 9:16 card)

| Game | What you do |
|---|---|
| Career Roulette | Spin a fictional 17-year-old's whole career, from Ballon d'Or legend to pub-team hero |
| Wonderkid or Washout | Make five career choices for a real young star |
| Agent's Phone | Pick between incoming offers against a 15-second timer per call |
| Scout Pack | Open packs, keep one card from each, and play your five-a-side |
| Spin the XI | A wheel sets the rule for each position; you pick a real player who fits |
| Draft Chaos | Random format and budget; a 1v1 draft (or you vs Twitch chat), then a match |
| Manager Sim 60 | Five decisions in 60 seconds, then the season plays out |
| Penalty Fate | Pick five takers from a club's all-time squad for a shootout |
| Headline Generator | Your club's season told through three tabloid back pages |

**Streamer features:** streamer mode (🎥, bigger UI), a green-screen background, hide-spoilers, and **Twitch chat voting**. In Settings, enter your channel name and viewers type `1`/`2`/`3`. Chat is read through Twitch's public anonymous websocket, so no login, no keys, and the site never posts.

**Scores** (`/matchday`): yesterday's results, today's fixtures, league tables and top scorers, from the daily live-data snapshot.

## Live data (API-Football), all on Vercel

Visitors never call API-Football. Two **Vercel Cron Jobs** fetch a snapshot once a day and save it to **Vercel Blob**. Everyone reads it through `/api/football`, which Vercel's CDN caches.

| Cron (UTC, in `vercel.json`) | Fetches | Requests |
|---|---|---|
| `/api/cron/football-1` at 05:xx | yesterday's + today's fixtures (2), tables for PL, La Liga, Serie A, Bundesliga, Ligue 1, UCL, Championship (7) | 9 |
| `/api/cron/football-2` at 07:xx | tables for Scottish Prem, Eredivisie, Primeira, UEL (4), big-five top scorers (5) | 9 |
| **Per day** | | **18 of 100** |

Each part makes at most 9 requests in a quick burst. That stays under the free plan's per-minute limit and finishes well inside Vercel Hobby's function time limit. The safety rails are in `api/_lib/snapshot.ts`:
- A part that ran in the last 20 hours is skipped and makes 0 requests, so extra or manual triggers cost nothing.
- Before each run it checks the remaining quota (that check is free) and trims the run to fit.
- It stops straight away on a bad key, an exhausted quota, a rate limit, an unreachable API or a season the plan doesn't cover.
- If a section fails, the previous data for that section is kept.

**Setup (Vercel dashboard only):**
1. Get a free key at [dashboard.api-football.com](https://dashboard.api-football.com).
2. In your Vercel project, go to **Storage → Create → Blob** and connect it to the project. This adds `BLOB_READ_WRITE_TOKEN` automatically.
3. Go to **Settings → Environment Variables** and add:
   - `API_FOOTBALL_KEY`: your key.
   - `CRON_SECRET`: any long random string. Vercel's cron sends it, and other callers are rejected.
4. **Redeploy** so the new variables are picked up.
5. Go to **Settings → Cron Jobs** and press **Run** on `football-1`. After that finishes, run `football-2`. This gets the first snapshot now instead of tomorrow morning. The Scores page and Table Shuffle will then fill in.

On the Hobby plan, cron jobs run once a day at some point within the scheduled hour. Each run's output (requests used and any API errors) is in **Logs** for that function.

**Local dev:** `npm run dev` has no `/api`, so the site falls back to `public/data/football.json`. To create that file, run `API_FOOTBALL_KEY=xxx npm run football`; this uses about 18 requests and 0 if you run it again within 20 hours. The file is git-ignored.

> ⚠️ Check your plan's season access. API-Football's free tier has at times only allowed older seasons. If the function log says *"Free plans do not have access to this season"*, tables and top scorers won't update for the current season. The run stops after one wasted request, and fixtures/results may still work. The fix is a paid plan; no code change is needed.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Deploy on Vercel

1. Push this repo to GitHub.
2. In Vercel, choose **Add New → Project** and import the repo. It detects Vite (settings are in `vercel.json`).
3. Deploy. `vercel.json` already rewrites every route to `index.html`, so deep links like `/daily/footle` work.

## Editing the data

All data is hand-curated in `src/data/`:

- `players.raw.ts`: one line per player, in the format `Name|Nation|Pos|Born|Shirt|Caps|IntlGoals|career|honours|WikiTitle`. Careers are `club:2004-2012,~club:2006-2007` (`~` marks a loan; `2023-` means current club). Add players here.
- `clubs.ts`: clubs with colours, league, stadium, capacity and year founded. Every club ID used in a career must exist here (the app throws on startup if one doesn't).
- `puzzles.ts`: Four Fours groups, Starting XI lineups, Scoreline matches and the quiz bank. Each list is rotated through by day, so add more to delay repeats.

Caps and goals for active players are approximate as of mid-2026. Careers reflect transfers up to summer 2025 and should be refreshed every window.

## Images

`npm run images` fetches each article's lead image from Wikipedia and saves the URLs plus photographer and licence to `src/data/images.json`. Images are hotlinked from Wikimedia at runtime. The script only fetches what's missing; use `--all` to refresh everything.

- **Player and stadium photos** come from Wikimedia Commons under free licences (CC BY / CC BY-SA, etc.). Attribution is generated on the `/credits` page, linked in the footer. Keep that page.
- **Club crests** are mostly *non-free trademarks*. They are used here at the owner's own risk; English Wikipedia hosts them under a fair-use rationale that does not cover other sites. If you get a takedown request, or before adding ads or paid features, consider turning them off. To disable all crests, make `clubImage()` in `src/lib/images.ts` return `undefined`; every crest then falls back to Footle's own generated badge in the club's colours.

Footle is an unofficial fan project, not affiliated with any club, league, governing body or The New York Times.
