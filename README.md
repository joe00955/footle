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

Visitors never call API-Football. Two **Vercel Schedules** fetch a snapshot once a day and save it to **Vercel Blob**. Everyone reads it through `/api/football`, which Vercel's CDN caches.

| Schedule (`vercel.json`, Europe/London) | Private function | Fetches | Requests |
|---|---|---|---|
| `football-1` at 05:10 | `api/schedules/football-1` | yesterday's + today's fixtures (2), tables for PL, La Liga, Serie A, Bundesliga, Ligue 1, UCL, Championship (7) | 9 |
| `football-2` at 07:10 | `api/schedules/football-2` | tables for Scottish Prem, Eredivisie, Primeira, UEL (4), big-five top scorers (5) | 9 |
| **Per day** | | | **18 of 100** |

Both targets are **private functions**: they use a `schedule/v1beta` trigger and are wrapped in `handleSchedule` from `@vercel/schedules`. Only Vercel's scheduler can invoke them, so they have no public URL and need no `CRON_SECRET`. On Hobby, each run can start up to 15 minutes late (jitter). Function targets aren't retried, but a failed run shows as an error in the Schedules history, and the next day's run catches up.

Each part makes at most 9 requests in a quick burst, staying under the free plan's per-minute limit. The safety rails are in `api/_lib/snapshot.ts`:
- A part that ran in the last 20 hours is skipped and makes 0 requests. That makes repeated deliveries, catch-up runs after an outage and manual **Run Schedule** clicks free.
- It checks the remaining quota first (that check is free) and trims the run to fit.
- It stops straight away on a bad key, an exhausted quota, a rate limit, an unreachable API or a season the plan doesn't cover.
- If a section fails, the previous data for that section is kept.

**Setup (Vercel project `hexacheats-8785s-projects/footle`):**
1. Get a free key at [dashboard.api-football.com](https://dashboard.api-football.com).
2. **Storage → Create → Blob**, then connect it to the project. This adds `BLOB_READ_WRITE_TOKEN`.
3. **Settings → Environment Variables**: add `API_FOOTBALL_KEY` (Production).
4. Deploy to production. Static schedules are created when a deployment becomes current; they start **active in Production** and **inactive in Preview**.
5. Open the project's **Schedules** tab and click **Run Schedule** on `football-1`. When that's done, run `football-2`. This gets the first snapshot now instead of tomorrow morning.

From the CLI (after `vercel link --scope hexacheats-8785s-projects --project footle`):

```bash
vercel schedules list
```

```bash
vercel schedules invoke football-1
```

```bash
vercel schedules executions list football-1 --since 7d
```

Keep the names `football-1` and `football-2`. Renaming a schedule deletes it and its history.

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

Footle's player database has two layers:

- **Curated** (`players.raw.ts`): legends and stars, checked by hand. Ratings are computed from their records.
- **Generated** (`players.gen.ts`, do not edit): every current first-team player at the clubs in the nine followed leagues, built from Wikipedia squad lists and player infoboxes, plus any clubs their careers need. Curated players always win over generated ones with the same name.

Every game accepts any player from both layers. Daily answers are drawn from the recognisable ones: curated players, current players rated 74+, and every current Premier League first-teamer.

To refresh the generated layer (do it every transfer window), fetch from Wikipedia and then rebuild:

```bash
python3 scripts/players/fetch.py .cache/players 2026–27
```

```bash
python3 scripts/players/build.py .cache/players
```

The fetcher uses Wikipedia's cached raw-page endpoint and resumes where it left off; a full run takes about half an hour. Delete `.cache/players` to start a new season from scratch.

The hand-curated files in `src/data/`:

- `players.raw.ts`: one line per player, in the format `Name|Nation|Pos|Born|Shirt|Caps|IntlGoals|career|honours|WikiTitle`. Careers are `club:2004-2012,~club:2006-2007` (`~` marks a loan; `2023-` means current club). Add players here.
- `clubs.ts`: clubs with colours, league, stadium, capacity and year founded. Every club ID used in a career must exist here (the app throws on startup if one doesn't).
- `puzzles.ts`: Four Fours groups, Starting XI lineups, Scoreline matches and the quiz bank. Each list is rotated through by day, so add more to delay repeats.

Caps and goals for active players are approximate as of mid-2026. Careers reflect transfers up to summer 2025 and should be refreshed every window.

## Images

`npm run images` fetches each article's lead image from Wikipedia and saves the URLs plus photographer and licence to `src/data/images.json`. Images are hotlinked from Wikimedia at runtime. The script only fetches what's missing; use `--all` to refresh everything.

- **Player and stadium photos** come from Wikimedia Commons under free licences (CC BY / CC BY-SA, etc.). Attribution is generated on the `/credits` page, linked in the footer. Keep that page.
- **Club crests** are mostly *non-free trademarks*. They are used here at the owner's own risk; English Wikipedia hosts them under a fair-use rationale that does not cover other sites. If you get a takedown request, or before adding ads or paid features, consider turning them off. To disable all crests, make `clubImage()` in `src/lib/images.ts` return `undefined`; every crest then falls back to Footle's own generated badge in the club's colours.

Footle is an unofficial fan project, not affiliated with any club, league, governing body or The New York Times.
