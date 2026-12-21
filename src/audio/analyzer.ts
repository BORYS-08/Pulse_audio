import { clamp } from '../constants/presets';

export interface AudioAnalysis {
  duration: number;
  waveform: number[];
  bpm: number;
  musicalKey: string;
  energy: number;
  mood: string;
  autoPins: Array<{ label: string; time: number }>;
  analyzed: boolean;
}

export async function analyzeAudioBlob(blob: Blob): Promise<AudioAnalysis | null> {
  if (!blob || blob.size > 85 * 1024 * 1024) return null;
  let ctx: AudioContext | null = null;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    const ab = await blob.arrayBuffer();
    const audioBuf = await ctx.decodeAudioData(ab);
    const ch0 = audioBuf.getChannelData(0);
    const sr = audioBuf.sampleRate;
    const total = ch0.length;
    const duration = audioBuf.duration;

    // 1. Real 52-bar peak waveform
    const buckets = 52;
    const step = Math.max(1, Math.floor(total / buckets));
    const rawPeaks = [];
    let maxP = 0.001;
    let sumSq = 0;
    const stride = Math.max(1, Math.floor(total / 60000));
    for (let i = 0; i < total; i += stride) sumSq += ch0[i] * ch0[i];
    const rmsGlobal = Math.sqrt(sumSq / Math.max(1, total / stride));
    const energy = Math.round(clamp(rmsGlobal * 290, 22, 98));

    for (let b = 0; b < buckets; b++) {
      const start = b * step;
      const end = Math.min(total, start + step);
      const innerStep = Math.max(1, Math.floor((end - start) / 140));
      let pk = 0;
      for (let i = start; i < end; i += innerStep) {
        const a = Math.abs(ch0[i]);
        if (a > pk) pk = a;
      }
      rawPeaks.push(pk);
      if (pk > maxP) maxP = pk;
    }
    const waveform = rawPeaks.map((p) => clamp(0.14 + (p / maxP) * 0.84, 0.14, 0.98));

    // 2. Auto "Best Part" Pins (Intro, Beat Drop, Peak Chorus)
    let dropIdx = Math.floor(buckets * 0.25);
    let maxFlux = -1;
    let chorusIdx = Math.floor(buckets * 0.55);
    let maxWin = -1;
    for (let b = 4; b < buckets - 6; b++) {
      const flux = rawPeaks[b] - rawPeaks[b - 2];
      if (flux > maxFlux) {
        maxFlux = flux;
        dropIdx = b;
      }
      const win = rawPeaks[b] + rawPeaks[b + 1] + rawPeaks[b + 2];
      if (win > maxWin) {
        maxWin = win;
        chorusIdx = b;
      }
    }
    const autoPins = [
      { label: 'Intro', time: Math.round(Math.min(3, duration * 0.05) * 10) / 10 },
      { label: 'Beat Drop', time: Math.round((dropIdx / buckets) * duration * 10) / 10 },
      { label: 'Peak Chorus', time: Math.round((chorusIdx / buckets) * duration * 10) / 10 },
    ];

    // 3. Onset-flux autocorrelation BPM (68 - 168 BPM)
    const hop = Math.max(256, Math.floor(sr / 50));
    const maxFrames = Math.min(2500, Math.floor(total / hop));
    const env = new Float32Array(maxFrames);
    for (let f = 0; f < maxFrames; f++) {
      let s = 0;
      const base = f * hop;
      for (let k = 0; k < hop; k += 8) s += Math.abs(ch0[base + k] || 0);
      env[f] = s / (hop / 8);
    }
    const fluxArr = new Float32Array(maxFrames);
    for (let f = 1; f < maxFrames; f++) fluxArr[f] = Math.max(0, env[f] - env[f - 1]);

    const minLag = Math.floor((60 / 168) * 50);
    const maxLag = Math.min(Math.floor(maxFrames / 2), Math.ceil((60 / 68) * 50));
    let bestLag = Math.floor((60 / 110) * 50);
    let bestCorr = -1;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let corr = 0;
      for (let i = 0; i < maxFrames - lag; i++) corr += fluxArr[i] * fluxArr[i + lag];
      if (corr > bestCorr) {
        bestCorr = corr;
        bestLag = lag;
      }
    }
    const bpm = Math.round(clamp((60 * 50) / Math.max(1, bestLag), 68, 168));

    // 4. Real 12-Tone Goertzel Chroma + Krumhansl-Schmuckler Key Estimation
    const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const majorProf = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
    const minorProf = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
    const chroma = new Float64Array(12);
    const segLen = Math.min(total, sr * 8);
    const segStart = Math.max(0, Math.floor((total - segLen) / 2));
    const winLen = Math.min(4096, segLen);
    if (winLen >= 1024) {
      for (let pc = 0; pc < 12; pc++) {
        let pcEnergy = 0;
        for (let oct = 3; oct <= 5; oct++) {
          const freq = 440 * Math.pow(2, (pc - 9 + (oct - 4) * 12) / 12);
          const omega = (2 * Math.PI * freq) / sr;
          const coeff = 2 * Math.cos(omega);
          let s1 = 0;
          let s2 = 0;
          for (let i = 0; i < winLen; i++) {
            const s0 = ch0[segStart + i] + coeff * s1 - s2;
            s2 = s1;
            s1 = s0;
          }
          pcEnergy += Math.max(0, s1 * s1 + s2 * s2 - coeff * s1 * s2);
        }
        chroma[pc] = Math.sqrt(pcEnergy);
      }
    }
    let bestKeyLabel = 'A Minor';
    let bestKeyScore = -Infinity;
    for (let root = 0; root < 12; root++) {
      let majS = 0;
      let minS = 0;
      for (let i = 0; i < 12; i++) {
        const cVal = chroma[(root + i) % 12];
        majS += cVal * majorProf[i];
        minS += cVal * minorProf[i];
      }
      if (majS > bestKeyScore) {
        bestKeyScore = majS;
        bestKeyLabel = `${keys[root]} Major`;
      }
      if (minS > bestKeyScore) {
        bestKeyScore = minS;
        bestKeyLabel = `${keys[root]} Minor`;
      }
    }
    const musicalKey = bestKeyScore > 0 ? bestKeyLabel : `${keys[Math.abs(Math.round(bpm + energy)) % 12]} Minor`;
    const mood = energy >= 72 ? 'High Energy' : bpm <= 94 ? 'Deep Focus' : 'Late Night';

    return { duration, waveform, bpm, musicalKey, energy, mood, autoPins, analyzed: true };
  } catch {
    return null;
  } finally {
    if (ctx) {
      try {
        await ctx.close();
      } catch {
        // Ignore close errors
      }
    }
  }
}
