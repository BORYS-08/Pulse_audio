import { useRef, useState } from 'react'
import { Search, Upload, ScanLine, Plus, Trash2 } from 'lucide-react'
import type { Track, Playlist } from '../types/audio'
import { EditorialArtwork } from './Controls'

export default function LibraryView({tracks,playlists,onPlay,onImport,onDelete,onCreatePlaylist}:{tracks:Track[],playlists:Playlist[],onPlay:(t:Track)=>void,onImport:(files:FileList)=>void,onDelete:(t:Track)=>void,onCreatePlaylist:()=>void}) {
  const [query,setQuery]=useState('')
  const [mood,setMood]=useState('All Vibes')
  const [source,setSource]=useState('All')
  const [confirm,setConfirm]=useState<string>()
  const input=useRef<HTMLInputElement>(null)
  const filtered=tracks.filter(t=>t.title.toLowerCase().includes(query.toLowerCase())&&(mood==='All Vibes'||t.mood===mood)&&(source==='All'||(source==='Local'&&t.local)||(source==='Cloud'&&!t.local)||(source==='Playlists')))
  return <section className="library-view">
    <header className="library-head"><div><span className="eyebrow">PRIVATE CATALOG</span><h1>Smart Library</h1></div><div className="search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tracks, mood, key..."/></div></header>
    <div className="library-actions"><input ref={input} hidden type="file" accept=".mp3,.wav,.flac,.m4a,.ogg" multiple onChange={e=>e.target.files&&onImport(e.target.files)}/><button onClick={()=>input.current?.click()}><Upload/> Import Audio</button><button><ScanLine/> Scan BPM</button></div>
    <div className="tabs">{['All','Cloud','Local','Playlists'].map(s=><button key={s} className={source===s?'active':''} onClick={()=>setSource(s)}>{s}</button>)}</div>
    <div className="moods">{['All Vibes','Late Night','High Energy','Deep Focus','Pinned FX'].map(m=><button key={m} className={mood===m?'active':''} onClick={()=>setMood(m)}>{m}</button>)}</div>
    {tracks[0]&&<article className="anthem" onClick={()=>onPlay(tracks[0])}><EditorialArtwork size="small" color={tracks[0].coverColor} title={tracks[0].title}/><div><span>#1 WEEKLY ANTHEM</span><h2>{tracks[0].title}</h2><p>{tracks[0].artist} · {tracks[0].bpm} BPM · {tracks[0].key}</p></div><b>PLAY</b></article>}
    {source==='Playlists'&&<div className="playlist-grid">{playlists.map(p=><button className="playlist-card" key={p.id}><span>PLAYLIST</span><h3>{p.name}</h3><p>{p.trackIds.length} tracks</p></button>) }<button className="playlist-card create" onClick={onCreatePlaylist}><Plus/><span>NEW PLAYLIST</span></button></div>}
    <div className="track-grid">{filtered.map(track=><article className="track-card" key={track.id} onDoubleClick={()=>onPlay(track)}>
      <button className="track-art" onClick={()=>onPlay(track)}><EditorialArtwork size="small" color={track.coverColor} title={track.title}/></button>
      <div className="track-copy"><h3>{track.title}</h3><p>{track.artist}</p><div><span>{track.bpm} BPM</span><span>{track.key}</span><span>{track.mood}</span>{track.local&&<span>OFFLINE</span>}</div></div>
      {track.local&&<button className={`delete ${confirm===track.id?'confirm':''}`} onClick={()=>confirm===track.id?onDelete(track):setConfirm(track.id)} title={confirm===track.id?'Confirm delete':'Delete'}>{confirm===track.id?'Confirm':<Trash2/>}</button>}
    </article>)}</div>
  </section>
}
