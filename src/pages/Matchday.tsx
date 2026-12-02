import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SHORT_LEAGUE, kickoffTime, updatedLabel, useLive, type LiveMatch } from '../lib/live';

function Logo({ src, size = 22 }: { src: string; size?: number }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <span className="live-logo" style={{ width: size, height: size }} />;
  return <img className="live-logo" src={src} width={size} height={size} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}

function MatchRow({ m }: { m: LiveMatch }) {
  const played = m.hg != null && m.ag != null;
  const live = !played || !['FT', 'AET', 'PEN', 'AWD', 'WO'].includes(m.status);
  return (
    <div className="match">
      <span className="match-team home"><span className="ellipsis">{m.home}</span><Logo src={m.homeLogo} /></span>
      <span className={`match-score ${live && !played ? 'ko' : ''}`}>
        {played ? `${m.hg}–${m.ag}` : ['PST', 'CANC', 'ABD'].includes(m.status) ? m.status : kickoffTime(m.kickoff)}
        {m.pens && <small> ({m.pens[0]}–{m.pens[1]} p)</small>}
      </span>
      <span className="match-team"><Logo src={m.awayLogo} /><span className="ellipsis">{m.away}</span></span>
    </div>
  );
}

function grouped(ms: LiveMatch[]) {
  const map = new Map<string, LiveMatch[]>();
  for (const m of ms) map.set(m.league, [...(map.get(m.league) ?? []), m]);
  return [...map.entries()];
}

export default function Matchday() {
  const { data, loading } = useLive();
  const [league, setLeague] = useState('premier-league');
  const [tab, setTab] = useState<'scores' | 'table' | 'scorers'>('scores');

  if (loading) return <div className="loading">Loading…</div>;
  if (!data) {
    return (
      <div className="page">
        <h1 className="neon">Matchday</h1>
        <div className="panel">
          <p><b>No live data yet.</b> Results, tables and top scorers appear here after the first daily update.</p>
          <p className="small muted">Site owner: connect a Blob store and add <code>API_FOOTBALL_KEY</code> in Vercel, then run both schedules once (see README).</p>
        </div>
      </div>
    );
  }

  const tables = data.leagues.filter((l) => l.table?.length);
  const hasScorers = data.leagues.some((l) => l.scorers?.length);
  const tabs = (['scores', 'table', 'scorers'] as const).filter((t) => t === 'scores' || (t === 'table' ? tables.length : hasScorers));
  const lg = data.leagues.find((l) => l.key === league) ?? tables[0] ?? data.leagues[0];

  return (
    <div className="page">
      <h1 className="neon">Matchday</h1>
      <p className="muted small">Updated {updatedLabel(data.updatedAt)} · refreshed once a day · data from API-Football</p>
      {!tables.length && (
        <p className="small muted">League tables and top scorers aren’t included in the current API-Football plan (the free plan doesn’t cover the {data.season}/{String(data.season + 1).slice(2)} season). Results and fixtures still update every day.</p>
      )}
      <div className="chips">
        {tabs.length > 1 && tabs.map((t) => (
          <button key={t} className={`chip ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>{t === 'scores' ? '⚽ Scores' : t === 'table' ? '📊 Tables' : '👟 Top scorers'}</button>
        ))}
      </div>

      {tab === 'scores' && (
        <>
          <h2>Results</h2>
          {data.results.length === 0 && <p className="muted">No results from our leagues yesterday.</p>}
          {grouped(data.results).map(([k, ms]) => (
            <section key={k} className="panel"><h3 className="league-head">{SHORT_LEAGUE[k] ?? k}</h3>{ms.map((m) => <MatchRow key={m.id} m={m} />)}</section>
          ))}
          <h2>Today</h2>
          {data.fixtures.length === 0 && <p className="muted">No games today in the leagues we follow.</p>}
          {grouped(data.fixtures).map(([k, ms]) => (
            <section key={k} className="panel"><h3 className="league-head">{SHORT_LEAGUE[k] ?? k}</h3>{ms.map((m) => <MatchRow key={m.id} m={m} />)}</section>
          ))}
          <p className="small muted">Kick-off times are in your time zone. Scores don’t update live; this page refreshes once a day.</p>
        </>
      )}

      {tab !== 'scores' && lg && (
        <>
          <div className="chips">
            {data.leagues.filter((l) => (tab === 'table' ? l.table?.length : l.scorers?.length)).map((l) => (
              <button key={l.key} className={`chip ${l.key === lg.key ? 'on' : ''}`} onClick={() => setLeague(l.key)}>{SHORT_LEAGUE[l.key] ?? l.name}</button>
            ))}
          </div>
          {tab === 'table' && lg.table && (
            <div className="panel live-table-wrap">
              <table className="live-table">
                <thead><tr><th>#</th><th className="left">Team</th><th>P</th><th>GD</th><th>Pts</th><th className="form-col">Form</th></tr></thead>
                <tbody>
                  {lg.table.map((r) => (
                    <tr key={r.rank} title={r.note}>
                      <td>{r.rank}</td>
                      <td className="left"><span className="row gap"><Logo src={r.logo} size={20} /><span className="ellipsis">{r.team}</span></span></td>
                      <td>{r.played}</td><td>{r.gd > 0 ? `+${r.gd}` : r.gd}</td><td><b>{r.points}</b></td>
                      <td className="form-col">{r.form.slice(-5).split('').map((c, i) => <span key={i} className={`form f${c}`}>{c}</span>)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {tab === 'table' && !lg.table && <p className="muted">No table for this competition.</p>}
          {tab === 'scorers' && (
            <div className="panel">
              {(lg.scorers ?? []).map((s, i) => (
                <div key={s.name + i} className="scorer">
                  <span className="muted">{i + 1}</span>
                  <Logo src={s.photo} size={36} />
                  <span className="grow"><b>{s.name}</b><div className="small muted row gap"><Logo src={s.teamLogo} size={14} />{s.team}</div></span>
                  <span className="center"><b className="big-num">{s.goals}</b><div className="small muted">{s.assists} ast</div></span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
      {tables.length > 0 && (
        <section className="promo">
          <h2>Think you know the table?</h2>
          <p className="muted">Today’s Table Shuffle uses these live standings.</p>
          <Link to="/daily/table" className="btn primary">Play Table Shuffle →</Link>
        </section>
      )}
    </div>
  );
}
