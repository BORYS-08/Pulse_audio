export interface LyricLine { time: number; text: string }
export type SmartMood = 'All Vibes' | 'Late Night' | 'High Energy' | 'Deep Focus'
export interface Track {
  id: string
  title: string
  artist: string
  album: string
  duration: number
  bpm: number
  key: string
  mood: SmartMood
  energy: number
  local: boolean
  coverUrl?: string
  coverColor?: string
  blob?: Blob
  waveform: number[]
  lyrics: LyricLine[]
  autoPins: AutoPin[]
  fileSize?: number
  source?: 'demo' | 'import'
}
export interface AutoPin { type: 'Intro' | 'Beat Drop' | 'Peak Chorus'; time: number }
export interface Prefs {
  shade: string
  lyricTheme: boolean
  oled: boolean
  aura: number
  haptics: boolean
  crossfade: number
  hpf: number
  masterGain: number
  limiter: number
  balance: number
  rpm: number
  fps: number
  bootOpening: boolean
  powerGuard: 'Auto' | 'Full' | 'Eco' | 'Saver'
  pin: string
}
export interface DSPState { sub: number; orbit: number; slowed: number; reverb: number; rain: number; crackle: number; brown: number; gamma: number; eq: number[] }
export interface Playlist { id: string; name: string; trackIds: string[] }
