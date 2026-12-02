import { useMemo, useState } from 'react';
import { Crest } from '../../components/Media';
import { ClubSearch } from '../../components/UI';
import { CLUBS, CLUB_BY_ID } from '../../data/clubs';
import { chance, int, pick, type Rng } from '../../lib/rng';
import { TIER1, TIER2, TIER3, playersAt, tierOf } from '../../lib/sim';
import { sfx } from '../../lib/sound';
import { PlayShell, RunBar, StartPanel, useRun } from './common';
import { useSearchParams } from 'react-router-dom';

const PAPERS = ['THE DAILY BOOT', 'THE BACK PAGE', 'MATCHDAY MIRROR', 'THE TERRACE TIMES'];
const surname = (n: string) => n.split(' ').slice(-1)[0].toUpperCase();

function season(rng: Rng, clubId: string) {
  const club = CLUB_BY_ID[clubId];
  const tier = tierOf(clubId);
  const expected = ({ 1: 3, 2: 7, 3: 13, 4: 12, 5: 16 } as const)[tier];
  const finish = Math.max(1, Math.min(20, expected + int(rng, -6, 7)));
  const squad = playersAt(clubId);
  const current = squad.filter((p) => p.currentClub === clubId);
  const star = pick(rng, (current.length ? current : squad).filter((p) => p.pos !== 'GK').length ? (current.length ? current : squad).filter((p) => p.pos !== 'GK') : squad) ?? null;
  const rivals = CLUBS.filter((c) => c.country === club.country && c.id !== club.id && [...TIER1, ...TIER2, ...TIER3].includes(c.id));
  const rival = rivals.length ? pick(rng, rivals) : CLUB_BY_ID[pick(rng, TIER1)];
  const goals = int(rng, 8, 34);
  const cupWin = chance(rng, tier <= 2 ? 0.2 : 0.07);
  const name = club.name.toUpperCase();
  const s = star ? surname(star.name) : name;
  const pages: { hl: string; sub: string }[] = [];
  // Page 1: early season
  pages.push(pick(rng, [
    { hl: `${s} SINKS ${rival.short}`, sub: `${star?.name ?? 'Hero'} stuns ${rival.name} in derby thriller` },
    { hl: `${name} IN CRISIS`, sub: 'Three straight defeats. Fans call for heads to roll' },
    { hl: `WHAT A START!`, sub: `${club.name} top of the table after six games` },
  ]));
  // Page 2: drama
  pages.push(pick(rng, [
    { hl: `${s} WANTS OUT`, sub: `Star “unsettled” after ${pick(rng, ['Saudi', 'Real Madrid', 'PSG', 'MLS'])} interest` },
    { hl: 'VAR-CICAL!', sub: `${club.name} denied three penalties in one match` },
    { hl: `${s}: I’M STAYING`, sub: 'Star pens new deal, fans in dreamland' },
    { hl: 'BUS PARKED, POINTS BANKED', sub: `${club.name} grind out 1–0 at ${rival.name}` },
    { hl: 'TRAINING GROUND BUST-UP', sub: 'Two players “separated by staff”' },
  ]));
  // Page 3: verdict
  const ending = finish === 1 ? { hl: `${name} ARE CHAMPIONS!`, sub: `${star?.name ?? 'Captain'} ${goals} goals. Open-top bus booked.` }
    : finish <= 4 ? { hl: 'TOP FOUR, BABY!', sub: `${club.name} finish ${finish}${finish === 2 ? 'nd' : finish === 3 ? 'rd' : 'th'}. Champions League nights are back.` }
    : finish >= 18 ? { hl: 'DOWN AND OUT', sub: `${club.name} relegated. Manager: “I take full responsibility”` }
    : cupWin ? { hl: 'CUP OF CHEER!', sub: `${club.name} lift the cup with a late winner from ${star?.name ?? 'an unlikely hero'}` }
    : { hl: pick(rng, ['MEH-TABLE', 'SEASON OF SNOOZE', 'BEIGE ARMY']), sub: `${club.name} finish ${finish}th. Nothing to see here.` };
  pages.push(ending);
  return { club, finish, pages, star, goals };
}

export default function Headlines() {
  const { code, start, rng } = useRun('headlines');
  const [params, setParams] = useSearchParams();
  const chosen = params.get('club');
  const [pageIdx, setPageIdx] = useState(0);
  const clubId = useMemo(() => (code ? (chosen && CLUB_BY_ID[chosen] ? chosen : pick(rng('club'), [...TIER1, ...TIER2, ...TIER3])) : null), [code, chosen]); // eslint-disable-line react-hooks/exhaustive-deps
  const result = useMemo(() => (code && clubId ? season(rng(`season:${clubId}`), clubId) : null), [code, clubId]); // eslint-disable-line react-hooks/exhaustive-deps
  const [lastCode, setLastCode] = useState(code);
  if (lastCode !== code) { setLastCode(code); setPageIdx(0); }

  const startWith = (club?: string) => {
    const c = Array.from({ length: 4 }, () => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 32)]).join('');
    setParams(club ? { run: `FOOT-${c}`, club } : { run: `FOOT-${c}` });
    sfx.whoosh();
  };

  return (
    <PlayShell game="headlines" help={<>
      <p>Pick your club (or let fate choose). We simulate the season and you get the three back pages that tell the story.</p>
      <ul><li>Tap the paper for the next headline.</li><li>Download the 9:16 card and post it.</li></ul>
    </>}>
      {!result && (
        <StartPanel title="📰 Hold the back page!" cta="🎲 Random club" onStart={(c) => (c ? start(c) : startWith())}>
          <p className="muted">or pick your club:</p>
          <ClubSearch onPick={(c) => startWith(c.id)} pool={CLUBS.filter((c) => c.capacity)} />
        </StartPanel>
      )}
      {result && (
        <>
          <div className="row center gap"><Crest clubId={result.club.id} size={44} /><h2>{result.club.name}</h2></div>
          <button className="paper" key={pageIdx} onClick={() => { if (pageIdx < 2) { setPageIdx(pageIdx + 1); sfx.whoosh(); } }} style={{ border: 'none', cursor: pageIdx < 2 ? 'pointer' : 'default', display: 'block', width: '100%' }}>
            <div className="mast">{PAPERS[pageIdx % PAPERS.length]} · {['AUGUST', 'JANUARY', 'MAY'][pageIdx]}</div>
            <span className="hl">{result.pages[pageIdx].hl}</span>
            <div className="sub">{result.pages[pageIdx].sub}</div>
            {pageIdx < 2 && <div className="small" style={{ marginTop: 8, opacity: 0.6 }}>tap for next edition ▸</div>}
          </button>
          {pageIdx === 2 && (
            <RunBar code={code} onNew={() => startWith(chosen ?? undefined)} text={`${result.club.name}'s season: "${result.pages[2].hl}"`} card={{
              kicker: 'Headline Generator', title: result.pages[2].hl, subtitle: result.pages[2].sub,
              lines: result.pages.map((p, i) => ({ label: ['August', 'January', 'May'][i], value: p.hl })).concat([{ label: 'Final position', value: String(result.finish) }]),
              verdict: result.club.name,
            }} />
          )}
        </>
      )}
    </PlayShell>
  );
}
