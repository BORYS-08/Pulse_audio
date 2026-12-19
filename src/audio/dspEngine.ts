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
  atmosphereGain: GainNode[]=[]
  sideGain?: GainNode
  sideSplitter?: ChannelSplitterNode
  sideMerger?: ChannelMergerNode
  subShelf?: BiquadFilterNode
  subPunch?: BiquadFilterNode
  deckGains: GainNode[]=[]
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
    this.subShelf=this.context.createBiquadFilter(); this.subShelf.type='lowshelf'; this.subShelf.frequency.value=60
    this.subPunch=this.context.createBiquadFilter(); this.subPunch.type='peaking'; this.subPunch.frequency.value=115; this.subPunch.Q.value=1.1
    this.sideSplitter=this.context.createChannelSplitter(2)
    this.sideMerger=this.context.createChannelMerger(2)
    this.sideGain=this.context.createGain(); this.sideGain.gain.value=1.45
    this.initializeAtmosphere()
    let input=this.hpf
    for(const eq of this.eq){input.connect(eq);input=eq}
    input.connect(this.subShelf!); input=this.subShelf
    this.subShelf.connect(this.subPunch); this.subPunch.connect(this.sat)
    this.sat.connect(this.orbitPan); this.orbitPan.connect(this.orbitFilter)
    this.orbitFilter.connect(this.wet); this.wet.connect(this.convolver); this.convolver.connect(this.limiter!)
    this.orbitFilter.connect(this.limiter)
    this.limiter.connect(this.balance); this.balance.connect(this.master); this.master.connect(this.analyser); this.analyser.connect(this.context.destination)
  }
  async createDeck(index:number,audio:HTMLAudioElement){
    await this.init()
    this.decks[index]=audio
    const source=this.context!.createMediaElementSource(audio)
    let gain=this.deckGains[index]
    if(!gain){gain=this.context!.createGain();this.deckGains[index]=gain}
    source.connect(gain);gain.connect(this.hpf!)
  }
  private initializeAtmosphere(){
    if(!this.context)return
    const createNoise=(color:'rain'|'crackle'|'brown')=>{
      const length=this.context!.sampleRate*2
      const buffer=this.context!.createBuffer(2,length,this.context!.sampleRate)
      let brown=0
      for(let c=0;c<2;c++){const data=buffer.getChannelData(c);for(let i=0;i<length;i++){const white=Math.random()*2-1;if(color==='brown'){brown=(brown+.02*white)/1.02;data[i]=brown*3}else if(color==='crackle'){data[i]=Math.random()<.997?white*.012:(Math.random()*2-1)*.8}else data[i]=white*(.35+Math.abs(Math.sin(i*.0007))*0.65)}}
      const source=this.context!.createBufferSource();source.buffer=buffer;source.loop=true
      const gain=this.context!.createGain();gain.gain.value=0
      source.connect(gain);gain.connect(this.master!);source.start()
      this.atmosphereGain.push(gain)
    }
    createNoise('rain');createNoise('crackle');createNoise('brown')
    const gamma=this.context.createOscillator();const gammaRight=this.context.createOscillator()
    const gammaGain=this.context.createGain();gammaGain.gain.value=0
    gamma.type='sine';gamma.frequency.value=200;gammaRight.type='sine';gammaRight.frequency.value=240
    gamma.connect(gammaGain);gammaRight.connect(gammaGain);gammaGain.connect(this.balance!);gamma.start();gammaRight.start()
    this.atmosphereGain.push(gammaGain)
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
    this.subShelf!.gain.setTargetAtTime(dsp.sub/100*5,now,.03)
    this.subPunch!.gain.setTargetAtTime(dsp.sub/100*3.5,now,.03)
    this.limiter!.threshold.setTargetAtTime(prefs.limiter,now,.03)
    const atmosphere=[dsp.rain,dsp.crackle,dsp.brown,dsp.gamma]
    this.atmosphereGain.forEach((gain,i)=>gain.gain.setTargetAtTime(atmosphere[i]/100*.18,now,.08))
  }
  setCrossfade(value:number){
    if(!this.decks.length||!this.context)return
    this.deckGains.forEach((gain,i)=>{const level=i===0?Math.cos(Math.PI/4*Math.min(value/8,1)):Math.sin(Math.PI/4*Math.min(value/8,1));gain.gain.setTargetAtTime(level,this.context!.currentTime,.03)})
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
