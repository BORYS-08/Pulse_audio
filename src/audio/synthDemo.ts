import { clamp } from '../constants/presets';

interface DemoWavSeed {
  duration?: number;
  chord?: number[];
  rootHz?: number;
  bpm?: number;
}

export function generateDemoWavBlob(seed: DemoWavSeed): Blob {
  const sr = 22050;
  const dur = seed.duration || 28;
  const numSamples = Math.floor(sr * dur);
  const buffer = new ArrayBuffer(44 + numSamples * 4);
  const view = new DataView(buffer);

  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 4, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 4, true);

  const chord = seed.chord || [220, 261.63, 329.63, 392];
  const root = seed.rootHz || 110;
  const beatHz = (seed.bpm || 108) / 60;
  const beatDur = 1 / beatHz;

  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const barPos = (t * beatHz) % 4;
    const beatPhase = (t % beatDur) / beatDur;
    const envFade = Math.min(1, t / 0.8) * Math.min(1, (dur - t) / 1.2);

    let kick = 0;
    if (barPos < 0.45 || (barPos >= 2 && barPos < 2.45)) {
      const kEnv = Math.exp(-beatPhase * 12);
      const kFreq = 46 + 95 * Math.exp(-beatPhase * 22);
      kick = Math.sin(2 * Math.PI * kFreq * beatPhase * beatDur) * kEnv * 0.44;
    }

    const chordShift = Math.floor(t / 7) % 2 === 0 ? 1 : 0.8909;
    let padL = 0;
    let padR = 0;
    for (let c = 0; c < chord.length; c++) {
      const f = chord[c] * chordShift;
      padL += Math.sin(2 * Math.PI * f * t + c * 0.4) * 0.08;
      padR += Math.sin(2 * Math.PI * (f * 1.004) * t + c * 0.9) * 0.08;
    }

    const step = Math.floor(t * beatHz * 2);
    const stepPhase = (t * beatHz * 2) % 1;
    const arpFreq = chord[step % chord.length] * 2 * chordShift;
    const arpEnv = Math.exp(-stepPhase * 7.5);
    const arp = Math.sin(2 * Math.PI * arpFreq * t) * arpEnv * (t > 7 ? 0.16 : 0.07);

    const bass =
      Math.sin(2 * Math.PI * (root * 0.5 * chordShift) * t) *
      0.24 *
      (0.7 + 0.3 * Math.sin(2 * Math.PI * beatHz * 0.5 * t));

    const l = clamp((kick + padL + arp * 0.85 + bass) * envFade, -0.95, 0.95);
    const r = clamp((kick + padR + arp * 1.15 + bass) * envFade, -0.95, 0.95);

    view.setInt16(off, Math.round(l * 32767), true);
    view.setInt16(off + 2, Math.round(r * 32767), true);
    off += 4;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function createHallImpulse(ctx: BaseAudioContext, seconds = 3.0, decay = 2.6): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const n = Math.random() * 2 - 1;
      lp = lp * 0.72 + n * 0.28;
      const env = Math.pow(1 - i / len, decay);
      data[i] = lp * env;
    }
  }
  return buf;
}

export function makeSoftClipCurve(amount = 0.45) {
  const n = 2048;
  const curve = new Float32Array(n);
  const k = 1 + amount * 16;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh(x * k) / Math.tanh(k);
  }
  return curve;
}
