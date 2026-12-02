import { CLUB_BY_ID } from '../data/clubs';
import { PLAYER_BY_ID } from '../data/players';
import { IMAGES, commonsPage, enwikiFilePage, type ImageInfo } from '../lib/images';

function Row({ name, img }: { name: string; img: ImageInfo }) {
  return (
    <li>
      <b>{name}</b> — <a href={img.free ? commonsPage(img.file) : enwikiFilePage(img.file)} target="_blank" rel="noreferrer">{img.file.replace(/_/g, ' ')}</a>
      {img.artist && <> · {img.artist}</>}{img.license && <> · {img.license}</>}
    </li>
  );
}

export default function Credits() {
  const players = Object.entries(IMAGES.players);
  const stadiums = Object.entries(IMAGES.stadiums);
  const clubs = Object.entries(IMAGES.clubs);
  return (
    <div className="page narrow">
      <h1 className="neon">Credits</h1>
      <p>Player and stadium photos come from <a href="https://commons.wikimedia.org" target="_blank" rel="noreferrer">Wikimedia Commons</a> and are used under their free licences, credited below. Club crests are trademarks of their clubs and are shown for identification only. Footle is an unofficial fan project with no affiliation to any club, league, governing body or The New York Times. If you own an image and want it removed, get in touch and it will be taken down.</p>
      <p className="muted small">Legends and star players are hand-curated. Every other current squad player, along with their careers, caps and honours, is generated from <a href="https://en.wikipedia.org" target="_blank" rel="noreferrer">Wikipedia</a> squad lists and infoboxes (text under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>). Caps and goals for active players are approximate.</p>
      <p className="muted small">Live results, fixtures, tables, top scorers and the team logos and player photos on the Scores page come from <a href="https://www.api-football.com" target="_blank" rel="noreferrer">API-Football</a>, refreshed once a day.</p>
      <h2>Player photos ({players.length})</h2>
      <ul className="credits">{players.map(([id, img]) => <Row key={id} name={PLAYER_BY_ID[id]?.name ?? id} img={img} />)}</ul>
      <h2>Stadium photos ({stadiums.length})</h2>
      <ul className="credits">{stadiums.map(([id, img]) => <Row key={id} name={CLUB_BY_ID[id]?.stadium ?? id} img={img} />)}</ul>
      <h2>Club crests ({clubs.length})</h2>
      <ul className="credits">{clubs.map(([id, img]) => <Row key={id} name={CLUB_BY_ID[id]?.name ?? id} img={img} />)}</ul>
    </div>
  );
}
