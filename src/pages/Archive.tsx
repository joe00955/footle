import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DAILY } from '../games/registry';
import { formatDay, todayNumber } from '../lib/daily';
import { getStats } from '../lib/storage';

export default function Archive() {
  const today = todayNumber();
  const games = DAILY.filter((g) => !g.live);
  const [game, setGame] = useState(games[0].id);
  const results = getStats(game).results;
  const days = Array.from({ length: Math.max(0, today) }, (_, i) => today - i);
  return (
    <div className="page">
      <h1 className="neon">Archive</h1>
      <p className="muted">Every past puzzle, playable any time. Archive results count towards your stats but not today’s streak.</p>
      <div className="chips">
        {games.map((g) => (
          <button key={g.id} className={`chip ${g.id === game ? 'on' : ''}`} onClick={() => setGame(g.id)}>{g.emoji} {g.name}</button>
        ))}
      </div>
      {days.length === 0 && <p>The first puzzle hasn’t dropped yet.</p>}
      <div className="archive-grid">
        {days.map((d) => {
          const r = results[d];
          return (
            <Link key={d} to={`/daily/${game}${d === today ? '' : `?day=${d}`}`} className={`archive-day ${r ? (r.won ? 'win' : 'lose') : ''}`}>
              <b>#{d}</b>
              <span className="small">{formatDay(d)}</span>
              <span>{r ? (r.won ? '✓' : '✗') : d === today ? 'Today' : 'Play'}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
