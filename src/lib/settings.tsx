import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { usePersistent } from './storage';

export type Pool = 'all' | 'pl' | 'retro' | 'current';
export type Theme = 'auto' | 'light' | 'dark';

export interface Settings {
  sound: boolean;
  streamer: boolean; // bigger text, no clutter
  chroma: boolean; // flat green background for keying out
  hideSpoilers: boolean; // answers stay hidden until clicked
  pool: Pool; // player pool for Footle / Surname / randomisers
  twitchChannel: string;
  theme: Theme; // programme (light), floodlights (dark) or follow the device
}

const DEFAULTS: Settings = { sound: true, streamer: false, chroma: false, hideSpoilers: false, pool: 'all', twitchChannel: '', theme: 'auto' };

const Ctx = createContext<{ settings: Settings; update: (p: Partial<Settings>) => void }>({ settings: DEFAULTS, update: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = usePersistent<Settings>('settings', DEFAULTS);
  const merged = { ...DEFAULTS, ...settings };
  useEffect(() => {
    const cl = document.documentElement.classList;
    cl.toggle('streamer', merged.streamer);
    cl.toggle('chroma', merged.chroma);
  }, [merged.streamer, merged.chroma]);
  useEffect(() => {
    const el = document.documentElement;
    if (merged.theme === 'auto') delete el.dataset.theme; else el.dataset.theme = merged.theme;
  }, [merged.theme]);
  return <Ctx.Provider value={{ settings: merged, update: (p) => setSettings((s) => ({ ...DEFAULTS, ...s, ...p })) }}>{children}</Ctx.Provider>;
}

export const useSettings = () => useContext(Ctx);
