import { Link } from 'react-router-dom';
import { DAILY, PLAY, type GameMeta } from '../games/registry';
import { todayNumber, formatDay } from '../lib/daily';
import { getStats, summarise, useStatsVersion } from '../lib/storage';
import { Countdown } from '../components/UI';
import { SHORT_LEAGUE, useLive } from '../lib/live';

/** A few of yesterday's results from the daily API-Football snapshot. Hidden if there's no data. */
function LiveStrip() {
  const { data } = useLive();
  if (!data?.results.length) return null;
  const order = Object.keys(SHORT_LEAGUE);
  const top = [...data.results].sort((a, b) => order.indexOf(a.league) - order.indexOf(b.league)).slice(0, 4);
  return (
    <Link to="/matchday" className="live-strip">
      <div className="row"><b className="grow kicker">Last night’s results</b><span className="small muted">All scores →</span></div>
      {top.map((m) => <div key={m.id} className="small live-strip-row"><span className="ellipsis">{m.home} <b className="mono">{m.hg}–{m.ag}</b> {m.away}</span><span className="muted">{SHORT_LEAGUE[m.league]}</span></div>)}
    </Link>
  );
}

function Card({ g, n }: { g: GameMeta; n: number }) {
  const today = todayNumber();
  const done = g.kind === 'daily' ? getStats(g.id).results[today] : undefined;
  const streak = g.kind === 'daily' ? summarise(g.id, today).streak : 0;
  return (
    <Link to={`/${g.kind}/${g.id}`} className={`card ${done ? 'done' : ''}`} style={{ ['--accent' as string]: g.accent }}>
      <div className="card-num" aria-hidden="true"><span>{n}</span><i>{g.emoji}</i></div>
      <div className="card-body">
        <h3>{g.name}</h3>
        <p>{g.tagline}</p>
      </div>
      <div className="card-meta">
        {done ? <span className={`pill ${done.won ? 'win' : 'lose'}`}>{done.won ? 'Solved' : 'Full time'}</span> : <span className="pill">{g.kind === 'daily' ? 'Kick off' : 'Play'}</span>}
        {streak > 0 && <span className="streak">🔥 {streak}</span>}
      </div>
    </Link>
  );
}

export default function Hub({ section }: { section: 'daily' | 'play' }) {
  useStatsVersion();
  const today = todayNumber();
  const { data: live } = useLive();
  // Live-data games (Table Shuffle) only show when today's snapshot has league tables.
  const daily = DAILY.filter((g) => !g.live || live?.leagues.some((l) => !l.cup && (l.table?.length ?? 0) >= 10));
  const doneCount = daily.filter((g) => getStats(g.id).results[today]).length;
  return (
    <div className="page">
      {section === 'daily' ? (
        <>
          <section className="hero">
            <div className="issue"><span>Official matchday programme</span><b>No. {today}</b></div>
            <h1 className="neon big">Today’s team sheet</h1>
            <p className="muted">{formatDay(today)} · new puzzles in <Countdown /></p>
            <div className="progress"><div style={{ width: `${(doneCount / daily.length) * 100}%` }} /></div>
            <p className="small muted">{doneCount}/{daily.length} done today</p>
          </section>
          <div className="section-title"><h2>Starting line-up</h2></div>
          <div className="cards">{daily.map((g, i) => <Card key={g.id} g={g} n={i + 1} />)}</div>
          <LiveStrip />
          <section className="promo">
            <h2>Want chaos instead?</h2>
            <p className="muted">Unlimited randomisers built for streams: spin careers, rip packs, take penalties.</p>
            <Link to="/play" className="btn primary">Go to Play →</Link>
          </section>
        </>
      ) : (
        <>
          <section className="hero">
            <div className="issue"><span>Training ground</span><b>Unlimited</b></div>
            <h1 className="neon big pink">The bench</h1>
            <p className="muted">Randomisers built for streams. Every run has a code: share it and your mates get the exact same luck.</p>
          </section>
          <div className="section-title"><h2>Subs warming up</h2></div>
          <div className="cards">{PLAY.map((g, i) => <Card key={g.id} g={g} n={i + 12} />)}</div>
        </>
      )}
    </div>
  );
}
