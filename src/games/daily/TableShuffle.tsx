import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { dailyRng } from '../../lib/daily';
import { SHORT_LEAGUE, useLive, type LiveData } from '../../lib/live';
import { pick, shuffle, weighted } from '../../lib/rng';
import { sfx } from '../../lib/sound';

interface Team { team: string; logo: string; rank: number; points: number; played: number }
interface Puzzle { league: string; leagueName: string; asOf: string; teams: Team[] } // teams sorted by rank
interface State { puzzle: Puzzle | null; order: number[]; checks: number[][] } // checks = each submitted order

const TRIES = 4;
const SIZE = 5;
const DOMESTIC = ['premier-league', 'la-liga', 'serie-a', 'bundesliga', 'ligue-1', 'championship', 'scottish-premiership', 'eredivisie', 'primeira-liga'];
const WEIGHT: Record<string, number> = { 'premier-league': 4, 'la-liga': 2, 'serie-a': 2, bundesliga: 2, 'ligue-1': 1.5, championship: 1.5 };

function build(data: LiveData, day: number): Puzzle | null {
  const rng = dailyRng('table', day);
  const ok = data.leagues.filter((l) => DOMESTIC.includes(l.key) && (l.table?.length ?? 0) >= 10 && (l.table![0].played ?? 0) >= 3);
  if (!ok.length) return null;
  const lg = weighted(rng, ok.map((l) => [l, WEIGHT[l.key] ?? 1] as const));
  const table = lg.table!;
  // One team from each fifth of the table, so the answer spans top to bottom.
  const band = table.length / SIZE;
  const teams = Array.from({ length: SIZE }, (_, i) => pick(rng, table.slice(Math.floor(i * band), Math.floor((i + 1) * band))))
    .map((r) => ({ team: r.team, logo: r.logo, rank: r.rank, points: r.points, played: r.played }));
  return { league: lg.key, leagueName: SHORT_LEAGUE[lg.key] ?? lg.name, asOf: data.updatedAt, teams };
}

function scrambled(day: number): number[] {
  const rng = dailyRng('table:order', day);
  let o = shuffle(rng, [0, 1, 2, 3, 4]);
  while (o.every((v, i) => v === i)) o = shuffle(rng, o);
  return o;
}

export default function TableShuffle() {
  const { day, isToday, state, setState } = useDaily<State>('table', { puzzle: null, order: [], checks: [] });
  const { data, loading } = useLive();

  useEffect(() => {
    if (state.puzzle || !data || !isToday) return;
    const puzzle = build(data, day);
    if (puzzle) setState({ puzzle, order: scrambled(day), checks: [] });
  }, [data, day, isToday, state.puzzle, setState]);

  const help = (
    <>
      <p>Five clubs from one league’s <b>current table</b>. Put them in order, top of the table first.</p>
      <ul><li>Use ▲ ▼ to move a club, then press <b>Check</b>.</li><li>🟩 means the club is in the right place. ⬆️ or ⬇️ shows which way a club needs to move.</li><li>You have {TRIES} checks. The table updates daily from real results.</li></ul>
    </>
  );

  const p = state.puzzle;
  if (!p) {
    return (
      <DailyShell game="table" day={day} help={help}>
        <div className="panel center">
          {loading ? 'Loading the live table…' : !isToday
            ? <>Table Shuffle uses the live table, so past days can’t be replayed. <Link to="/daily/table">Play today’s</Link></>
            : <>Live league tables aren’t available yet. Check back after the next daily update. <Link to="/matchday">Matchday</Link></>}
        </div>
      </DailyShell>
    );
  }

  const guesses = state.checks.map((o) => o.map((t, i) => t === i));
  const lastOrder = state.checks[state.checks.length - 1];
  const won = !!guesses[guesses.length - 1]?.every(Boolean);
  const over = won || guesses.length >= TRIES;

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (over || j < 0 || j >= SIZE) return;
    const o = [...state.order];
    [o[i], o[j]] = [o[j], o[i]];
    sfx.click();
    setState({ ...state, order: o });
  };
  const check = () => {
    (state.order.every((t, i) => t === i) ? sfx.good : sfx.bad)();
    setState({ ...state, checks: [...state.checks, [...state.order]] });
  };

  const share = [`${shareHeader('Table Shuffle', day)} ${won ? guesses.length : 'X'}/${TRIES} · ${p.leagueName}`, ...guesses.map((g) => g.map((x) => (x ? '🟩' : '⬜')).join('')), location.origin].join('\n');
  const asOf = new Date(p.asOf).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  return (
    <DailyShell game="table" day={day} help={help}>
      <div className="panel center"><b>{p.leagueName}</b> · table as of {asOf} · check {Math.min(guesses.length + 1, TRIES)}/{TRIES}</div>
      <div className="shuffle">
        <div className="small muted">▲ Top of the table</div>
        {state.order.map((t, i) => {
          const team = p.teams[t];
          // Feedback is about the last *checked* order, so moving clubs around doesn't leak extra hints.
          const was = lastOrder ? lastOrder.indexOf(t) : -1;
          const right = was === t && i === t;
          const hint = lastOrder && was !== t && !over ? (t < was ? '⬆️' : '⬇️') : '';
          return (
            <div key={team.team} className={`shuffle-row ${right ? 'right' : ''}`}>
              <span className="shuffle-pos">{over ? team.rank : i + 1}</span>
              {team.logo ? <img src={team.logo} width={30} height={30} alt="" referrerPolicy="no-referrer" /> : <span />}
              <b className="grow ellipsis">{team.team}</b>
              {over ? <span className="small muted">{team.points} pts</span> : <span className="shuffle-hint">{hint}</span>}
              {!over && (
                <span className="row">
                  <button className="icon-btn" aria-label={`Move ${team.team} up`} disabled={i === 0} onClick={() => move(i, -1)}>▲</button>
                  <button className="icon-btn" aria-label={`Move ${team.team} down`} disabled={i === SIZE - 1} onClick={() => move(i, 1)}>▼</button>
                </span>
              )}
            </div>
          );
        })}
        <div className="small muted">▼ Bottom</div>
      </div>
      {!over && <div className="row center"><button className="btn primary" onClick={check}>Check order</button></div>}
      {guesses.length > 0 && (
        <div className="center" style={{ letterSpacing: 2 }}>{guesses.map((g, k) => <div key={k}>{g.map((x) => (x ? '🟩' : '⬜')).join('')}</div>)}</div>
      )}
      {over && (
        <DailyResult game="table" day={day} won={won} score={won ? TRIES + 1 - guesses.length : 0} guesses={guesses.length}
          headline={won ? (guesses.length === 1 ? 'Top of the league!' : 'Sorted!') : 'Relegated!'}
          answer={<>{p.teams.map((t) => `${t.rank}. ${t.team} (${t.points})`).join(' · ')}</>}
          shareText={share} extra={<p className="center"><Link to="/matchday">See the full tables →</Link></p>} />
      )}
    </DailyShell>
  );
}
