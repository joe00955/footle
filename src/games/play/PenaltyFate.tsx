import { useMemo, useState } from 'react';
import { Crest, PlayerPhoto } from '../../components/Media';
import { CLUBS, CLUB_BY_ID } from '../../data/clubs';
import { PLAYER_BY_ID } from '../../data/players';
import type { Player } from '../../data/types';
import { pick } from '../../lib/rng';
import { playersAt } from '../../lib/sim';
import { sfx } from '../../lib/sound';
import { usePersistent } from '../../lib/storage';
import { PlayShell, RunBar, StartPanel, useRun } from './common';

const CLUBS_WITH_SQUADS = CLUBS.filter((c) => playersAt(c.id).length >= 8).map((c) => c.id);
const SPOTS = [[12, 14], [46, 10], [80, 14], [12, 56], [46, 60], [80, 56]]; // ball % positions (x, y) in goal
const LINES_GOAL = ['Buries it!', 'Top bins!', 'Sends the keeper the wrong way!', 'Panenka! The audacity!', 'Smashed in off the bar!'];
const LINES_SAVE = ['SAVED!', 'Keeper guessed right!', 'Brilliant stop!'];
const LINES_MISS = ['Blazed over the bar!', 'Off the post!', 'Into row Z!'];

interface Kick { who: string; side: 0 | 1; scored: boolean; spot: number; dive: number; line: string }

export default function PenaltyFate() {
  const { code, start, rng } = useRun('penalties');
  const setup = useMemo(() => {
    if (!code) return null;
    const r = rng('setup');
    const mine = pick(r, CLUBS_WITH_SQUADS);
    const opp = pick(r, CLUBS_WITH_SQUADS.filter((c) => c !== mine));
    const oppSquad = playersAt(opp).sort((a, b) => b.rating - a.rating);
    return { mine, opp, squad: playersAt(mine).sort((a, b) => b.rating - a.rating).slice(0, 12), oppTakers: oppSquad.filter((p) => p.pos !== 'GK').slice(0, 5), oppKeeper: oppSquad.find((p) => p.pos === 'GK') };
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const [store, setStore] = usePersistent<Record<string, string[]>>('pen-runs', {});
  const takers = (code && store[code]) || [];
  const ready = takers.length === 5;
  const [kicks, setKicks] = useState<Kick[]>([]);
  const [anim, setAnim] = useState<Kick | null>(null);
  const [lastCode, setLastCode] = useState(code);
  if (lastCode !== code) { setLastCode(code); setKicks([]); setAnim(null); }

  const myKeeper = setup?.squad.find((p) => p.pos === 'GK');
  const prob = (p: Player, keeper?: Player) => 0.76 + (p.rating - 80) * 0.006 + ({ FW: 0.04, MF: 0.02, DF: -0.03, GK: -0.15 } as const)[p.pos] - (keeper ? (keeper.rating - 80) * 0.004 : 0);

  const score = (side: 0 | 1) => kicks.filter((k) => k.side === side && k.scored).length;
  const taken = (side: 0 | 1) => kicks.filter((k) => k.side === side).length;
  const decided = (() => {
    const a = score(0), b = score(1), ta = taken(0), tb = taken(1);
    if (ta <= 5 && tb <= 5) {
      if (a > b + (5 - tb)) return 0;
      if (b > a + (5 - ta)) return 1;
      if (ta === 5 && tb === 5 && a !== b) return a > b ? 0 : 1;
      return null;
    }
    return ta === tb && a !== b ? (a > b ? 0 : 1) : null;
  })();

  const kick = () => {
    if (!setup || decided !== null || anim) return;
    const side: 0 | 1 = taken(0) <= taken(1) ? 0 : 1;
    const n = taken(side);
    const list = side === 0 ? takers.map((id) => PLAYER_BY_ID[id]) : setup.oppTakers;
    const p = list[n % list.length];
    const r = rng(`kick:${kicks.length}`);
    const scored = r() < prob(p, side === 0 ? setup.oppKeeper : myKeeper);
    const spot = Math.floor(r() * 6);
    const missedWide = !scored && r() < 0.35;
    const dive = scored ? (spot + 1 + Math.floor(r() * 2)) % 3 : missedWide ? Math.floor(r() * 3) : spot % 3;
    const line = scored ? pick(r, LINES_GOAL) : missedWide ? pick(r, LINES_MISS) : pick(r, LINES_SAVE);
    const k: Kick = { who: p.name, side, scored, spot: missedWide ? -1 : spot, dive, line };
    sfx.whistle();
    setAnim(k);
    setTimeout(() => { (scored ? sfx.crowd : sfx.bad)(); }, 600);
    setTimeout(() => { setKicks((ks) => [...ks, k]); setAnim(null); }, 1500);
  };

  const ballPos = anim ? (anim.spot < 0 ? { left: '50%', top: '-30%' } : { left: `${SPOTS[anim.spot][0]}%`, top: `${SPOTS[anim.spot][1]}%` }) : { left: '48%', top: '120%' };
  const keeperLeft = anim ? ['8%', '42%', '74%'][anim.dive] : '42%';
  const won = decided === 0;
  const mine = setup ? CLUB_BY_ID[setup.mine] : null, opp = setup ? CLUB_BY_ID[setup.opp] : null;

  return (
    <PlayShell game="penalties" help={<>
      <p>You get a random club’s <b>all-time squad</b> (players from Footle’s database who played there). Pick your <b>five penalty takers</b> in order, then take on another club’s legends in a shootout.</p>
      <ul><li>Better and more attacking players score more often, but anything can happen.</li><li>Level after five? Sudden death.</li></ul>
    </>}>
      {!setup && <StartPanel title="🥅 Penalty Fate" cta="Draw the clubs" onStart={start} />}
      {setup && mine && opp && (
        <>
          <div className="stage">
            <div className="row center gap"><Crest clubId={mine.id} size={48} /><h2>{mine.name}</h2><span className="muted">vs</span><h2>{opp.name}</h2><Crest clubId={opp.id} size={48} /></div>
            {ready && <h2 className="neon">{score(0)} – {score(1)}</h2>}
            {ready && <div className="row center gap"><div className="tally">{kicks.filter((k) => k.side === 0).map((k, i) => <i key={i} className={k.scored ? 'g' : 'm'} />)}</div><span>|</span><div className="tally">{kicks.filter((k) => k.side === 1).map((k, i) => <i key={i} className={k.scored ? 'g' : 'm'} />)}</div></div>}
          </div>
          {!ready && (
            <div className="stage">
              <h3>Pick taker #{takers.length + 1}</h3>
              <div className="cards-row">
                {setup.squad.filter((p) => !takers.includes(p.id)).map((p) => (
                  <button key={p.id} className="pcard" onClick={() => { sfx.click(); setStore((s) => ({ ...s, [code]: [...takers, p.id] })); }}>
                    <div className="rarity">{p.pos}</div><div className="ovr">{p.rating}</div>
                    <PlayerPhoto player={p} size={56} style={{ margin: '4px auto' }} /><b className="small">{p.name}</b>
                  </button>
                ))}
              </div>
              {takers.length > 0 && <p className="small">Order: {takers.map((id, i) => `${i + 1}. ${PLAYER_BY_ID[id].name}`).join(' · ')} <button className="btn ghost" onClick={() => setStore((s) => ({ ...s, [code]: takers.slice(0, -1) }))}>Undo</button></p>}
            </div>
          )}
          {ready && (
            <div className="stage">
              <div className="goal">
                <div className="keeper" style={{ left: keeperLeft, transform: anim ? `rotate(${anim.dive === 0 ? -50 : anim.dive === 2 ? 50 : 0}deg)` : undefined }}>🧤</div>
                <div className="ball" style={ballPos} />
              </div>
              <p style={{ minHeight: 24 }}>{anim ? <b>{anim.who}…</b> : kicks.length ? <><b>{kicks[kicks.length - 1].who}</b>: {kicks[kicks.length - 1].line}</> : 'Ready when you are.'}</p>
              {decided === null ? (
                <button className="btn primary big" disabled={!!anim} onClick={kick}>{taken(0) <= taken(1) ? `⚽ ${mine.short} to shoot` : `⚽ ${opp.short} to shoot`}</button>
              ) : (
                <>
                  <div className="bigreveal" style={{ color: won ? 'var(--green)' : 'var(--red)' }}>{won ? `${mine.name} WIN!` : `${opp.name} win`}</div>
                  <RunBar code={code} onNew={() => start()} text={`Penalty Fate: ${mine.name} ${score(0)}-${score(1)} ${opp.name} on pens`} card={{
                    kicker: 'Penalty Fate', title: `${score(0)} – ${score(1)}`, subtitle: `${mine.name} vs ${opp.name}`,
                    lines: kicks.map((k) => ({ label: k.side === 0 ? mine.short : opp.short, value: `${k.who} ${k.scored ? '✓' : '✗'}`, color: k.scored ? '#39ff14' : '#ff3b5c' })),
                    verdict: won ? 'We win!' : 'Heartbreak', verdictColor: won ? '#39ff14' : '#ff3b5c',
                  }} />
                </>
              )}
            </div>
          )}
        </>
      )}
    </PlayShell>
  );
}
