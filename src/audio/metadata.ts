import type { Track, LyricLine } from '../types/audio'

interface Id3Metadata { title?: string; artist?: string; album?: string; cover?: Blob }

function readSyncString(bytes: Uint8Array, start: number, length: number, encoding = 3) {
  const slice = bytes.slice(start, start + length)
  if (encoding === 1) {
    let text = ''
    for (let i = 2; i + 1 < slice.length; i += 2) text += String.fromCharCode((slice[i] << 8) | slice[i + 1])
    return text.replace(/\0/g, '')
  }
  if (encoding === 2) {
    let text = ''
    for (let i = 0; i + 1 < slice.length; i += 2) text += String.fromCharCode((slice[i] << 8) | slice[i + 1])
    return text.replace(/\0/g, '')
  }
  return new TextDecoder('utf-8').decode(slice).replace(/\0/g, '')
}
export async function parseId3(file: Blob): Promise<Id3Metadata> {
  const bytes = new Uint8Array(await file.slice(0, 12 * 1024 * 1024).arrayBuffer())
  if (new TextDecoder().decode(bytes.slice(0, 3)) !== 'ID3') return {}
  const size = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f)
  const limit = Math.min(bytes.length, size + 10)
  const result: Id3Metadata = {}
  for (let i = 10; i + 10 < limit;) {
    const id = String.fromCharCode(...bytes.slice(i, i + 4))
    const frameSize = (bytes[i + 4] << 24) | (bytes[i + 5] << 16) | (bytes[i + 6] << 8) | bytes[i + 7]
    if (frameSize <= 0 || i + 10 + frameSize > limit) break
    const encoding = bytes[i + 10]
    const payload = bytes.slice(i + 11, i + 10 + frameSize)
    if (id === 'TIT2') result.title = readSyncString(payload, 0, payload.length, encoding)
    if (id === 'TPE1') result.artist = readSyncString(payload, 0, payload.length, encoding)
    if (id === 'TALB') result.album = readSyncString(payload, 0, payload.length, encoding)
    if (id === 'APIC') {
      let mimeEnd = -1
      for (let j = 1; j < payload.length; j++) if (payload[j] === 0) { mimeEnd = j; break }
      const mime = new TextDecoder().decode(payload.slice(1, mimeEnd))
      let imageStart = mimeEnd + 2
      for (let j = imageStart; j < payload.length - 10; j++) if (payload[j] === 0) { imageStart = j + 1; break }
      const image = payload.slice(imageStart)
      if (image.length) result.cover = new Blob([image], { type: mime || 'image/jpeg' })
    }
    i += 10 + frameSize
  }
  return result
}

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
