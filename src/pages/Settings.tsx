import { useState } from 'react';
import { POOL_LABEL } from '../lib/pool';
import { useSettings, type Pool, type Theme } from '../lib/settings';
import { useTwitchChat } from '../lib/twitch';

function Toggle({ label, desc, on, set }: { label: string; desc: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="setting">
      <div className="grow"><b>{label}</b><p className="muted small">{desc}</p></div>
      <input type="checkbox" className="switch" checked={on} onChange={(e) => set(e.target.checked)} />
    </label>
  );
}

export default function SettingsPage() {
  const { settings, update } = useSettings();
  const [channel, setChannel] = useState(settings.twitchChannel);
  const [testing, setTesting] = useState('');
  const [last, setLast] = useState('');
  const status = useTwitchChat(testing, (u, t) => setLast(`${u}: ${t}`));
  return (
    <div className="page narrow">
      <h1 className="neon">Settings</h1>
      <h2>General</h2>
      <div className="setting">
        <div className="grow"><b>Look</b><p className="muted small">Matchday programme by day, floodlights at night.</p></div>
        <div className="seg" role="group" aria-label="Theme">
          {(['auto', 'light', 'dark'] as Theme[]).map((t) => (
            <button key={t} className={settings.theme === t ? 'on' : ''} onClick={() => update({ theme: t })}>{t === 'auto' ? 'Auto' : t === 'light' ? 'Programme' : 'Floodlights'}</button>
          ))}
        </div>
      </div>
      <Toggle label="Sound effects" desc="Drumrolls, whistles and fanfares." on={settings.sound} set={(v) => update({ sound: v })} />
      <label className="setting">
        <div className="grow"><b>Player pool</b><p className="muted small">Which players Footle, Surname and the randomisers draw from.</p></div>
        <select value={settings.pool} onChange={(e) => update({ pool: e.target.value as Pool })}>
          {(Object.keys(POOL_LABEL) as Pool[]).map((p) => <option key={p} value={p}>{POOL_LABEL[p]}</option>)}
        </select>
      </label>

      <h2>🎥 Streamer mode</h2>
      <Toggle label="Streamer mode" desc="Bigger text and buttons, less clutter. Also toggled with the 🎥 button." on={settings.streamer} set={(v) => update({ streamer: v })} />
      <Toggle label="Green screen background" desc="Flat chroma-key green so you can key Footle over your camera." on={settings.chroma} set={(v) => update({ chroma: v })} />
      <Toggle label="Hide spoilers" desc="Answers stay hidden behind a Reveal button so chat doesn’t see them by accident." on={settings.hideSpoilers} set={(v) => update({ hideSpoilers: v })} />

      <h2>💬 Twitch chat voting</h2>
      <p className="muted small">In Agent’s Phone, Wonderkid or Washout, Manager Sim and Draft Chaos, chat votes by typing <b>1</b>, <b>2</b>, <b>3</b>… Footle only reads chat — it never logs in or posts.</p>
      <div className="row gap">
        <input className="grow" placeholder="your_channel" value={channel} onChange={(e) => setChannel(e.target.value)} />
        <button className="btn primary" onClick={() => update({ twitchChannel: channel.trim() })}>Save</button>
        <button className="btn" onClick={() => setTesting(testing ? '' : channel.trim())}>{testing ? 'Stop test' : 'Test'}</button>
      </div>
      {testing && <p className="small">Status: <b>{status}</b>{last && <> · last message — {last}</>}</p>}
      {settings.twitchChannel && <p className="small muted">Saved channel: <b>{settings.twitchChannel}</b></p>}

      <h2>Data</h2>
      <button className="btn danger" onClick={() => {
        if (!confirm('Delete all your stats, streaks and settings on this device?')) return;
        try { Object.keys(localStorage).filter((k) => k.startsWith('footle:')).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
        location.reload();
      }}>Reset all stats</button>
    </div>
  );
}
