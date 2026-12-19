import { useEffect, useState } from 'react'
import { Search, X, Moon, Disc3 } from 'lucide-react'
import { PulseLogoMark } from './Controls'

export function OpeningSequence({onDone}:{onDone:()=>void}) {
  const [act,setAct]=useState(0)
  useEffect(()=>{
    let timer: ReturnType<typeof setInterval>
    timer=setInterval(()=>{
      setAct(v=>{
        if(v>=2){clearInterval(timer);window.setTimeout(onDone,0);return 2}
        return v+1
      })
    },1400)
    return()=>clearInterval(timer)
  },[onDone])
  return <div className="opening" onClick={onDone}><PulseLogoMark size={88}/><div className={act>=1?'show':''}><Disc3/><b>#1 WEEKLY ANTHEM</b></div><span>{act===0?'EMBLEM':'PULSE AUDIO'}</span></div>
}
export function ZenMode({track,onClose}:{track:string,onClose:()=>void}) {
  useEffect(()=>{const f=(e:KeyboardEvent)=>e.key.toLowerCase()==='z'&&onClose();window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[onClose])
  return <div className="zen"><button onClick={onClose}><X/></button><PulseLogoMark size={72}/><h1>{track}</h1><span>ZEN MODE · ESC / Z TO EXIT</span></div>
}
export function CommandPalette({open,onClose,onNav}:{open:boolean,onClose:()=>void,onNav:(v:'Deck'|'Library'|'Studio')=>void}) {
  if(!open)return null
  return <div className="palette-wrap" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="palette"><div><Search/><input autoFocus placeholder="Jump to..." onKeyDown={e=>e.key==='Escape'&&onClose()}/></div>{(['Deck','Smart Library','Studio'] as const).map((n,i)=><button key={n} onClick={()=>{onNav(i===1?'Library':n as 'Deck'|'Studio');onClose()}}><b>{i===0?'01':i===1?'02':'03'}</b><span>{n}</span></button>)}</div></div>
}
export function NightClock({onClose}:{onClose:()=>void}) {
  const [time,setTime]=useState(new Date())
  useEffect(()=>{
    const t=setInterval(()=>setTime(new Date()),1000)
    let wakeLock: WakeLockSentinel | undefined
    if('wakeLock' in navigator) void navigator.wakeLock.request('screen').then(lock=>{wakeLock=lock})
    return()=>{clearInterval(t);void wakeLock?.release()}
  },[])
  return <div className="night-clock" onClick={onClose}><Moon/><time>{time.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</time><span>{time.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'})}</span></div>
}
export function PinLock({onUnlock,onCancel}:{onUnlock:(pin:string)=>void,onCancel:()=>void}) {
  const [pin,setPin]=useState('')
  const add=(n:string)=>setPin(v=>{const next=(v+n).slice(0,4);if(next.length===4)setTimeout(()=>onUnlock(next),120);return next})
  return <div className="pin-lock"><button onClick={onCancel}>Cancel</button><PulseLogoMark size={64}/><h2>PULSE LOCK</h2><div className="pin-dots">{[0,1,2,3].map(i=><i key={i} className={pin.length>i?'filled':''}/>)}</div><div className="keypad">{['1','2','3','4','5','6','7','8','9','','0','⌫'].map((n,i)=><button key={i} disabled={!n} onClick={()=>n==='⌫'?setPin(v=>v.slice(0,-1)):add(n)}>{n}</button>)}</div></div>
}
