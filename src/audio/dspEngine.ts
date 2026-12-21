import { DEFAULT_DSP, DEFAULT_PREFS, EQ_BANDS, clamp } from '../constants/presets';
import { createHallImpulse, makeSoftClipCurve } from './synthDemo';

interface PulseDspNodes {
  deckGains: [GainNode, GainNode];
  hpf: BiquadFilterNode;
  eqNodes: BiquadFilterNode[];
  subShelf: BiquadFilterNode;
  subPunch: BiquadFilterNode;
  shaper: WaveShaperNode;
  dryVocalGain: GainNode;
  sideSum: GainNode;
  lofiFilter: BiquadFilterNode;
  chorusWet: GainNode;
  panner8d: StereoPannerNode | (GainNode & { pan?: AudioParam });
  pinnaFilter: BiquadFilterNode;
  lfo8d: OscillatorNode;
  lfoPanGain: GainNode;
  lfoPinnaGain: GainNode;
  dryRev: GainNode;
  wetRev: GainNode;
  echoDelay: DelayNode;
  echoFeedback: GainNode;
  echoWet: GainNode;
  sleepLpf: BiquadFilterNode;
  sleepGain: GainNode;
  limiter: DynamicsCompressorNode;
  balancePan: StereoPannerNode | (GainNode & { pan?: AudioParam });
  masterGain: GainNode;
  analyser: AnalyserNode;
  rainGain: GainNode;
  thunderGain: GainNode;
  oceanGain: GainNode;
  windGain: GainNode;
  vinylGain: GainNode;
  brownGain: GainNode;
  gammaGain: GainNode;
}

export class PulseDspEngine {
  ctx: AudioContext | null;
  decks: [HTMLAudioElement | null, HTMLAudioElement | null];
  deckUrls: [string | null, string | null];
  activeSlot: number;
  nodes: PulseDspNodes | null;
  loadToken: number;
  sampleRate: number;

  constructor() {
    this.ctx = null;
    this.decks = [null, null];
    this.deckUrls = [null, null];
    this.activeSlot = 0;
    this.nodes = null;
    this.loadToken = 0;
    this.sampleRate = 48000;
  }

  ensureInit() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx({ latencyHint: 'playback' });
    this.ctx = ctx;
    this.sampleRate = ctx.sampleRate || 48000;

    const deckEls = [new Audio(), new Audio()];
    deckEls.forEach((a) => {
      a.crossOrigin = 'anonymous';
      a.preload = 'auto';
      a.setAttribute('playsinline', '');
    });
    this.decks = [deckEls[0], deckEls[1]];

    const src0 = this.ctx.createMediaElementSource(deckEls[0]);
    const src1 = this.ctx.createMediaElementSource(deckEls[1]);
    const deckGain0 = this.ctx.createGain();
    const deckGain1 = this.ctx.createGain();
    deckGain0.gain.value = 1;
    deckGain1.gain.value = 0;

    const sumBus = this.ctx.createGain();
    src0.connect(deckGain0);
    src1.connect(deckGain1);
    deckGain0.connect(sumBus);
    deckGain1.connect(sumBus);

    // 1. Input High-Pass Rumble Filter
    const hpf = this.ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = 20;

    // 2. 5-Band Console EQ
    const eqNodes = EQ_BANDS.map((b) => {
      const f = ctx.createBiquadFilter();
      f.type = b.type;
      f.frequency.value = b.freq;
      f.Q.value = 1.1;
      f.gain.value = 0;
      return f;
    });

    // 3. 55Hz Sub-Bass Exciter + Soft-Clip WaveShaper
    const subShelf = this.ctx.createBiquadFilter();
    subShelf.type = 'lowshelf';
    subShelf.frequency.value = 60;
    subShelf.gain.value = 0;

    const subPunch = this.ctx.createBiquadFilter();
    subPunch.type = 'peaking';
    subPunch.frequency.value = 115;
    subPunch.Q.value = 1.2;
    subPunch.gain.value = 0;

    const shaper = this.ctx.createWaveShaper();
    shaper.curve = makeSoftClipCurve(0.01);
    shaper.oversample = '2x';

    // 4. Mid/Side Vocal Stripper (L - R)
    const dryVocalGain = this.ctx.createGain();
    dryVocalGain.gain.value = 1;
    const splitter = this.ctx.createChannelSplitter(2);
    const invertR = this.ctx.createGain();
    invertR.gain.value = -1;
    const sideSum = this.ctx.createGain();
    sideSum.gain.value = 0;
    const vocalOut = this.ctx.createGain();

    // 4b. Lo-Fi Warmth Filter + Stereo Chorus Widener
    const lofiFilter = this.ctx.createBiquadFilter();
    lofiFilter.type = 'lowpass';
    lofiFilter.frequency.value = 20000;
    lofiFilter.Q.value = 0.7;

    const chorusDry = this.ctx.createGain();
    chorusDry.gain.value = 1;
    const chorusDelay = this.ctx.createDelay(0.1);
    chorusDelay.delayTime.value = 0.018;
    const chorusLfo = this.ctx.createOscillator();
    chorusLfo.type = 'sine';
    chorusLfo.frequency.value = 0.45;
    const chorusDepth = this.ctx.createGain();
    chorusDepth.gain.value = 0.004;
    chorusLfo.connect(chorusDepth);
    chorusDepth.connect(chorusDelay.delayTime);
    chorusLfo.start();
    const chorusWet = this.ctx.createGain();
    chorusWet.gain.value = 0;
    const chorusOut = this.ctx.createGain();

    // 5. 8D Spatial Orbit + Pinna Depth Filter
    const panner8d = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : this.ctx.createGain();
    const pinnaFilter = this.ctx.createBiquadFilter();
    pinnaFilter.type = 'lowpass';
    pinnaFilter.frequency.value = 18000;

    const lfo8d = this.ctx.createOscillator();
    lfo8d.type = 'sine';
    lfo8d.frequency.value = 0.18;
    const lfoPanGain = this.ctx.createGain();
    lfoPanGain.gain.value = 0;
    const lfoPinnaGain = this.ctx.createGain();
    lfoPinnaGain.gain.value = 0;

    lfo8d.connect(lfoPanGain);
    if ('pan' in panner8d) lfoPanGain.connect(panner8d.pan);
    lfo8d.connect(lfoPinnaGain);
    lfoPinnaGain.connect(pinnaFilter.frequency);
    lfo8d.start();

    // 6. Warm Stereo Hall Reverb (Dry / Wet)
    const dryRev = this.ctx.createGain();
    dryRev.gain.value = 1;
    const wetRev = this.ctx.createGain();
    wetRev.gain.value = 0;
    const convolver = this.ctx.createConvolver();
    convolver.buffer = createHallImpulse(this.ctx, 3.0, 2.5);
    const revOut = this.ctx.createGain();

    // 6b. Stereo Studio Echo / Feedback Delay
    const echoDry = this.ctx.createGain();
    echoDry.gain.value = 1;
    const echoDelay = this.ctx.createDelay(1.5);
    echoDelay.delayTime.value = 0.32;
    const echoFeedback = this.ctx.createGain();
    echoFeedback.gain.value = 0.38;
    const echoTone = this.ctx.createBiquadFilter();
    echoTone.type = 'lowpass';
    echoTone.frequency.value = 4200;
    const echoWet = this.ctx.createGain();
    echoWet.gain.value = 0;
    const echoOut = this.ctx.createGain();

    // 7. Sleep Wind-Down Lowpass + Gain
    const sleepLpf = this.ctx.createBiquadFilter();
    sleepLpf.type = 'lowpass';
    sleepLpf.frequency.value = 20000;
    const sleepGain = this.ctx.createGain();
    sleepGain.gain.value = 1;

    // 8. Brickwall Limiter + Balance + Master + Analyser
    const limiter = this.ctx.createDynamicsCompressor();
    limiter.threshold.value = -1.0;
    limiter.knee.value = 2;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;

    const balancePan = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : this.ctx.createGain();
    const masterGain = this.ctx.createGain();
    masterGain.gain.value = 0.88;

    const analyser = this.ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;

    sumBus.connect(hpf);
    let curr = hpf;
    eqNodes.forEach((f) => {
      curr.connect(f);
      curr = f;
    });
    curr.connect(subShelf);
    subShelf.connect(subPunch);
    subPunch.connect(shaper);

    shaper.connect(dryVocalGain);
    dryVocalGain.connect(vocalOut);
    shaper.connect(splitter);
    splitter.connect(sideSum, 0);
    splitter.connect(invertR, 1);
    invertR.connect(sideSum);
    sideSum.connect(vocalOut);

    vocalOut.connect(lofiFilter);
    lofiFilter.connect(chorusDry);
    chorusDry.connect(chorusOut);
    lofiFilter.connect(chorusDelay);
    chorusDelay.connect(chorusWet);
    chorusWet.connect(chorusOut);

    chorusOut.connect(panner8d);
    panner8d.connect(pinnaFilter);

    pinnaFilter.connect(dryRev);
    dryRev.connect(revOut);
    pinnaFilter.connect(convolver);
    convolver.connect(wetRev);
    wetRev.connect(revOut);

    revOut.connect(echoDry);
    echoDry.connect(echoOut);
    revOut.connect(echoDelay);
    echoDelay.connect(echoTone);
    echoTone.connect(echoFeedback);
    echoFeedback.connect(echoDelay);
    echoTone.connect(echoWet);
    echoWet.connect(echoOut);

    echoOut.connect(sleepLpf);
    sleepLpf.connect(sleepGain);
    sleepGain.connect(limiter);
    limiter.connect(balancePan);
    balancePan.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(this.ctx.destination);

    // 7 Procedural Weather & Atmosphere Layer Generators
    const ambBus = this.ctx.createGain();
    ambBus.connect(limiter);

    const makeNoiseBuf = (mode: string) => {
      const len = ctx.sampleRate * 3;
      const b = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          if (mode === 'brown') {
            last = (last + 0.02 * w) / 1.02;
            d[i] = last * 3.4;
          } else if (mode === 'vinyl') {
            const pop = Math.random() > 0.9988 ? (Math.random() * 2 - 1) * 0.9 : 0;
            d[i] = w * 0.04 + pop;
          } else {
            d[i] = w * 0.45;
          }
        }
      }
      return b;
    };

    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = makeNoiseBuf('rain');
    rainSrc.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1800;
    rainFilter.Q.value = 0.7;
    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(ambBus);
    rainSrc.start();

    const vinylSrc = this.ctx.createBufferSource();
    vinylSrc.buffer = makeNoiseBuf('vinyl');
    vinylSrc.loop = true;
    const vinylGain = this.ctx.createGain();
    vinylGain.gain.value = 0;
    vinylSrc.connect(vinylGain);
    vinylGain.connect(ambBus);
    vinylSrc.start();

    const brownSrc = this.ctx.createBufferSource();
    brownSrc.buffer = makeNoiseBuf('brown');
    brownSrc.loop = true;
    const brownGain = this.ctx.createGain();
    brownGain.gain.value = 0;
    brownSrc.connect(brownGain);
    brownGain.connect(ambBus);
    brownSrc.start();

    // Rolling Thunderstorm (Deep Rumble LFO)
    const thunderSrc = this.ctx.createBufferSource();
    thunderSrc.buffer = makeNoiseBuf('brown');
    thunderSrc.loop = true;
    const thunderFilter = this.ctx.createBiquadFilter();
    thunderFilter.type = 'lowpass';
    thunderFilter.frequency.value = 140;
    const thunderMod = this.ctx.createGain();
    thunderMod.gain.value = 0.55;
    const thunderLfo = this.ctx.createOscillator();
    thunderLfo.type = 'sine';
    thunderLfo.frequency.value = 0.14;
    const thunderLfoDepth = this.ctx.createGain();
    thunderLfoDepth.gain.value = 0.45;
    thunderLfo.connect(thunderLfoDepth);
    thunderLfoDepth.connect(thunderMod.gain);
    thunderLfo.start();
    const thunderGain = this.ctx.createGain();
    thunderGain.gain.value = 0;
    thunderSrc.connect(thunderFilter);
    thunderFilter.connect(thunderMod);
    thunderMod.connect(thunderGain);
    thunderGain.connect(ambBus);
    thunderSrc.start();

    // Ocean Waves Surf Swell
    const oceanSrc = this.ctx.createBufferSource();
    oceanSrc.buffer = makeNoiseBuf('brown');
    oceanSrc.loop = true;
    const oceanFilter = this.ctx.createBiquadFilter();
    oceanFilter.type = 'lowpass';
    oceanFilter.frequency.value = 540;
    const oceanLfo = this.ctx.createOscillator();
    oceanLfo.type = 'sine';
    oceanLfo.frequency.value = 0.11;
    const oceanLfoFreq = this.ctx.createGain();
    oceanLfoFreq.gain.value = 340;
    oceanLfo.connect(oceanLfoFreq);
    oceanLfoFreq.connect(oceanFilter.frequency);
    oceanLfo.start();
    const oceanGain = this.ctx.createGain();
    oceanGain.gain.value = 0;
    oceanSrc.connect(oceanFilter);
    oceanFilter.connect(oceanGain);
    oceanGain.connect(ambBus);
    oceanSrc.start();

    // Night Wind / Forest Breeze
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = makeNoiseBuf('rain');
    windSrc.loop = true;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 520;
    windFilter.Q.value = 3.2;
    const windLfo = this.ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.value = 0.18;
    const windLfoFreq = this.ctx.createGain();
    windLfoFreq.gain.value = 240;
    windLfo.connect(windLfoFreq);
    windLfoFreq.connect(windFilter.frequency);
    windLfo.start();
    const windGain = this.ctx.createGain();
    windGain.gain.value = 0;
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ambBus);
    windSrc.start();

    const gOscL = this.ctx.createOscillator();
    const gOscR = this.ctx.createOscillator();
    gOscL.frequency.value = 200;
    gOscR.frequency.value = 240;
    const gMerger = this.ctx.createChannelMerger(2);
    const gammaGain = this.ctx.createGain();
    gammaGain.gain.value = 0;
    gOscL.connect(gMerger, 0, 0);
    gOscR.connect(gMerger, 0, 1);
    gMerger.connect(gammaGain);
    gammaGain.connect(ambBus);
    gOscL.start();
    gOscR.start();

    this.nodes = {
      deckGains: [deckGain0, deckGain1],
      hpf,
      eqNodes,
      subShelf,
      subPunch,
      shaper,
      dryVocalGain,
      sideSum,
      lofiFilter,
      chorusWet,
      panner8d,
      pinnaFilter,
      lfo8d,
      lfoPanGain,
      lfoPinnaGain,
      dryRev,
      wetRev,
      echoDelay,
      echoFeedback,
      echoWet,
      sleepLpf,
      sleepGain,
      limiter,
      balancePan,
      masterGain,
      analyser,
      rainGain,
      thunderGain,
      oceanGain,
      windGain,
      vinylGain,
      brownGain,
      gammaGain,
    };
  }

  getActiveEl() {
    return this.decks[this.activeSlot] || null;
  }

  stopAndClear() {
    this.decks.forEach((el, idx) => {
      if (el) {
        el.pause();
        el.removeAttribute('src');
        el.load?.();
      }
      if (this.deckUrls[idx]) {
        URL.revokeObjectURL(this.deckUrls[idx]);
        this.deckUrls[idx] = null;
      }
    });
  }

  getActiveBlobCount() {
    return this.deckUrls.filter(Boolean).length;
  }

  async loadAndPlay(
    blob: Blob,
    {
      crossfadeSec = 2,
      autoPlay = true,
      dsp = DEFAULT_DSP,
    }: { crossfadeSec?: number; autoPlay?: boolean; dsp?: typeof DEFAULT_DSP } = {}
  ) {
    this.ensureInit();
    if (!this.ctx || !this.nodes || !blob) return;

    const myToken = ++this.loadToken;
    const prevSlot = this.activeSlot;
    const nextSlot = prevSlot === 0 ? 1 : 0;
    const prevEl = this.decks[prevSlot];
    const nextEl = this.decks[nextSlot];
    if (!nextEl) return;

    if (this.deckUrls[nextSlot]) {
      URL.revokeObjectURL(this.deckUrls[nextSlot]);
      this.deckUrls[nextSlot] = null;
    }

    const url = URL.createObjectURL(blob);
    this.deckUrls[nextSlot] = url;
    nextEl.src = url;
    nextEl.currentTime = 0;

    this.applyTapeRate(nextEl, dsp);

    this.activeSlot = nextSlot;
    const now = this.ctx.currentTime;
    const prevGain = this.nodes.deckGains[prevSlot].gain;
    const nextGain = this.nodes.deckGains[nextSlot].gain;

    const prevWasPlaying = prevEl && !prevEl.paused && prevEl.src;
    const fade = prevWasPlaying && crossfadeSec > 0.1 ? crossfadeSec : 0.04;

    prevGain.cancelScheduledValues(now);
    nextGain.cancelScheduledValues(now);
    prevGain.setValueAtTime(prevGain.value, now);
    nextGain.setValueAtTime(0, now);

    prevGain.linearRampToValueAtTime(0, now + fade);
    nextGain.linearRampToValueAtTime(1, now + fade);

    if (prevEl && prevWasPlaying) {
      setTimeout(() => {
        if (this.activeSlot !== prevSlot) {
          prevEl.pause();
        }
      }, fade * 1000 + 80);
    }

    if (autoPlay) {
      try {
        if (this.ctx.state === 'suspended') await this.ctx.resume();
        if (myToken !== this.loadToken) return;
        await nextEl.play();
      } catch {
        // Autoplay restriction handled by UI play button
      }
    }
  }

  applyTapeRate(el: HTMLAudioElement | null, dsp: typeof DEFAULT_DSP) {
    if (!el) return;
    const rate = dsp.slowedReverb ? clamp(dsp.tapeSpeed || 0.86, 0.72, 1.15) : 1.0;
    el.playbackRate = rate;
    const preserve = !dsp.slowedReverb;
    if ('preservesPitch' in el) el.preservesPitch = preserve;
    if ('mozPreservesPitch' in el) el.mozPreservesPitch = preserve;
    if ('webkitPreservesPitch' in el) el.webkitPreservesPitch = preserve;
  }

  applyDsp(
    dsp: typeof DEFAULT_DSP,
    prefs: typeof DEFAULT_PREFS,
    volume: number,
    muted: boolean,
    bypassHeavy = false
  ) {
    if (!this.ctx || !this.nodes) return;
    const now = this.ctx.currentTime;
    const n = this.nodes;

    n.hpf.frequency.setTargetAtTime(prefs.hpfHz || 20, now, 0.03);
    n.eqNodes.forEach((node, idx) => {
      const g = bypassHeavy ? 0 : dsp.eq[idx] || 0;
      node.gain.setTargetAtTime(g, now, 0.03);
    });

    const subOn = !bypassHeavy && dsp.subExciter;
    n.subShelf.gain.setTargetAtTime(subOn ? 5.5 + dsp.subDrive * 5 : 0, now, 0.04);
    n.subPunch.gain.setTargetAtTime(subOn ? 2.5 + dsp.subDrive * 2.5 : 0, now, 0.04);
    n.shaper.curve = makeSoftClipCurve(subOn ? clamp(dsp.subDrive, 0.1, 0.9) : 0.01);

    const vs = !bypassHeavy && dsp.vocalStripper;
    n.dryVocalGain.gain.setTargetAtTime(vs ? 0 : 1, now, 0.04);
    n.sideSum.gain.setTargetAtTime(vs ? 1.45 : 0, now, 0.04);

    const lofiOn = !bypassHeavy && dsp.lofiEnabled;
    n.lofiFilter.frequency.setTargetAtTime(lofiOn ? 3100 : 20000, now, 0.05);
    n.lofiFilter.Q.setTargetAtTime(lofiOn ? 2.1 : 0.7, now, 0.05);

    const chorusOn = !bypassHeavy && dsp.chorusEnabled;
    n.chorusWet.gain.setTargetAtTime(chorusOn ? 0.42 : 0, now, 0.05);

    const d8 = !bypassHeavy && dsp.spatial8d;
    n.lfo8d.frequency.setTargetAtTime(clamp(dsp.spatialSpeed || 0.18, 0.08, 0.5), now, 0.05);
    n.lfoPanGain.gain.setTargetAtTime(d8 ? 0.86 : 0, now, 0.06);
    n.pinnaFilter.frequency.setTargetAtTime(d8 ? 11000 : 18500, now, 0.06);
    n.lfoPinnaGain.gain.setTargetAtTime(d8 ? 5200 : 0, now, 0.06);

    const revOn = !bypassHeavy && (dsp.reverbEnabled || dsp.slowedReverb);
    const wet = revOn ? clamp(dsp.reverbWet || 0.42, 0, 0.85) : 0;
    n.dryRev.gain.setTargetAtTime(1 - wet * 0.35, now, 0.05);
    n.wetRev.gain.setTargetAtTime(wet * 1.15, now, 0.05);

    const echoOn = !bypassHeavy && dsp.echoEnabled;
    n.echoDelay.delayTime.setTargetAtTime(clamp(dsp.echoTime || 0.32, 0.1, 0.85), now, 0.05);
    n.echoFeedback.gain.setTargetAtTime(echoOn ? clamp(dsp.echoFeedback || 0.38, 0.05, 0.72) : 0, now, 0.05);
    n.echoWet.gain.setTargetAtTime(echoOn ? clamp(dsp.echoWet || 0.36, 0, 0.75) : 0, now, 0.05);

    this.decks.forEach((el) => this.applyTapeRate(el, bypassHeavy ? { ...dsp, slowedReverb: false } : dsp));

    n.rainGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.rainGain || 0) * 0.38, now, 0.05);
    n.thunderGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.thunderGain || 0) * 0.65, now, 0.05);
    n.oceanGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.oceanGain || 0) * 0.48, now, 0.05);
    n.windGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.windGain || 0) * 0.36, now, 0.05);
    n.vinylGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.vinylGain || 0) * 0.42, now, 0.05);
    n.brownGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.brownGain || 0) * 0.28, now, 0.05);
    n.gammaGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.gammaGain || 0) * 0.16, now, 0.05);

    n.limiter.threshold.setTargetAtTime(clamp(prefs.limiterCeiling ?? -1, -6, 0), now, 0.03);
    if (n.balancePan.pan) {
      n.balancePan.pan.setTargetAtTime(clamp(prefs.balance || 0, -1, 1), now, 0.03);
    }
    const autoGain = prefs.autoLevel ? 0.94 : 1.0;
    n.masterGain.gain.setTargetAtTime(muted ? 0 : clamp(volume, 0, 1) * autoGain, now, 0.03);
  }

  applySleepWindDown(progress01: number) {
    if (!this.ctx || !this.nodes) return;
    const now = this.ctx.currentTime;
    const p = clamp(progress01, 0, 1);
    const gain = Math.pow(1 - p, 2.2);
    const freq = 20000 - p * 17800;
    this.nodes.sleepGain.gain.setTargetAtTime(gain, now, 0.15);
    this.nodes.sleepLpf.frequency.setTargetAtTime(Math.max(2200, freq), now, 0.15);
  }

  resetSleepWindDown() {
    if (!this.ctx || !this.nodes) return;
    const now = this.ctx.currentTime;
    this.nodes.sleepGain.gain.setTargetAtTime(1, now, 0.05);
    this.nodes.sleepLpf.frequency.setTargetAtTime(20000, now, 0.05);
  }

  getGainReduction() {
    if (!this.nodes?.limiter) return 0;
    return Math.abs(this.nodes.limiter.reduction || 0);
  }

  getAnalyser() {
    return this.nodes?.analyser || null;
  }

  destroy() {
    this.deckUrls.forEach((u) => {
      if (u) URL.revokeObjectURL(u);
    });
    if (this.ctx) {
      this.ctx.close().catch(() => {});
    }
  }
}
