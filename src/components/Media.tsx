import { useState, type CSSProperties } from 'react';
import { CLUB_BY_ID } from '../data/clubs';
import { country } from '../data/countries';
import type { Club, Player } from '../data/types';
import { clubImage, playerImage, stadiumImage } from '../lib/images';

const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/** Player photo from Wikimedia, falling back to a neon initials avatar. */
export function PlayerPhoto({ player, size = 64, style, className = '' }: { player: Player; size?: number; style?: CSSProperties; className?: string }) {
  const img = playerImage(player.id);
  const [failed, setFailed] = useState(false);
  const club = CLUB_BY_ID[player.mainClub];
  const box: CSSProperties = { width: size, height: size, ...style };
  if (!img || failed) {
    return (
      <div className={`avatar ${className}`} style={{ ...box, background: `linear-gradient(135deg, ${club.colors[0]}, ${club.colors[1]})`, fontSize: size * 0.38 }} aria-label={player.name}>
        <span>{initials(player.name)}</span>
      </div>
    );
  }
  return <img className={`avatar photo ${className}`} style={box} src={img.url} alt={player.name} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}

/** Our own generated badge — used when no crest image exists. */
export function GeneratedBadge({ club, size = 48 }: { club: Club; size?: number }) {
  const [a, b] = club.colors;
  const text = club.short.slice(0, 4);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={club.name}>
      <path d="M50 4 L92 18 V52 C92 74 72 90 50 97 C28 90 8 74 8 52 V18 Z" fill={a} stroke={b} strokeWidth="6" />
      <path d="M50 4 L50 97 C28 90 8 74 8 52 V18 Z" fill={b} opacity="0.35" />
      <text x="50" y="62" textAnchor="middle" fontFamily="'Big Shoulders Stencil Display', 'Big Shoulders Display', Impact, sans-serif" fontWeight="900" fontSize={text.length > 3 ? 24 : 30} fill={b} stroke={a} strokeWidth="1">{text}</text>
    </svg>
  );
}

/** Real club crest from Wikipedia, falling back to a generated badge. */
export function Crest({ clubId, size = 48, style }: { clubId: string; size?: number; style?: CSSProperties }) {
  const club = CLUB_BY_ID[clubId];
  const img = clubImage(clubId);
  const [failed, setFailed] = useState(false);
  if (!club) return null;
  if (!img || failed) return <GeneratedBadge club={club} size={size} />;
  return <img className="crest" src={img.url} alt={club.name} title={club.name} width={size} height={size} style={{ objectFit: 'contain', ...style }} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}

export function StadiumPhoto({ clubId, style, className = '' }: { clubId: string; style?: CSSProperties; className?: string }) {
  const img = stadiumImage(clubId);
  const [failed, setFailed] = useState(false);
  if (!img || failed) return <div className={`stadium-fallback ${className}`} style={style}>🏟️</div>;
  return <img className={className} src={img.url} alt="Stadium" style={{ objectFit: 'cover', ...style }} referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}

export function Flag({ code, withName = false }: { code: string; withName?: boolean }) {
  const c = country(code);
  return <span className="flag" title={c.name}>{c.flag}{withName && <span className="flag-name"> {c.name}</span>}</span>;
}
