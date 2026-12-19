import type { Track, SmartMood, AutoPin } from '../types/audio'

export async function analyzeTrack(track: Track, blob: Blob): Promise<Partial<Track>> {
  if (blob.size > 85*1024*1024) return {}
  try {
    const context=new AudioContext()
    const buffer=await context.decodeAudioData(await blob.arrayBuffer())
    const data=buffer.getChannelData(0)
    const buckets=52
    const waveform=new Array<number>(buckets).fill(0)
    const block=Math.floor(data.length/buckets)
    let sum=0
    for(let b=0;b<buckets;b++){
      let peak=0
      for(let i=b*block;i<(b+1)*block;i+=32){ const v=Math.abs(data[i]||0); peak=Math.max(peak,v); sum+=v*v }
      waveform[b]=Math.round(Math.min(100,peak*100))
    }
    const rms=Math.sqrt(sum/Math.max(1,data.length))
    const energy=Math.round(Math.min(100,rms*240))
    const mood:SmartMood=energy>72?'High Energy':energy<35?'Late Night':'Deep Focus'
    const bpm=estimateBpm(data,buffer.sampleRate)
    const pinLength=Math.floor(track.duration/buckets)
    const autoPins:AutoPin[]=[
      {type:'Intro',time:Math.min(track.duration,8)},
      {type:'Beat Drop',time:Math.min(track.duration,pinLength*12)},
      {type:'Peak Chorus',time:Math.min(track.duration,pinLength*28)},
    ]
    await context.close()
    return { waveform,bpm:keyClamp(bpm),key:estimateKey(data),mood,energy,autoPins,duration:buffer.duration }
  } catch { return {} }
}
function keyClamp(v:number){ return Math.round(v)>=68&&Math.round(v)<=168?Math.round(v):112 }
function estimateBpm(data:Float32Array,sr:number){
  const step=Math.floor(sr*.02)
  const flux=new Float32Array(Math.floor(data.length/step))
  let prev=0
  for(let i=0;i<flux.length;i++){ let sum=0; for(let j=i*step;j<(i+1)*step&&j<data.length;j+=16) sum+=Math.abs(data[j]); flux[i]=Math.max(0,sum-prev); prev=sum }
  let best=112,score=-1
  for(let bpm=68;bpm<=168;bpm++){ const lag=Math.round((60/bpm)/(60/sr*step)); if(lag<1)continue; let corr=0; for(let i=lag;i<flux.length;i++)corr+=flux[i]*flux[i-lag]; if(corr>score){score=corr;best=bpm}}
  return best
}
function estimateKey(data:Float32Array){ const keys=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']; let best=0,index=0; const step=256; for(let k=0;k<12;k++){let corr=0;for(let i=0;i<data.length;i+=step)corr+=Math.abs(data[i])*Math.cos(2*Math.PI*(110*Math.pow(2,k/12))*i/48000);if(corr>best){best=corr;index=k}} return `${keys[index]}${index%3===0?'m':'maj'}`}
