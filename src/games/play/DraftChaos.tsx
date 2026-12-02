import { useMemo, useState } from 'react';
import { Flag, PlayerPhoto } from '../../components/Media';
import { PLAYERS, PLAYER_BY_ID } from '../../data/players';
import type { Player, Pos } from '../../data/types';
import { int, pick, shuffle } from '../../lib/rng';
import { useSettings } from '../../lib/settings';
import { simMatch } from '../../lib/sim';
import { sfx } from '../../lib/sound';
import { usePersistent } from '../../lib/storage';
import { Choices, PlayShell, RunBar, StartPanel, useRun } from './common';

const FORMATS: { name: string; slots: Pos[] }[] = [
  { name: 'Classic five', slots: ['GK', 'DF', 'MF', 'MF', 'FW'] },
  { name: 'All-out attack', slots: ['GK', 'MF', 'FW', 'FW', 'FW'] },
  { name: 'Park the bus', slots: ['GK', 'DF', 'DF', 'DF', 'FW'] },
  { name: 'Diamond', slots: ['GK', 'DF', 'MF', 'MF', 'MF'] },
];
const price = (p: Player) => Math.round(4 + Math.max(0, p.rating - 62) ** 1.55);

interface Run { picks: [string[], string[]]; names: [string, string] }

export default function DraftChaos() {
  const { code, start, rng } = useRun('draft');
  const { settings } = useSettings();
  const setup = useMemo(() => {
    if (!code) return null;
    const r = rng('setup');
    const format = pick(r, FORMATS);
    const budget = int(r, 9, 22) * 10;
    // Pool: enough of each position to go round.
    const byPos = (pos: Pos, n: number) => shuffle(r, PLAYERS.filter((p) => p.pos === pos)).slice(0, n);
    const pool = shuffle(r, [...byPos('GK', 5), ...byPos('DF', 9), ...byPos('MF', 9), ...byPos('FW', 9)]);
    return { format, budget, pool };
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const [store, setStore] = usePersistent<Record<string, Run>>('draft-runs', {});
  const run: Run = (code && store[code]) || { picks: [[], []], names: ['Player 1', settings.twitchChannel ? 'Chat' : 'Player 2'] };
  const [chatDrafts, setChatDrafts] = useState(false);
  const save = (r: Run) => setStore((s) => ({ ...s, [code]: r }));

  const n = setup?.format.slots.length ?? 5;
  const turn = run.picks[0].length <= run.picks[1].length ? 0 : 1; // alternate, P1 first
  const over = !!setup && run.picks[0].length >= n && run.picks[1].length >= n;
  const taken = new Set([...run.picks[0], ...run.picks[1]]);
  const spent = (t: 0 | 1) => run.picks[t].reduce((s, id) => s + price(PLAYER_BY_ID[id]), 0);
  const openSlots = (t: 0 | 1) => {
    const need = [...(setup?.format.slots ?? [])];
    for (const id of run.picks[t]) { const i = need.indexOf(PLAYER_BY_ID[id].pos); if (i >= 0) need.splice(i, 1); }
    return need;
  };
  const canPick = (t: 0 | 1, p: Player) => {
    if (taken.has(p.id) || !setup) return false;
    const left = setup.budget - spent(t);
    const slotsLeft = openSlots(t);
    if (!slotsLeft.includes(p.pos)) return false;
    // Must leave at least £4m per remaining slot.
    return price(p) <= left - (slotsLeft.length - 1) * 4;
  };
  const draft = (p: Player) => {
    if (!canPick(turn, p)) return;
    sfx.good();
    const picks: Run['picks'] = [[...run.picks[0]], [...run.picks[1]]];
    picks[turn].push(p.id);
    save({ ...run, picks });
  };
  // If someone is stuck (nothing affordable), give them the cheapest fitting player.
  const stuck = setup && !over && !setup.pool.some((p) => canPick(turn, p));
  const suggestions = useMemo(() => (setup && !over ? shuffle(rng(`sugg:${run.picks[0].length + run.picks[1].length}`), setup.pool.filter((p) => canPick(turn, p))).slice(0, 3) : []), [setup, over, run.picks[0].length, run.picks[1].length]); // eslint-disable-line react-hooks/exhaustive-deps

  const match = useMemo(() => {
    if (!over) return null;
    const str = (t: 0 | 1) => run.picks[t].reduce((s, id) => s + PLAYER_BY_ID[id].rating, 0) / n;
    const r = rng('match');
    const [a, b] = simMatch(r, str(0), str(1));
    const scorers = (t: 0 | 1, goals: number) => Array.from({ length: goals }, () => {
      const outfield = run.picks[t].map((id) => PLAYER_BY_ID[id]).filter((p) => p.pos !== 'GK');
      const w = outfield.flatMap((p) => Array(p.pos === 'FW' ? 4 : p.pos === 'MF' ? 2 : 1).fill(p));
      return `${pick(r, w).name.split(' ').slice(-1)[0]} ${int(r, 2, 89)}′`;
    });
    return { a, b, sa: scorers(0, a), sb: scorers(1, b), s0: Math.round(str(0)), s1: Math.round(str(1)) };
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  const winner = match ? (match.a > match.b ? run.names[0] : match.b > match.a ? run.names[1] : null) : null;

  return (
    <PlayShell game="draft" help={<>
      <p>Two managers, one random format and one random budget. Take turns drafting real players into your five-a-side, then it’s a one-off match.</p>
      <ul><li>Prices depend on player quality. Each manager must fill every slot within budget.</li><li>Play 1v1 on one screen, or switch on “Chat drafts for Player 2” to take on your Twitch chat.</li></ul>
    </>}>
      {!setup && <StartPanel title="⚔️ Draft Chaos" cta="Roll the format" onStart={start} />}
      {setup && (
        <>
          <div className="stage">
            <h3>{setup.format.name} · budget £{setup.budget}m each</h3>
            <div className="row center gap">
              {[0, 1].map((t) => (
                <div key={t} className="panel" style={{ minWidth: 220, borderColor: !over && turn === t ? 'var(--accent)' : undefined }}>
                  <input value={run.names[t]} onChange={(e) => { const names = [...run.names] as [string, string]; names[t] = e.target.value; save({ ...run, names }); }} style={{ fontWeight: 800, textAlign: 'center' }} />
                  <p className="small muted">£{setup.budget - spent(t as 0 | 1)}m left · needs {openSlots(t as 0 | 1).join(', ') || 'nothing'}</p>
                  {run.picks[t].map((id) => <div key={id} className="row gap small"><PlayerPhoto player={PLAYER_BY_ID[id]} size={24} />{PLAYER_BY_ID[id].name} <span className="muted">£{price(PLAYER_BY_ID[id])}m</span></div>)}
                </div>
              ))}
            </div>
            {settings.twitchChannel && !over && <label className="small"><input type="checkbox" checked={chatDrafts} onChange={(e) => setChatDrafts(e.target.checked)} /> Chat drafts for {run.names[1]}</label>}
          </div>
          {!over && turn === 1 && chatDrafts ? (
            <div className="stage">
              <h3>{run.names[1]}’s pick: chat, vote!</h3>
              <Choices qid={`${code}:${run.picks[1].length}`} seconds={20} options={suggestions.map((p) => ({ label: `${p.name} · £${price(p)}m`, desc: `${p.pos} · rated ${p.rating}` }))} onPick={(i) => suggestions[i] && draft(suggestions[i])} />
            </div>
          ) : !over && (
            <>
              <h3 className="center">{run.names[turn]} to pick</h3>
              {stuck && <p className="center"><button className="btn" onClick={() => { const cheapest = setup.pool.filter((p) => !taken.has(p.id) && openSlots(turn).includes(p.pos)).sort((a, b) => price(a) - price(b))[0]; const picks: Run['picks'] = [[...run.picks[0]], [...run.picks[1]]]; picks[turn].push(cheapest.id); save({ ...run, picks }); }}>Out of money: take the cheapest player</button></p>}
              <div className="cards-row">
                {setup.pool.filter((p) => !taken.has(p.id)).map((p) => (
                  <button key={p.id} className="pcard" disabled={!canPick(turn, p)} style={{ opacity: canPick(turn, p) ? 1 : 0.35 }} onClick={() => draft(p)}>
                    <div className="rarity">{p.pos}</div><div className="ovr">£{price(p)}m</div>
                    <PlayerPhoto player={p} size={56} style={{ margin: '4px auto' }} /><b className="small">{p.name}</b><div className="small"><Flag code={p.nat} /> {p.rating}</div>
                  </button>
                ))}
              </div>
            </>
          )}
          {match && (
            <div className="stage">
              <div className="bigreveal">{run.names[0]} {match.a}–{match.b} {run.names[1]}</div>
              <p className="small">{match.sa.join(', ') || '—'} | {match.sb.join(', ') || '—'}</p>
              <h3>{winner ? `${winner} wins!` : 'Honours even'}</h3>
              <RunBar code={code} onNew={() => start()} text={`Draft Chaos: ${run.names[0]} ${match.a}-${match.b} ${run.names[1]}`} card={{
                kicker: 'Draft Chaos', title: `${match.a}–${match.b}`, subtitle: `${run.names[0]} vs ${run.names[1]} · ${setup.format.name}`,
                lines: [0, 1, 2, 3, 4].map((i) => ({ label: PLAYER_BY_ID[run.picks[0][i]]?.name ?? '', value: PLAYER_BY_ID[run.picks[1][i]]?.name ?? '' })),
                verdict: winner ? `${winner} wins` : 'Draw',
              }} />
            </div>
          )}
        </>
      )}
    </PlayShell>
  );
}
