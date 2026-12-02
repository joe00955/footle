import { useMemo } from 'react';
import { DailyResult, DailyShell, shareHeader, useDaily } from '../../components/DailyShell';
import { Crest, Flag, PlayerPhoto } from '../../components/Media';
import { PlayerSearch } from '../../components/UI';
import { CLUB_BY_ID, LEAGUES } from '../../data/clubs';
import { country } from '../../data/countries';
import { PLAYER_BY_ID, clubsOf, NOTABLE_PLAYERS } from '../../data/players';
import type { Player } from '../../data/types';
import { dailyRng } from '../../lib/daily';
import { POOL_LABEL, poolPlayers } from '../../lib/pool';
import { pick } from '../../lib/rng';
import { useSettings } from '../../lib/settings';
import { sfx } from '../../lib/sound';

const MAX = 8;
type Mark = 'good' | 'near' | 'bad';
const POS_ORDER = ['GK', 'DF', 'MF', 'FW'];

function compare(g: Player, a: Player) {
  const gl = CLUB_BY_ID[g.mainClub].league, al = CLUB_BY_ID[a.mainClub].league;
  const nat: Mark = g.nat === a.nat ? 'good' : country(g.nat).conf === country(a.nat).conf ? 'near' : 'bad';
  const league: Mark = gl === al ? 'good' : LEAGUES[gl].country && LEAGUES[gl].country === LEAGUES[al].country ? 'near' : 'bad';
  const club: Mark = g.mainClub === a.mainClub ? 'good' : clubsOf(a).includes(g.mainClub) || clubsOf(g).includes(a.mainClub) ? 'near' : 'bad';
  const pd = Math.abs(POS_ORDER.indexOf(g.pos) - POS_ORDER.indexOf(a.pos));
  const pos: Mark = pd === 0 ? 'good' : pd === 1 ? 'near' : 'bad';
  const born: Mark = g.born === a.born ? 'good' : Math.abs(g.born - a.born) <= 3 ? 'near' : 'bad';
  const num: Mark = g.num === a.num ? 'good' : Math.abs(g.num - a.num) <= 2 ? 'near' : 'bad';
  return { nat, league, club, pos, born, num, bornDir: Math.sign(a.born - g.born), numDir: Math.sign(a.num - g.num) };
}

const arrow = (d: number) => (d > 0 ? '▲' : d < 0 ? '▼' : '');
const EMOJI: Record<Mark, string> = { good: '🟩', near: '🟨', bad: '⬛' };

export default function Footle() {
  const { settings } = useSettings();
  const { day, state, setState } = useDaily<{ guesses: string[] }>(`footle-${settings.pool}`, { guesses: [] });
  const pool = useMemo(() => poolPlayers(settings.pool), [settings.pool]);
  const answer = useMemo(() => {
    const core = poolPlayers(settings.pool, NOTABLE_PLAYERS);
    const famous = core.filter((p) => p.rating >= 74);
    return pick(dailyRng(`footle-${settings.pool}`, day), famous.length > 30 ? famous : core);
  }, [day, settings.pool]);

  const guesses = state.guesses.map((id) => PLAYER_BY_ID[id]).filter(Boolean);
  const won = guesses.some((g) => g.id === answer.id);
  const over = won || guesses.length >= MAX;

  const guess = (p: Player) => {
    if (over || state.guesses.includes(p.id)) return;
    setState({ guesses: [...state.guesses, p.id] });
    (p.id === answer.id ? sfx.good : sfx.flip)();
  };

  const share = [
    `${shareHeader('Footle', day)} ${won ? guesses.length : 'X'}/${MAX}${settings.pool !== 'all' ? ` (${POOL_LABEL[settings.pool]})` : ''}`,
    ...guesses.map((g) => { const c = compare(g, answer); return [c.nat, c.league, c.club, c.pos, c.born, c.num].map((m) => EMOJI[m]).join(''); }),
    location.origin,
  ].join('\n');

  return (
    <DailyShell game="footle" day={day} help={<>
      <p>Guess today’s mystery player in <b>{MAX}</b> tries. After each guess the tiles tell you how close you are:</p>
      <ul>
        <li><b>🟩 Green</b>: exact match.</li>
        <li><b>🟨 Yellow</b> nation: same continent. League: same country. Club: one of them played for the other’s main club. Position: next to it. Born: within 3 years. Shirt: within 2.</li>
        <li><b>▲▼</b>: the answer is higher or lower.</li>
      </ul>
      <p>“Club” means the club a player spent longest at. Pool: <b>{POOL_LABEL[settings.pool]}</b> (change it in Settings).</p>
    </>}>
      {!over && <PlayerSearch onPick={guess} pool={pool} exclude={state.guesses} placeholder={`Guess ${guesses.length + 1} of ${MAX}…`} />}
      <div className="attr-head"><div>Player</div><div>Nation</div><div>League</div><div>Club</div><div>Pos</div><div>Born</div><div>Shirt</div></div>
      {[...guesses].reverse().map((g) => {
        const c = compare(g, answer);
        const club = CLUB_BY_ID[g.mainClub];
        return (
          <div className="attr-row" key={g.id}>
            <div className="tile name"><PlayerPhoto player={g} size={30} /><span>{g.name}</span></div>
            <div className={`tile ${c.nat}`}><Flag code={g.nat} /><span>{g.nat}</span></div>
            <div className={`tile ${c.league}`}>{LEAGUES[club.league].short}</div>
            <div className={`tile ${c.club}`}><Crest clubId={club.id} size={24} /><span>{club.short}</span></div>
            <div className={`tile ${c.pos}`}>{g.pos}</div>
            <div className={`tile ${c.born}`}>{g.born}<span className="arrow">{c.born !== 'good' && arrow(c.bornDir)}</span></div>
            <div className={`tile ${c.num}`}>{g.num}<span className="arrow">{c.num !== 'good' && arrow(c.numDir)}</span></div>
          </div>
        );
      })}
      {!over && guesses.length === 0 && <p className="muted center">Start with anyone. A big name narrows things fast.</p>}
      {over && (
        <DailyResult
          game="footle" day={day} won={won} score={won ? MAX + 1 - guesses.length : 0} guesses={guesses.length}
          headline={won ? (guesses.length <= 2 ? 'Worldie!' : guesses.length <= 5 ? 'Back of the net!' : 'Scraped it!') : 'Full time — not this time'}
          answer={<div className="row center gap"><PlayerPhoto player={answer} size={64} /><div><b>{answer.name}</b><div className="small muted">{country(answer.nat).name} · {CLUB_BY_ID[answer.mainClub].name}</div></div></div>}
          shareText={share}
        />
      )}
    </DailyShell>
  );
}
