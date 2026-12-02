import { useMemo } from 'react';
import { Crest, Flag } from '../../components/Media';
import { chance, int, pick, shuffle, type Rng } from '../../lib/rng';
import { MLS, NATIONS, SAUDI, clubName, fakeName, money, randomClubOfTier, tierOf } from '../../lib/sim';
import { sfx } from '../../lib/sound';
import { usePersistent } from '../../lib/storage';
import { Choices, PlayShell, RunBar, StartPanel, useRun } from './common';
import { Stamp } from '../../components/Fx';

interface Offer { kind: 'club' | 'chaos'; club?: string; wage: number; role: string; label: string; desc: string; effect: { rating: number; fee: number; happy: number; trophyP: number } }
interface Done { window: string; label: string; outcome: string; fee: number; rating: number; happy: number; trophy?: string; club?: string; bad?: boolean }

const WINDOWS = ['Summer 2027', 'January 2028', 'Summer 2028', 'January 2029', 'Summer 2029', 'Summer 2030'];
const CHAOS = [
  { label: 'Your client tweeted at the manager at 3am', opts: [['Make him apologise', 'Grovel publicly', 0, 0, -5], ['Double down', 'Fans love it. Manager doesn’t.', -2, 0, 10], ['Blame “a hacker”', 'Nobody believes it', -1, 0, -2]] },
  { label: 'A boot deal lands on your desk', opts: [['Gold boots, £2m', 'Cash in', 0, 0.2, 5], ['Eco boots, £200k', 'Good for the soul', 0, 0.02, 2], ['Launch his own brand', 'Could go viral. Could flop.', 0, 0.5, -3]] },
  { label: 'A reality TV show wants your client', opts: [['Say yes', 'Ratings gold, form lead', -3, 0.3, 8], ['Say no', 'Focus on football', 2, 0, -2], ['Counter: cameo only', 'Best of both?', 0, 0.1, 3]] },
] as const;

function offersFor(rng: Rng, rating: number, club: string, w: number): Offer[] {
  if (w > 0 && chance(rng, 0.25)) {
    const c = pick(rng, CHAOS);
    return c.opts.map(([label, desc, r, f, h]) => ({ kind: 'chaos', wage: 0, role: '', label: `${c.label}: ${label}`, desc, effect: { rating: r, fee: f, happy: h, trophyP: 0 } }));
  }
  const ideal = rating >= 86 ? 1 : rating >= 80 ? 2 : rating >= 74 ? 3 : 4;
  const clubs = shuffle(rng, [randomClubOfTier(rng, Math.max(1, ideal - 1)), randomClubOfTier(rng, ideal), w >= 2 ? pick(rng, chance(rng, 0.5) ? SAUDI : MLS) : randomClubOfTier(rng, ideal + 1)]).filter((c) => c !== club);
  return clubs.slice(0, 3).map((c) => {
    const t = tierOf(c);
    const saudi = SAUDI.includes(c), mls = MLS.includes(c);
    const wage = saudi ? int(rng, 400, 900) : mls ? int(rng, 80, 250) : Math.round(({ 1: 220, 2: 120, 3: 60, 4: 18, 5: 2 } as const)[t] * (0.6 + rng() * 0.8));
    const role = t < ideal ? pick(rng, ['Bench', 'Rotation']) : t === ideal ? pick(rng, ['Rotation', 'Starter']) : 'Starter';
    const growth = role === 'Starter' ? 3 : role === 'Rotation' ? 1 : -2;
    return {
      kind: 'club', club: c, wage, role, label: clubName(c), desc: `£${wage}k/week · ${role}`,
      effect: { rating: (saudi || mls ? -2 : growth), fee: (wage * 52 * 2) / 1000 * 0.1, happy: role === 'Bench' ? -8 : 5, trophyP: ({ 1: 0.35, 2: 0.1, 3: 0.02, 4: 0.12, 5: 0 } as const)[t] },
    };
  });
}

export default function AgentsPhone() {
  const { code, start, rng } = useRun('agent');
  const client = useMemo(() => {
    if (!code) return null;
    const r = rng('client');
    const nat = pick(r, NATIONS);
    return { name: fakeName(r, nat), nat, rating: int(r, 70, 82), club: randomClubOfTier(r, 3) };
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const [store, setStore] = usePersistent<Record<string, Done[]>>('agent-runs', {});
  const done = code ? store[code] ?? [] : [];
  const w = done.length;
  const rating = (client?.rating ?? 0) + done.reduce((s, d) => s + d.rating, 0);
  // Running happiness, capped at 100 after every window.
  const happy = done.reduce((h, d) => Math.max(0, Math.min(100, h + d.happy)), 60);
  const over = w >= WINDOWS.length || happy <= 0;
  const fees = done.reduce((s, d) => s + d.fee, 0);
  const club = [...done].reverse().find((d) => d.club)?.club ?? client?.club ?? '';
  const offers = useMemo(() => (client && !over ? offersFor(rng(`offers:${w}`), rating, club, w) : []), [client, w, over]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (i: number) => {
    const o = offers[i];
    const r = rng(`out:${w}:${i}`);
    const swing = int(r, -2, 2);
    const trophy = o.kind === 'club' && chance(r, o.effect.trophyP) ? pick(r, ['League title', 'Domestic cup', 'Champions League']) : undefined;
    const bad = swing <= -2 && chance(r, 0.5);
    const delta = o.effect.rating + (bad ? -2 : 0) + (o.kind === 'club' ? swing : 0);
    const sign = `${delta > 0 ? '+' : ''}${delta}`;
    const verdictText = delta >= 3 ? 'Settles in brilliantly' : delta >= 1 ? 'Does a solid job' : delta === 0 ? 'Treads water' : delta >= -2 ? 'Struggles for minutes' : 'A nightmare spell';
    const outcome = o.kind === 'chaos' ? `${o.desc} (rating ${sign})` : bad ? `Signs… then the manager is sacked a week later (rating ${sign})` : trophy ? `Wins the ${trophy}! (rating ${sign})` : `${verdictText} (rating ${sign})`;
    (trophy ? sfx.fanfare : bad || delta < 0 ? sfx.bad : sfx.good)();
    if (o.effect.fee > 0) setTimeout(sfx.cash, 250);
    setStore((s) => ({ ...s, [code]: [...(s[code] ?? []), { window: WINDOWS[w], label: o.label, outcome, fee: o.effect.fee, rating: delta, happy: o.effect.happy + (bad ? -10 : 0), trophy, club: o.club, bad: bad || delta < -2 }] }));
  };

  const trophies = done.filter((d) => d.trophy).length;
  const verdict = happy <= 0 ? 'Sacked by your client' : fees >= 3 && trophies >= 1 ? 'Super-agent' : fees >= 1.5 ? 'Money man' : trophies >= 2 ? 'Trophy hunter' : 'Struggling agency';
  const color = verdict === 'Sacked by your client' ? '#ff6b5f' : verdict === 'Super-agent' ? '#ffd23f' : '#fffaf0';

  return (
    <PlayShell game="agent" help={<>
      <p>You’re a football agent with one client. Every transfer window your phone blows up with offers. You have <b>15 seconds</b> per call.</p>
      <ul><li>Wages pay your 10% cut. Playing time grows his rating. Bench him and he gets angry.</li><li>If his happiness hits zero, he sacks you.</li><li>Chat can vote on every call.</li></ul>
    </>}>
      {!client && <StartPanel title="📱 Ring ring…" cta="Answer the phone" onStart={start}><p className="muted">One client, six windows, your 10% cut. Don’t blow it.</p></StartPanel>}
      {client && (
        <>
          <div className="stage">
            <div className="small muted">Your client</div>
            <h2 className="neon">{client.name}</h2>
            <p><Flag code={client.nat} withName /> · rating <b>{rating}</b> · at <Crest clubId={club} size={22} /> {clubName(club)}</p>
            <p>😊 Happiness <b>{happy}</b>/100 · 💰 Your fees <b>{money(fees)}</b> · 🏆 {trophies}</p>
          </div>
          {!over && (
            <div className="stage">
              <h3>📞 {WINDOWS[w]}: {offers[0]?.kind === 'chaos' ? 'Crisis call!' : 'Offers on the table'}</h3>
              <Choices qid={`${code}:${w}`} seconds={15} options={offers.map((o) => ({ label: o.club ? <span className="row gap"><Crest clubId={o.club} size={24} />{o.label}</span> : o.label, desc: o.desc }))} onPick={choose} />
            </div>
          )}
          <div className="timeline">
            {[...done].reverse().map((d, i) => (
              <div key={i} className={`event ${d.trophy ? 'legend' : d.bad || d.rating < 0 ? 'bad' : d.rating > 0 ? 'good' : ''}`}>
                <div className="yr small">{d.window}</div>
                <div className="grow"><b>{d.label}</b><div className="small">{d.outcome}</div></div>
              </div>
            ))}
          </div>
          {over && (
            <div className="stage" style={{ ['--accent' as string]: color }}>
              <div style={{ margin: '10px 0 16px' }}><Stamp color={color} size={1.8}>{verdict}</Stamp></div>
              <p>Earned {money(fees)} · client rating {rating} · {trophies} trophies</p>
              <RunBar code={code} onNew={() => start()} text={`Agent's Phone: ${verdict} (${money(fees)})`} card={{
                kicker: 'Agent’s Phone', title: verdict, subtitle: `Client: ${client.name}`, colors: [color, '#f0b400'],
                lines: [...done.map((d) => ({ label: d.window, value: d.label })), { label: 'Your fees', value: money(fees), color: '#1f8a4c' }, { label: 'Trophies', value: String(trophies) }],
                verdict: money(fees), verdictColor: color,
              }} />
            </div>
          )}
        </>
      )}
    </PlayShell>
  );
}
