import { useMemo, useState } from 'react';
import { PlayerPhoto } from '../../components/Media';
import { PlayerSearch } from '../../components/UI';
import { Wheel, useWheel } from '../../components/Wheel';
import { Stamp } from '../../components/Fx';
import { CLUB_BY_ID } from '../../data/clubs';
import { COUNTRIES } from '../../data/countries';
import { PLAYERS, PLAYER_BY_ID, clubsOf } from '../../data/players';
import type { Player, Pos } from '../../data/types';
import { int, pick, type Rng } from '../../lib/rng';
import { sfx } from '../../lib/sound';
import { usePersistent } from '../../lib/storage';
import { PlayShell, RunBar, StartPanel, useRun } from './common';

interface Rule { key: string; label: string; test: (p: Player) => boolean }
const RULES: Rule[] = [
  ...['ENG', 'FRA', 'ESP', 'BRA', 'ARG', 'NED', 'GER', 'ITA', 'POR'].map((n) => ({ key: `nat:${n}`, label: `Any ${COUNTRIES[n].name} player`, test: (p: Player) => p.nat === n })),
  ...['arsenal', 'chelsea', 'liverpool', 'manutd', 'mancity', 'spurs', 'realmadrid', 'barcelona', 'juventus', 'milan', 'inter', 'bayern', 'psg', 'everton', 'westham', 'newcastle'].map((c) => ({ key: `club:${c}`, label: `Played for ${CLUB_BY_ID[c].name}`, test: (p: Player) => clubsOf(p).includes(c) })),
  { key: 'ucl', label: 'Champions League winner', test: (p) => p.honours.includes('UCL') },
  { key: 'wc', label: 'World Cup winner', test: (p) => p.honours.includes('WC') },
  { key: 'old', label: 'Born before 1980', test: (p) => p.born < 1980 },
  { key: 'young', label: 'Born 1998 or later', test: (p) => p.born >= 1998 },
  { key: 'caps', label: '100+ caps', test: (p) => p.caps >= 100 },
  { key: 'fewcaps', label: 'Fewer than 30 caps', test: (p) => p.caps < 30 },
  { key: 'pl', label: 'Played in the Premier League', test: (p) => p.career.some((s) => CLUB_BY_ID[s.club].league === 'EPL') },
  { key: 'notpl', label: 'Never played in England', test: (p) => !p.career.some((s) => CLUB_BY_ID[s.club].country === 'ENG') },
  { key: 'saudi', label: 'Played in Saudi or MLS', test: (p) => p.career.some((s) => ['SAUDI', 'MLS'].includes(CLUB_BY_ID[s.club].league)) },
];
const SLOTS: { pos: Pos; label: string }[] = [
  { pos: 'GK', label: 'GK' }, { pos: 'DF', label: 'LB' }, { pos: 'DF', label: 'CB' }, { pos: 'DF', label: 'CB' }, { pos: 'DF', label: 'RB' },
  { pos: 'MF', label: 'CM' }, { pos: 'MF', label: 'CM' }, { pos: 'MF', label: 'CM' }, { pos: 'FW', label: 'LW' }, { pos: 'FW', label: 'ST' }, { pos: 'FW', label: 'RW' },
];
const ROWS = [[0], [1, 2, 3, 4], [5, 6, 7], [8, 9, 10]];
const WHEEL_COLORS = ['#e03127', '#1f5bd6', '#1f8a4c', '#f06a1a', '#6a3fd0', '#0e93a0', '#df4a85', '#c98f00'];
/** Short text for the wheel segments. */
const SHORT: Record<string, string> = { ucl: 'UCL winner', wc: 'World Cup winner', old: 'Born pre-1980', young: 'Born 1998+', caps: '100+ caps', fewcaps: 'Under 30 caps', pl: 'Played in the PL', notpl: 'Never in England', saudi: 'Saudi or MLS' };
const wheelText = (r: Rule) => SHORT[r.key] ?? (r.key.startsWith('club:') ? CLUB_BY_ID[r.key.slice(5)].name : r.key.startsWith('nat:') ? COUNTRIES[r.key.slice(4)].name : r.label);

function ruleFor(rng: Rng, pos: Pos, attempt: number): Rule {
  for (let k = 0; k < 40; k++) {
    const r = pick(rng, RULES);
    if (PLAYERS.filter((p) => p.pos === pos && r.test(p)).length >= 2) return r;
  }
  return RULES[attempt % RULES.length];
}

export default function SpinXI() {
  const { code, start, rng } = useRun('spin');
  const [store, setStore] = usePersistent<Record<string, { picks: string[]; respins: number }>>('spin-runs', {});
  const run = code ? store[code] ?? { picks: [], respins: 0 } : { picks: [], respins: 0 };
  const slot = run.picks.length;
  const over = code && slot >= SLOTS.length;
  const [landed, setLanded] = useState(-1);
  const wheel = useWheel(8);
  const [msg, setMsg] = useState('');
  const rule = useMemo(() => (code && !over ? ruleFor(rng(`rule:${slot}:${run.respins}`), SLOTS[slot].pos, slot) : null), [code, slot, run.respins, over]); // eslint-disable-line react-hooks/exhaustive-deps
  const wheelLabels = useMemo(() => {
    if (!rule) return [];
    const r = rng(`wheel:${slot}:${run.respins}`);
    const others = RULES.filter((x) => x.key !== rule.key).sort(() => r() - 0.5).slice(0, 7);
    const at = int(r, 0, 7);
    const list = [...others];
    list.splice(at, 0, rule);
    return list.map(wheelText);
  }, [rule]); // eslint-disable-line react-hooks/exhaustive-deps

  const target = rule ? wheelLabels.indexOf(wheelText(rule)) : 0;
  const spin = () => {
    const key = slot * 100 + run.respins;
    const j = rng(`jit:${slot}:${run.respins}`)() * 2 - 1;
    wheel.spin(target, j, () => { setLanded(key); sfx.reveal(); });
  };
  const ready = landed === slot * 100 + run.respins;

  const choose = (p: Player) => {
    if (!rule) return;
    if (p.pos !== SLOTS[slot].pos) { sfx.bad(); setMsg(`${p.name} isn’t a ${SLOTS[slot].pos}`); return; }
    if (!rule.test(p)) { sfx.bad(); setMsg(`${p.name} doesn’t match “${rule.label}”`); return; }
    sfx.good(); setMsg('');
    setStore((s) => ({ ...s, [code]: { ...run, picks: [...run.picks, p.id] } }));
  };

  const team = run.picks.map((id) => PLAYER_BY_ID[id]);
  const strength = team.length ? team.reduce((s, p) => s + p.rating, 0) / team.length : 0;
  const season = useMemo(() => {
    if (!over) return null;
    const r = rng('season');
    const exp = Math.max(1, Math.min(20, Math.round(21 - (strength - 66) * 0.85 + (r() - 0.5) * 6)));
    const pts = Math.round(100 - (exp - 1) * 3.6 + (r() - 0.5) * 6);
    const cup = r() < (strength - 70) / 40 ? 'Won the FA Cup' : r() < 0.4 ? 'Cup quarter-finals' : 'Knocked out by a League Two side';
    const top = [...team].sort((a, b) => (b.pos === 'FW' ? 1 : 0) - (a.pos === 'FW' ? 1 : 0) || b.rating - a.rating)[0];
    return { pos: exp, pts, cup, top, goals: int(r, 12, 31) };
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps
  const ord = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
  const verdict = season ? (season.pos === 1 ? 'Champions!' : season.pos <= 4 ? 'Champions League spot' : season.pos <= 10 ? 'Mid-table' : season.pos <= 17 ? 'Relegation scrap' : 'Relegated') : '';

  return (
    <PlayShell game="spin" help={<>
      <p>Build a 4-3-3 one position at a time. Spin the wheel for each slot, then pick a real player who fits <b>both</b> the position and the rule.</p>
      <ul><li>One free respin per run, for when the wheel is cruel.</li><li>When the XI is done, it plays a simulated season.</li></ul>
    </>}>
      {!code && <StartPanel title="🎡 Spin the XI" cta="Start spinning" onStart={start} />}
      {code && (
        <div className="pitch" style={{ marginBottom: 12 }}>
          {ROWS.map((row, r) => (
            <div className="pitch-row" key={r}>
              {row.map((i) => {
                const p = team[i];
                return (
                  <div key={i} className={`slot ${p ? 'found' : ''}`}>
                    {p ? <PlayerPhoto player={p} size={44} /> : <div className="shirt" style={{ background: i === slot ? 'var(--accent)' : '#222', borderColor: '#fff', color: '#000' }}>{SLOTS[i].label}</div>}
                    <span className="label">{p ? p.name.split(' ').slice(-1)[0] : SLOTS[i].label}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
      {code && !over && rule && (
        <div className="stage">
          <h3>Slot {slot + 1}/11: {SLOTS[slot].label} ({SLOTS[slot].pos})</h3>
          <Wheel labels={wheelLabels} colors={WHEEL_COLORS} rot={wheel.rot} pointer={wheel.pointer} highlight={ready ? target : undefined} />
          {!ready ? (
            <button className="btn primary big" disabled={wheel.spinning} onClick={spin}>{wheel.spinning ? 'Spinning…' : 'Spin'}</button>
          ) : (
            <>
              <div className="wheel-result">{rule.label}</div>
              <PlayerSearch onPick={choose} pool={PLAYERS.filter((p) => p.pos === SLOTS[slot].pos)} exclude={run.picks} placeholder={`A ${SLOTS[slot].pos}: ${rule.label.toLowerCase()}…`} />
              <p className="small" style={{ minHeight: 20 }}>{msg}</p>
              <button className="btn ghost" disabled={run.respins >= 1} onClick={() => { setMsg(''); setStore((s) => ({ ...s, [code]: { ...run, respins: run.respins + 1 } })); }}>🔄 Respin ({1 - run.respins} left)</button>
            </>
          )}
        </div>
      )}
      {season && (
        <div className="stage">
          <p>Team rating <b>{Math.round(strength)}</b></p>
          <div className="bigreveal">{ord(season.pos)}</div>
          <Stamp color={season.pos <= 4 ? '#f0b400' : season.pos >= 18 ? '#ff6b5f' : '#fffaf0'}>{verdict}</Stamp>
          <p>{season.pts} points · {season.cup} · top scorer {season.top.name} ({season.goals})</p>
          <RunBar code={code} onNew={() => start()} text={`My Spin the XI finished ${ord(season.pos)}`} card={{
            kicker: 'Spin the XI', title: `${ord(season.pos)} place`, subtitle: `Team rating ${Math.round(strength)} · ${season.pts} pts`,
            lines: team.map((p, i) => ({ label: SLOTS[i].label, value: p.name })), verdict,
          }} />
        </div>
      )}
    </PlayShell>
  );
}
