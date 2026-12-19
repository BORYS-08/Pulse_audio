import type { ReactNode } from 'react'

export function PulseLogoMark({size=32}:{size?:number}) {
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="PULSE AUDIO"><path d="M4 23h5l3-10 5 20 5-26 4 16h10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="20" cy="20" r="17" stroke="currentColor" strokeOpacity=".28"/></svg>
}
export function EditorialArtwork({color,title,size='large'}:{color?:string,title:string,size?:'small'|'large'}) {
  return <div className={`artwork ${size}`} style={{background:`radial-gradient(circle at 68% 28%, ${color||'#8b5cf6'} 0, transparent 24%), linear-gradient(145deg, #171020, ${color||'#170d2b'})`} }>
    <div className="art-glyph">P</div><span>{title}</span>
  </div>
}
export function HardwareToggle({label,on,change}:{label:string,on:boolean,change:(v:boolean)=>void}) {
  return <button className="hardware-toggle" onClick={()=>change(!on)} aria-pressed={on}><span>{label}</span><i className={on?'on':''}><b/></i></button>
}
export function TactileSlider({label,value,min=0,max=100,onChange,suffix=''}:{label:string,value:number,min?:number,max?:number,onChange:(v:number)=>void,suffix?:string}) {
  return <label className="tactile-slider"><span>{label}<b>{value}{suffix}</b></span><input type="range" min={min} max={max} value={value} onChange={e=>onChange(Number(e.target.value))}/></label>
}
export function VerticalFader({label,value,onChange}:{label:string,value:number,onChange:(v:number)=>void}) {
  return <label className="vertical-fader"><span>{value}</span><input type="range" min={0} max={100} value={value} onChange={e=>onChange(Number(e.target.value))}/><b>{label}</b></label>
}
export function EqResponseCurve({values}:{values:number[]}) {
  const points=values.map((v,i)=>`${i*25+8},${44-v*2}`).join(' ')
  return <svg className="eq-curve" viewBox="0 0 108 48" preserveAspectRatio="none"><path d={`M8,44 C28,${44-values[0]*2} 42,${44-values[1]*2} 58,${44-values[2]*2} S82,${44-values[3]*2} 100,${44-values[4]*2}`} fill="none" stroke="currentColor" strokeWidth="2"/><polyline points={points} fill="none" stroke="currentColor" strokeOpacity=".25"/></svg>
}
export function WaveformScrubber({wave,progress,onSeek,pins=[]}:{wave:number[];progress:number;onSeek:(n:number)=>void;pins?:{time:number}[]}) {
  return <div className="waveform" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();onSeek((e.clientX-r.left)/r.width)}}>{wave.map((v,i)=><i key={i} style={{height:`${Math.max(8,v)}%`}} className={i/wave.length<=progress?'played':''}/>)}{pins.map((p,i)=><b key={i} className="pin" style={{left:`${Math.min(100,p.time/240*100)}%`}}/>)}<em style={{left:`${progress*100}%`}}/></div>
}
export function DrawerShell({title,children,onClose}:{title:string,children:ReactNode,onClose:()=>void}) {
  return <aside className="drawer"><header><b>{title}</b><button onClick={onClose}>×</button></header>{children}</aside>
}
