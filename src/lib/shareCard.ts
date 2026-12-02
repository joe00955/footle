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
  const [a, b] = spec.colors ?? ['#e03127', '#1f5bd6'];
  const INK = '#16181d', PAPER = '#f3ecdc', CARD = '#fffaf0';
  const display = '"Big Shoulders Display", Impact, sans-serif';
  const stencil = '"Big Shoulders Stencil Display", "Big Shoulders Display", Impact, sans-serif';
  const body = '"Bricolage Grotesque", system-ui, sans-serif';

  // Programme paper with halftone dots
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(22,24,29,0.07)';
  for (let y = 0; y < H; y += 14) for (let x = (y / 14) % 2 ? 7 : 0; x < W; x += 14) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }

  // Scarf stripes top and bottom
  const scarf = (y: number) => {
    ctx.fillStyle = INK; ctx.fillRect(0, y, W, 44);
    for (let x = 0; x < W; x += 72) { ctx.fillStyle = a; ctx.fillRect(x, y + 6, 36, 32); }
  };
  scarf(0); scarf(H - 44);

  // Cover panel: pitch with chalk lines
  const px = 60, py = 90, pw = W - 120, ph = 520;
  ctx.fillStyle = INK; ctx.fillRect(px + 12, py + 12, pw, ph);
  for (let i = 0; i < 10; i++) { ctx.fillStyle = i % 2 ? '#1d7436' : '#23843f'; ctx.fillRect(px + (pw / 10) * i, py, pw / 10 + 1, ph); }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5;
  ctx.strokeRect(px + 22, py + 22, pw - 44, ph - 44);
  ctx.beginPath(); ctx.arc(W / 2, py + ph + 40, 170, Math.PI, 0); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(px, py, pw, ph);

  ctx.textAlign = 'center';
  ctx.fillStyle = INK; ctx.fillRect(W / 2 - 250, py + 50, 500, 64);
  ctx.fillStyle = '#ffd23f'; ctx.font = `800 40px ${display}`;
  ctx.fillText(spec.kicker.toUpperCase(), W / 2, py + 96);

  ctx.font = `900 124px ${display}`;
  const titleLines = wrap(ctx, spec.title.toUpperCase(), pw - 100).slice(0, 3);
  let y = py + 150 + (3 - titleLines.length) * 50 + 110;
  for (const l of titleLines) {
    ctx.fillStyle = INK; ctx.fillText(l, W / 2 + 7, y + 7);
    ctx.fillStyle = '#fffdf5'; ctx.fillText(l, W / 2, y);
    y += 118;
  }
  y = py + ph + 80;
  if (spec.subtitle) {
    ctx.fillStyle = INK; ctx.font = `600 44px ${body}`;
    for (const l of wrap(ctx, spec.subtitle, W - 160)) { ctx.fillText(l, W / 2, y); y += 56; }
  }
  y += 30;

  // Team-sheet rows
  const rows = spec.lines.slice(0, 11);
  const rowH = Math.min(92, Math.floor((H - 560 - y) / Math.max(rows.length, 1)));
  rows.forEach((ln, i) => {
    const top = y + i * rowH;
    ctx.fillStyle = i % 2 ? CARD : '#f6eedd'; ctx.fillRect(80, top, W - 160, rowH - 8);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(80, top, W - 160, rowH - 8);
    ctx.fillStyle = a; ctx.fillRect(80, top, 70, rowH - 8);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `900 42px ${stencil}`;
    ctx.fillText(String(i + 1), 115, top + rowH / 2 + 10);
    ctx.textAlign = 'left'; ctx.fillStyle = '#6e695f'; ctx.font = `600 32px ${body}`;
    const label = ln.label.length > 22 ? ln.label.slice(0, 21) + '…' : ln.label;
    ctx.fillText(label, 172, top + rowH / 2 + 8);
    ctx.textAlign = 'right'; ctx.fillStyle = ln.color ?? INK; ctx.font = `800 40px ${display}`;
    const v = ln.value.length > 30 ? ln.value.slice(0, 29) + '…' : ln.value;
    ctx.fillText(v.toUpperCase(), W - 104, top + rowH / 2 + 10);
  });
  y += rows.length * rowH;

  // Verdict as a referee's stamp
  if (spec.verdict) {
    const vc = spec.verdictColor ?? b;
    ctx.save();
    ctx.translate(W / 2, Math.max(y + 170, H - 380));
    ctx.rotate(-0.12);
    ctx.font = `900 104px ${stencil}`;
    const lines = wrap(ctx, spec.verdict.toUpperCase(), W - 260).slice(0, 2);
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 80, bh = lines.length * 104 + 50;
    ctx.strokeStyle = vc; ctx.lineWidth = 10; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.lineWidth = 3; ctx.strokeRect(-bw / 2 + 14, -bh / 2 + 14, bw - 28, bh - 28);
    ctx.fillStyle = vc; ctx.textAlign = 'center';
    lines.forEach((l, i) => ctx.fillText(l, 0, -bh / 2 + 25 + 90 + i * 104));
    ctx.restore();
  }

  ctx.textAlign = 'center';
  if (spec.code) {
    ctx.fillStyle = INK; ctx.font = `600 34px ${body}`;
    ctx.fillText(`Replay this run with code ${spec.code}`, W / 2, H - 170);
  }
  ctx.fillStyle = INK; ctx.font = `900 76px ${display}`;
  ctx.fillText('FOOTLE', W / 2, H - 80);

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
