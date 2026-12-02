/** Footle's hand-drawn ball, used in the logo, the pack, the wheel hub and the penalty scene. */
export function Ball({ size, className, ink = '#16181d', fill = '#fffaf0' }: { size?: number; className?: string; ink?: string; fill?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill={fill} stroke={ink} strokeWidth="4" />
      <path d="M32 19l11 8-4 13H25l-4-13z" fill={ink} />
      <path d="M32 19V5M43 27l13-5M39 40l8 12M25 40l-8 12M21 27L8 22" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <>
      <Ball />
      <b>FOOT<span>LE</span></b>
    </>
  );
}
