import { useState } from 'react'
import { Sparkles, Pin, Repeat2 } from 'lucide-react'
import type { DSPState, Prefs, Track } from '../types/audio'
import { EqResponseCurve, TactileSlider } from './Controls'

export default function StudioView({track,dsp,prefs,onDSP,onPrefs}:{track:Track,dsp:DSPState,prefs:Prefs,onDSP:(d:DSPState)=>void,onPrefs:(p:Prefs)=>void}) {
  const [tab,setTab]=useState('EQ & Tone')
  const setEq=(i:number,v:number)=>onDSP({...dsp,eq:dsp.eq.map((n,j)=>j===i?v:n)})
  return <section className="studio-view">
    <div className="match-banner"><Sparkles/><div><span>SMART MASTERING MATCH</span><b>{track.key} · {track.bpm} BPM · {track.mood}</b></div><button onClick={()=>onDSP({...dsp,sub:48,reverb:28})}>MATCH RIG</button></div>
    <div className="chain-strip">
      {[['55Hz Sub','sub'],['Slowed + Hall','slowed'],['8D Orbit','orbit'],['Vocal Stripper','eq']].map(([name,key])=><button key={key}><i/><span>{name}</span><b>{key==='sub'?'+35':key==='orbit'?'LFO':'ON'}</b></button>)}
    </div>
    <div className="studio-tabs">{['EQ & Tone','FX & Spatial','Ambience & Loop'].map(t=><button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
    {tab==='EQ & Tone'&&<div className="eq-panel"><div className="eq-display"><EqResponseCurve values={dsp.eq}/><div className="eq-grid"/></div><div className="eq-controls">{['60 Hz','230 Hz','910 Hz','3.6 kHz','14 kHz'].map((n,i)=><TactileSlider key={n} label={n} value={dsp.eq[i]+12} min={0} max={24} suffix=" dB" onChange={v=>setEq(i,v-12)}/>)}</div></div>}
    {tab==='FX & Spatial'&&<div className="fx-panel"><TactileSlider label="55Hz Sub-Bass" value={dsp.sub} onChange={v=>onDSP({...dsp,sub:v})}/><TactileSlider label="8D Orbit" value={dsp.orbit} onChange={v=>onDSP({...dsp,orbit:v})}/><TactileSlider label="Warm Hall" value={dsp.reverb} onChange={v=>onDSP({...dsp,reverb:v})}/><TactileSlider label="Stereo Balance" value={prefs.balance+50} onChange={v=>onPrefs({...prefs,balance:v-50})}/></div>}
    {tab==='Ambience & Loop'&&<div className="fx-panel"><TactileSlider label="Midnight Rain" value={dsp.rain} onChange={v=>onDSP({...dsp,rain:v})}/><TactileSlider label="Vinyl Crackle" value={dsp.crackle} onChange={v=>onDSP({...dsp,crackle:v})}/><TactileSlider label="Deep Brown Noise" value={dsp.brown} onChange={v=>onDSP({...dsp,brown:v})}/><TactileSlider label="40Hz Gamma" value={dsp.gamma} onChange={v=>onDSP({...dsp,gamma:v})}/><button className="loop-button"><Repeat2/> A-B LOOP READY</button></div>}
    <footer className="studio-footer"><button onClick={()=>onDSP({...dsp,orbit:dsp.orbit?0:42})}><Pin/> Pin FX to Track</button><span>{track.autoPins.length} Auto Pins detected</span></footer>
  </section>
}
