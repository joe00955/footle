import { useMemo, useState } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Crest, PlayerPhoto } from '../../components/Media';
import { PlayerSearch } from '../../components/UI';
import { CLUB_BY_ID } from '../../data/clubs';
import { PLAYERS, PLAYER_BY_ID, sharedClub } from '../../data/players';
import type { Player } from '../../data/types';
import { dailyRng } from '../../lib/daily';
import { shuffle } from '../../lib/rng';
import { sfx } from '../../lib/sound';

const MAX_LINKS = 6;

let ADJ: Record<string, string[]> | null = null;
function adjacency() {
  if (ADJ) return ADJ;
  ADJ = Object.fromEntries(PLAYERS.map((p) => [p.id, [] as string[]]));
  for (let i = 0; i < PLAYERS.length; i++) for (let j = i + 1; j < PLAYERS.length; j++) {
    if (sharedClub(PLAYERS[i], PLAYERS[j])) { ADJ[PLAYERS[i].id].push(PLAYERS[j].id); ADJ[PLAYERS[j].id].push(PLAYERS[i].id); }
  }
  return ADJ;
}

function shortest(from: string, to: string): string[] | null {
  const adj = adjacency();
  const prev: Record<string, string | null> = { [from]: null };
  const q = [from];
  while (q.length) {
    const cur = q.shift()!;
    if (cur === to) break;
    for (const n of adj[cur]) if (!(n in prev)) { prev[n] = cur; q.push(n); }
  }
  if (!(to in prev)) return null;
  const path: string[] = [];
  for (let c: string | null = to; c; c = prev[c]) path.unshift(c);
  return path;
}

function puzzle(day: number) {
  const rng = dailyRng('linkup', day);
  const famous = shuffle(rng, PLAYERS.filter((p) => p.rating >= 76));
  for (let i = 0; i < famous.length; i++) for (let j = i + 1; j < famous.length; j++) {
    const path = shortest(famous[i].id, famous[j].id);
    if (path && path.length === 4) return { start: famous[i], end: famous[j], best: path };
  }
  const path = shortest(famous[0].id, famous[1].id)!;
  return { start: famous[0], end: famous[1], best: path };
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
