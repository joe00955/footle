/**
 * Footle's sound design: everything is synthesised with Web Audio, so there are no audio
 * files to license or download. Each sound is built from physical-ish pieces (struck wood,
 * paper, a pea whistle, a crowd) instead of raw beeps. All of it goes through one bus with
 * a soft compressor and a small room reverb, so the sounds sit together.
 */
import { load } from './storage';

const enabled = () => load<{ sound?: boolean }>('settings', {}).sound !== false;

interface Bus { a: AudioContext; dry: GainNode; wet: GainNode; noise: AudioBuffer }
let bus: Bus | null = null;

function makeImpulse(a: AudioContext, secs: number, decay: number) {
  const len = Math.floor(a.sampleRate * secs);
  const buf = a.createBuffer(2, len, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay;
  }
  return buf;
}

function getBus(): Bus | null {
  if (!enabled()) return null;
  try {
    if (!bus) {
      const a = new AudioContext();
      const comp = a.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
      const master = a.createGain();
      master.gain.value = 0.9;
      comp.connect(master).connect(a.destination);
      const dry = a.createGain();
      dry.connect(comp);
      const verb = a.createConvolver();
      verb.buffer = makeImpulse(a, 1.6, 3.2);
      const wet = a.createGain();
      wet.gain.value = 0.22;
      wet.connect(verb).connect(comp);
      const nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
      const nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      bus = { a, dry, wet, noise: nb };
    }
    if (bus.a.state === 'suspended') void bus.a.resume();
    return bus;
  } catch {
    return null;
  }
}

/** Route a node to the dry bus plus some reverb. */
function out(b: Bus, node: AudioNode, verb = 0.3) {
  node.connect(b.dry);
  if (verb > 0) {
    const s = b.a.createGain();
    s.gain.value = verb;
    node.connect(s).connect(b.wet);
  }
}

/** Gain envelope: quick attack, exponential decay. */
function env(b: Bus, t: number, peak: number, attack: number, decay: number) {
  const g = b.a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  return g;
}

interface ToneOpts { type?: OscillatorType; vol?: number; at?: number; attack?: number; decay?: number; slide?: number; verb?: number; detune?: number }
function tone(freq: number, o: ToneOpts = {}) {
  const b = getBus();
  if (!b) return;
  const t = b.a.currentTime + (o.at ?? 0);
  const osc = b.a.createOscillator();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (o.detune) osc.detune.value = o.detune;
  const dec = o.decay ?? 0.2;
  if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + (o.attack ?? 0.005) + dec);
  const g = env(b, t, o.vol ?? 0.2, o.attack ?? 0.005, dec);
  osc.connect(g);
  out(b, g, o.verb ?? 0.25);
  osc.start(t);
  osc.stop(t + (o.attack ?? 0.005) + dec + 0.05);
}

interface NoiseOpts { at?: number; dur?: number; vol?: number; type?: BiquadFilterType; freq?: number; to?: number; q?: number; attack?: number; verb?: number; rate?: number }
function noise(o: NoiseOpts = {}) {
  const b = getBus();
  if (!b) return;
  const t = b.a.currentTime + (o.at ?? 0);
  const dur = o.dur ?? 0.2;
  const src = b.a.createBufferSource();
  src.buffer = b.noise;
  src.playbackRate.value = o.rate ?? 1;
  const f = b.a.createBiquadFilter();
  f.type = o.type ?? 'bandpass';
  f.frequency.setValueAtTime(o.freq ?? 1500, t);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  f.Q.value = o.q ?? 1;
  const g = env(b, t, o.vol ?? 0.2, o.attack ?? 0.003, dur);
  src.connect(f).connect(g);
  out(b, g, o.verb ?? 0.25);
  src.start(t, Math.random() * 1.5);
  src.stop(t + (o.attack ?? 0.003) + dur + 0.05);
}

/** Mallet on a wooden bar: sine with a quick pitch drop plus a felt "tock" transient. */
function marimba(freq: number, at = 0, vol = 0.22) {
  tone(freq, { type: 'sine', vol, at, decay: 0.45, verb: 0.35 });
  tone(freq * 4, { type: 'sine', vol: vol * 0.18, at, decay: 0.06, verb: 0.1 });
  noise({ at, dur: 0.02, vol: vol * 0.4, freq: freq * 3, q: 2, verb: 0 });
}

/** Brass-ish note: detuned saws through a lowpass that opens then closes. */
function brass(freq: number, at: number, len: number, vol = 0.07) {
  const b = getBus();
  if (!b) return;
  const t = b.a.currentTime + at;
  const f = b.a.createBiquadFilter();
  f.type = 'lowpass';
  f.Q.value = 2;
  f.frequency.setValueAtTime(freq * 1.2, t);
  f.frequency.exponentialRampToValueAtTime(freq * 6, t + 0.06);
  f.frequency.exponentialRampToValueAtTime(freq * 2.5, t + len);
  const g = b.a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
  g.gain.setValueAtTime(vol, t + len * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.15);
  for (const d of [-9, 0, 8]) {
    const o = b.a.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq * 0.985, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.05); // lip "scoop" into the note
    o.detune.value = d;
    o.connect(f);
    o.start(t);
    o.stop(t + len + 0.2);
  }
  f.connect(g);
  out(b, g, 0.4);
}

/** Pea whistle: high sine with a fast, rattling frequency wobble (the pea). */
function peaWhistle(at: number, len: number, vol = 0.1) {
  const b = getBus();
  if (!b) return;
  const t = b.a.currentTime + at;
  const o = b.a.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(2750, t);
  o.frequency.linearRampToValueAtTime(2900, t + 0.05);
  const lfo = b.a.createOscillator();
  lfo.frequency.value = 34;
  const depth = b.a.createGain();
  depth.gain.value = 110;
  lfo.connect(depth).connect(o.frequency);
  const am = b.a.createGain();
  am.gain.value = 0.75;
  const amd = b.a.createGain();
  amd.gain.value = 0.25;
  lfo.connect(amd).connect(am.gain);
  const g = b.a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.setValueAtTime(vol, t + len - 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(am).connect(g);
  out(b, g, 0.35);
  // breath
  noise({ at, dur: len, vol: vol * 0.25, freq: 3200, q: 3, verb: 0.2 });
  for (const n of [o, lfo]) { n.start(t); n.stop(t + len + 0.05); }
}

/** A crowd: several bandpassed noise layers with slow, uneven swells. */
function crowd(at: number, len: number, vol = 0.18, excited = true) {
  const b = getBus();
  if (!b) return;
  const t = b.a.currentTime + at;
  for (const [freq, q, share] of [[500, 0.7, 0.5], [1100, 1.2, 0.35], [2400, 2, 0.15]] as const) {
    const src = b.a.createBufferSource();
    src.buffer = b.noise;
    src.loop = true;
    const f = b.a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    const g = b.a.createGain();
    const v = vol * share;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v * (excited ? 1 : 0.6), t + (excited ? 0.25 : 0.5));
    g.gain.setValueAtTime(v, t + len * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    // uneven chanting wobble
    const lfo = b.a.createOscillator();
    lfo.frequency.value = 2.5 + Math.random() * 3;
    const ld = b.a.createGain();
    ld.gain.value = v * 0.35;
    lfo.connect(ld).connect(g.gain);
    src.connect(f).connect(g);
    out(b, g, 0.5);
    src.start(t, Math.random());
    src.stop(t + len + 0.1);
    lfo.start(t);
    lfo.stop(t + len + 0.1);
  }
}

const NOTE = (semi: number) => 440 * 2 ** ((semi - 9) / 12); // semitones from C4 (C4 = 0)

export const sfx = {
  /** Wooden tock for buttons and moves. */
  click: () => { tone(NOTE(19), { type: 'triangle', vol: 0.12, decay: 0.05, slide: NOTE(14), verb: 0.05 }); noise({ dur: 0.015, vol: 0.08, freq: 3000, q: 1.5, verb: 0 }); },
  /** Paper/cardboard flick for tile and card flips. */
  flip: () => { noise({ dur: 0.05, vol: 0.18, freq: 2600, to: 900, q: 0.8, verb: 0.05 }); noise({ at: 0.025, dur: 0.03, vol: 0.07, type: 'highpass', freq: 4000, verb: 0 }); },
  /** Correct: two-note marimba, up a fifth. */
  good: () => { marimba(NOTE(12)); marimba(NOTE(19), 0.09); },
  /** Wrong: a muffled double bonk, like a ball off the post. */
  bad: () => {
    tone(NOTE(-5), { type: 'sine', vol: 0.28, decay: 0.16, slide: NOTE(-10), verb: 0.15 });
    tone(NOTE(-9), { type: 'triangle', vol: 0.14, at: 0.11, decay: 0.22, slide: NOTE(-14), verb: 0.15 });
    noise({ dur: 0.04, vol: 0.1, type: 'lowpass', freq: 500, verb: 0 });
  },
  /** Air whoosh: a bandpass sweep. */
  whoosh: () => noise({ dur: 0.32, vol: 0.2, freq: 400, to: 3200, q: 1.6, attack: 0.08, verb: 0.2 }),
  /** Snare roll that builds, ending on a crash. */
  drumroll: (secs = 1.2) => {
    const hits = Math.floor(secs / 0.045);
    for (let i = 0; i < hits; i++) {
      const p = i / hits;
      noise({ at: i * 0.045 + (Math.random() - 0.5) * 0.008, dur: 0.06, vol: 0.05 + p * 0.16, freq: 1800 + p * 600, q: 0.6, verb: 0.3 });
    }
    noise({ at: secs, dur: 1.1, vol: 0.18, type: 'highpass', freq: 5000, verb: 0.6 });
    tone(NOTE(-24), { at: secs, vol: 0.35, decay: 0.4, slide: NOTE(-31), verb: 0.2 });
  },
  /** Ta-da: brass stab rising to a held chord. */
  reveal: () => { brass(NOTE(7), 0, 0.12); brass(NOTE(12), 0.12, 0.45); brass(NOTE(16), 0.12, 0.45, 0.05); brass(NOTE(19), 0.12, 0.45, 0.05); },
  /** Victory fanfare: a short brass call with a timpani hit. */
  fanfare: () => {
    [[0, 0, 0.12], [0, 0.13, 0.12], [0, 0.26, 0.12], [4, 0.39, 0.3], [2, 0.72, 0.12], [4, 0.86, 0.12], [7, 1.0, 0.7]].forEach(([s, at, len]) => brass(NOTE(12 + s), at, len));
    brass(NOTE(4), 1.0, 0.7, 0.05); brass(NOTE(7), 1.0, 0.7, 0.05);
    tone(NOTE(-24), { at: 1.0, vol: 0.4, decay: 0.7, slide: NOTE(-26), verb: 0.4 });
    crowd(0.9, 2.2, 0.12);
  },
  /** Comedy "wah-wah-wah-waaah" on a muted trombone. */
  sad: () => {
    [[0, 0, 0.32], [-1, 0.36, 0.32], [-2, 0.72, 0.32], [-3, 1.08, 0.9]].forEach(([s, at, len]) => {
      brass(NOTE(-5 + s), at, len, 0.06);
    });
  },
  /** Referee: short pip then a long blast. */
  whistle: () => { peaWhistle(0, 0.16); peaWhistle(0.26, 0.6); },
  /** Crowd roar for goals and big moments. */
  crowd: () => crowd(0, 2.4, 0.22),
  /** Crowd groan for misses. */
  groan: () => {
    crowd(0, 1.4, 0.14, false);
    noise({ dur: 1.2, vol: 0.1, freq: 700, to: 300, q: 1, attack: 0.15, verb: 0.4 });
  },
  /** Wheel peg tick. */
  tick: () => { tone(NOTE(31), { type: 'square', vol: 0.03, decay: 0.02, verb: 0 }); noise({ dur: 0.012, vol: 0.12, type: 'highpass', freq: 2500, verb: 0.05 }); },
  /** Boot on ball. */
  kick: () => { tone(150, { vol: 0.45, decay: 0.11, slide: 55, verb: 0.1 }); noise({ dur: 0.03, vol: 0.18, type: 'lowpass', freq: 1800, verb: 0 }); },
  /** Ball hitting the net. */
  net: () => { noise({ dur: 0.35, vol: 0.2, freq: 900, to: 400, q: 0.7, attack: 0.01, verb: 0.3 }); tone(90, { vol: 0.15, decay: 0.2, slide: 60 }); },
  /** Foil tearing: crackly noise with a rising sweep. */
  rip: () => {
    for (let i = 0; i < 14; i++) noise({ at: i * 0.022 + Math.random() * 0.01, dur: 0.025, vol: 0.08 + Math.random() * 0.1, freq: 2000 + i * 260, q: 4, verb: 0.05 });
    noise({ dur: 0.35, vol: 0.12, freq: 1200, to: 6000, q: 0.8, attack: 0.02, verb: 0.1 });
  },
  /** Low rumble while the pack shakes. */
  rumble: (secs = 0.8) => { noise({ dur: secs, vol: 0.18, type: 'lowpass', freq: 160, attack: secs * 0.6, verb: 0.2, rate: 0.5 }); tone(55, { vol: 0.12, attack: secs * 0.7, decay: secs * 0.4, verb: 0.1 }); },
  /** Rubber stamp thud. */
  stamp: () => { tone(120, { vol: 0.4, decay: 0.09, slide: 60, verb: 0.15 }); noise({ dur: 0.06, vol: 0.2, type: 'lowpass', freq: 900, verb: 0.1 }); },
  /** Coins/till for transfer fees. */
  cash: () => { [0, 0.06, 0.11].forEach((at, i) => tone(NOTE(36 + i * 4), { type: 'triangle', vol: 0.06, at, decay: 0.25, verb: 0.3 })); noise({ dur: 0.08, vol: 0.06, type: 'highpass', freq: 6000 }); },
  /** Split-flap board clack. */
  flap: () => noise({ dur: 0.018, vol: 0.16, freq: 1700, q: 2, verb: 0.05 }),
  /** Big rarity reveal (pack walkout): swelling chord. */
  walkout: () => { [0, 4, 7, 12].forEach((s, i) => brass(NOTE(s), i * 0.05, 1.4, 0.045)); tone(NOTE(-24), { vol: 0.4, decay: 1.1, verb: 0.5 }); crowd(0.2, 2.6, 0.2); },
};
