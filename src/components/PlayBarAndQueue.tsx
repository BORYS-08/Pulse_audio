import { useState } from 'react'
import { Shuffle, SkipBack, SkipForward, Play, Pause, Repeat2, ListMusic, Pin, Volume2, Library } from 'lucide-react'
import type { Track } from '../types/audio'
import { EditorialArtwork, WaveformScrubber } from './Controls'

export default function PlayBarAndQueue({track,tracks,queue,current,duration,playing,volume,onPlay,onNext,onPrev,onSeek,onVolume,onQueue,onPin,onSavePlaylist,onViewLibrary,onNav}:{track:Track,tracks:Track[],queue:Track[],current:number,duration:number,playing:boolean,volume:number,onPlay:()=>void,onNext:()=>void,onPrev:()=>void,onSeek:(n:number)=>void,onVolume:(n:number)=>void,onQueue:(ids:string[])=>void,onPin:()=>void,onSavePlaylist:(ids:string[])=>void,onViewLibrary:()=>void,onNav:(v:'Deck'|'Library'|'Studio')=>void}) {
  const [open,setOpen]=useState(false)
  const fmt=(n:number)=>`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,'0')}`
  const progress=duration?current/duration:0
  return <>
    <nav className="mobile-dock"><button onClick={()=>onNav('Deck')}>Deck</button><button onClick={()=>onNav('Library')}><Library/>Library</button><button onClick={()=>onNav('Studio')}>Studio</button></nav>
    {open&&<div className="queue-wrap"><div className="queue-popover"><header><div><span>UP NEXT</span><b>{queue.length} TRACKS</b></div><button onClick={()=>setOpen(false)}>×</button></header>{queue.map((t,i)=><article key={t.id}><b>{i+1}</b><EditorialArtwork size="small" color={t.coverColor} title={t.title}/><div><h3>{t.title}</h3><p>{t.artist}</p></div><button onClick={()=>onQueue(queue.filter(q=>q.id!==t.id).map(q=>q.id))}>×</button></article>)}<footer><button onClick={()=>onQueue(tracks.filter(t=>t.mood===track.mood).slice(0,8).map(t=>t.id))}>Smart Fill</button><button onClick={()=>onSavePlaylist(queue.map(t=>t.id))}>Save as Playlist</button></footer></div></div>}
    <footer className="playbar">
      <div className="playbar-top">
        <div className="now"><button onClick={onViewLibrary}><EditorialArtwork size="small" color={track.coverColor} title={track.title}/></button><div><h3>{track.title}</h3><p>{track.artist}</p></div></div>
        <div className="transport"><button className="desktop-only"><Shuffle/></button><button onClick={onPrev}><SkipBack/></button><button className="play" onClick={onPlay}>{playing?<Pause/>:<Play/>}</button><button onClick={onNext}><SkipForward/></button><button className="desktop-only"><Repeat2/></button></div>
        <div className="playbar-right"><button onClick={onPin}><Pin/></button><button onClick={()=>setOpen(v=>!v)}><ListMusic/></button><Volume2/><input aria-label="Volume" type="range" min={0} max={100} value={volume} onChange={e=>onVolume(Number(e.target.value))}/></div>
        <button className="mobile-queue" onClick={()=>setOpen(v=>!v)}><ListMusic/></button>
      </div>
      <div className="scrub-row"><span>{fmt(current)}</span><WaveformScrubber wave={track.waveform} progress={progress} onSeek={n=>onSeek(n*duration)} pins={track.autoPins.map(p=>({time:p.time}))}/><span>{fmt(duration)}</span></div>
    </footer>
  </>
}
