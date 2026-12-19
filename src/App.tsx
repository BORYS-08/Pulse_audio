import { useEffect, useRef, useState } from 'react'
import { Settings, Command, Moon } from 'lucide-react'
import DeckView from './components/DeckView'
import LibraryView from './components/LibraryView'
import StudioView from './components/StudioView'
import PlayBarAndQueue from './components/PlayBarAndQueue'
import SettingsVault from './components/SettingsVault'
import { OpeningSequence, ZenMode, CommandPalette, NightClock, PinLock } from './components/Overlays'
import { PulseLogoMark } from './components/Controls'
import { DEFAULT_PREFS, DEFAULT_DSP, DEMO_TRACKS } from './constants/presets'
import { lyricPalette } from './theme/lyricTheme'
import { synthDemo } from './audio/synthDemo'
import { analyzeTrack } from './audio/analyzer'
import { parseId3, fetchLyrics } from './audio/metadata'
import { DSPEngine } from './audio/dspEngine'
import { PulseAudioVaultDB } from './storage/vaultDb'
import type { Track, Prefs, DSPState, Playlist } from './types/audio'

type View='Deck'|'Library'|'Studio'
export default function App(){
  const [view,setView]=useState<View>('Deck')
  const [tracks,setTracks]=useState<Track[]>(DEMO_TRACKS)
  const [track,setTrack]=useState<Track>(DEMO_TRACKS[0])
  const [queue,setQueue]=useState<Track[]>(DEMO_TRACKS.slice(1))
  const [playlists,setPlaylists]=useState<Playlist[]>([])
  const [prefs,setPrefs]=useState<Prefs>(()=>{try{return {...DEFAULT_PREFS,...JSON.parse(localStorage.getItem('pulse-rig')||'{}')}}catch{return DEFAULT_PREFS}})
  const [dsp,setDSP]=useState<DSPState>(DEFAULT_DSP)
  const [playing,setPlaying]=useState(false)
  const [current,setCurrent]=useState(0)
  const [volume,setVolume]=useState(82)
  const [settings,setSettings]=useState(false)
  const [zen,setZen]=useState(false)
  const [palette,setPalette]=useState(false)
  const [night,setNight]=useState(false)
  const [lock,setLock]=useState(false)
  const [opening,setOpening]=useState(prefs.bootOpening)
  const [confirmWipe,setConfirmWipe]=useState(false)
  const audio=useRef<HTMLAudioElement>(null)
  const engine=useRef(new DSPEngine())
  const vault=useRef(new PulseAudioVaultDB())

  useEffect(()=>{localStorage.setItem('pulse-rig',JSON.stringify(prefs));const line=track.lyrics.find(l=>l.time<=current)||track.lyrics[0];const shade=lyricPalette(line?.text||'',prefs.lyricTheme,prefs.shade);const root=document.documentElement;root.style.setProperty('--accent',shade.accent);root.style.setProperty('--accent-soft',shade.soft);root.style.setProperty('--accent-deep',shade.deep);root.style.setProperty('--accent-border',`${shade.accent}55`);root.style.setProperty('--accent-bg',`${shade.accent}18`);root.style.setProperty('--accent-aura1',`${shade.accent}22`);root.style.setProperty('--accent-aura2',`${shade.accent}44`);root.style.setProperty('--accent-glow',`${shade.accent}66`)},[prefs,track,current])
  useEffect(()=>{
    vault.current.open().then(()=>vault.current.getMeta()).then(meta=>{if(meta.length)setTracks(v=>[...v,...meta.filter(m=>!v.some(x=>x.id===m.id))])})
    DEMO_TRACKS.forEach(async t=>{if(!await vault.current.getBlob(t.id)){const blob=await synthDemo(t);await vault.current.putBlob(t.id,blob);await vault.current.putMeta(t)}})
  },[])
  useEffect(()=>{engine.current.apply(dsp,prefs);engine.current.setCrossfade(prefs.crossfade)},[dsp,prefs])
  useEffect(()=>{
    const el=audio.current;if(!el)return
    const update=()=>setCurrent(el.currentTime)
    const ended=()=>nextTrack()
    el.addEventListener('timeupdate',update);el.addEventListener('ended',ended)
    return()=>{el.removeEventListener('timeupdate',update);el.removeEventListener('ended',ended)}
  })
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(e.ctrlKey&&e.key.toLowerCase()==='k'){e.preventDefault();setPalette(true)}if(e.key.toLowerCase()==='z')setZen(v=>!v);if(e.code==='Space'&&e.target===document.body){e.preventDefault();void togglePlay()}}
    window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
  })
  useEffect(()=>{
    if(!('mediaSession' in navigator))return
    navigator.mediaSession.setActionHandler('play',()=>void togglePlay())
    navigator.mediaSession.setActionHandler('pause',()=>void togglePlay())
    navigator.mediaSession.setActionHandler('previoustrack',prevTrack)
    navigator.mediaSession.setActionHandler('nexttrack',nextTrack)
  },[track,tracks,queue,playing])

  async function loadTrack(t:Track){
    setTrack(t);setCurrent(0)
    if('mediaSession' in navigator){
      navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist,album:t.album})
    }
    await engine.current.init();const el=audio.current;if(!el)return
    await engine.current.createDeck(0,el)
    const playbackRate=dsp.slowed/100
    el.playbackRate=Math.min(1.15,Math.max(.72,playbackRate))
    el.preservesPitch=playbackRate>=.995
    ;(el as HTMLAudioElement & {mozPreservesPitch?:boolean;webkitPreservesPitch?:boolean}).mozPreservesPitch=false
    ;(el as HTMLAudioElement & {mozPreservesPitch?:boolean;webkitPreservesPitch?:boolean}).webkitPreservesPitch=false
    let blob=t.blob
    if(!blob&&t.local)blob=await vault.current.getBlob(t.id)||undefined
    if(!blob&&t.source==='demo')blob=await vault.current.getBlob(t.id)||await synthDemo(t)
    if(blob)await engine.current.loadBlob(0,blob,el)
  }
  async function togglePlay(){
    const el=audio.current;if(!el)return
    await engine.current.init()
    if(!el.src)await loadTrack(track)
    if(el.paused){await el.play();setPlaying(true)}else{el.pause();setPlaying(false)}
  }
  function nextTrack(){
    const i=queue.findIndex(t=>t.id===track.id)
    const next=i>=0&&i<queue.length-1?queue[i+1]:tracks[(tracks.findIndex(t=>t.id===track.id)+1)%tracks.length]
    void loadTrack(next).then(()=>audio.current?.play().then(()=>setPlaying(true)))
  }
  function prevTrack(){const i=tracks.findIndex(t=>t.id===track.id);if(i>0)void loadTrack(tracks[i-1]).then(()=>audio.current?.play())}
  function seek(n:number){if(audio.current){audio.current.currentTime=n;setCurrent(n)}}
  async function importFiles(files:FileList){
    const imports=await Promise.all(Array.from(files).map(async(file,i)=>{
      const id=`local-${Date.now()}-${i}`
      const title=file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim()
      const meta:Track={id,title,artist:'Local Import',album:'Offline Vault',duration:0,bpm:0,key:'—',mood:'Deep Focus',energy:50,local:true,coverColor:'#24143a',blob:file,waveform:[...Array(52)].map(()=>35),lyrics:[{time:0,text:'Imported into PULSE AUDIO'}],autoPins:[{type:'Intro',time:8}],fileSize:file.size,source:'import'}
      const id3=await parseId3(file)
      if(id3.title||id3.artist||id3.album){
        meta.title=id3.title||meta.title
        meta.artist=id3.artist||meta.artist
        meta.album=id3.album||meta.album
      }
      if(id3.cover){
        meta.coverUrl=URL.createObjectURL(id3.cover)
      }
      await vault.current.putBlob(id,file);await vault.current.putMeta(meta)
      const result=await analyzeTrack(meta,file)
      const updated={...meta,...result,duration:result.duration||meta.duration,local:true}
      updated.lyrics=await fetchLyrics(updated)
      await vault.current.putMeta(updated)
      return updated
    }))
    setTracks(v=>[...v,...imports]);setQueue(v=>[...v,...imports])
  }
  async function deleteTrack(t:Track){await vault.current.deleteTrack(t.id);setTracks(v=>v.filter(x=>x.id!==t.id));setQueue(v=>v.filter(x=>x.id!==t.id))}
  function wipe(){
    if(!confirmWipe){setConfirmWipe(true);return}
    void vault.current.wipe()
    setTracks(DEMO_TRACKS);setQueue(DEMO_TRACKS.slice(1));setConfirmWipe(false)
  }
  function createPlaylist(){
    const p={id:`p-${Date.now()}`,name:`Rig Mix ${playlists.length+1}`,trackIds:tracks.slice(0,4).map(t=>t.id)}
    void vault.current.putPlaylist(p);setPlaylists(v=>[...v,p])
  }
  function startSleepTimer(minutes:number){
    engine.current.windDown(Math.min(45,minutes*60))
    window.setTimeout(()=>{audio.current?.pause();setPlaying(false)},minutes*60*1000)
  }
  return <div className={`app ${prefs.oled?'oled':''}`}>
    <audio ref={audio} crossOrigin="anonymous" preload="metadata"/>
    {opening&&<OpeningSequence onDone={()=>setOpening(false)}/>}
    {zen&&<ZenMode track={track.title} onClose={()=>setZen(false)}/>}
    {palette&&<CommandPalette open={palette} onClose={()=>setPalette(false)} onNav={setView}/>}
    {night&&<NightClock onClose={()=>setNight(false)}/>}
    {lock&&<PinLock onCancel={()=>setLock(false)} onUnlock={pin=>{setPrefs(p=>({...p,pin}));setLock(false)}}/>}
    {!zen&&<>
      <header className="topbar">
        <button className="brand" onClick={()=>setView('Deck')}><PulseLogoMark/><strong>PULSE <span>AUDIO</span></strong></button>
        <nav className="desktop-nav">{(['Deck','Library','Studio'] as const).map(v=><button key={v} className={view===v?'active':''} onClick={()=>setView(v)}>{v==='Library'?'Smart Library':v}</button>)}</nav>
        <div className="telemetry"><span><b>USB-C IEM</b><i/>48 kHz</span><button onClick={()=>setPalette(true)}><Command/></button><button onClick={()=>setZen(true)}><Moon/></button><button onClick={()=>setSettings(true)}><Settings/></button></div>
      </header>
      <main className="main-view">
        {view==='Deck'&&<DeckView track={track} current={current} playing={playing} onLyric={seek} onToggleLyric={()=>setPrefs(p=>({...p,lyricTheme:!p.lyricTheme}))}/>}
        {view==='Library'&&<LibraryView tracks={tracks} playlists={playlists} onPlay={t=>loadTrack(t)} onImport={importFiles} onDelete={deleteTrack} onCreatePlaylist={createPlaylist}/>}
        {view==='Studio'&&<StudioView track={track} dsp={dsp} prefs={prefs} onDSP={setDSP} onPrefs={setPrefs}/>}
      </main>
      {settings&&<SettingsVault prefs={prefs} onPrefs={setPrefs} onClose={()=>setSettings(false)} onWipe={wipe} onLock={()=>setLock(true)} onNight={()=>setNight(true)} onSleep={startSleepTimer}/>}
      <PlayBarAndQueue track={track} tracks={tracks} queue={queue} current={current} duration={audio.current?.duration||track.duration} playing={playing} volume={volume} onPlay={togglePlay} onNext={nextTrack} onPrev={prevTrack} onSeek={seek} onVolume={v=>{setVolume(v);if(audio.current)audio.current.volume=v/100}} onQueue={ids=>setQueue(tracks.filter(t=>ids.includes(t.id)))} onPin={()=>setDSP(d=>({...d,orbit:d.orbit?0:35}))} onSavePlaylist={ids=>{const p={id:`p-${Date.now()}`,name:`Saved Mix ${playlists.length+1}`,trackIds:ids};setPlaylists(v=>[...v,p])}} onViewLibrary={()=>setView('Library')} onNav={setView}/>
    </>}
  </div>
}
