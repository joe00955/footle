import { useEffect, useMemo, useState } from 'react';
import { celebrate, Stamp } from '../../components/Fx';
import { Crest, Flag, GeneratedBadge } from '../../components/Media';
import { CLUB_BY_ID } from '../../data/clubs';
import { country } from '../../data/countries';
import type { Pos } from '../../data/types';
import { chance, int, pick, weighted, type Rng } from '../../lib/rng';
import { MLS, NATIONS, SAUDI, SUNDAY, clubName, fakeName, money, randomClubOfTier, tierOf } from '../../lib/sim';
import { sfx } from '../../lib/sound';
import { PlayShell, RunBar, StartPanel, useReveal, useRun } from './common';

type Kind = 'normal' | 'good' | 'bad' | 'legend';
interface Ev { text: string; kind: Kind }
interface Season { year: number; age: number; club: string; apps: number; goals: number; rating: number; events: Ev[] }
interface Career {
  name: string; nat: string; pos: Pos; seasons: Season[];
  apps: number; goals: number; caps: number; intl: number; trophies: string[]; peak: number; bdo: number; earnings: number;
  verdict: string; verdictColor: string; sunday: boolean;
}

const POS_NAME: Record<Pos, string> = { GK: 'Goalkeeper', DF: 'Defender', MF: 'Midfielder', FW: 'Striker' };
const FLAVOUR_GOOD = ['Scores a rabona that goes viral (40m views)', 'Nutmegs a Ballon d’Or winner live on TV', 'Wins Goal of the Month with a 35-yard screamer', 'Scores the winner in the derby', 'Becomes a cult hero after a last-minute header', 'Gets his own terrace chant'];
const FLAVOUR_BAD = ['Scores an own goal in the cup final', 'Sent off after 40 seconds of his debut', 'Misses a penalty in a shootout and becomes a meme', 'Caught on camera at a nightclub the night before a match', 'Falls out with the manager over a substitution', 'Posts a cryptic emoji. Fans go into meltdown'];
const QUITS = ['to become a plumber', 'to open a barber shop', 'to become a TikTok pundit', 'to sell cars in Essex', 'to run a coffee van', 'to become a PE teacher'];

function generate(rng: Rng): Career {
  const nat = pick(rng, NATIONS);
  const pos = weighted<Pos>(rng, [['GK', 1], ['DF', 3], ['MF', 3], ['FW', 3]]);
  const name = fakeName(rng, nat);
  const potential = weighted(rng, [[int(rng, 55, 68), 22], [int(rng, 68, 78), 34], [int(rng, 78, 86), 26], [int(rng, 86, 92), 14], [int(rng, 92, 99), 4]]);
  let cur = int(rng, 52, 62);
  let club = randomClubOfTier(rng, potential >= 85 ? int(rng, 1, 2) : potential >= 75 ? int(rng, 2, 3) : int(rng, 3, 4));
  const seasons: Season[] = [];
  const trophies: string[] = [];
  let caps = 0, intl = 0, bdo = 0, earnings = 0, peak = cur, sunday = false;
  let injuredUntil = 0;
  let retireAge = int(rng, 33, 38);
  let pot = potential;

  for (let age = 17, year = 2026; age <= 40; age++, year++) {
    const events: Ev[] = [];
    // Development / decline
    if (age <= 26) cur += Math.max(0, (pot - cur) * (0.22 + rng() * 0.2));
    else if (age >= 31) cur -= int(rng, 1, age >= 34 ? 5 : 3);
    cur = Math.round(Math.max(40, Math.min(99, cur)));
    peak = Math.max(peak, cur);

    const tier = tierOf(club);
    const need = ({ 1: 84, 2: 78, 3: 72, 4: 64, 5: 0 } as const)[tier];

    // Injuries
    if (year < injuredUntil) events.push({ text: 'Still out injured', kind: 'bad' });
    else if (chance(rng, 0.07)) {
      const bad = chance(rng, 0.5);
      events.push({ text: bad ? 'Tears his ACL. Out for the season.' : 'Hamstring injury, misses two months', kind: 'bad' });
      if (bad) { injuredUntil = year + 1; pot -= 3; }
    }
    const injured = year < injuredUntil;

    // Sunday league disaster track
    if (!sunday && age >= 21 && cur < need - 14 && tier >= 4) {
      sunday = true;
      club = pick(rng, SUNDAY);
      events.push({ text: `Released. Signs for ${club} on Sunday mornings.`, kind: 'bad' });
    }

    // Moves
    if (!sunday && !injured && age >= 18) {
      if (cur >= need + 4 && tier > 1 && chance(rng, 0.65)) {
        const to = randomClubOfTier(rng, tier - 1);
        const fee = Math.max(0.2, (cur - 60) ** 1.9 / 12 * (age < 24 ? 1.4 : 1));
        events.push({ text: `£${fee.toFixed(fee < 10 ? 1 : 0)}m move to ${clubName(to)}`, kind: tier - 1 === 1 ? 'legend' : 'good' });
        club = to;
      } else if (cur < need - 6 && age <= 21 && chance(rng, 0.6)) {
        const to = randomClubOfTier(rng, Math.min(4, tier + 1));
        events.push({ text: `Loaned out to ${clubName(to)}`, kind: 'normal' });
        cur += int(rng, 1, 3);
      } else if (cur < need - 6 && age > 21) {
        const to = randomClubOfTier(rng, Math.min(4, tier + 1));
        events.push({ text: `Sold to ${clubName(to)}`, kind: 'bad' });
        club = to;
      } else if (age >= 29 && cur >= 76 && chance(rng, 0.18) && !SAUDI.includes(club)) {
        club = pick(rng, SAUDI);
        events.push({ text: `Takes the Saudi money: ${clubName(club)}, £1m a week`, kind: 'normal' });
        earnings += 50;
      } else if (age >= 33 && chance(rng, 0.35) && !MLS.includes(club)) {
        club = pick(rng, MLS);
        events.push({ text: `Off to the States with ${clubName(club)}`, kind: 'normal' });
      }
    }

    const t2 = tierOf(club);
    const need2 = ({ 1: 84, 2: 78, 3: 72, 4: 64, 5: 0 } as const)[t2];
    const share = injured ? 0.1 : Math.max(0.05, Math.min(1, 0.55 + (cur - need2) / 14));
    const apps = sunday ? int(rng, 10, 24) : Math.round(int(rng, 34, 50) * share);
    const rate = ({ GK: 0, DF: 0.05, MF: 0.16, FW: 0.48 } as const)[pos] * (sunday ? 2 : 0.6 + cur / 120);
    const goals = Math.round(apps * rate * (0.7 + rng() * 0.6));
    earnings += sunday ? 0.001 : ({ 1: 9, 2: 4, 3: 2, 4: 0.6, 5: 0 } as const)[t2] * (cur / 80);

    // Trophies
    if (!sunday && apps >= 15) {
      const leagueP = ({ 1: 0.3, 2: 0.07, 3: 0.01, 4: 0.12, 5: 0 } as const)[t2] + (cur - 80) / 200;
      if (chance(rng, Math.max(0, leagueP))) {
        const lg = CLUB_BY_ID[club]?.league;
        const label = lg === 'EFL' ? 'Championship title' : lg === 'SAUDI' ? 'Saudi Pro League' : lg === 'MLS' ? 'MLS Cup' : 'League title';
        trophies.push(`${label} ${year}`);
        events.push({ text: `🏆 Wins the ${label}!`, kind: 'good' });
      }
      if (t2 === 1 && chance(rng, 0.1 + Math.max(0, cur - 85) / 60)) {
        trophies.push(`Champions League ${year}`);
        events.push({ text: '🏆 CHAMPIONS LEAGUE WINNER', kind: 'legend' });
      }
    }
    // International
    if (!sunday && cur >= 77 && !injured) {
      if (caps === 0) events.push({ text: `First cap for ${country(nat).name}! ${country(nat).flag}`, kind: 'good' });
      const c = int(rng, 5, 10);
      caps += c;
      intl += Math.round(c * rate * 0.7 * rng());
      const tournament = year % 4 === 2 ? 'World Cup' : year % 4 === 0 ? 'Euros' : null;
      if (tournament && cur >= 84 && chance(rng, 0.14)) {
        trophies.push(`${tournament} ${year}`);
        events.push({ text: `🏆 WINS THE ${tournament.toUpperCase()} WITH ${country(nat).name.toUpperCase()}`, kind: 'legend' });
      }
    }
    // Ballon d'Or
    if (!sunday && cur >= 93 && apps >= 30 && chance(rng, 0.4)) {
      bdo++;
      trophies.push(`Ballon d’Or ${year}`);
      events.push({ text: '🥇 WINS THE BALLON D’OR', kind: 'legend' });
    }
    // Flavour
    if (chance(rng, 0.16)) events.push(chance(rng, 0.55) ? { text: pick(rng, FLAVOUR_GOOD), kind: 'good' } : { text: pick(rng, FLAVOUR_BAD), kind: 'bad' });

    seasons.push({ year, age, club, apps, goals, rating: cur, events });

    if (sunday && age >= 24 && chance(rng, 0.35)) { seasons[seasons.length - 1].events.push({ text: `Hangs up his boots at ${age} ${pick(rng, QUITS)}`, kind: 'normal' }); break; }
    if (!sunday && cur < 58 && age >= 24) retireAge = age;
    if (age >= retireAge) { seasons[seasons.length - 1].events.push({ text: `Retires aged ${age}`, kind: 'normal' }); break; }
  }

  const apps = seasons.reduce((s, x) => s + x.apps, 0);
  const goals = seasons.reduce((s, x) => s + x.goals, 0);
  const big = trophies.filter((t) => /Champions League|World Cup|Euros/.test(t)).length;
  const [verdict, verdictColor] =
    bdo > 0 ? ['Ballon d’Or legend', '#f0b400'] :
    peak >= 90 ? ['World class', '#1f8a4c'] :
    big > 0 || trophies.length >= 4 ? ['Serial winner', '#1f5bd6'] :
    sunday ? ['Pub team hero', '#f06a1a'] :
    peak >= 84 ? ['Club legend', '#1f5bd6'] :
    peak >= 77 ? ['Solid pro', '#ffffff'] :
    peak >= 68 ? ['Championship cult hero', '#df4a85'] : ['Journeyman', '#8a8577'];
  return { name, nat, pos, seasons, apps, goals, caps, intl, trophies, peak, bdo, earnings, verdict, verdictColor, sunday };
}

function ClubBadge({ id }: { id: string }) {
  if (CLUB_BY_ID[id]) return <Crest clubId={id} size={36} />;
  return <GeneratedBadge club={{ id, name: id, short: id.split(' ').map((w) => w[0]).join('').slice(0, 3), colors: ['#3a2a1a', '#f06a1a'], league: 'OTHER', country: 'ENG', city: '', wiki: '' }} size={36} />;
}

/** Slot-machine reel that spins through `fillers` and stops on `final` after `ms`. */
function Reel({ label, fillers, final, ms }: { label: string; fillers: React.ReactNode[]; final: React.ReactNode; ms: number }) {
  const items = [...fillers, final];
  const [go, setGo] = useState(false);
  useEffect(() => { const t = requestAnimationFrame(() => requestAnimationFrame(() => setGo(true))); return () => cancelAnimationFrame(t); }, []);
  useEffect(() => { const t = setTimeout(sfx.stamp, ms); return () => clearTimeout(t); }, [ms]);
  return (
    <div>
      <div className="reel">
        <div className="reel-strip" style={{ transform: go ? `translateY(-${(items.length - 1) * 92}px)` : 'none', transition: go ? `transform ${ms}ms cubic-bezier(.12, .7, .2, 1.04)` : 'none' }}>
          {items.map((it, i) => <div key={i} className="reel-item">{it}</div>)}
        </div>
      </div>
      <div className="reel-label">{label}</div>
    </div>
  );
}

function Intro({ career, rng, onDone }: { career: Career; rng: Rng; onDone: () => void }) {
  const fill = useMemo(() => {
    const nats = Array.from({ length: 14 }, () => pick(rng, NATIONS));
    const poss = Array.from({ length: 14 }, () => pick(rng, ['GK', 'DF', 'MF', 'FW'] as Pos[]));
    const clubs = Array.from({ length: 14 }, () => randomClubOfTier(rng, int(rng, 1, 4)));
    return { nats, poss, clubs };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const tick = setInterval(sfx.tick, 70);
    const stop = setTimeout(() => clearInterval(tick), 2300);
    const done = setTimeout(onDone, 2900);
    return () => { clearInterval(tick); clearTimeout(stop); clearTimeout(done); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const natItem = (n: string) => <><span className="big-emoji"><Flag code={n} /></span><span className="small">{country(n).name}</span></>;
  const clubItem = (c: string) => <><ClubBadge id={c} /><span className="small ellipsis" style={{ maxWidth: 96 }}>{clubName(c)}</span></>;
  return (
    <div className="reels">
      <Reel label="Nation" ms={1300} fillers={fill.nats.map(natItem)} final={natItem(career.nat)} />
      <Reel label="Position" ms={1800} fillers={fill.poss.map((p) => <span style={{ fontSize: '1.6em' }}>{p}</span>)} final={<span style={{ fontSize: '1.6em' }}>{career.pos}</span>} />
      <Reel label="First club" ms={2300} fillers={fill.clubs.map(clubItem)} final={clubItem(career.seasons[0].club)} />
    </div>
  );
}

export default function CareerRoulette() {
  const { code, start, rng } = useRun('career');
  const career = useMemo(() => (code ? generate(rng()) : null), [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const [introFor, setIntroFor] = useState('');
  const introDone = introFor === code;
  const total = career && introDone ? career.seasons.length + 1 : 0;
  const { shown, done: revealDone, skip: skipReveal } = useReveal(total, 1300, code, (i) => {
    if (!career) return;
    const s = career.seasons[i];
    if (!s) {
      const great = career.verdict.includes('legend') || career.verdict === 'World class' || career.verdict === 'Serial winner';
      (great ? sfx.fanfare : career.sunday ? sfx.sad : sfx.reveal)();
      if (great) setTimeout(() => celebrate(), 300);
      return;
    }
    if (s.events.some((e) => e.kind === 'legend')) sfx.fanfare();
    else if (s.events.some((e) => e.kind === 'bad')) sfx.bad();
    else sfx.flip();
  });

  const done = introDone && revealDone;
  const skip = () => { setIntroFor(code); skipReveal(); };

  return (
    <PlayShell game="career" help={<>
      <p>Hit spin and watch a brand-new player’s entire career play out, season by season. Fictional player, real clubs.</p>
      <ul><li>Talent, injuries, transfers and pure luck are all random.</li><li>Ends with a verdict, from <b>Ballon d’Or legend</b> down to <b>Pub team hero</b>.</li><li>Download the 9:16 card for TikTok/Reels/Shorts, or share the code so a mate gets the exact same career.</li></ul>
    </>}>
      {!career && <StartPanel title="Let’s see what my career is…" cta="🎰 Spin a career" onStart={start}><p className="muted">Fictional 17-year-old. Real clubs. Pure chaos.</p></StartPanel>}
      {career && (
        <>
          <div className="stage">
            <div className="kicker" style={{ color: '#ffd23f' }}>Your player</div>
            <h2 className="neon" style={{ fontSize: '2.2em' }}>{career.name}</h2>
            {introDone ? <div><Flag code={career.nat} withName /> · {POS_NAME[career.pos]}</div> : <Intro key={code} career={career} rng={rng('reels')} onDone={() => setIntroFor(code)} />}
            {!done && <button className="btn ghost" onClick={skip} style={{ marginTop: 8 }}>Skip to the end ⏭</button>}
          </div>
          <div className="timeline">
            {career.seasons.slice(0, shown).map((s) => (
              <div key={s.year} className={`event ${s.events.some((e) => e.kind === 'legend') ? 'legend' : s.events.some((e) => e.kind === 'bad') ? 'bad' : s.events.some((e) => e.kind === 'good') ? 'good' : ''}`}>
                <div className="yr">{s.year}<div className="small muted" style={{ fontFamily: 'var(--body)', fontSize: '0.5em' }}>age {s.age}</div></div>
                <ClubBadge id={s.club} />
                <div className="grow">
                  <b>{clubName(s.club)}</b> <span className="muted small">· {s.apps} apps, {s.goals} goals · rated {s.rating}</span>
                  {s.events.map((e, i) => <div key={i} className="small" style={{ color: e.kind === 'legend' ? '#9a6f00' : e.kind === 'bad' ? 'var(--red)' : e.kind === 'good' ? 'var(--green)' : undefined }}>{e.text}</div>)}
                </div>
              </div>
            ))}
            {introDone && !done && <div className="center"><span className="drumroll">🥁</span></div>}
          </div>
          {done && (
            <div className="stage" style={{ ['--accent' as string]: career.verdictColor }}>
              <div className="kicker" style={{ color: '#ffd23f' }}>Full-time verdict</div>
              <div style={{ margin: '14px 0 18px' }}><Stamp color={career.verdictColor} size={1.9}>{career.verdict}</Stamp></div>
              <p><b>{career.apps}</b> apps · <b>{career.goals}</b> goals · <b>{career.caps}</b> caps · peak rating <b>{career.peak}</b> · earned ~<b>{money(career.earnings)}</b></p>
              {career.trophies.length > 0 ? <p>🏆 {career.trophies.join(' · ')}</p> : <p className="muted">No trophies. Not even a Johnstone’s Paint Trophy.</p>}
              <RunBar code={code} onNew={() => start()} text={`My Footle career: ${career.name}, ${career.verdict}`} card={{
                kicker: 'Career Roulette', title: career.name, subtitle: `${country(career.nat).name} · ${POS_NAME[career.pos]}`,
                colors: [career.verdictColor, '#df4a85'],
                lines: [
                  { label: 'Clubs', value: [...new Set(career.seasons.map((s) => clubName(s.club)))].slice(0, 4).join(', ') },
                  { label: 'Appearances', value: String(career.apps) },
                  { label: 'Goals', value: String(career.goals) },
                  { label: 'International caps', value: String(career.caps) },
                  { label: 'Peak rating', value: String(career.peak) },
                  { label: 'Trophies', value: String(career.trophies.length), color: career.trophies.length ? '#f0b400' : undefined },
                  ...career.trophies.filter((t) => /Ballon|Champions|World|Euros/.test(t)).slice(0, 4).map((t) => ({ label: '🏆', value: t, color: '#f0b400' })),
                ],
                verdict: career.verdict, verdictColor: career.verdictColor,
              }} />
            </div>
          )}
        </>
      )}
    </PlayShell>
  );
}
