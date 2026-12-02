import { useEffect, useMemo, useRef, useState } from 'react';
import { Ball } from '../../components/Brand';
import { celebrate, Scoreboard, Stamp } from '../../components/Fx';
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
/** Ball target (% of the scene) for each spot: columns left/centre/right, rows high/low. */
const SPOTS = [[25, 21], [50, 19], [75, 21], [25, 47], [50, 49], [75, 47]];
const MISS = [[50, -8], [92, 24], [8, 26]]; // over the bar, wide right, wide left

function Keeper({ color, trim }: { color: string; trim: string }) {
  return (
    <svg viewBox="0 0 120 110" aria-hidden="true">
      <g stroke="#16181d" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M60 46 L20 22 M60 46 L100 22" fill="none" stroke={color} strokeWidth="13" />
        <path d="M60 46 L20 22 M60 46 L100 22" fill="none" strokeWidth="2" />
        <circle cx="16" cy="19" r="10" fill={trim} />
        <circle cx="104" cy="19" r="10" fill={trim} />
        <path d="M44 40 h32 l4 34 h-40 z" fill={color} />
        <path d="M46 74 L40 104 M74 74 L80 104" strokeWidth="11" stroke="#16181d" />
        <path d="M46 74 L40 104 M74 74 L80 104" strokeWidth="6" stroke={trim} />
        <circle cx="60" cy="27" r="13" fill="#e8b48a" />
        <path d="M47 24 q13 -14 26 0" fill="#3b2a1e" />
      </g>
    </svg>
  );
}
const LINES_GOAL = ['Buries it!', 'Top bins!', 'Sends the keeper the wrong way!', 'Panenka! The audacity!', 'Smashed in off the bar!'];
const LINES_SAVE = ['SAVED!', 'Keeper guessed right!', 'Brilliant stop!'];
const LINES_MISS = ['Blazed over the bar!', 'Off the post!', 'Into row Z!'];

interface Kick { who: string; side: 0 | 1; scored: boolean; spot: number; miss: number; dive: number; line: string }
type Phase = 'runup' | 'flight' | 'result';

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
  const [phase, setPhase] = useState<Phase>('runup');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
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
    const k: Kick = { who: p.name, side, scored, spot: missedWide ? -1 : spot, miss: Math.floor(r() * 3), dive, line };
    sfx.whistle();
    setAnim(k);
    setPhase('runup');
    later(900, () => { setPhase('flight'); sfx.kick(); });
    later(1400, () => {
      setPhase('result');
      if (scored) { sfx.net(); later(80, sfx.crowd); }
      else if (missedWide) sfx.groan();
      else { sfx.bad(); later(150, sfx.groan); }
    });
    later(2600, () => { setKicks((ks) => [...ks, k]); setAnim(null); setPhase('runup'); });
  };

  const flying = anim && phase !== 'runup';
  const target = anim ? (anim.spot < 0 ? MISS[anim.miss] : SPOTS[anim.spot]) : [50, 88];
  const ballStyle = flying ? { left: `${target[0]}%`, top: `${target[1]}%`, width: '6%' } : { left: '50%', top: '88%', width: '9%' };
  const diving = anim && phase !== 'runup';
  const keeperT = !diving ? 'none' : anim!.dive === 0 ? 'translate(-95%, -6%) rotate(-62deg)' : anim!.dive === 2 ? 'translate(95%, -6%) rotate(62deg)' : 'translateY(-14%)';
  const won = decided === 0;
  useEffect(() => { if (decided === 0) { celebrate(); sfx.fanfare(); } else if (decided === 1) sfx.sad(); }, [decided]);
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
            <Scoreboard home={mine.short} away={opp.short} hs={ready ? score(0) : 0} as={ready ? score(1) : 0}
              homeBadge={<Crest clubId={mine.id} size={34} />} awayBadge={<Crest clubId={opp.id} size={34} />} />
            {ready && <div className="row center gap" style={{ marginTop: 6 }}><div className="tally">{Array.from({ length: Math.max(5, taken(0)) }, (_, i) => { const k = kicks.filter((x) => x.side === 0)[i]; return <i key={i} className={k ? (k.scored ? 'g' : 'm') : ''} />; })}</div><span className="small">pens</span><div className="tally">{Array.from({ length: Math.max(5, taken(1)) }, (_, i) => { const k = kicks.filter((x) => x.side === 1)[i]; return <i key={i} className={k ? (k.scored ? 'g' : 'm') : ''} />; })}</div></div>}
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
              <div className="goal-scene">
                <svg className="goal-svg" viewBox="0 0 155 100" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <pattern id="net" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0 L5 5 M5 0 L0 5" stroke="rgba(255,255,255,0.55)" strokeWidth="0.5" /></pattern>
                  </defs>
                  <path d="M0 62 H155" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" />
                  <path d="M38 62 L48 76 H107 L117 62" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
                  <ellipse cx="77.5" cy="90" rx="2.4" ry="1.1" fill="#fffdf5" />
                  <g className={`goal-net ${anim && phase === 'result' && anim.scored ? 'ripple' : ''}`}>
                    <path d="M22 10 L30 4 H125 L133 10 V62 H22 Z" fill="url(#net)" />
                    <path d="M22 10 L30 4 H125 L133 10" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.8" />
                  </g>
                  <path d="M22 62 V10 H133 V62" fill="none" stroke="#16181d" strokeWidth="4.2" strokeLinejoin="round" />
                  <path d="M22 62 V10 H133 V62" fill="none" stroke="#fffdf5" strokeWidth="2.6" strokeLinejoin="round" />
                </svg>
                <div className="keeper-svg" style={{ transform: keeperT }}>
                  <Keeper color={(anim?.side ?? (taken(0) <= taken(1) ? 0 : 1)) === 0 ? opp.colors[0] : mine.colors[0]} trim="#f0b400" />
                </div>
                <div className={`ball-svg ${flying && phase === 'flight' ? 'flying' : ''}`} style={ballStyle}><Ball /></div>
                {anim && phase === 'result' && <div className={`pen-call ${anim.scored ? 'scored' : 'miss'}`}>{anim.scored ? 'GOAL!' : anim.spot < 0 ? 'MISSED' : 'SAVED'}</div>}
              </div>
              <div className="commentary">{anim ? (phase === 'result' ? <span><b>{anim.who}</b>: {anim.line}</span> : <span><b>{anim.who}</b> steps up…</span>) : kicks.length ? <span><b>{kicks[kicks.length - 1].who}</b>: {kicks[kicks.length - 1].line}</span> : 'Ready when you are.'}</div>
              {decided === null ? (
                <button className="btn primary big" disabled={!!anim} onClick={kick}>{taken(0) <= taken(1) ? `${mine.short} to shoot` : `${opp.short} to shoot`}</button>
              ) : (
                <>
                  <div style={{ margin: '8px 0 14px' }}><Stamp color={won ? '#f0b400' : '#ff6b5f'} size={1.8}>{won ? `${mine.short} win!` : `${opp.short} win`}</Stamp></div>
                  <RunBar code={code} onNew={() => start()} text={`Penalty Fate: ${mine.name} ${score(0)}-${score(1)} ${opp.name} on pens`} card={{
                    kicker: 'Penalty Fate', title: `${score(0)} – ${score(1)}`, subtitle: `${mine.name} vs ${opp.name}`,
                    lines: kicks.map((k) => ({ label: k.side === 0 ? mine.short : opp.short, value: `${k.who} ${k.scored ? '✓' : '✗'}`, color: k.scored ? '#1f8a4c' : '#e03127' })),
                    verdict: won ? 'We win!' : 'Heartbreak', verdictColor: won ? '#1f8a4c' : '#e03127',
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
