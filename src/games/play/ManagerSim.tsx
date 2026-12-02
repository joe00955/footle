import { useEffect, useMemo, useState } from 'react';
import { Crest } from '../../components/Media';
import { CLUB_BY_ID } from '../../data/clubs';
import { chance, int, pick, shuffle } from '../../lib/rng';
import { TIER1, TIER2, TIER3, TIER4, tierOf } from '../../lib/sim';
import { sfx } from '../../lib/sound';
import { usePersistent } from '../../lib/storage';
import { Choices, PlayShell, RunBar, StartPanel, useRun } from './common';
import { Stamp } from '../../components/Fx';

type Fx = [squad: number, morale: number, money: number, board: number];
interface Scenario { q: string; opts: [string, string, Fx][] }
const SCENARIOS: Scenario[] = [
  { q: 'Your star striker hands in a transfer request', opts: [['Sell him for big money', 'Cash now, goals gone', [-8, -5, 20, 5]], ['Refuse and freeze him out', 'Principles!', [-4, -8, 0, -3]], ['Give him a huge new contract', 'Keeps him… for now', [3, 4, -15, 0]]] },
  { q: 'The owner wants to buy a famous 34-year-old', opts: [['Say yes, shirt sales!', 'Legs gone, brand strong', [2, 3, 5, -0]], ['Push back', 'The owner sulks', [0, 2, 0, -10]], ['Ask for a young prospect instead', 'Smart, if he listens', [5, 0, -8, 2]]] },
  { q: 'You lose 4–0 to your biggest rivals', opts: [['Public rant about the referee', 'Fans love it, FA fines you', [0, 6, -3, -4]], ['Blame the players', 'Dressing room turns', [0, -12, 0, 2]], ['Take full responsibility', 'Class. Calm. Boring.', [0, 3, 0, 4]]] },
  { q: 'Pre-season tour options', opts: [['Money-spinning Asia tour', 'Knackered squad', [-3, -2, 15, 4]], ['Training camp in the Alps', 'Fit and focused', [4, 3, -3, 0]], ['Friendlies against local non-league sides', 'Cheap and cheerful', [1, 5, 2, -2]]] },
  { q: 'A data analyst pitches a radical new system', opts: [['Go all in on the data', 'Could be genius', [6, -2, -5, 0]], ['Ignore the laptop guy', 'Old school', [-2, 2, 0, -2]], ['Use it for set pieces only', 'Small gains', [3, 0, -2, 2]]] },
  { q: 'January window: you have some budget', opts: [['Splash it on a winger', 'Exciting!', [6, 3, -18, 2]], ['Loan a veteran defender', 'Sensible', [3, 1, -4, 3]], ['Spend nothing, trust the youth', 'Bold', [-1, 4, 5, -3]]] },
  { q: 'A wealthy consortium offers to buy the club', opts: [['Back the takeover', 'New money, new owners', [5, 0, 25, -15]], ['Stay loyal to the chairman', 'He remembers that', [0, 0, 0, 12]], ['Say nothing', 'Keep your head down', [0, 0, 0, 0]]] },
  { q: 'Your captain is caught on a night out before a game', opts: [['Strip him of the armband', 'Discipline', [-2, -4, 0, 5]], ['Quiet word, keep it in house', 'Player-friendly', [0, 5, 0, -3]], ['Fine him and drop him', 'Middle ground', [-3, -1, 1, 2]]] },
  { q: 'The training ground roof is leaking', opts: [['Fix it properly', 'Expensive but needed', [2, 3, -10, 2]], ['Bucket under it', 'Morale drips away', [-1, -4, 0, -1]], ['Train in the car park', 'Character building?', [-3, 1, 2, -2]]] },
  { q: 'You’re offered a mid-season warm-weather training camp', opts: [['Go to Dubai', 'Sun-kissed and sharp', [3, 4, -6, 1]], ['Stay at home', 'Sensible', [0, 0, 0, 0]], ['Let the players vote', 'They pick Vegas', [-4, 8, -3, -5]]] },
];

interface Run { picks: number[]; panicked: number }
const TIME = 60;

export default function ManagerSim() {
  const { code, start, rng } = useRun('manager');
  const setup = useMemo(() => {
    if (!code) return null;
    const r = rng('setup');
    const club = pick(r, [...TIER1, ...TIER2, ...TIER2, ...TIER3, ...TIER3, ...TIER4]);
    return { club, scenarios: shuffle(r, SCENARIOS).slice(0, 5) };
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const [store, setStore] = usePersistent<Record<string, Run>>('manager-runs', {});
  const run = (code && store[code]) || { picks: [], panicked: 0 };
  const step = run.picks.length;
  const over = !!setup && step >= 5;
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { setStartedAt(null); }, [code]);
  useEffect(() => {
    if (!startedAt || over) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [startedAt, over]);
  const left = startedAt ? Math.max(0, TIME - (now - startedAt) / 1000) : TIME;

  const choose = (i: number, panic = false) => {
    setStore((s) => ({ ...s, [code]: { picks: [...run.picks, i], panicked: run.panicked + (panic ? 1 : 0) } }));
  };
  // Time's up: remaining decisions get made in a panic.
  useEffect(() => {
    if (startedAt && left <= 0 && !over && setup) {
      const r = rng(`panic:${step}`);
      setStore((s) => ({ ...s, [code]: { picks: [...run.picks, ...Array.from({ length: 5 - step }, () => int(r, 0, 2))], panicked: run.panicked + 5 - step } }));
      sfx.whistle();
    }
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  const result = useMemo(() => {
    if (!over || !setup) return null;
    const club = CLUB_BY_ID[setup.club];
    const tier = tierOf(club.id);
    const r = rng('outcome');
    const stats: Fx = [50, 50, 50, 50];
    run.picks.forEach((p, k) => setup.scenarios[k].opts[p][2].forEach((v, j) => { stats[j] += v + int(r, -3, 3); }));
    stats[1] -= run.panicked * 4;
    const [squad, morale, money, board] = stats;
    const expected = ({ 1: 3, 2: 7, 3: 12, 4: 10, 5: 15 } as const)[tier];
    const perf = (squad - 50) * 0.25 + (morale - 50) * 0.2 + (r() - 0.5) * 8;
    const finish = Math.max(1, Math.min(20, Math.round(expected - perf)));
    let verdict: string, color = '#1f5bd6';
    if (money < 20) { verdict = 'Club went bust. The training ground is now flats.'; color = '#e03127'; }
    else if (board < 30 || finish >= 18) { verdict = finish >= 18 ? 'Relegated and sacked' : 'Sacked in March'; color = '#e03127'; }
    else if (finish === 1) { verdict = 'CHAMPIONS! Statue being built'; color = '#f0b400'; }
    else if (finish <= 4) { verdict = 'Top four. Contract extension'; color = '#1f8a4c'; }
    else if (finish < expected) { verdict = 'Overachieved. Linked with bigger jobs'; color = '#1f8a4c'; }
    else verdict = 'Mid-table. Job safe… for now';
    if (chance(r, 0.05) && finish > 1) { verdict = 'Won the cup with a 96th-minute winner!'; color = '#f0b400'; }
    return { squad, morale, money, board, finish, verdict, color, club };
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps
  const ord = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

  return (
    <PlayShell game="manager" help={<>
      <p>You’ve just been appointed at a random club. You have <b>60 seconds</b> to make <b>five big decisions</b>. Then the season plays out.</p>
      <ul><li>Each decision affects squad quality, morale, finances and the board’s trust.</li><li>If the clock runs out, the remaining decisions are made in a panic (that hurts morale).</li><li>Turn on chat voting to let Twitch run the club.</li></ul>
    </>}>
      {!setup && <StartPanel title="⏱️ You’re hired!" cta="Get appointed" onStart={start} />}
      {setup && (
        <div className="stage">
          <div className="row center gap"><Crest clubId={setup.club} size={56} /><h2 className="neon">{CLUB_BY_ID[setup.club].name}</h2></div>
          {!over && !startedAt && <button className="btn primary big" onClick={() => { setStartedAt(Date.now()); setNow(Date.now()); sfx.whistle(); }}>Start the clock</button>}
          {!over && startedAt && (
            <>
              <div className="timer"><div style={{ width: `${(left / TIME) * 100}%` }} /></div>
              <p className="mono">{Math.ceil(left)}s · decision {step + 1}/5</p>
              <h3>{setup.scenarios[step].q}</h3>
              <Choices qid={`${code}:${step}`} options={setup.scenarios[step].opts.map(([l, d]) => ({ label: l, desc: d }))} onPick={(i) => choose(i)} />
            </>
          )}
          {result && (
            <>
              <div className="bigreveal">{ord(result.finish)}</div>
              <div style={{ margin: '6px 0 16px' }}><Stamp color={result.color} size={1.3}>{result.verdict}</Stamp></div>
              <p className="small">Squad {result.squad} · Morale {result.morale} · Money {result.money} · Board {result.board}{run.panicked ? ` · ${run.panicked} panic decision${run.panicked > 1 ? 's' : ''}` : ''}</p>
              <RunBar code={code} onNew={() => start()} text={`Manager Sim 60: ${result.club.name}, ${ord(result.finish)}. ${result.verdict}`} card={{
                kicker: 'Manager Sim 60', title: result.club.name, subtitle: `Finished ${ord(result.finish)}`, colors: [result.color, '#1f8a4c'],
                lines: setup.scenarios.map((s, k) => ({ label: s.q.slice(0, 26) + '…', value: s.opts[run.picks[k]][0] })),
                verdict: result.verdict, verdictColor: result.color,
              }} />
            </>
          )}
        </div>
      )}
    </PlayShell>
  );
}
