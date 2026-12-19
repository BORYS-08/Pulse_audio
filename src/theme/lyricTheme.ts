import { SHADES } from '../constants/presets'

export const LYRIC_PALETTES = [
  { name:'Royal Amethyst', accent:'#8b5cf6', deep:'#170d2b', soft:'#ddd6fe' },
  { name:'Sapphire Rain', accent:'#38bdf8', deep:'#0a1c29', soft:'#bae6fd' },
  { name:'Kinetic Ember', accent:'#f97316', deep:'#2b1309', soft:'#fed7aa' },
  { name:'Velvet Rose', accent:'#ec4899', deep:'#2d0a1d', soft:'#fbcfe8' },
  { name:'Analog Amber', accent:'#f59e0b', deep:'#281805', soft:'#fde68a' },
  { name:'Ethereal Flow', accent:'#10b981', deep:'#061f18', soft:'#a7f3d0' },
]
export function paletteForShade(shade: string) {
  return SHADES[shade as keyof typeof SHADES] ?? SHADES.amethyst
}
export function lyricPalette(text: string, enabled: boolean, shade: string) {
  if (!enabled) return paletteForShade(shade)
  const s = text.toLowerCase()
  if (/rain|night|blue|cold|storm/.test(s)) return LYRIC_PALETTES[1]
  if (/fire|beat|rush|push|neon|drive/.test(s)) return LYRIC_PALETTES[2]
  if (/love|velvet|rose|heart/.test(s)) return LYRIC_PALETTES[3]
  if (/gold|amber|sun|morning/.test(s)) return LYRIC_PALETTES[4]
  if (/flow|sky|fade|horizon/.test(s)) return LYRIC_PALETTES[5]
  return paletteForShade(shade)
}
