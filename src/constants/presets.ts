export const COLOR_THEMES = {
  amethyst: { id: 'amethyst', name: 'Royal Amethyst', accent: '#8b5cf6', soft: '#ddd6fe', deep: '#170d2b', rgb: '139, 92, 246' },
  plum: { id: 'plum', name: 'Velvet Plum', accent: '#9333ea', soft: '#e9d5ff', deep: '#1b0a2c', rgb: '147, 51, 234' },
  obsidian: { id: 'obsidian', name: 'Obsidian Violet', accent: '#7c3aed', soft: '#c4b5fd', deep: '#120a24', rgb: '124, 58, 237' },
  orchid: { id: 'orchid', name: 'Midnight Orchid', accent: '#c026d3', soft: '#f5d0fe', deep: '#210926', rgb: '192, 38, 211' },
  indigo: { id: 'indigo', name: 'Ultraviolet Dusk', accent: '#6366f1', soft: '#c7d2fe', deep: '#0d0f29', rgb: '99, 102, 241' },
  sapphire: { id: 'sapphire', name: 'Sapphire Ice', accent: '#38bdf8', soft: '#bae6fd', deep: '#071c2b', rgb: '56, 189, 248' },
  emerald: { id: 'emerald', name: 'Emerald Noir', accent: '#10b981', soft: '#a7f3d0', deep: '#052018', rgb: '16, 185, 129' },
  amber: { id: 'amber', name: 'Champagne Gold', accent: '#f59e0b', soft: '#fde68a', deep: '#241804', rgb: '245, 158, 11' },
  ember: { id: 'ember', name: 'Kinetic Ember', accent: '#f97316', soft: '#fed7aa', deep: '#241005', rgb: '249, 115, 22' },
  rose: { id: 'rose', name: 'Velvet Rose', accent: '#ec4899', soft: '#fbcfe8', deep: '#260819', rgb: '236, 72, 153' },
  crimson: { id: 'crimson', name: 'Crimson Silk', accent: '#ef4444', soft: '#fecaca', deep: '#260909', rgb: '239, 68, 68' },
  platinum: { id: 'platinum', name: 'Arctic Platinum', accent: '#e4e4e7', soft: '#ffffff', deep: '#18181b', rgb: '228, 228, 231' },
};

export const COLOR_THEME_ORDER = Object.keys(COLOR_THEMES) as Array<keyof typeof COLOR_THEMES>;

export function hexToRgbStr(hex: string) {
  const clean = String(hex || '#8b5cf6').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return '139, 92, 246';
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

export function hslToHex(h: number, s = 82, l = 60) {
  const sN = s / 100;
  const lN = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sN * Math.min(lN, 1 - lN);
  const f = (n: number) => lN - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

export const SPECTRUM_PALETTES = [
  { id: 'dual', label: 'Dual Blend', stops: null },
  { id: 'prism', label: 'Full Prism', stops: ['#8b5cf6', '#38bdf8', '#10b981', '#f59e0b', '#ec4899'] },
  { id: 'aurora', label: 'Aurora', stops: ['#6366f1', '#38bdf8', '#10b981'] },
  { id: 'ember', label: 'Sunset Ember', stops: ['#ec4899', '#f97316', '#f59e0b'] },
  { id: 'theme', label: 'Single Accent', stops: null },
];

export const LYRIC_PALETTES = {
  sapphire: {
    id: 'sapphire',
    label: 'Sapphire Rain',
    accent: '#38bdf8',
    soft: '#bae6fd',
    deep: '#071c2b',
    rgb: '56, 189, 248',
    words: ['rain', 'water', 'ocean', 'blue', 'cold', 'sky', 'tears', 'river', 'storm', 'drift', 'ice', 'mist'],
  },
  ember: {
    id: 'ember',
    label: 'Kinetic Ember',
    accent: '#f97316',
    soft: '#fed7aa',
    deep: '#241005',
    rgb: '249, 115, 22',
    words: ['fire', 'burn', 'flame', 'speed', 'pulse', 'run', 'ignite', 'thunder', 'drive', 'fast', 'heat', 'spark', 'electric', 'rush'],
  },
  rose: {
    id: 'rose',
    label: 'Velvet Rose',
    accent: '#ec4899',
    soft: '#fbcfe8',
    deep: '#260819',
    rgb: '236, 72, 153',
    words: ['heart', 'love', 'velvet', 'touch', 'kiss', 'rose', 'dream', 'stay', 'close', 'skin', 'bloom', 'glow', 'neon', 'pink'],
  },
  amber: {
    id: 'amber',
    label: 'Analog Amber',
    accent: '#f59e0b',
    soft: '#fde68a',
    deep: '#241804',
    rgb: '245, 158, 11',
    words: ['gold', 'sun', 'horizon', 'warm', 'light', 'vinyl', 'tape', 'amber', 'dawn', 'city', 'street', 'lamp', 'memory', 'static'],
  },
  emerald: {
    id: 'emerald',
    label: 'Ethereal Flow',
    accent: '#10b981',
    soft: '#a7f3d0',
    deep: '#052018',
    rgb: '16, 185, 129',
    words: ['breathe', 'calm', 'still', 'focus', 'space', 'float', 'forest', 'quiet', 'peace', 'green', 'signal', 'clear', 'zen', 'echo'],
  },
};

export const SIGNATURE_PURPLE_WORDS = [
  'midnight',
  'violet',
  'purple',
  'amethyst',
  'shadow',
  'indigo',
  'night',
  'glass',
  'moon',
];

export const EQ_BANDS: Array<{ freq: number; label: string; type: BiquadFilterType }> = [
  { freq: 60, label: '60Hz', type: 'lowshelf' },
  { freq: 230, label: '230Hz', type: 'peaking' },
  { freq: 910, label: '910Hz', type: 'peaking' },
  { freq: 3600, label: '3.6k', type: 'peaking' },
  { freq: 14000, label: '14k', type: 'highshelf' },
];

export const EQ_PRESETS = {
  flat: { label: 'Flat', values: [0, 0, 0, 0, 0] },
  subBass: { label: 'Sub Bass', values: [6.5, 3.0, -0.5, 1.5, 2.5] },
  vocalAir: { label: 'Vocal Air', values: [-1.0, 0.5, 2.5, 4.5, 4.0] },
  midnight: { label: 'Midnight', values: [4.5, 2.0, -1.5, -1.0, 1.5] },
  vStudio: { label: 'V-Studio', values: [4.0, 1.0, -2.0, 2.5, 4.5] },
};

export const VIBE_MODES = [
  { id: 'studio', label: 'Studio', desc: 'Clean reference sound' },
  { id: 'twoAm', label: '2 AM', desc: 'Slowed hall + rain' },
  { id: 'beast', label: 'Beast', desc: 'Deep 55Hz bass punch' },
  { id: 'focus', label: 'Focus', desc: 'Warm + 40Hz calm' },
];

export const STUDIO_FX_PRESETS = [
  {
    id: 'fx-concert',
    label: 'Concert Hall',
    patch: { reverbEnabled: true, reverbWet: 0.52, chorusEnabled: true, echoEnabled: false, lofiEnabled: false },
  },
  {
    id: 'fx-echo',
    label: 'Echo Chamber',
    patch: { echoEnabled: true, echoTime: 0.34, echoFeedback: 0.42, echoWet: 0.4, reverbEnabled: true, reverbWet: 0.25 },
  },
  {
    id: 'fx-rainy',
    label: 'Stormy Night',
    patch: { slowedReverb: true, tapeSpeed: 0.88, reverbEnabled: true, reverbWet: 0.44, rainGain: 0.45, thunderGain: 0.35 },
  },
  {
    id: 'fx-lofi',
    label: 'Lo-Fi Tape',
    patch: { lofiEnabled: true, vinylGain: 0.42, reverbEnabled: true, reverbWet: 0.24, echoEnabled: false },
  },
  {
    id: 'fx-ocean',
    label: 'Coastal Breeze',
    patch: { oceanGain: 0.46, windGain: 0.26, chorusEnabled: true, reverbEnabled: true, reverbWet: 0.3 },
  },
  {
    id: 'fx-club8d',
    label: '8D Club',
    patch: { spatial8d: true, spatialSpeed: 0.2, subExciter: true, subDrive: 0.62, chorusEnabled: true },
  },
];

export const DEVICE_PROFILES = {
  iem: { id: 'iem', label: 'USB-C IEM', hpf: 20, eq: [0, 0, 0, 0, 0], btOffset: 0 },
  speakers: { id: 'speakers', label: 'Dual Speakers', hpf: 75, eq: [1.5, 0.5, 1.5, 3.0, 2.0], btOffset: 0 },
  laptop: { id: 'laptop', label: 'Laptop Studio', hpf: 30, eq: [1.0, 0, 0.5, 1.5, 1.5], btOffset: 0 },
  bluetooth: { id: 'bluetooth', label: 'BT LDAC / LHDC', hpf: 24, eq: [1.5, 0.5, 0, 1.0, 2.0], btOffset: 120 },
};

export const DEFAULT_PREFS = {
  purpleShade: 'amethyst',
  customAccentHex: '#8b5cf6',
  customSecondaryHex: '#38bdf8',
  customHue: 262,
  customSat: 84,
  customLight: 64,
  customSecHue: 199,
  spectrumPalette: 'dual',
  rigPreset: 'flagship',
  ownerDiagnostics: false,
  lyricReactive: true,
  pureOled: true,
  auraIntensity: 0.72,
  rpm: 33.3,
  spectrumFps: 60,
  bootOpening: true,
  haptics: true,
  mediaSession: true,
  deviceProfile: 'iem',
  hpfHz: 20,
  balance: 0,
  crossfadeSec: 2.5,
  limiterCeiling: -1.0,
  autoLevel: true,
  btLyricsOffsetMs: 0,
  powerTier: 'auto',
  sleepWindDown: true,
  vaultCapGb: 10,
  autoId3: true,
  autoLrclib: true,
  pinCode: '',
  pinHash: '',
  pinSalt: '',
  passphraseHash: '',
  passphraseSalt: '',
  recoveryKeyHash: '',
  recoveryKeySalt: '',
  rigFingerprint: '',
  ownerCallsign: '',
  scorchedEarth: false,
  integritySeal: '',
  biometricCredId: '',
  autoLockMinutes: 5,
  requireAuthGate: true,
  ownerName: '',
  ownerEmail: '',
  googleClientId: '',
  driveFolderName: 'PULSEAUDIO_LIBRARY',
  driveStrictFolder: true,
  originChecklist: [false, false, false],
};

export const DEFAULT_DSP = {
  vibe: 'studio',
  eq: [0, 0, 0, 0, 0],
  subExciter: false,
  subDrive: 0.45,
  vocalStripper: false,
  spatial8d: false,
  spatialSpeed: 0.18,
  reverbEnabled: false,
  reverbWet: 0.42,
  slowedReverb: false,
  tapeSpeed: 0.86,
  echoEnabled: false,
  echoTime: 0.32,
  echoFeedback: 0.38,
  echoWet: 0.36,
  lofiEnabled: false,
  chorusEnabled: false,
  rainGain: 0,
  thunderGain: 0,
  oceanGain: 0,
  windGain: 0,
  vinylGain: 0,
  brownGain: 0,
  gammaGain: 0,
};

export const DEMO_TRACK_SEEDS = [
  {
    id: 'demo-midnight-drive',
    title: 'Midnight Drive',
    artist: 'PULSE Sessions',
    album: 'Royal Amethyst Tape',
    bpm: 108,
    musicalKey: 'A Minor',
    mood: 'Late Night',
    energy: 64,
    artType: 'rings',
    source: 'demo',
    duration: 28,
    rootHz: 220,
    chord: [220, 261.63, 329.63, 392.0],
    tempoPulse: 1.8,
    autoPins: [
      { label: 'Intro', time: 1.5 },
      { label: 'Beat Drop', time: 9.2 },
      { label: 'Peak Chorus', time: 17.5 },
    ],
    lyrics: [
      { time: 0.0, text: 'Midnight highway under violet glass' },
      { time: 4.5, text: 'Cold blue rain reflects the silent sky' },
      { time: 9.0, text: 'Pulse ignites the engine through the fire' },
      { time: 13.5, text: 'Velvet neon heart begins to glow' },
      { time: 18.0, text: 'Breathe still in quiet emerald space' },
      { time: 22.5, text: 'Golden warm horizon lights the dawn' },
    ],
  },
  {
    id: 'demo-obsidian-rain',
    title: 'Obsidian Rain',
    artist: 'Nocturne Lab',
    album: 'Monolith 24-Bit',
    bpm: 88,
    musicalKey: 'D Minor',
    mood: 'Deep Focus',
    energy: 46,
    artType: 'waves',
    source: 'demo',
    duration: 28,
    rootHz: 146.83,
    chord: [146.83, 174.61, 220.0, 261.63],
    tempoPulse: 1.46,
    autoPins: [
      { label: 'Intro', time: 1.2 },
      { label: 'Beat Drop', time: 8.6 },
      { label: 'Peak Chorus', time: 16.8 },
    ],
    lyrics: [
      { time: 0.0, text: 'Violet shadow drifts beneath the moon' },
      { time: 5.0, text: 'Ocean storm and cold rain on the river' },
      { time: 10.0, text: 'Quiet forest breathe into clear space' },
      { time: 15.0, text: 'Warm amber vinyl spinning in the lamp light' },
      { time: 20.5, text: 'Velvet dream stays close inside the glow' },
    ],
  },
  {
    id: 'demo-velvet-pulse',
    title: 'Velvet Pulse',
    artist: 'Kinetix 808',
    album: 'Subharmonic Press',
    bpm: 126,
    musicalKey: 'F# Minor',
    mood: 'High Energy',
    energy: 86,
    artType: 'prism',
    source: 'demo',
    duration: 28,
    rootHz: 185.0,
    chord: [185.0, 220.0, 277.18, 329.63],
    tempoPulse: 2.1,
    autoPins: [
      { label: 'Intro', time: 1.0 },
      { label: 'Beat Drop', time: 7.4 },
      { label: 'Peak Chorus', time: 15.2 },
    ],
    lyrics: [
      { time: 0.0, text: 'Amethyst voltage waking up the night' },
      { time: 4.5, text: 'Thunder spark and electric fire rush' },
      { time: 9.2, text: 'Velvet rose and neon heartbeat bloom' },
      { time: 14.0, text: 'Run fast ignite the pulse through heat' },
      { time: 19.0, text: 'Cold mist and silver rain across the sky' },
      { time: 23.5, text: 'Golden city horizon burning bright' },
    ],
  },
  {
    id: 'demo-neon-horizon',
    title: 'Neon Horizon',
    artist: 'Analog Drift',
    album: 'Tape Saturation Vol. 1',
    bpm: 98,
    musicalKey: 'C Major',
    mood: 'Late Night',
    energy: 58,
    artType: 'grid',
    source: 'demo',
    duration: 28,
    rootHz: 130.81,
    chord: [130.81, 164.81, 196.0, 246.94],
    tempoPulse: 1.63,
    autoPins: [
      { label: 'Intro', time: 1.8 },
      { label: 'Beat Drop', time: 9.6 },
      { label: 'Peak Chorus', time: 18.2 },
    ],
    lyrics: [
      { time: 0.0, text: 'Indigo midnight through the violet glass' },
      { time: 5.0, text: 'Warm tape memory along the golden street' },
      { time: 10.2, text: 'Breathe calm and float in crystal echo' },
      { time: 15.5, text: 'Velvet touch and pink glow in the dream' },
      { time: 21.0, text: 'Electric speed and spark beneath the sun' },
    ],
  },
];

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function formatBytes(bytes: number) {
  if (!bytes || bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function makeSeedWaveform(seedStr: string, len = 52) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bars = [];
  for (let i = 0; i < len; i++) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    const n = (Math.abs(h) % 1000) / 1000;
    const env = Math.sin((i / (len - 1)) * Math.PI);
    bars.push(clamp(0.2 + env * 0.45 + n * 0.35, 0.16, 0.98));
  }
  return bars;
}
