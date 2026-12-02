import { useMemo, useState } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Crest, PlayerPhoto } from '../../components/Media';
import { PlayerSearch } from '../../components/UI';
import { CLUB_BY_ID } from '../../data/clubs';
import { NOTABLE_PLAYERS, PLAYERS, PLAYER_BY_ID, sharedClub } from '../../data/players';
import type { Player } from '../../data/types';
import { dailyRng } from '../../lib/daily';
import { shuffle } from '../../lib/rng';
import { sfx } from '../../lib/sound';

const MAX_LINKS = 6;

let ADJ: Map<string, string[]> | null = null;
/** Team-mate graph over every player, built club by club (only players at the same club can link). */
function adjacency() {
  if (ADJ) return ADJ;
  const adj = new Map<string, Set<string>>(PLAYERS.map((p) => [p.id, new Set<string>()]));
  const byClub = new Map<string, Player[]>(); // loan spells count too, as they do for guesses
  for (const p of PLAYERS) for (const c of new Set(p.career.map((s) => s.club))) { const l = byClub.get(c); if (l) l.push(p); else byClub.set(c, [p]); }
  for (const ps of byClub.values()) {
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      if (sharedClub(ps[i], ps[j])) { adj.get(ps[i].id)!.add(ps[j].id); adj.get(ps[j].id)!.add(ps[i].id); }
    }
  }
  ADJ = new Map([...adj].map(([k, v]) => [k, [...v]]));
  return ADJ;
}

/** Breadth-first search from one player: predecessor of every reachable player. */
function bfs(from: string): Map<string, string | null> {
  const adj = adjacency();
  const prev = new Map<string, string | null>([[from, null]]);
  const q = [from];
  for (let h = 0; h < q.length; h++) for (const n of adj.get(q[h]) ?? []) if (!prev.has(n)) { prev.set(n, q[h]); q.push(n); }
  return prev;
}

function pathTo(prev: Map<string, string | null>, to: string): string[] | null {
  if (!prev.has(to)) return null;
  const path: string[] = [];
  for (let c: string | null = to; c; c = prev.get(c) ?? null) path.unshift(c);
  return path;
}

function puzzle(day: number) {
  const rng = dailyRng('linkup', day);
  // Two well-known players who never played together and have no team-mate in common.
  const famous = shuffle(rng, NOTABLE_PLAYERS.filter((p) => p.rating >= 76));
  for (const a of famous) {
    const prev = bfs(a.id);
    const b = famous.find((p) => p !== a && pathTo(prev, p.id)?.length === 4);
    if (b) return { start: a, end: b, best: pathTo(prev, b.id)! };
  }
  return { start: famous[0], end: famous[1], best: pathTo(bfs(famous[0].id), famous[1].id) ?? [famous[0].id, famous[1].id] };
}

export default function LinkUp() {
  const { day, state, setState } = useDaily<{ chain: string[]; gaveUp: boolean; misses: number }>('linkup', { chain: [], gaveUp: false, misses: 0 });
  const { start, end, best } = useMemo(() => puzzle(day), [day]);
  const [msg, setMsg] = useState('');
  const chain = [start, ...state.chain.map((id) => PLAYER_BY_ID[id])];
  const last = chain[chain.length - 1];
  const won = state.chain.length > 0 && !!sharedClub(last, end);
  const over = won || state.gaveUp || state.chain.length >= MAX_LINKS;

  const add = (p: Player) => {
    if (over) return;
    const club = sharedClub(last, p);
    if (!club) {
      sfx.bad();
      setState({ ...state, misses: state.misses + 1 });
      setMsg(`✗ ${p.name} never played alongside ${last.name} (in our data)`);
      setTimeout(() => setMsg(''), 2200);
      return;
    }
    sfx.good();
    setState({ ...state, chain: [...state.chain, p.id] });
  };

  const optimal = best.length - 2;
  const share = [`${shareHeader('Link Up', day)} ${won ? `${state.chain.length} link${state.chain.length === 1 ? '' : 's'} (best ${optimal})` : 'X'}`, `${start.name} → ${won ? '🔗'.repeat(state.chain.length) : '❌'} → ${end.name}`, location.origin].join('\n');

  const Link = ({ a, b }: { a: Player; b: Player }) => {
    const c = sharedClub(a, b);
    return c ? <div className="chain-link">⬇ <Crest clubId={c} size={18} /> {CLUB_BY_ID[c].name}</div> : <div className="chain-link">⬇</div>;
  };

  return (
    <DailyShell game="linkup" day={day} help={<>
      <p>Connect <b>{start.name}</b> to <b>{end.name}</b> through players who were <b>teammates</b> (same club, overlapping years).</p>
      <ul><li>Add players one at a time. Each must have played with the previous one.</li><li>You win when your last player was a teammate of the target.</li><li>Fewest links wins. Today’s best possible is {optimal}.</li></ul>
    </>}>
      <div className="chain">
        {chain.map((p, i) => (
          <div key={p.id + i} style={{ display: 'contents' }}>
            {i > 0 && <Link a={chain[i - 1]} b={p} />}
            <div className={`chain-node ${i === 0 ? 'end' : ''}`}><PlayerPhoto player={p} size={34} />{p.name}</div>
          </div>
        ))}
        {!over && <div className="chain-link">⬇ ? ⬇</div>}
        {won && <Link a={last} b={end} />}
        <div className="chain-node end"><PlayerPhoto player={end} size={34} />{end.name}</div>
      </div>
      {!over && (
        <>
          <PlayerSearch onPick={add} exclude={[start.id, end.id, ...state.chain]} placeholder={`Who played with ${last.name}?`} />
          <p className="center small" style={{ minHeight: 20 }}>{msg}</p>
          <div className="row center gap">
            <button className="btn" disabled={!state.chain.length} onClick={() => setState({ ...state, chain: state.chain.slice(0, -1) })}>↶ Undo</button>
            <button className="btn ghost" onClick={() => setState({ ...state, gaveUp: true })}>Give up</button>
          </div>
          <p className="center small muted">{MAX_LINKS - state.chain.length} links left</p>
        </>
      )}
      {over && (
        <DailyResult game="linkup" day={day} won={won} score={won ? Math.max(1, 10 - state.chain.length + optimal) : 0} guesses={state.chain.length}
          headline={won ? (state.chain.length <= optimal ? 'Perfect link!' : 'Linked up!') : 'Chain broken'}
          answer={<div className="small">One shortest route: {best.map((id) => PLAYER_BY_ID[id].name).join(' → ')}</div>}
          shareText={share} />
      )}
    </DailyShell>
  );
}
