// christmas-scene/bgm-synth.js
// 欢快版圣诞 BGM（Jingle Bells · 公版传统曲 · F 大调 · ♩=192 · 4/4）：八音盒/钟琴主旋律（+12 高八度）+ 钢片琴八度加倍
// + 拨弦贝斯 + 短和弦跳奏（beats 1 & 3）+ 雪橇铃（8 分音符网格）+ 铃鼓（beats 1 & 3）
// 用法（浏览器 / headless Chrome 页面里）：
//   import { renderChristmasBgm, encodeWavBase64, BGM_INFO } from './bgm-synth.js';
//   const buf = await renderChristmasBgm(24.5, 48000);
//   const wavBase64 = encodeWavBase64(buf);
import { makeHallIR } from './lib/paper-music.js';

export const BGM_INFO = {
  tune: 'Jingle Bells (James Lord Pierpont, 1857 — public domain) — chorus 16 bars + intro 2 bars + final chord',
  key: 'F major', timeSignature: '4/4', bpm: 192, beatSec: 0.3125, barSec: 1.25,
  sections: { intro: [0.0, 2.5], chorus: [2.5, 22.5], finalChord: 22.5, fadeIn: 0.45, fadeOut: 1.5 },
  instruments: ['music box / glockenspiel (inharmonic additive, 主旋律 +12 高八度)', 'celesta (低八度加倍 + 短和弦跳奏)', 'pizzicato bass (拨弦贝斯)', 'sleigh bells (8 分音符网格)', 'tambourine (beats 1 & 3)'],
  master: 0.82, reverb: { duration: 1.8, wet: 0.28, dry: 0.85, lpHz: 5000, seed: 23 }
};

const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const GLOCK = [[1, 1.0, 1.0], [2.76, 0.42, 0.55], [5.40, 0.18, 0.30], [8.93, 0.07, 0.16]];
const CELESTA = [[1, 1.0, 1.0], [2, 0.30, 0.60], [3, 0.10, 0.34], [4.2, 0.04, 0.20]];

// 加法合成音色（正弦分音 + 指数衰减）
function voice(ctx, dest, midi, when, vel, dur, partials, pan = 0, attack = 0.003) {
  const f = hz(midi), t0 = Math.max(0, when);
  const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(dest);
  for (const [mult, amp, dFrac] of partials) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * mult;
    const g = ctx.createGain();
    const d = Math.max(0.06, dur * dFrac);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vel * amp), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0002, t0 + d);
    o.connect(g); g.connect(p);
    o.start(t0); o.stop(t0 + d + 0.06);
  }
}

// 拨弦贝斯（triangle + 八度正弦，低通）
function bass(ctx, dest, midi, when, vel, dur = 0.34) {
  const f = hz(midi), t0 = Math.max(0, when);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.connect(dest);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vel, t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);
  g.connect(lp);
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
  const g2 = ctx.createGain(); g2.gain.value = 0.35;
  o.connect(g); o2.connect(g2); g2.connect(g);
  o.start(t0); o2.start(t0); o.stop(t0 + dur + 0.06); o2.stop(t0 + dur + 0.06);
}

function noiseBuffer(ctx, sec = 0.3, seed = 9) {
  const n = Math.ceil(sec * ctx.sampleRate), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return (s / 4294967296) * 2 - 1; };
  for (let i = 0; i < n; i++) d[i] = rnd();
  return b;
}

// 噪声短促打击（带通 + 指数衰减），offset 使每次的噪声纹理不同但可复现
function burst(ctx, dest, buf, when, vel, { freq = 5200, q = 0.9, dur = 0.1, off = 0, pan = 0, type = 'bandpass' } = {}) {
  const t0 = Math.max(0, when);
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vel, t0 + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0002, t0 + dur);
  const p = ctx.createStereoPanner(); p.pan.value = pan;
  src.connect(f); f.connect(g); g.connect(p); p.connect(dest);
  src.start(t0, off); src.stop(t0 + dur + 0.05);
}

function sleigh(ctx, dest, buf, when, vel, i) {
  burst(ctx, dest, buf, when, vel * 0.5, { freq: 5200, q: 0.8, dur: 0.09, off: (i * 0.137) % 0.2, pan: (i % 2) ? 0.22 : -0.22 });
  voice(ctx, dest, 96 + (i % 3), when, vel * 0.11, 0.09, [[1, 1, 1], [2.76, 0.4, 0.6]], (i % 2) ? 0.3 : -0.3, 0.002);
}

function tamb(ctx, dest, buf, when, vel, i) {
  burst(ctx, dest, buf, when, vel * 0.5, { freq: 6200, q: 1.4, dur: 0.11, off: (i * 0.091) % 0.2, pan: (i % 2) ? 0.25 : -0.25 });
}

export async function renderChristmasBgm(duration = 24.5, sr = 48000) {
  const ctx = new OfflineAudioContext(2, Math.ceil(duration * sr), sr);
  const bus = ctx.createGain(); bus.gain.value = 1;
  const conv = ctx.createConvolver(); conv.normalize = false;
  conv.buffer = makeHallIR(ctx, { duration: 1.8, seed: 23, lpHz: 5000 });
  const dry = ctx.createGain(); dry.gain.value = 0.85;
  const wet = ctx.createGain(); wet.gain.value = 0.28;
  bus.connect(dry); bus.connect(conv); conv.connect(wet);
  const pre = ctx.createGain(); pre.gain.value = 0.85;   // 驱动量：把峰值推进软限幅器 → 响度更高、峰不顶
  const shaper = ctx.createWaveShaper();
  const curve = new Float32Array(4097), k = 0.75;
  for (let i = 0; i < curve.length; i++) { const x = (i / 2048 - 1) * 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a <= k ? a : k + (1 - k) * Math.tanh((a - k) / (1 - k))); }
  shaper.curve = curve;
  const master = ctx.createGain();
  dry.connect(pre); wet.connect(pre); pre.connect(shaper); shaper.connect(master); master.connect(ctx.destination);
  const M = BGM_INFO.master;
  master.gain.setValueAtTime(0.0001, 0);
  master.gain.linearRampToValueAtTime(M, 0.45);
  master.gain.setValueAtTime(M, duration - 1.5);
  master.gain.linearRampToValueAtTime(0.0001, duration);

  const nbuf = noiseBuffer(ctx, 0.3, 9);
  const beat = 60 / 192, bar = beat * 4, T0 = 2.5;
  const CH = {
    F: { chord: [53, 57, 60], bass: [41, 48] },
    Bb: { chord: [58, 62, 65], bass: [46, 53] },
    C7: { chord: [52, 55, 58], bass: [48, 43] }
  };
  const BARS = ['F', 'F', 'F', 'F', 'Bb', 'F', 'C7', 'C7', 'F', 'F', 'F', 'F', 'Bb', 'F', 'C7', 'F'];
  // 主旋律（+12 高八度；[beat, midi, 持续拍数?]）
  const MEL = [
    [[0, 81], [1, 81], [2, 81]], [[0, 81], [1, 81], [2, 81]], [[0, 81], [1, 84], [2, 89], [3, 91]], [[0, 81, 2]],
    [[0, 82], [1, 82], [2, 82], [3, 82]], [[0, 82], [1, 81], [2, 81], [3, 81]], [[0, 81], [1, 79], [2, 79], [3, 81]], [[0, 79, 1.6], [2, 84]],
    [[0, 81], [1, 81], [2, 81]], [[0, 81], [1, 81], [2, 81]], [[0, 81], [1, 84], [2, 89], [3, 91]], [[0, 81, 2]],
    [[0, 82], [1, 82], [2, 82], [3, 82]], [[0, 82], [1, 81], [2, 81], [3, 81]], [[0, 84], [1, 84], [2, 82], [3, 79]], [[0, 77, 2]]
  ];

  // ---- intro（0–2.5s，2 小节）：八音盒琶音 + 轻雪橇铃 ----
  const intro = [[0.0, 77], [0.3125, 81], [0.625, 84], [0.9375, 89], [1.25, 84], [1.5625, 81], [1.875, 77], [2.1875, 81]];
  intro.forEach(([t, m], i) => voice(ctx, bus, m, t, 0.26, 0.9, GLOCK, (i % 2) ? 0.16 : -0.16));
  [53, 57, 60].forEach((m, i) => voice(ctx, bus, m, 0.0, 0.2, 1.1, CELESTA, -0.15 + i * 0.15, 0.01));
  [52, 55, 58].forEach((m, i) => voice(ctx, bus, m, 1.25, 0.2, 1.1, CELESTA, -0.15 + i * 0.15, 0.01));
  bass(ctx, bus, 41, 0.0, 0.22, 0.5);
  bass(ctx, bus, 48, 1.25, 0.22, 0.5);
  [0.625, 0.9375, 1.5625, 1.875, 2.1875].forEach((t, i) => sleigh(ctx, bus, nbuf, t, 0.3, i));

  // ---- chorus（2.5–22.5s，16 小节）----
  let si = 0;
  for (let b = 0; b < 16; b++) {
    const t = T0 + b * bar, c = CH[BARS[b]], mel = MEL[b];
    // 短和弦跳奏（beats 1 & 3）+ 小节头轻垫音
    for (const cb of [1, 3]) {
      c.chord.forEach((m, i) => voice(ctx, bus, m, t + cb * beat + i * 0.006, 0.22, 0.26, CELESTA, -0.25 + i * 0.2));
    }
    c.chord.forEach((m, i) => voice(ctx, bus, m, t, 0.11, 1.1, CELESTA, -0.25 + i * 0.2, 0.012));
    // 拨弦贝斯：beat 0 根音 / beat 2 五度
    bass(ctx, bus, c.bass[0], t, 0.32, 0.34);
    bass(ctx, bus, c.bass[1], t + beat * 2, 0.26, 0.3);
    // 主旋律：八音盒 +12，钢片琴 −12 加倍
    for (const [mb, midi, len] of mel) {
      const tt = t + mb * beat;
      const dur = (len ? 1.25 : 0.55) * (len ? 1 : 1);
      voice(ctx, bus, midi, tt, 0.36, dur, GLOCK, 0.12);
      voice(ctx, bus, midi - 12, tt, 0.2, dur * 1.1, CELESTA, -0.12);
    }
    // 雪橇铃（8 分网格）+ 铃鼓（beats 1 & 3）
    for (let q = 0; q < 8; q++) {
      const v = q % 2 === 0 ? (q % 4 === 0 ? 0.5 : 0.36) : 0.2;
      sleigh(ctx, bus, nbuf, t + q * beat / 2, v, si++);
    }
    tamb(ctx, bus, nbuf, t + beat, 0.42, b * 2);
    tamb(ctx, bus, nbuf, t + beat * 3, 0.42, b * 2 + 1);
  }

  // ---- 终止和弦（22.5s，随 24.1–24.5 定格淡出）----
  const tf = 22.5;
  bass(ctx, bus, 41, tf, 0.34, 0.8);
  [53, 57, 60, 65].forEach((m, i) => voice(ctx, bus, m, tf + i * 0.006, 0.2, 1.2, CELESTA, -0.2 + i * 0.14, 0.01));
  voice(ctx, bus, 77, tf, 0.3, 1.4, GLOCK, 0.1);
  voice(ctx, bus, 89, tf + 0.02, 0.22, 1.2, GLOCK, -0.1);
  [77, 81, 84, 89, 93].forEach((m, i) => voice(ctx, bus, m, tf + 0.06 + i * 0.05, 0.13, 1.1, GLOCK, -0.3 + i * 0.15));
  [0, 0.16, 0.31, 0.47, 0.62].forEach((d, i) => sleigh(ctx, bus, nbuf, tf + d, 0.32 - i * 0.04, si++));

  return ctx.startRendering();
}

export function encodeWavBase64(buf) {
  const ch = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate;
  const bytes = 44 + n * ch * 2;
  const ab = new ArrayBuffer(bytes), dv = new DataView(ab);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, bytes - 8, true); w(8, 'WAVE'); w(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
  dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true);
  w(36, 'data'); dv.setUint32(40, n * ch * 2, true);
  const L = buf.getChannelData(0), R = ch > 1 ? buf.getChannelData(1) : L;
  let o = 44, peak = 0;
  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, L[i])), r2 = Math.max(-1, Math.min(1, R[i]));
    if (Math.abs(l) > peak) peak = Math.abs(l);
    if (Math.abs(r2) > peak) peak = Math.abs(r2);
    dv.setInt16(o, l < 0 ? l * 0x8000 : l * 0x7fff, true); o += 2;
    dv.setInt16(o, r2 < 0 ? r2 * 0x8000 : r2 * 0x7fff, true); o += 2;
  }
  const u8 = new Uint8Array(ab); let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return { b64: btoa(s), peak: +peak.toFixed(4) };
}
