import { useEffect, useRef, useState } from 'react';

/**
 * Read-only Twitch chat via the public IRC websocket, using an anonymous "justinfan" login.
 * No OAuth app, no keys, nothing sent to chat. Viewers vote by typing 1, 2, 3 (or !1 …).
 */
export type ChatStatus = 'off' | 'connecting' | 'live' | 'error';

export function useTwitchChat(channel: string, onMessage: (user: string, text: string) => void) {
  const [status, setStatus] = useState<ChatStatus>('off');
  const cb = useRef(onMessage);
  useEffect(() => { cb.current = onMessage; });

  useEffect(() => {
    const ch = channel.trim().toLowerCase().replace(/^#/, '');
    if (!ch) { setStatus('off'); return; }
    let ws: WebSocket | null = null;
    let closed = false;
    try {
      setStatus('connecting');
      ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443');
      ws.onopen = () => {
        ws!.send('CAP REQ :twitch.tv/tags');
        ws!.send('PASS SCHMOOPIIE');
        ws!.send(`NICK justinfan${Math.floor(10000 + Math.random() * 80000)}`);
        ws!.send(`JOIN #${ch}`);
      };
      ws.onmessage = (ev) => {
        for (const line of String(ev.data).split('\r\n')) {
          if (!line) continue;
          if (line.startsWith('PING')) { ws!.send('PONG :tmi.twitch.tv'); continue; }
          if (line.includes(' 366 ')) setStatus('live'); // end of NAMES = joined
          const m = line.match(/display-name=([^;]*);.*? PRIVMSG #\S+ :(.*)$/) ?? line.match(/:(\w+)!\S+ PRIVMSG #\S+ :(.*)$/);
          if (m) cb.current(m[1] || 'viewer', m[2]);
        }
      };
      ws.onerror = () => setStatus('error');
      ws.onclose = () => { if (!closed) setStatus('error'); };
    } catch {
      setStatus('error');
    }
    return () => { closed = true; ws?.close(); };
  }, [channel]);

  return status;
}

/** Tally one vote per chatter for options 1..n. Call reset() when a new question starts. */
export function useChatVotes(channel: string, n: number, open: boolean) {
  const [votes, setVotes] = useState<Record<string, number>>({});
  const status = useTwitchChat(open ? channel : '', (user, text) => {
    const m = text.trim().match(/^!?(\d)\b/);
    if (!m) return;
    const v = Number(m[1]);
    if (v >= 1 && v <= n) setVotes((prev) => ({ ...prev, [user.toLowerCase()]: v }));
  });
  const counts = Array.from({ length: n }, (_, i) => Object.values(votes).filter((v) => v === i + 1).length);
  const total = counts.reduce((a, b) => a + b, 0);
  const leader = total ? counts.indexOf(Math.max(...counts)) : -1;
  return { status, counts, total, leader, reset: () => setVotes({}) };
}
