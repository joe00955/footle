import { useEffect, useMemo, useRef, useState } from 'react';
import { Ball } from '../../components/Brand';
import { celebrate, Scoreboard, Stamp } from '../../components/Fx';
import { Flag, PlayerPhoto } from '../../components/Media';
import { PLAYERS, PLAYER_BY_ID } from '../../data/players';
import { CLUB_BY_ID } from '../../data/clubs';
import type { Player } from '../../data/types';
import { int, weighted, type Rng } from '../../lib/rng';
import { simMatch } from '../../lib/sim';
import { sfx } from '../../lib/sound';
import { usePersistent } from '../../lib/storage';
import { PlayShell, RunBar, StartPanel, useRun } from './common';

type Rarity = 'icon' | 'star' | 'cult' | 'pro';
const CULT = ['matt-le-tissier', 'paolo-di-canio', 'peter-crouch', 'jamie-vardy', 'tim-cahill', 'gianfranco-zola', 'emile-heskey', 'jermain-defoe', 'dimitar-berbatov', 'freddie-ljungberg', 'clint-dempsey', 'chris-wood', 'jean-philippe-mateta', 'ian-wright', 'robbie-fowler', 'ledley-king', 'jamie-carragher', 'aleksandar-mitrovic', 'dwight-yorke', 'bobby-zamora'];
const LABEL: Record<Rarity, string> = { icon: 'Icon', star: 'Star', cult: 'Cult hero', pro: 'Pro' };

const rarityOf = (p: Player): Rarity => (CULT.includes(p.id) ? 'cult' : p.honours.includes('BDO') || (p.retired && p.rating >= 90) ? 'icon' : !p.retired && p.rating >= 82 ? 'star' : 'pro');
const ovr = (p: Player) => Math.min(99, p.rating + (rarityOf(p) === 'cult' ? 6 : 0));

function openPack(rng: Rng, used: Set<string>): Player[] {
  const byR: Record<Rarity, Player[]> = { icon: [], star: [], cult: [], pro: [] };
  for (const p of PLAYERS) if (!used.has(p.id)) byR[rarityOf(p)].push(p);
  return Array.from({ length: 3 }, () => {
    const r = weighted<Rarity>(rng, [['icon', 7], ['star', 22], ['cult', 14], ['pro', 57]]);
    const list = byR[r].length ? byR[r] : byR.pro;
    const p = list.splice(Math.floor(rng() * list.length), 1)[0];
    used.add(p.id);
    return p;
  });
}


const RANK: Record<Rarity, number> = { pro: 0, cult: 1, star: 2, icon: 3 };
type Phase = 'sealed' | 'shaking' | 'torn' | 'dealt';

function CardFace({ p, small }: { p: Player; small?: boolean }) {
  const r = rarityOf(p);
  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between', position: 'relative' }}>
        <div className="ovr">{ovr(p)}</div>
        <div style={{ textAlign: 'right' }}><div className="rarity">{LABEL[r]}</div><div className="small"><b style={{ display: 'inline' }}>{p.pos}</b> <Flag code={p.nat} /></div></div>
      </div>
      <PlayerPhoto player={p} size={small ? 56 : 78} style={{ margin: '6px auto' }} />
      <b>{p.name}</b>
      {!small && <div className="small ellipsis">{CLUB_BY_ID[p.mainClub]?.name ?? ''}</div>}
    </>
  );
}

/** Icon cards get a stadium walkout: flag, then position, then the player. */
function Walkout({ p, onDone }: { p: Player; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    sfx.walkout();
    const ts = [setTimeout(() => { setStep(1); sfx.flap(); }, 800), setTimeout(() => { setStep(2); sfx.reveal(); celebrate({ colors: ['#f0b400', '#ffe27a', '#fffaf0', '#d39a00'] }); }, 1600), setTimeout(() => done.current(), 3000)];
    return () => ts.forEach(clearTimeout);
  }, []);
  return (
    <div className="walkout" aria-live="polite">
      <div className="beam" /><div className="beam" />
      {step === 0 && <div key="0" className="wo-step"><small>Nation</small><span style={{ fontSize: '1.4em' }}><Flag code={p.nat} /></span></div>}
      {step === 1 && <div key="1" className="wo-step"><small>Position</small>{p.pos}</div>}
      {step === 2 && <div key="2" className="wo-step"><PlayerPhoto player={p} size={120} style={{ margin: '0 auto 10px', border: '4px solid #ffd000' }} /><small>Icon</small>{p.name}</div>}
    </div>
  );
}

function Pack({ n, best, phase, onRip }: { n: number; best: Rarity; phase: Phase; onRip: () => void }) {
  return (
    <div className="pack-stage">
      {phase === 'torn' && <div className={`pack-burst ${best === 'icon' ? 'icon' : ''}`} />}
      <button className={`pack ${phase === 'shaking' ? 'shaking' : ''} ${phase === 'torn' ? 'torn' : ''}`} onClick={onRip} disabled={phase !== 'sealed'} aria-label="Rip open the pack">
        <div className="pack-top" />
        <div className="pack-body">
          <div className="pk-logo">FOOTLE</div>
          <Ball className="pk-ball" />
          <div className="pk-sub">Scout pack</div>
          <div className="pk-num">{n} / 5 · 3 players</div>
        </div>
      </button>
    </div>
  );
}

export default function ScoutPack() {
  const { code, start, rng } = useRun('packs');
  const packs = useMemo(() => {
    if (!code) return [];
    const used = new Set<string>();
    return Array.from({ length: 5 }, (_, i) => openPack(rng(`pack:${i}`), used));
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const [store, setStore] = usePersistent<Record<string, string[]>>('pack-runs', {});
  const picks = code ? store[code] ?? [] : [];
  const [opened, setOpened] = useState(-1);
  const [phase, setPhase] = useState<Phase>('sealed');
  const [flipped, setFlipped] = useState<number[]>([]);
  const [walkout, setWalkout] = useState<Player | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const i = picks.length;
  const over = code && i >= 5;
  const team = picks.map((id) => PLAYER_BY_ID[id]);

  const results = useMemo(() => {
    if (!over) return [];
    const nations = new Set(team.map((p) => p.nat)).size;
    const chem = (5 - nations) * 1.2;
    const str = team.reduce((s, p) => s + ovr(p), 0) / 5 + chem;
    const r = rng('matches');
    return ['Sunday League Selects', 'The Ringers', 'Ballers FC'].map((name, k) => {
      const opp = int(r, 70 + k * 4, 80 + k * 5);
      const [a, b] = simMatch(r, str, opp);
      return { name, opp, a, b };
    });
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps
  const wins = results.filter((m) => m.a > m.b).length;
  const avg = team.length ? Math.round(team.reduce((s, p) => s + ovr(p), 0) / team.length) : 0;
  const verdict = wins === 3 ? 'Undefeated! Five-a-side kings' : wins === 2 ? 'Cup finalists' : wins === 1 ? 'One win and a pint' : 'Bottom of the league';

  const choose = (p: Player) => {
    sfx.good();
    setStore((s) => ({ ...s, [code]: [...(s[code] ?? []), p.id] }));
    setOpened(-1);
    setPhase('sealed');
    setFlipped([]);
  };
  const pack = code && !over ? packs[i] : [];
  const best = pack.reduce<Rarity>((b, p) => (RANK[rarityOf(p)] > RANK[b] ? rarityOf(p) : b), 'pro');
  const rip = () => {
    setPhase('shaking');
    sfx.rumble(best === 'icon' ? 1.3 : 0.9);
    later(best === 'icon' ? 1300 : 900, () => { setPhase('torn'); sfx.rip(); });
    later(best === 'icon' ? 2000 : 1600, () => { setOpened(i); setPhase('dealt'); sfx.whoosh(); });
  };
  const flip = (k: number) => {
    if (flipped.includes(k)) return;
    const p = pack[k];
    setFlipped((f) => [...f, k]);
    sfx.flip();
    const r = rarityOf(p);
    if (r === 'icon') later(350, () => setWalkout(p));
    else if (r === 'star') later(300, sfx.reveal);
    else if (r === 'cult') later(300, sfx.good);
  };
  const allFlipped = flipped.length === 3;

  return (
    <PlayShell game="packs" help={<>
      <p>Rip five packs of three players. Keep <b>one card from each pack</b> to build your five-a-side, then watch it play three matches.</p>
      <ul><li>Rarities: <b>Icon</b> (Ballon d’Or winners and all-time greats), <b>Star</b> (today’s best), <b>Cult hero</b> (bonus +6), <b>Pro</b>.</li><li>Same-nation picks add chemistry.</li></ul>
    </>}>
      {!code && <StartPanel title="🃏 Scout Pack" cta="Rip the first pack" onStart={start}><p className="muted">5 packs · 3 cards each · pick one per pack.</p></StartPanel>}
      {code && !over && (
        <div className="stage">
          <h3>Pack {i + 1} of 5</h3>
          {opened !== i ? (
            <Pack n={i + 1} best={best} phase={phase} onRip={rip} />
          ) : (
            <div className="reveal-row">
              {pack.map((p, k) => {
                const open = flipped.includes(k);
                return (
                  <button key={p.id} className={`flipcard ${rarityOf(p)} ${open ? 'open' : ''}`} style={{ animationDelay: `${k * 0.15}s` }}
                    onClick={() => (open ? allFlipped && choose(p) : flip(k))} aria-label={open ? `Keep ${p.name}` : 'Flip card'}>
                    <div className="face back"><Ball size={58} ink="#fffaf0" fill="#16181d" /><span>FOOTLE</span></div>
                    <div className="face front"><div className={`pcard ${rarityOf(p)}`}><CardFace p={p} /></div></div>
                  </button>
                );
              })}
            </div>
          )}
          {opened !== i && phase === 'sealed' && <p className="small muted">Tap the pack to rip it open.</p>}
          {opened === i && !allFlipped && <p className="small muted">Tap each card to flip it. <button className="btn ghost" style={{ color: 'inherit', padding: '2px 10px', fontSize: '0.95em' }} onClick={() => [0, 1, 2].forEach((k, j) => later(j * 280, () => flip(k)))}>Flip all</button></p>}
          {opened === i && allFlipped && <p className="small"><b>Tap a card to keep it.</b></p>}
        </div>
      )}
      {team.length > 0 && (
        <div className="cards-row">
          {team.map((p) => (
            <div key={p.id} className={`pcard ${rarityOf(p)}`} style={{ cursor: 'default' }}><CardFace p={p} small /></div>
          ))}
        </div>
      )}
      {over && (
        <div className="stage">
          <h3>Team rating {avg}</h3>
          {results.map((m) => <Scoreboard key={m.name} home="Your five" away={m.name} hs={m.a} as={m.b} note={<>{m.a > m.b ? 'Win' : m.a === m.b ? 'Draw' : 'Loss'} · opponents rated {m.opp}</>} />)}
          <div style={{ margin: '18px 0 8px' }}><Stamp color={wins >= 2 ? '#f0b400' : wins === 1 ? '#fffaf0' : '#ff6b5f'}>{verdict}</Stamp></div>
          <RunBar code={code} onNew={() => { setOpened(-1); setPhase('sealed'); setFlipped([]); start(); }} text={`My Scout Pack five: ${team.map((p) => p.name).join(', ')}, ${verdict}`} card={{
            kicker: 'Scout Pack', title: 'My five-a-side', subtitle: `Team rating ${avg}`,
            lines: [...team.map((p) => ({ label: LABEL[rarityOf(p)], value: `${p.name} (${ovr(p)})`, color: rarityOf(p) === 'icon' ? '#f0b400' : rarityOf(p) === 'star' ? '#1f5bd6' : rarityOf(p) === 'cult' ? '#1f8a4c' : undefined })), ...results.map((m) => ({ label: `vs ${m.name}`, value: `${m.a}–${m.b}` }))],
            verdict,
          }} />
        </div>
      )}
      {walkout && <Walkout p={walkout} onDone={() => setWalkout(null)} />}
    </PlayShell>
  );
}

