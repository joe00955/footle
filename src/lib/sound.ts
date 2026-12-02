// Tiny synthesised sound effects — no audio files to license or download.
import { load } from './storage';

let ctx: AudioContext | null = null;
const enabled = () => load<{ sound?: boolean }>('settings', {}).sound !== false;

function ac(): AudioContext | null {
  if (!enabled()) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.06, when = 0, slideTo?: number) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, vol = 0.05, when = 0) {
  const a = ac();
  if (!a) return;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource();
  const g = a.createGain();
  g.gain.value = vol;
  src.buffer = buf;
  src.connect(g).connect(a.destination);
  src.start(a.currentTime + when);
}

export const sfx = {
  click: () => tone(660, 0.05, 'square', 0.03),
  good: () => { tone(523, 0.1, 'triangle', 0.08); tone(784, 0.14, 'triangle', 0.08, 0.08); },
  bad: () => tone(220, 0.25, 'sawtooth', 0.05, 0, 110),
  flip: () => tone(900, 0.04, 'square', 0.025),
  whoosh: () => noise(0.25, 0.04),
  drumroll: (secs = 1.2) => { for (let t = 0; t < secs; t += 0.05) noise(0.04, 0.03 + (t / secs) * 0.05, t); },
  reveal: () => { tone(392, 0.12, 'triangle', 0.09); tone(523, 0.12, 'triangle', 0.09, 0.1); tone(784, 0.3, 'triangle', 0.1, 0.2); },
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, i * 0.11)),
  sad: () => [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.08, i * 0.2)),
  whistle: () => { tone(2600, 0.18, 'sine', 0.05); tone(2600, 0.5, 'sine', 0.05, 0.25); },
  crowd: () => noise(1.4, 0.06),
};
