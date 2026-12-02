import { Suspense, useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { gameById } from './games/registry';
import Archive from './pages/Archive';
import Credits from './pages/Credits';
import Hub from './pages/Hub';
import Matchday from './pages/Matchday';
import SettingsPage from './pages/Settings';
import { useSettings } from './lib/settings';
import { Logo } from './components/Brand';

function GameRoute({ kind }: { kind: 'daily' | 'play' }) {
  const { id = '' } = useParams();
  const meta = gameById(id);
  if (!meta || meta.kind !== kind) return <NotFound />;
  const C = meta.Component;
  return <Suspense fallback={<div className="loading">Loading…</div>}><C key={useLocation().search} /></Suspense>;
}

function NotFound() {
  return <div className="page center"><h1 className="neon">Offside!</h1><p>That page doesn’t exist.</p><Link className="btn primary" to="/">Back to games</Link></div>;
}

export default function App() {
  const { pathname } = useLocation();
  const { settings, update } = useSettings();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="app">
      <nav className="topbar">
        <Link to="/" className="logo" aria-label="Footle home"><Logo /></Link>
        <div className="nav-links">
          <NavLink to="/" end>Daily</NavLink>
          <NavLink to="/play">Play</NavLink>
          <NavLink to="/matchday">Scores</NavLink>
          <NavLink to="/archive">Archive</NavLink>
        </div>
        <button className={`icon-btn ${settings.streamer ? 'on' : ''}`} title="Streamer mode" aria-label="Toggle streamer mode" onClick={() => update({ streamer: !settings.streamer })}>🎥</button>
        <Link to="/settings" className="icon-btn" aria-label="Settings">⚙️</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Hub section="daily" />} />
          <Route path="/play" element={<Hub section="play" />} />
          <Route path="/daily/:id" element={<GameRoute kind="daily" />} />
          <Route path="/play/:id" element={<GameRoute kind="play" />} />
          <Route path="/matchday" element={<Matchday />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <span>Footle is an unofficial fan project. Not affiliated with any club, league or the NYT.</span>
        <Link to="/credits">Image credits</Link>
      </footer>
    </div>
  );
}
