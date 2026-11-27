"use client";

import { createSetting } from "./setting";

/** 効果音のオン/オフ（初期値オン） */
export const soundSetting = createSetting<boolean>("kyou-nani:sound", true, (v): v is boolean => typeof v === "boolean");

// 音声ファイルは使わず、Web Audio でその場で音を作る
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (!soundSetting.get()) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null; // 古いブラウザなどでは鳴らさない
  }
}

type ToneOpts = { freq: number; to?: number; type?: OscillatorType; start?: number; dur?: number; vol?: number };

function tone(c: AudioContext, { freq, to, type = "sine", start = 0, dur = 0.15, vol = 0.2 }: ToneOpts) {
  const t = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(c: AudioContext, { start = 0, dur = 0.05, vol = 0.15, freq = 2000 }) {
  const t = c.currentTime + start;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export const sfx = {
  /** ガラガラ（ハンドルを回したとき） */
  rattle() {
    const c = audio();
    if (!c) return;
    for (let i = 0; i < 9; i++) {
      const s = i * 0.075 + Math.random() * 0.02;
      noise(c, { start: s, dur: 0.04, vol: 0.12, freq: 1800 + Math.random() * 1500 });
      tone(c, { freq: 900 + Math.random() * 600, type: "square", start: s, dur: 0.03, vol: 0.03 });
    }
  },
  /** コロン（カプセルが落ちたとき） */
  drop() {
    const c = audio();
    if (!c) return;
    tone(c, { freq: 520, to: 260, type: "triangle", dur: 0.18, vol: 0.25 });
    tone(c, { freq: 780, to: 390, type: "triangle", start: 0.12, dur: 0.16, vol: 0.15 });
  },
  /** パカッ（カプセルが開いたとき） */
  open() {
    const c = audio();
    if (!c) return;
    noise(c, { dur: 0.08, vol: 0.25, freq: 3000 });
    tone(c, { freq: 300, to: 1200, dur: 0.12, vol: 0.2 });
    tone(c, { freq: 1568, type: "triangle", start: 0.1, dur: 0.12, vol: 0.1 });
    tone(c, { freq: 2093, type: "triangle", start: 0.18, dur: 0.2, vol: 0.1 });
  },
  /** ファンファーレ（レアのとき） */
  fanfare() {
    const c = audio();
    if (!c) return;
    [523, 659, 784, 1047].forEach((f, i) =>
      tone(c, { freq: f, type: "triangle", start: 0.12 + i * 0.11, dur: i === 3 ? 0.55 : 0.14, vol: 0.18 }),
    );
  },
};
