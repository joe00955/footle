/** Renders a 1080×1920 (9:16) results card for TikTok / Reels / Shorts and downloads it. */
export interface CardSpec {
  kicker: string; // small text at top, e.g. "CAREER ROULETTE"
  title: string; // big headline
  subtitle?: string;
  lines: { label: string; value: string; color?: string }[];
  verdict?: string; // big rating / result
  verdictColor?: string;
  code?: string; // run code
  colors?: [string, string];
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const out: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

export async function renderCard(spec: CardSpec): Promise<Blob> {
  await document.fonts?.ready;
  const W = 1080, H = 1920;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  const [a, b] = spec.colors ?? ['#ff2bd6', '#00e5ff'];

  // Background
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#07070d'); g.addColorStop(1, '#141028');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Pitch lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(W / 2, H / 2, 260, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
  // Neon bars
  ctx.fillStyle = a; ctx.fillRect(0, 0, W, 18);
  ctx.fillStyle = b; ctx.fillRect(0, H - 18, W, 18);

  const display = '"Anton", Impact, sans-serif';
  const body = '"Inter", system-ui, sans-serif';

  ctx.textAlign = 'center';
  ctx.fillStyle = a; ctx.font = `700 44px ${body}`;
  ctx.fillText(spec.kicker.toUpperCase(), W / 2, 150);

  ctx.fillStyle = '#fff'; ctx.font = `110px ${display}`;
  ctx.shadowColor = a; ctx.shadowBlur = 30;
  let y = 300;
  for (const l of wrap(ctx, spec.title.toUpperCase(), W - 140)) { ctx.fillText(l, W / 2, y); y += 118; }
  ctx.shadowBlur = 0;
  if (spec.subtitle) {
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = `500 42px ${body}`;
    for (const l of wrap(ctx, spec.subtitle, W - 160)) { ctx.fillText(l, W / 2, y); y += 54; }
  }
  y += 40;

  ctx.textAlign = 'left';
  for (const ln of spec.lines.slice(0, 14)) {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(80, y - 58, W - 160, 84);
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.font = `600 34px ${body}`;
    ctx.fillText(ln.label, 110, y - 4);
    ctx.textAlign = 'right';
    ctx.fillStyle = ln.color ?? '#fff'; ctx.font = `700 38px ${body}`;
    const v = ln.value.length > 30 ? ln.value.slice(0, 29) + '…' : ln.value;
    ctx.fillText(v, W - 110, y - 4);
    ctx.textAlign = 'left';
    y += 98;
  }

  if (spec.verdict) {
    ctx.textAlign = 'center';
    ctx.fillStyle = spec.verdictColor ?? b; ctx.font = `96px ${display}`;
    ctx.shadowColor = spec.verdictColor ?? b; ctx.shadowBlur = 40;
    let vy = Math.max(y + 80, H - 400);
    for (const l of wrap(ctx, spec.verdict.toUpperCase(), W - 140)) { ctx.fillText(l, W / 2, vy); vy += 104; }
    ctx.shadowBlur = 0;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff'; ctx.font = `64px ${display}`;
  ctx.fillText('FOOTLE', W / 2, H - 90);
  if (spec.code) {
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = `600 32px ${body}`;
    ctx.fillText(`Replay this run: ${spec.code}`, W / 2, H - 190);
  }

  return new Promise((res) => c.toBlob((bl) => res(bl!), 'image/png'));
}

export async function downloadCard(spec: CardSpec, filename = 'footle.png') {
  const blob = await renderCard(spec);
  const file = new File([blob], filename, { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] }) && /Mobi|Android|iPhone/i.test(navigator.userAgent)) {
      await navigator.share({ files: [file] });
      return;
    }
  } catch { /* fall back to download */ }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
