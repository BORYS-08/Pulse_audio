import { COLOR_THEMES, hexToRgbStr, LYRIC_PALETTES, SIGNATURE_PURPLE_WORDS } from '../constants/presets';

export interface LyricLine {
  time: number;
  text: string;
}

export interface LyricTheme {
  id: string;
  name: string;
  label: string;
  accent: string;
  soft: string;
  deep: string;
  rgb: string;
  isReactive: boolean;
}

export function getBaseColorTheme(shadeKey: string, customHex = '#8b5cf6') {
  if (shadeKey === 'custom') {
    const safeHex = /^#[0-9a-fA-F]{6}$/.test(customHex) ? customHex : '#8b5cf6';
    return {
      id: 'custom',
      name: 'Custom Signature',
      accent: safeHex,
      soft: '#f4f4f5',
      deep: '#121218',
      rgb: hexToRgbStr(safeHex),
    };
  }
  return COLOR_THEMES[shadeKey as keyof typeof COLOR_THEMES] || COLOR_THEMES.amethyst;
}

export function getLineMoodPalette(lineText: string, baseShadeKey: string, customHex = '#8b5cf6'): LyricTheme {
  const base = getBaseColorTheme(baseShadeKey, customHex);
  const clean = (lineText || '').toLowerCase();
  if (!clean) {
    return { ...base, label: base.name, isReactive: false };
  }

  let purpleHits = 0;
  for (let i = 0; i < SIGNATURE_PURPLE_WORDS.length; i++) {
    if (clean.includes(SIGNATURE_PURPLE_WORDS[i])) purpleHits += 2.2;
  }

  let bestKey: keyof typeof LYRIC_PALETTES | null = null;
  let bestVal = 0;
  const paletteKeys = Object.keys(LYRIC_PALETTES);
  for (let p = 0; p < paletteKeys.length; p++) {
    const k = paletteKeys[p] as keyof typeof LYRIC_PALETTES;
    let s = 0;
    const words = LYRIC_PALETTES[k].words;
    for (let i = 0; i < words.length; i++) {
      if (clean.includes(words[i])) s += 3;
    }
    if (s > bestVal) {
      bestVal = s;
      bestKey = k;
    }
  }

  if (purpleHits > 0 && purpleHits >= bestVal) {
    return { ...base, label: base.name, isReactive: false };
  }

  if (bestKey && bestVal >= 3) {
    const pal = LYRIC_PALETTES[bestKey];
    return {
      id: pal.id,
      name: pal.label,
      label: pal.label,
      accent: pal.accent,
      soft: pal.soft,
      deep: pal.deep,
      rgb: pal.rgb,
      isReactive: true,
    };
  }

  return { ...base, label: base.name, isReactive: false };
}

export function resolveLyricTheme(
  baseShadeKey: string,
  lyricReactive: boolean,
  currentLineText: string,
  fullLyrics: LyricLine[] = [],
  isActiveLine = true,
  customHex = '#8b5cf6'
): LyricTheme {
  const base = getBaseColorTheme(baseShadeKey, customHex);
  if (!lyricReactive) {
    return { ...base, label: base.name, isReactive: false };
  }

  if (isActiveLine && currentLineText) {
    const linePal = getLineMoodPalette(currentLineText, baseShadeKey, customHex);
    if (linePal.isReactive) return linePal;
    const clean = currentLineText.toLowerCase();
    if (SIGNATURE_PURPLE_WORDS.some((w) => clean.includes(w))) {
      return { ...base, label: base.name, isReactive: false };
    }
  }

  const joined = (fullLyrics || []).map((l) => l.text).join(' ').toLowerCase();
  if (SIGNATURE_PURPLE_WORDS.some((w) => joined.includes(w))) {
    return { ...base, label: base.name, isReactive: false };
  }

  let bestKey: keyof typeof LYRIC_PALETTES | null = null;
  let bestVal = 0;
  for (const k of Object.keys(LYRIC_PALETTES) as Array<keyof typeof LYRIC_PALETTES>) {
    let s = 0;
    const words = LYRIC_PALETTES[k].words;
    for (let i = 0; i < words.length; i++) {
      if (joined.includes(words[i])) s += 1;
    }
    if (s > bestVal) {
      bestVal = s;
      bestKey = k;
    }
  }

  if (bestKey && bestVal >= 2) {
    const pal = LYRIC_PALETTES[bestKey];
    return {
      id: pal.id,
      name: pal.label,
      label: pal.label,
      accent: pal.accent,
      soft: pal.soft,
      deep: pal.deep,
      rgb: pal.rgb,
      isReactive: true,
    };
  }

  return { ...base, label: base.name, isReactive: false };
}
