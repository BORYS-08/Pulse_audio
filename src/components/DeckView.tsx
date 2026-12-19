import { useEffect, useRef, useState } from 'react'
import type { Track } from '../types/audio'
import { EditorialArtwork } from './Controls'

export default function DeckView({track,current,playing,onLyric,onToggleLyric}:{track:Track,current:number,playing:boolean,onLyric:(n:number)=>void,onToggleLyric:()=>void}) {
  const [mode,setMode]=useState<'Vinyl'|'Cover'|'Spectrum'>('Vinyl')
  const [vibe,setVibe]=useState('Studio')
  const canvas=useRef<HTMLCanvasElement>(null)
  const line=track.lyrics.reduce((a,l,i)=>l.time<=current?i:a,-1)
  useEffect(()=>{
    let raf=0
    const draw=()=>{const c=canvas.current;if(c){const ctx=c.getContext('2d')!;const w=c.width=c.clientWidth*devicePixelRatio,h=c.height=c.clientHeight*devicePixelRatio;ctx.clearRect(0,0,w,h);for(let i=0;i<48;i++){const x=i*w/48;const amp=(playing?12+Math.abs(Math.sin(i*.36+current*.8))*38:8);ctx.fillStyle=i%2?'#ddd6fe':'#8b5cf6';ctx.globalAlpha=.65;ctx.fillRect(x,h/2-amp/2,w/48*.55,amp)}};raf=requestAnimationFrame(draw)}
    if(mode==='Spectrum')raf=requestAnimationFrame(draw)
    return()=>cancelAnimationFrame(raf)
  },[mode,playing,current])
  return <section className="deck-view">
    <div className="deck-main">
      <div className="deck-modes">{(['Vinyl','Cover','Spectrum'] as const).map(m=><button key={m} className={mode===m?'active':''} onClick={()=>setMode(m)}>{m}</button>)}</div>
      {mode==='Vinyl'&&<div className={`vinyl-wrap ${playing?'spinning':''}`}><div className="vinyl"><div className="vinyl-label" style={{background:track.coverColor||'#170d2b'}}><b>P</b></div></div><div className="tonearm"/></div>}
      {mode==='Cover'&&<div className="cover-stage"><EditorialArtwork color={track.coverColor} title={track.title}/></div>}
      {mode==='Spectrum'&&<div className="spectrum-stage"><canvas ref={canvas}/><EditorialArtwork size="small" color={track.coverColor} title={track.title}/></div>}
    </div>
    <aside className="deck-info">
      <div className="sleeve-row"><EditorialArtwork size="small" color={track.coverColor} title={track.title}/><div><span className="eyebrow">NOW MASTERING</span><h1>{track.title}</h1><p>{track.artist} · {track.album}</p></div></div>
      <div className="vibes">{['Studio','2 AM','Beast','Focus'].map(v=><button key={v} className={vibe===v?'active':''} onClick={()=>setVibe(v)}>{v}</button>)}</div>
      <div className="lyrics"><button className="lyric-toggle" onClick={onToggleLyric}>LYRIC REACTIVE</button>{track.lyrics.map((l,i)=><button key={l.time} className={i===line?'current':''} onClick={()=>onLyric(l.time)}>{l.text}</button>)}</div>
    </aside>
  </section>
}
