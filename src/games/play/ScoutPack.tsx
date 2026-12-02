import { useMemo, useState } from 'react';
import { Flag, PlayerPhoto } from '../../components/Media';
import { PLAYERS, PLAYER_BY_ID } from '../../data/players';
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
  };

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
            <button className="pack" onClick={() => { sfx.drumroll(0.8); setTimeout(() => { setOpened(i); sfx.reveal(); }, 850); }}>RIP!</button>
          ) : (
            <div className="cards-row">
              {packs[i].map((p, k) => (
                <button key={p.id} className={`pcard ${rarityOf(p)}`} style={{ animationDelay: `${k * 0.35}s` }} onClick={() => choose(p)}>
                  <div className="rarity">{LABEL[rarityOf(p)]}</div>
                  <div className="ovr">{ovr(p)}</div>
                  <PlayerPhoto player={p} size={80} style={{ margin: '6px auto' }} />
                  <b className="small">{p.name}</b>
                  <div className="small"><Flag code={p.nat} /> {p.pos}</div>
                </button>
              ))}
            </div>
          )}
          {opened === i && <p className="small muted">Tap a card to keep it.</p>}
        </div>
      )}
      {team.length > 0 && (
        <div className="cards-row">
          {team.map((p) => (
            <div key={p.id} className={`pcard ${rarityOf(p)}`} style={{ cursor: 'default' }}>
              <div className="rarity">{LABEL[rarityOf(p)]}</div><div className="ovr">{ovr(p)}</div>
              <PlayerPhoto player={p} size={56} style={{ margin: '4px auto' }} /><b className="small">{p.name}</b>
            </div>
          ))}
        </div>
      )}
      {over && (
        <div className="stage">
          <h3>Team rating {avg}</h3>
          {results.map((m) => <p key={m.name}><b>You {m.a}–{m.b} {m.name}</b> <span className="muted small">(rated {m.opp})</span> {m.a > m.b ? '✅' : m.a === m.b ? '➖' : '❌'}</p>)}
          <div className="bigreveal">{verdict}</div>
          <RunBar code={code} onNew={() => { setOpened(-1); start(); }} text={`My Scout Pack five: ${team.map((p) => p.name).join(', ')}, ${verdict}`} card={{
            kicker: 'Scout Pack', title: 'My five-a-side', subtitle: `Team rating ${avg}`,
            lines: [...team.map((p) => ({ label: LABEL[rarityOf(p)], value: `${p.name} (${ovr(p)})`, color: rarityOf(p) === 'icon' ? '#ffe600' : rarityOf(p) === 'star' ? '#00e5ff' : rarityOf(p) === 'cult' ? '#39ff14' : undefined })), ...results.map((m) => ({ label: `vs ${m.name}`, value: `${m.a}–${m.b}` }))],
            verdict,
          }} />
        </div>
      )}
    </PlayShell>
  );
}

