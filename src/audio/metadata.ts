import type { Track, LyricLine } from '../types/audio'

export function parseSimpleId3Name(file: File) {
  return file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g,' ').trim()
}
export async function fetchLyrics(track: Track): Promise<LyricLine[]> {
  try {
    const params=new URLSearchParams({artist_name:track.artist,track_name:track.title,duration:String(Math.round(track.duration))})
    const res=await fetch(`https://lrclib.net/api/get?${params}`)
    if(!res.ok) return track.lyrics
    const data=await res.json()
    if(!data.syncedLyrics) return track.lyrics
    return data.syncedLyrics.split('\n').map((line:string)=>{
      const match=line.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/)
      return match ? {time:Number(match[1])*60+Number(match[2]),text:match[3]} : null
    }).filter(Boolean) as LyricLine[]
  } catch { return track.lyrics }
}
