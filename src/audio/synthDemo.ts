import type { Track } from '../types/audio'

function wavHeader(length: number, sampleRate: number, channels: number) {
  const buffer = new ArrayBuffer(44)
  const v = new DataView(buffer)
  const write = (o: number, s: string) => { for (let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)) }
  write(0,'RIFF'); v.setUint32(4,36+length,true); write(8,'WAVE'); write(12,'fmt ')
  v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,channels,true)
  v.setUint32(24,sampleRate,true); v.setUint32(28,sampleRate*channels*2,true)
  v.setUint16(32,channels*2,true); v.setUint16(34,16,true); write(36,'data'); v.setUint32(40,length,true)
  return buffer
}
export async function synthDemo(track: Track, seconds = 24): Promise<Blob> {
  const rate = 22050
  const samples = rate * seconds
  const pcm = new ArrayBuffer(samples * 4)
  const view = new DataView(pcm)
  for (let i=0;i<samples;i++) {
    const t=i/rate
    const pad=0.14*Math.sin(2*Math.PI*(55+(track.bpm%5))*t)
    const pulse=0.08*Math.sin(2*Math.PI*110*t)*Math.exp(-4*((t*track.bpm/60)%1))
    const noise=(Math.random()*2-1)*0.018
    const left=Math.tanh(pad+pulse+noise)
    const right=Math.tanh(pad*Math.cos(t*.7)+pulse*.9-noise)
    view.setInt16(i*4, Math.max(-32768,Math.min(32767,left*32767)), true)
    view.setInt16(i*4+2, Math.max(-32768,Math.min(32767,right*32767)), true)
  }
  const header=wavHeader(samples*4,rate,2)
  return new Blob([header,pcm],{type:'audio/wav'})
}
export function createSoftClipCurve(amount=400) {
  const curve=new Float32Array(4096)
  for(let i=0;i<curve.length;i++){ const x=i*2/(curve.length-1)-1; curve[i]=(1+amount)*x/(1+amount*Math.abs(x)) }
  return curve
}
export function createHallImpulse(context: BaseAudioContext, seconds=3.2) {
  const rate=context.sampleRate
  const length=Math.floor(rate*seconds)
  const impulse=context.createBuffer(2,length,rate)
  for(let c=0;c<2;c++){ const data=impulse.getChannelData(c); for(let i=0;i<length;i++) data[i]=(Math.random()*2-1)*Math.pow(1-i/length,2.4) }
  return impulse
}
