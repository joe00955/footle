import { Fragment, useMemo, useState, type ReactNode } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Crest, Flag, PlayerPhoto } from '../../components/Media';
import { PlayerSearch } from '../../components/UI';
import { CLUB_BY_ID } from '../../data/clubs';
import { COUNTRIES } from '../../data/countries';
import { PLAYERS, PLAYER_BY_ID, clubsOf, NOTABLE_PLAYERS } from '../../data/players';
import type { Honour, Player } from '../../data/types';
import { dailyRng } from '../../lib/daily';
import { shuffle, type Rng } from '../../lib/rng';
import { sfx } from '../../lib/sound';

interface Cond { key: string; label: string; icon: ReactNode; test: (p: Player) => boolean }

const HONOUR_LABEL: Partial<Record<Honour, string>> = {
  UCL: 'Won the Champions League', WC: 'Won the World Cup', EURO: 'Won the Euros', BDO: 'Won the Ballon d’Or',
  ENG: 'Won the English league', ESP: 'Won La Liga', ITA: 'Won Serie A', GER: 'Won the Bundesliga', EL: 'Won the UEFA Cup / Europa League',
};

function conditions(): Cond[] {
  const out: Cond[] = [];
  for (const nat of ['ENG', 'FRA', 'ESP', 'BRA', 'ARG', 'NED', 'GER', 'ITA', 'POR']) {
    out.push({ key: `nat:${nat}`, label: COUNTRIES[nat].name, icon: <Flag code={nat} />, test: (p) => p.nat === nat });
  }
  for (const [h, label] of Object.entries(HONOUR_LABEL)) out.push({ key: `hon:${h}`, label: label!, icon: '🏆', test: (p) => p.honours.includes(h as Honour) });
  out.push({ key: 'pos:GK', label: 'Goalkeeper', icon: '🧤', test: (p) => p.pos === 'GK' });
  out.push({ key: 'pos:DF', label: 'Defender', icon: '🛡️', test: (p) => p.pos === 'DF' });
  out.push({ key: 'pos:FW', label: 'Forward', icon: '⚡', test: (p) => p.pos === 'FW' });
  out.push({ key: 'caps100', label: '100+ international caps', icon: '🧢', test: (p) => p.caps >= 100 });
  out.push({ key: 'born90', label: 'Born 1995 or later', icon: '🎂', test: (p) => p.born >= 1995 });
  out.push({ key: 'old', label: 'Born before 1975', icon: '📼', test: (p) => p.born < 1975 });
  return out;
}

const BIG = ['arsenal', 'chelsea', 'liverpool', 'manutd', 'mancity', 'spurs', 'realmadrid', 'barcelona', 'juventus', 'milan', 'inter', 'bayern', 'psg', 'atletico', 'dortmund', 'newcastle', 'westham', 'everton', 'ajax', 'roma', 'napoli', 'monaco', 'marseille', 'benfica'];

function clubCond(id: string): Cond {
  return { key: `club:${id}`, label: CLUB_BY_ID[id].name, icon: <Crest clubId={id} size={36} />, test: (p) => clubsOf(p).includes(id) };
}

function build(rng: Rng): { rows: Cond[]; cols: Cond[] } {
  const conds = conditions();
  for (let tries = 0; tries < 500; tries++) {
    const rows = shuffle(rng, BIG).slice(0, 3).map(clubCond);
    // Columns: mix of another club and two conditions, or three conditions.
    const pool: Cond[] = [...shuffle(rng, conds).slice(0, 6), ...shuffle(rng, BIG).slice(0, 2).map(clubCond)];
    const cols = shuffle(rng, pool).filter((c) => !rows.some((r) => r.key === c.key)).slice(0, 3);
    if (cols.length < 3) continue;
    const ok = rows.every((r) => cols.every((c) => NOTABLE_PLAYERS.filter((p) => r.test(p) && c.test(p)).length >= 2));
    if (ok) return { rows, cols };
  }
  // Fallback that always works.
  return { rows: ['manutd', 'chelsea', 'realmadrid'].map(clubCond), cols: [conds.find((c) => c.key === 'nat:ENG')!, conds.find((c) => c.key === 'hon:UCL')!, conds.find((c) => c.key === 'nat:FRA')!] };
}

const MAX_ATTEMPTS = 12;

export default function Grid() {
  const { day, state, setState } = useDaily<{ cells: Record<string, string>; attempts: number; done: boolean }>('grid', { cells: {}, attempts: 0, done: false });
  const { rows, cols } = useMemo(() => build(dailyRng('grid', day)), [day]);
  const [active, setActive] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  const filled = Object.keys(state.cells).length;
  const over = state.done || filled === 9 || state.attempts >= MAX_ATTEMPTS;
  const answers = (r: number, c: number) => PLAYERS.filter((p) => rows[r].test(p) && cols[c].test(p));
  const used = Object.values(state.cells);

  // Rarity: fewer possible answers in our database = more points.
  const rarity = Object.entries(state.cells).reduce((sum, [k]) => {
    const [r, c] = k.split('-').map(Number);
    return sum + Math.max(1, 12 - answers(r, c).length);
  }, 0);

  const guess = (p: Player) => {
    if (!active || over) return;
    const [r, c] = active.split('-').map(Number);
    const ok = rows[r].test(p) && cols[c].test(p);
    const attempts = state.attempts + 1;
    if (ok) { sfx.good(); setState({ ...state, attempts, cells: { ...state.cells, [active]: p.id } }); setActive(null); }
    else { sfx.bad(); setState({ ...state, attempts }); setMsg(`✗ ${p.name} doesn’t fit`); setTimeout(() => setMsg(''), 1500); }
  };

  const share = [`${shareHeader('Grid', day)} ${filled}/9 · rarity ${rarity}`, ...[0, 1, 2].map((r) => [0, 1, 2].map((c) => (state.cells[`${r}-${c}`] ? '🟩' : '⬛')).join('')), location.origin].join('\n');

  return (
    <DailyShell game="grid" day={day} help={<>
      <p>Fill each square with a player who fits <b>both</b> its row (a club) and its column.</p>
      <ul><li>Tap a square, then search for a player. Each player can be used once.</li><li>You have {MAX_ATTEMPTS} attempts in total.</li><li>Rarer answers score more rarity points.</li><li>Answers are checked against Footle’s player database.</li></ul>
    </>}>
      <div className="grid9">
        <div />
        {cols.map((c) => <div key={c.key} className="hdr">{c.icon}<span>{c.label}</span></div>)}
        {rows.map((r, ri) => (
          <Fragment key={r.key}>
            <div className="hdr">{r.icon}<span>{r.label}</span></div>
            {cols.map((_, ci) => {
              const k = `${ri}-${ci}`;
              const p = state.cells[k] ? PLAYER_BY_ID[state.cells[k]] : null;
              return (
                <button key={k} className={`cell ${p ? 'ok' : ''} ${active === k ? 'active' : ''}`} disabled={!!p || over} onClick={() => setActive(k)}>
                  {p ? <><PlayerPhoto player={p} size={40} /><span>{p.name.split(' ').slice(-1)[0]}</span></> : over ? <span className="muted">{answers(ri, ci)[0]?.name.split(' ').slice(-1)[0] ?? '—'}</span> : <span className="muted">+</span>}
                </button>
              );
            })}
          </Fragment>
        ))}
      </div>
      {!over && (
        <>
          <p className="center small muted">{active ? `Square: ${rows[+active[0]].label} × ${cols[+active[2]].label}` : 'Tap a square to start'} · attempts left {MAX_ATTEMPTS - state.attempts}</p>
          {active && <PlayerSearch onPick={guess} exclude={used} placeholder="Who fits?" />}
          <p className="center small" style={{ minHeight: 20 }}>{msg}</p>
          <div className="row center"><button className="btn ghost" onClick={() => setState({ ...state, done: true })}>Finish now</button></div>
        </>
      )}
      {over && (
        <DailyResult game="grid" day={day} won={filled === 9} score={rarity} guesses={state.attempts}
          headline={filled === 9 ? 'Full house!' : `${filled}/9 squares`} shareText={share}
          extra={<p className="muted small">Rarity score: <b>{rarity}</b>. Unfilled squares show one possible answer.</p>} />
      )}
    </DailyShell>
  );
}
