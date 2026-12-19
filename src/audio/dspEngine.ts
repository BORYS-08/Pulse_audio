import type { DSPState, Prefs } from '../types/audio'
import { createSoftClipCurve, createHallImpulse } from './synthDemo'

export class DSPEngine {
  context?: AudioContext
  decks: HTMLAudioElement[] = []
  master?: GainNode
  analyser?: AnalyserNode
  limiter?: DynamicsCompressorNode
  balance?: StereoPannerNode
  hpf?: BiquadFilterNode
  lowpass?: BiquadFilterNode
  eq: BiquadFilterNode[]=[]
  convolver?: ConvolverNode
  wet?: GainNode
  sat?: WaveShaperNode
  orbitPan?: StereoPannerNode
  orbitFilter?: BiquadFilterNode
  lfo?: OscillatorNode
  lfoGain?: GainNode
  blobUrls: (string|undefined)[]=[undefined,undefined]
  loadTokens=[0,0]
  async init() {
    if(this.context) { await this.context.resume(); return }
    this.context=new AudioContext({latencyHint:'playback'})
    await this.context.resume()
    this.master=this.context.createGain()
    this.analyser=this.context.createAnalyser(); this.analyser.fftSize=512
    this.limiter=this.context.createDynamicsCompressor(); this.limiter.threshold.value=-1; this.limiter.ratio.value=20
    this.balance=this.context.createStereoPanner()
    this.hpf=this.context.createBiquadFilter(); this.hpf.type='highpass'; this.hpf.frequency.value=20
    this.lowpass=this.context.createBiquadFilter(); this.lowpass.type='lowpass'; this.lowpass.frequency.value=22000
    const freqs=[60,230,910,3600,14000], types:[BiquadFilterType,BiquadFilterType,BiquadFilterType,BiquadFilterType,BiquadFilterType]=['lowshelf','peaking','peaking','peaking','highshelf']
    this.eq=freqs.map((freq,i)=>{const node=this.context!.createBiquadFilter();node.type=types[i];node.frequency.value=freq;node.Q.value=i===0||i===4?.7:1;return node})
    this.sat=this.context.createWaveShaper(); this.sat.curve=createSoftClipCurve()
    this.convolver=this.context.createConvolver(); this.convolver.buffer=createHallImpulse(this.context)
    this.wet=this.context.createGain(); this.wet.gain.value=.22
    this.orbitPan=this.context.createStereoPanner()
    this.orbitFilter=this.context.createBiquadFilter(); this.orbitFilter.type='lowpass'; this.orbitFilter.frequency.value=12000
    this.lfo=this.context.createOscillator(); this.lfo.frequency.value=.18
    this.lfoGain=this.context.createGain(); this.lfoGain.gain.value=.65
    this.lfo.connect(this.lfoGain); this.lfoGain.connect(this.orbitPan.pan); this.lfoGain.connect(this.orbitFilter.frequency); this.lfo.start()
    let input=this.hpf
    for(const eq of this.eq){input.connect(eq);input=eq}
    input.connect(this.sat); this.sat.connect(this.orbitPan); this.orbitPan.connect(this.orbitFilter)
    this.orbitFilter.connect(this.wet); this.wet.connect(this.convolver); this.convolver.connect(this.limiter!)
    this.orbitFilter.connect(this.limiter)
    this.limiter.connect(this.balance); this.balance.connect(this.master); this.master.connect(this.analyser); this.analyser.connect(this.context.destination)
  }
  async createDeck(index:number,audio:HTMLAudioElement){
    await this.init()
    this.decks[index]=audio
    const source=this.context!.createMediaElementSource(audio)
    source.connect(this.hpf!)
  }
  async loadBlob(index:number,blob:Blob,audio:HTMLAudioElement){
    const token=++this.loadTokens[index]
    const url=URL.createObjectURL(blob)
    if(token!==this.loadTokens[index]){URL.revokeObjectURL(url);return}
    if(this.blobUrls[index]) URL.revokeObjectURL(this.blobUrls[index])
    this.blobUrls[index]=url
    audio.src=url
  }
  apply(dsp:DSPState,prefs:Prefs){
    if(!this.context)return
    const now=this.context.currentTime
    this.eq.forEach((node,i)=>node.gain.setTargetAtTime(dsp.eq[i],now,.03))
    this.sat!.curve=createSoftClipCurve(300+dsp.sub*8)
    this.wet!.gain.setTargetAtTime(dsp.reverb/100*.55,now,.05)
    this.orbitPan!.pan.setTargetAtTime(dsp.orbit/100*.8,now,.05)
    this.lfo!.frequency.setTargetAtTime(.08+dsp.orbit/100*.42,now,.05)
    this.orbitFilter!.frequency.setTargetAtTime(5800+dsp.orbit/100*10400,now,.05)
    this.hpf!.frequency.setTargetAtTime(prefs.hpf,now,.03)
    this.balance!.pan.setTargetAtTime(prefs.balance/100,now,.03)
    this.master!.gain.setTargetAtTime(prefs.masterGain/100*.95,now,.03)
  }
  setCrossfade(value:number){
    if(!this.decks.length||!this.context)return
    this.decks.forEach((deck,i)=>{deck.volume=i===0?1-Math.min(value/8,.5):1})
  }
  windDown(seconds=45){
    if(!this.context||!this.master||!this.lowpass)return
    const now=this.context.currentTime
    this.master.gain.setValueAtTime(this.master.gain.value,now)
    this.master.gain.exponentialRampToValueAtTime(.001,now+seconds)
    this.lowpass.frequency.setValueAtTime(this.lowpass.frequency.value,now)
    this.lowpass.frequency.exponentialRampToValueAtTime(2200,now+seconds)
  }
  dispose(){
    this.blobUrls.forEach(url=>url&&URL.revokeObjectURL(url))
    this.context?.close()
  }
}
