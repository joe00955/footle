import { useMemo } from 'react';
import { Crest, PlayerPhoto } from '../../components/Media';
import { CLUB_BY_ID } from '../../data/clubs';
import { country } from '../../data/countries';
import { PLAYERS } from '../../data/players';
import { chance, int, pick, shuffle } from '../../lib/rng';
import { MLS, SAUDI, TIER1, TIER3, clubName, tierOf } from '../../lib/sim';
import { sfx } from '../../lib/sound';
import { usePersistent } from '../../lib/storage';
import { Choices, PlayShell, RunBar, StartPanel, useRun } from './common';
import { Stamp } from '../../components/Fx';

interface Pick { year: number; option: string; club: string; text: string; delta: number; trophy?: string; kind: 'good' | 'bad' | 'normal' | 'legend' }
const YEARS = [2027, 2028, 2029, 2030, 2031];

export default function Wonderkid() {
  const { code, start, rng } = useRun('wonderkid');
  const kids = useMemo(() => PLAYERS.filter((p) => !p.retired && p.born >= 2000), []);
  const player = useMemo(() => (code ? pick(rng('player'), kids) : null), [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const [log, setLog] = usePersistent<Record<string, Pick[]>>('wonderkid-runs', {});
  const picks = code ? log[code] ?? [] : [];
  const step = picks.length;
  const over = step >= YEARS.length;
  const startRating = player ? Math.max(72, Math.min(87, player.rating)) : 0;
  const rating = startRating + picks.reduce((s, p) => s + p.delta, 0);
  const club = picks.length ? picks[picks.length - 1].club : player?.currentClub ?? 'arsenal';
  const age = player ? YEARS[Math.min(step, YEARS.length - 1)] - player.born : 0;

  const options = useMemo(() => {
    if (!player || over) return [];
    const r = rng(`opts:${step}`);
    const bigClubs = shuffle(r, TIER1.filter((c) => c !== club));
    const opts = [
      { key: 'stay', club, label: `Stay at ${clubName(club)}`, desc: 'Fight for your place. Safe-ish.' },
      { key: 'big', club: bigClubs[0], label: `Sign for ${clubName(bigClubs[0])}`, desc: tierOf(club) === 1 ? 'Rival giant. Big risk, big glory.' : 'The dream move… if you get minutes.' },
      chance(r, 0.5)
        ? { key: 'loan', club: pick(r, TIER3), label: '', desc: 'Guaranteed football. Less glamour.' }
        : age >= 23 && chance(r, 0.6)
          ? { key: 'saudi', club: pick(r, SAUDI), label: '', desc: 'Life-changing money. Career-changing too.' }
          : { key: 'mls', club: pick(r, MLS), label: '', desc: 'Sunshine, fame, a slower league.' },
    ];
    opts[2].label = opts[2].key === 'loan' ? `Loan to ${clubName(opts[2].club)}` : `Take the money: ${clubName(opts[2].club)}`;
    return opts;
  }, [player, step, club, over]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (i: number) => {
    if (!player) return;
    const o = options[i];
    const r = rng(`out:${step}:${o.key}`);
    const year = YEARS[step];
    const young = age <= 23 ? 2 : 0;
    let delta = 0, text = '', kind: Pick['kind'] = 'normal', trophy: string | undefined;
    const tier = tierOf(o.club);
    if (chance(r, 0.08)) { delta = -int(r, 3, 6); text = 'Serious knee injury wrecks the season'; kind = 'bad'; }
    else if (o.key === 'stay') { delta = int(r, -1, 3) + young; text = delta > 2 ? 'Nails down a starting spot' : 'In and out of the team'; kind = delta > 2 ? 'good' : 'normal'; }
    else if (o.key === 'big') {
      const fits = r() < 0.45 + (rating - 80) / 30;
      delta = fits ? int(r, 2, 5) + young : int(r, -4, 0);
      text = fits ? `Instant hit at ${clubName(o.club)}!` : `Warms the bench at ${clubName(o.club)}`;
      kind = fits ? 'good' : 'bad';
    } else if (o.key === 'loan') { delta = int(r, 1, 4) + young; text = 'Plays every week and grows up fast'; kind = 'good'; }
    else { delta = -int(r, 1, 4); text = o.key === 'saudi' ? 'Banks £60m. The national team stops calling.' : 'Becomes a celebrity in LA. Rarely trains.'; }
    const newR = rating + delta;
    if (tier === 1 && kind !== 'bad' && chance(r, 0.3 + (newR - 82) / 40)) { trophy = `League title ${year}`; }
    if (tier === 1 && kind !== 'bad' && chance(r, 0.08 + Math.max(0, newR - 86) / 50)) { trophy = `Champions League ${year}`; kind = 'legend'; }
    if (newR >= 92 && kind !== 'bad' && chance(r, 0.35)) { trophy = `Ballon d’Or ${year}`; kind = 'legend'; }
    (kind === 'legend' ? sfx.fanfare : kind === 'bad' ? sfx.bad : sfx.good)();
    setLog((l) => ({ ...l, [code]: [...(l[code] ?? []), { year, option: o.label, club: o.club, text, delta, trophy, kind }] }));
  };

  const trophies = picks.filter((p) => p.trophy).map((p) => p.trophy!);
  const verdict = !over ? '' : trophies.some((t) => t.includes('Ballon')) ? 'Generational' : rating >= 88 || trophies.length >= 2 ? 'Wonderkid fulfilled' : rating >= 80 ? 'Solid career' : 'Washout';
  const color = verdict === 'Washout' ? '#e03127' : verdict === 'Solid career' ? '#1f5bd6' : '#1f8a4c';

  return (
    <PlayShell game="wonderkid" help={<>
      <p>You get a real young star. Make their next five career decisions and see whether they become a <b>wonderkid</b> or a <b>washout</b>.</p>
      <ul><li>Big moves are high-risk. Loans are safe. Money moves hurt your level.</li><li>Your choices are fiction: a “what if”, not a prediction.</li><li>Turn on chat voting and let Twitch steer the career.</li></ul>
    </>}>
      {!player && <StartPanel title="Wonderkid or Washout?" cta="🌟 Get a wonderkid" onStart={start}><p className="muted">A real young player. Five decisions. Your fault if it goes wrong.</p></StartPanel>}
      {player && (
        <>
          <div className="stage">
            <PlayerPhoto player={player} size={110} />
            <h2 className="neon">{player.name}</h2>
            <p>{country(player.nat).flag} {country(player.nat).name} · {player.pos} · born {player.born}</p>
            <p className="small muted">Real life: currently at {player.currentClub ? CLUB_BY_ID[player.currentClub].name : '—'}</p>
            <div className="row center gap"><Crest clubId={club} size={40} /><b>{clubName(club)}</b><span className="pill">Rating {rating}</span></div>
          </div>
          <div className="timeline">
            {picks.map((p) => (
              <div key={p.year} className={`event ${p.kind}`}>
                <div className="yr">{p.year}</div>
                <Crest clubId={p.club} size={32} />
                <div className="grow"><b>{p.option}</b><div className="small">{p.text} ({p.delta >= 0 ? '+' : ''}{p.delta})</div>{p.trophy && <div className="small" style={{ color: 'var(--yellow)' }}>🏆 {p.trophy}</div>}</div>
              </div>
            ))}
          </div>
          {!over && (
            <div className="stage">
              <h3>Summer {YEARS[step]} · age {age}: what next?</h3>
              <Choices qid={`${code}:${step}`} options={options.map((o) => ({ label: o.label, desc: o.desc }))} onPick={choose} seconds={20} />
            </div>
          )}
          {over && (
            <div className="stage" style={{ ['--accent' as string]: color }}>
              <div style={{ margin: '10px 0 16px' }}><Stamp color={color} size={1.8}>{verdict}</Stamp></div>
              <p>Final rating <b>{rating}</b> · {trophies.length ? `🏆 ${trophies.join(' · ')}` : 'No trophies'}</p>
              <RunBar code={code} onNew={() => start()} text={`I made ${player.name} a ${verdict}`} card={{
                kicker: 'Wonderkid or Washout', title: player.name, subtitle: `${YEARS[0]}–${YEARS[YEARS.length - 1]}: my version`, colors: [color, '#df4a85'],
                lines: picks.map((p) => ({ label: String(p.year), value: `${clubName(p.club)} (${p.delta >= 0 ? '+' : ''}${p.delta})`, color: p.kind === 'bad' ? '#e03127' : p.kind === 'legend' ? '#f0b400' : undefined })).concat([{ label: 'Final rating', value: String(rating), color }]),
                verdict, verdictColor: color,
              }} />
            </div>
          )}
        </>
      )}
    </PlayShell>
  );
}
