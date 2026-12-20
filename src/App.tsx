// @ts-nocheck
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
  Settings,
  Search,
  Sparkles,
  Sliders,
  Disc,
  Music,
  ListMusic,
  Pin,
  Upload,
  Trash2,
  Plus,
  X,
  Check,
  ChevronUp,
  ChevronDown,
  Command,
  Maximize2,
  Minimize2,
  Moon,
  Lock,
  Unlock,
  Download,
  RotateCcw,
  Zap,
  Activity,
  Waves,
  Shield,
  Cpu,
  Battery,
  Headphones,
  Clock,
  Copy,
} from 'lucide-react';

// ============================================================================
// 1. CONSTANTS, SIGNATURE PURPLE SHADES, LYRIC PALETTES & PRESETS
// ============================================================================

const PURPLE_SHADES = {
  amethyst: {
    id: 'amethyst',
    name: 'Royal Amethyst',
    accent: '#8b5cf6',
    soft: '#ddd6fe',
    deep: '#170d2b',
    rgb: '139, 92, 246',
  },
  plum: {
    id: 'plum',
    name: 'Velvet Plum',
    accent: '#9333ea',
    soft: '#e9d5ff',
    deep: '#1b0a2c',
    rgb: '147, 51, 234',
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Violet',
    accent: '#7c3aed',
    soft: '#c4b5fd',
    deep: '#120a24',
    rgb: '124, 58, 237',
  },
  orchid: {
    id: 'orchid',
    name: 'Midnight Orchid',
    accent: '#c026d3',
    soft: '#f5d0fe',
    deep: '#210926',
    rgb: '192, 38, 211',
  },
  indigo: {
    id: 'indigo',
    name: 'Ultraviolet Dusk',
    accent: '#6366f1',
    soft: '#c7d2fe',
    deep: '#0d0f29',
    rgb: '99, 102, 241',
  },
};

const PURPLE_SHADE_ORDER = ['amethyst', 'plum', 'obsidian', 'orchid', 'indigo'];

const LYRIC_PALETTES = {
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

const SIGNATURE_PURPLE_WORDS = [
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

const EQ_BANDS = [
  { freq: 60, label: '60Hz', type: 'lowshelf' },
  { freq: 230, label: '230Hz', type: 'peaking' },
  { freq: 910, label: '910Hz', type: 'peaking' },
  { freq: 3600, label: '3.6k', type: 'peaking' },
  { freq: 14000, label: '14k', type: 'highshelf' },
];

const EQ_PRESETS = {
  flat: { label: 'Flat', values: [0, 0, 0, 0, 0] },
  subBass: { label: 'Sub Bass', values: [6.5, 3.0, -0.5, 1.5, 2.5] },
  vocalAir: { label: 'Vocal Air', values: [-1.0, 0.5, 2.5, 4.5, 4.0] },
  midnight: { label: 'Midnight', values: [4.5, 2.0, -1.5, -1.0, 1.5] },
  vStudio: { label: 'V-Studio', values: [4.0, 1.0, -2.0, 2.5, 4.5] },
};

const VIBE_MODES = [
  { id: 'studio', label: 'Studio', desc: 'Reference linear curve' },
  { id: 'twoAm', label: '2 AM', desc: 'Slowed hall + rain' },
  { id: 'beast', label: 'Beast', desc: '55Hz sub punch' },
  { id: 'focus', label: 'Focus', desc: 'Warm + 40Hz gamma' },
];

const DEVICE_PROFILES = {
  iem: { id: 'iem', label: 'USB-C IEM', hpf: 20, eq: [0, 0, 0, 0, 0], btOffset: 0 },
  speakers: { id: 'speakers', label: 'Dual Speakers', hpf: 75, eq: [1.5, 0.5, 1.5, 3.0, 2.0], btOffset: 0 },
  laptop: { id: 'laptop', label: 'Laptop Studio', hpf: 30, eq: [1.0, 0, 0.5, 1.5, 1.5], btOffset: 0 },
  bluetooth: { id: 'bluetooth', label: 'BT LDAC / LHDC', hpf: 24, eq: [1.5, 0.5, 0, 1.0, 2.0], btOffset: 120 },
};

const DEFAULT_PREFS = {
  purpleShade: 'amethyst',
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
  biometricCredId: '',
  autoLockMinutes: 5,
  originChecklist: [false, false, false],
};

const DEFAULT_DSP = {
  vibe: 'studio',
  eq: [0, 0, 0, 0, 0],
  subExciter: false,
  subDrive: 0.45,
  vocalStripper: false,
  spatial8d: false,
  spatialSpeed: 0.18,
  slowedReverb: false,
  tapeSpeed: 0.86,
  reverbWet: 0.42,
  rainGain: 0,
  vinylGain: 0,
  brownGain: 0,
  gammaGain: 0,
};

const DEMO_TRACK_SEEDS = [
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

// ============================================================================
// 2. SAFE STORAGE, CRYPTO SECURITY, BIOMETRICS & LYRIC-REACTIVE THEME ENGINE
// ============================================================================

const STORAGE_KEYS = {
  prefs: 'pulse_audio_prefs_v2',
  dsp: 'pulse_audio_dsp_v2',
  pinned: 'pulse_audio_pinned_v2',
  playlists: 'pulse_audio_playlists_v2',
  history: 'pulse_audio_history_v2',
  lockout: 'pulse_audio_lockout_v2',
};

function safeReadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

function generateRandomHex(byteLen = 16) {
  try {
    const arr = new Uint8Array(byteLen);
    window.crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    let out = '';
    for (let i = 0; i < byteLen * 2; i++) {
      out += Math.floor(Math.random() * 16).toString(16);
    }
    return out;
  }
}

async function hashPinSalted(pin, salt) {
  const input = `PULSE_AUDIO_V2:${salt}:${pin}`;
  try {
    if (window.crypto?.subtle) {
      const data = new TextEncoder().encode(input);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback for non-secure preview origins
  }
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function bufToBase64Url(buf) {
  const bytes = new Uint8Array(buf);
  let str = '';
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUint8Array(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function checkPlatformBiometrics() {
  try {
    if (typeof window === 'undefined' || !window.PublicKeyCredential) return false;
    if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function') return false;
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

async function registerHardwareBiometric() {
  if (!window.PublicKeyCredential || !navigator.credentials?.create) {
    throw new Error('Requires HTTPS on a biometric-capable device');
  }
  const challenge = new Uint8Array(32);
  window.crypto.getRandomValues(challenge);
  const userId = new Uint8Array(16);
  window.crypto.getRandomValues(userId);
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: { name: 'PULSE AUDIO Private Rig', id: window.location.hostname || undefined },
      user: {
        id: userId,
        name: 'owner@pulseaudio.local',
        displayName: 'PULSE AUDIO Owner',
      },
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' },
        { alg: -257, type: 'public-key' },
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'preferred',
      },
      timeout: 45000,
    },
  });
  if (!cred?.rawId) throw new Error('Enrollment cancelled');
  return bufToBase64Url(cred.rawId);
}

async function verifyHardwareBiometric(credId) {
  if (!credId || !window.PublicKeyCredential || !navigator.credentials?.get) {
    throw new Error('Biometric verification unavailable');
  }
  const challenge = new Uint8Array(32);
  window.crypto.getRandomValues(challenge);
  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge,
      rpId: window.location.hostname || undefined,
      allowCredentials: [{ id: base64UrlToUint8Array(credId), type: 'public-key' }],
      userVerification: 'required',
      timeout: 45000,
    },
  });
  return Boolean(assertion);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function makeSeedWaveform(seedStr, len = 52) {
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

function getLineMoodPalette(lineText, baseShadeKey) {
  const base = PURPLE_SHADES[baseShadeKey] || PURPLE_SHADES.amethyst;
  const clean = (lineText || '').toLowerCase();
  if (!clean) {
    return { ...base, label: base.name, isReactive: false };
  }

  let purpleHits = 0;
  for (let i = 0; i < SIGNATURE_PURPLE_WORDS.length; i++) {
    if (clean.includes(SIGNATURE_PURPLE_WORDS[i])) purpleHits += 2.2;
  }

  let bestKey = null;
  let bestVal = 0;
  const paletteKeys = Object.keys(LYRIC_PALETTES);
  for (let p = 0; p < paletteKeys.length; p++) {
    const k = paletteKeys[p];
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

function resolveLyricTheme(baseShadeKey, lyricReactive, currentLineText, fullLyrics = [], isActiveLine = true) {
  const base = PURPLE_SHADES[baseShadeKey] || PURPLE_SHADES.amethyst;
  if (!lyricReactive) {
    return { ...base, label: base.name, isReactive: false };
  }

  if (isActiveLine && currentLineText) {
    const linePal = getLineMoodPalette(currentLineText, baseShadeKey);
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

  let bestKey = null;
  let bestVal = 0;
  Object.keys(LYRIC_PALETTES).forEach((k) => {
    let s = 0;
    const words = LYRIC_PALETTES[k].words;
    for (let i = 0; i < words.length; i++) {
      if (joined.includes(words[i])) s += 1;
    }
    if (s > bestVal) {
      bestVal = s;
      bestKey = k;
    }
  });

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

// ============================================================================
// 3. SPLIT INDEXEDDB OFFLINE VAULT (tracks_meta + tracks_blobs)
// ============================================================================

const DB_NAME = 'PulseAudioVaultDB';
const DB_VERSION = 1;

function openVaultDb() {
  return new Promise((resolve, reject) => {
    try {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('tracks_meta')) {
          db.createObjectStore('tracks_meta', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('tracks_blobs')) {
          db.createObjectStore('tracks_blobs', { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

async function vaultPutTrack(meta, blob) {
  try {
    const db = await openVaultDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(['tracks_meta', 'tracks_blobs'], 'readwrite');
      tx.objectStore('tracks_meta').put(meta);
      if (blob) tx.objectStore('tracks_blobs').put({ id: meta.id, blob });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful memory fallback
  }
}

async function vaultUpdateMeta(meta) {
  try {
    const db = await openVaultDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(['tracks_meta'], 'readwrite');
      tx.objectStore('tracks_meta').put(meta);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

async function vaultGetAllMeta() {
  try {
    const db = await openVaultDb();
    const list = await new Promise((resolve, reject) => {
      const tx = db.transaction(['tracks_meta'], 'readonly');
      const req = tx.objectStore('tracks_meta').getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return list;
  } catch {
    return [];
  }
}

async function vaultGetBlob(id) {
  try {
    const db = await openVaultDb();
    const row = await new Promise((resolve, reject) => {
      const tx = db.transaction(['tracks_blobs'], 'readonly');
      const req = tx.objectStore('tracks_blobs').get(id);
      req.onsuccess = () => resolve(req.result?.blob || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return row;
  } catch {
    return null;
  }
}

async function vaultDeleteTrack(id) {
  try {
    const db = await openVaultDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(['tracks_meta', 'tracks_blobs'], 'readwrite');
      tx.objectStore('tracks_meta').delete(id);
      tx.objectStore('tracks_blobs').delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

async function vaultClearAll() {
  try {
    const db = await openVaultDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(['tracks_meta', 'tracks_blobs'], 'readwrite');
      tx.objectStore('tracks_meta').clear();
      tx.objectStore('tracks_blobs').clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

// ============================================================================
// 4. PROCEDURAL DEMO SYNTH, ID3v2 PARSER, LRCLIB & REAL PCM ANALYZER
// ============================================================================

function generateDemoWavBlob(seed) {
  const sr = 22050;
  const dur = seed.duration || 28;
  const numSamples = Math.floor(sr * dur);
  const buffer = new ArrayBuffer(44 + numSamples * 4);
  const view = new DataView(buffer);

  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 4, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 4, true);

  const chord = seed.chord || [220, 261.63, 329.63, 392];
  const root = seed.rootHz || 110;
  const beatHz = (seed.bpm || 108) / 60;
  const beatDur = 1 / beatHz;

  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    const t = i / sr;
    const barPos = (t * beatHz) % 4;
    const beatPhase = (t % beatDur) / beatDur;
    const envFade = Math.min(1, t / 0.8) * Math.min(1, (dur - t) / 1.2);

    let kick = 0;
    if (barPos < 0.45 || (barPos >= 2 && barPos < 2.45)) {
      const kEnv = Math.exp(-beatPhase * 12);
      const kFreq = 46 + 95 * Math.exp(-beatPhase * 22);
      kick = Math.sin(2 * Math.PI * kFreq * beatPhase * beatDur) * kEnv * 0.44;
    }

    const chordShift = Math.floor(t / 7) % 2 === 0 ? 1 : 0.8909;
    let padL = 0;
    let padR = 0;
    for (let c = 0; c < chord.length; c++) {
      const f = chord[c] * chordShift;
      padL += Math.sin(2 * Math.PI * f * t + c * 0.4) * 0.08;
      padR += Math.sin(2 * Math.PI * (f * 1.004) * t + c * 0.9) * 0.08;
    }

    const step = Math.floor(t * beatHz * 2);
    const stepPhase = (t * beatHz * 2) % 1;
    const arpFreq = chord[step % chord.length] * 2 * chordShift;
    const arpEnv = Math.exp(-stepPhase * 7.5);
    const arp = Math.sin(2 * Math.PI * arpFreq * t) * arpEnv * (t > 7 ? 0.16 : 0.07);

    const bass =
      Math.sin(2 * Math.PI * (root * 0.5 * chordShift) * t) *
      0.24 *
      (0.7 + 0.3 * Math.sin(2 * Math.PI * beatHz * 0.5 * t));

    const l = clamp((kick + padL + arp * 0.85 + bass) * envFade, -0.95, 0.95);
    const r = clamp((kick + padR + arp * 1.15 + bass) * envFade, -0.95, 0.95);

    view.setInt16(off, Math.round(l * 32767), true);
    view.setInt16(off + 2, Math.round(r * 32767), true);
    off += 4;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function createHallImpulse(ctx, seconds = 3.0, decay = 2.6) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const n = Math.random() * 2 - 1;
      lp = lp * 0.72 + n * 0.28;
      const env = Math.pow(1 - i / len, decay);
      data[i] = lp * env;
    }
  }
  return buf;
}

function makeSoftClipCurve(amount = 0.45) {
  const n = 2048;
  const curve = new Float32Array(n);
  const k = 1 + amount * 16;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh(x * k) / Math.tanh(k);
  }
  return curve;
}

async function parseID3v2(file) {
  const result = { title: '', artist: '', album: '', coverBlob: null };
  try {
    const slice = await file.slice(0, 512 * 1024).arrayBuffer();
    const bytes = new Uint8Array(slice);
    if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) {
      return result;
    }
    const ver = bytes[3];
    const tagSize =
      ((bytes[6] & 0x7f) << 21) |
      ((bytes[7] & 0x7f) << 14) |
      ((bytes[8] & 0x7f) << 7) |
      (bytes[9] & 0x7f);
    const limit = Math.min(bytes.length, 10 + tagSize);
    let pos = 10;

    const decodeText = (arr, enc) => {
      try {
        if (enc === 1 || enc === 2) {
          return new TextDecoder(enc === 1 ? 'utf-16' : 'utf-16be').decode(arr).replace(/\0/g, '').trim();
        }
        return new TextDecoder('utf-8').decode(arr).replace(/\0/g, '').trim();
      } catch {
        return '';
      }
    };

    while (pos + 10 < limit) {
      const id = String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);
      if (!/^[A-Z0-9]{4}$/.test(id)) break;
      const size =
        ver === 4
          ? ((bytes[pos + 4] & 0x7f) << 21) |
            ((bytes[pos + 5] & 0x7f) << 14) |
            ((bytes[pos + 6] & 0x7f) << 7) |
            (bytes[pos + 7] & 0x7f)
          : (bytes[pos + 4] << 24) | (bytes[pos + 5] << 16) | (bytes[pos + 6] << 8) | bytes[pos + 7];
      pos += 10;
      if (size <= 0 || pos + size > limit) break;

      const frame = bytes.subarray(pos, pos + size);
      if (id === 'TIT2') result.title = decodeText(frame.subarray(1), frame[0]);
      else if (id === 'TPE1') result.artist = decodeText(frame.subarray(1), frame[0]);
      else if (id === 'TALB') result.album = decodeText(frame.subarray(1), frame[0]);
      else if (id === 'APIC' && !result.coverBlob) {
        const enc = frame[0];
        let p = 1;
        while (p < frame.length && frame[p] !== 0) p++;
        const mime = new TextDecoder('latin1').decode(frame.subarray(1, p)) || 'image/jpeg';
        p += 2;
        if (enc === 1 || enc === 2) {
          while (p + 1 < frame.length && !(frame[p] === 0 && frame[p + 1] === 0)) p += 2;
          p += 2;
        } else {
          while (p < frame.length && frame[p] !== 0) p++;
          p += 1;
        }
        if (p < frame.length) {
          result.coverBlob = new Blob([frame.subarray(p)], { type: mime });
        }
      }
      pos += size;
    }
  } catch {
    // Ignore malformed tags
  }
  return result;
}

async function fetchLrclibLyrics(title, artist) {
  try {
    const q = encodeURIComponent(`${title} ${artist}`.trim());
    const resp = await fetch(`https://lrclib.net/api/search?q=${q}`);
    if (!resp.ok) return [];
    const data = await resp.json();
    const match = (data || []).find((item) => item.syncedLyrics);
    if (!match?.syncedLyrics) return [];
    const lines = [];
    match.syncedLyrics.split('\n').forEach((row) => {
      const m = row.match(/\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)/);
      if (m && m[3].trim()) {
        lines.push({
          time: parseInt(m[1], 10) * 60 + parseFloat(m[2]),
          text: m[3].trim(),
        });
      }
    });
    return lines;
  } catch {
    return [];
  }
}

async function analyzeAudioBlob(blob) {
  if (!blob || blob.size > 85 * 1024 * 1024) return null;
  let ctx = null;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    const ab = await blob.arrayBuffer();
    const audioBuf = await ctx.decodeAudioData(ab);
    const ch0 = audioBuf.getChannelData(0);
    const sr = audioBuf.sampleRate;
    const total = ch0.length;
    const duration = audioBuf.duration;

    // 1. Real 52-bar peak waveform
    const buckets = 52;
    const step = Math.max(1, Math.floor(total / buckets));
    const rawPeaks = [];
    let maxP = 0.001;
    let sumSq = 0;
    const stride = Math.max(1, Math.floor(total / 60000));
    for (let i = 0; i < total; i += stride) sumSq += ch0[i] * ch0[i];
    const rmsGlobal = Math.sqrt(sumSq / Math.max(1, total / stride));
    const energy = Math.round(clamp(rmsGlobal * 290, 22, 98));

    for (let b = 0; b < buckets; b++) {
      const start = b * step;
      const end = Math.min(total, start + step);
      const innerStep = Math.max(1, Math.floor((end - start) / 140));
      let pk = 0;
      for (let i = start; i < end; i += innerStep) {
        const a = Math.abs(ch0[i]);
        if (a > pk) pk = a;
      }
      rawPeaks.push(pk);
      if (pk > maxP) maxP = pk;
    }
    const waveform = rawPeaks.map((p) => clamp(0.14 + (p / maxP) * 0.84, 0.14, 0.98));

    // 2. Auto "Best Part" Pins (Intro, Beat Drop, Peak Chorus)
    let dropIdx = Math.floor(buckets * 0.25);
    let maxFlux = -1;
    let chorusIdx = Math.floor(buckets * 0.55);
    let maxWin = -1;
    for (let b = 4; b < buckets - 6; b++) {
      const flux = rawPeaks[b] - rawPeaks[b - 2];
      if (flux > maxFlux) {
        maxFlux = flux;
        dropIdx = b;
      }
      const win = rawPeaks[b] + rawPeaks[b + 1] + rawPeaks[b + 2];
      if (win > maxWin) {
        maxWin = win;
        chorusIdx = b;
      }
    }
    const autoPins = [
      { label: 'Intro', time: Math.round(Math.min(3, duration * 0.05) * 10) / 10 },
      { label: 'Beat Drop', time: Math.round((dropIdx / buckets) * duration * 10) / 10 },
      { label: 'Peak Chorus', time: Math.round((chorusIdx / buckets) * duration * 10) / 10 },
    ];

    // 3. Onset-flux autocorrelation BPM (68 - 168 BPM)
    const hop = Math.max(256, Math.floor(sr / 50));
    const maxFrames = Math.min(2500, Math.floor(total / hop));
    const env = new Float32Array(maxFrames);
    for (let f = 0; f < maxFrames; f++) {
      let s = 0;
      const base = f * hop;
      for (let k = 0; k < hop; k += 8) s += Math.abs(ch0[base + k] || 0);
      env[f] = s / (hop / 8);
    }
    const fluxArr = new Float32Array(maxFrames);
    for (let f = 1; f < maxFrames; f++) fluxArr[f] = Math.max(0, env[f] - env[f - 1]);

    const minLag = Math.floor((60 / 168) * 50);
    const maxLag = Math.min(Math.floor(maxFrames / 2), Math.ceil((60 / 68) * 50));
    let bestLag = Math.floor((60 / 110) * 50);
    let bestCorr = -1;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let corr = 0;
      for (let i = 0; i < maxFrames - lag; i++) corr += fluxArr[i] * fluxArr[i + lag];
      if (corr > bestCorr) {
        bestCorr = corr;
        bestLag = lag;
      }
    }
    const bpm = Math.round(clamp((60 * 50) / Math.max(1, bestLag), 68, 168));

    // 4. Real 12-Tone Goertzel Chroma + Krumhansl-Schmuckler Key Estimation
    const keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const majorProf = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
    const minorProf = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
    const chroma = new Float64Array(12);
    const segLen = Math.min(total, sr * 8);
    const segStart = Math.max(0, Math.floor((total - segLen) / 2));
    const winLen = Math.min(4096, segLen);
    if (winLen >= 1024) {
      for (let pc = 0; pc < 12; pc++) {
        let pcEnergy = 0;
        for (let oct = 3; oct <= 5; oct++) {
          const freq = 440 * Math.pow(2, (pc - 9 + (oct - 4) * 12) / 12);
          const omega = (2 * Math.PI * freq) / sr;
          const coeff = 2 * Math.cos(omega);
          let s1 = 0;
          let s2 = 0;
          for (let i = 0; i < winLen; i++) {
            const s0 = ch0[segStart + i] + coeff * s1 - s2;
            s2 = s1;
            s1 = s0;
          }
          pcEnergy += Math.max(0, s1 * s1 + s2 * s2 - coeff * s1 * s2);
        }
        chroma[pc] = Math.sqrt(pcEnergy);
      }
    }
    let bestKeyLabel = 'A Minor';
    let bestKeyScore = -Infinity;
    for (let root = 0; root < 12; root++) {
      let majS = 0;
      let minS = 0;
      for (let i = 0; i < 12; i++) {
        const cVal = chroma[(root + i) % 12];
        majS += cVal * majorProf[i];
        minS += cVal * minorProf[i];
      }
      if (majS > bestKeyScore) {
        bestKeyScore = majS;
        bestKeyLabel = `${keys[root]} Major`;
      }
      if (minS > bestKeyScore) {
        bestKeyScore = minS;
        bestKeyLabel = `${keys[root]} Minor`;
      }
    }
    const musicalKey = bestKeyScore > 0 ? bestKeyLabel : `${keys[Math.abs(Math.round(bpm + energy)) % 12]} Minor`;
    const mood = energy >= 72 ? 'High Energy' : bpm <= 94 ? 'Deep Focus' : 'Late Night';

    return { duration, waveform, bpm, musicalKey, energy, mood, autoPins, analyzed: true };
  } catch {
    return null;
  } finally {
    if (ctx) {
      try {
        await ctx.close();
      } catch {
        // Ignore close errors
      }
    }
  }
}

// ============================================================================
// 5. DUAL-DECK WEB AUDIO MASTERING DSP ENGINE (STRICT 2-BLOB RAM CAP)
// ============================================================================

class PulseDspEngine {
  constructor() {
    this.ctx = null;
    this.decks = [null, null];
    this.deckUrls = [null, null];
    this.activeSlot = 0;
    this.nodes = null;
    this.loadToken = 0;
    this.sampleRate = 48000;
  }

  ensureInit() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx({ latencyHint: 'playback' });
    this.sampleRate = this.ctx.sampleRate || 48000;

    const deckEls = [new Audio(), new Audio()];
    deckEls.forEach((a) => {
      a.crossOrigin = 'anonymous';
      a.preload = 'auto';
      a.playsInline = true;
    });
    this.decks = deckEls;

    const src0 = this.ctx.createMediaElementSource(deckEls[0]);
    const src1 = this.ctx.createMediaElementSource(deckEls[1]);
    const deckGain0 = this.ctx.createGain();
    const deckGain1 = this.ctx.createGain();
    deckGain0.gain.value = 1;
    deckGain1.gain.value = 0;

    const sumBus = this.ctx.createGain();
    src0.connect(deckGain0);
    src1.connect(deckGain1);
    deckGain0.connect(sumBus);
    deckGain1.connect(sumBus);

    // 1. Input High-Pass Rumble Filter
    const hpf = this.ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = 20;

    // 2. 5-Band Console EQ
    const eqNodes = EQ_BANDS.map((b) => {
      const f = this.ctx.createBiquadFilter();
      f.type = b.type;
      f.frequency.value = b.freq;
      f.Q.value = 1.1;
      f.gain.value = 0;
      return f;
    });

    // 3. 55Hz Sub-Bass Exciter + Soft-Clip WaveShaper
    const subShelf = this.ctx.createBiquadFilter();
    subShelf.type = 'lowshelf';
    subShelf.frequency.value = 60;
    subShelf.gain.value = 0;

    const subPunch = this.ctx.createBiquadFilter();
    subPunch.type = 'peaking';
    subPunch.frequency.value = 115;
    subPunch.Q.value = 1.2;
    subPunch.gain.value = 0;

    const shaper = this.ctx.createWaveShaper();
    shaper.curve = makeSoftClipCurve(0.01);
    shaper.oversample = '2x';

    // 4. Mid/Side Vocal Stripper (L - R)
    const dryVocalGain = this.ctx.createGain();
    dryVocalGain.gain.value = 1;
    const splitter = this.ctx.createChannelSplitter(2);
    const invertR = this.ctx.createGain();
    invertR.gain.value = -1;
    const sideSum = this.ctx.createGain();
    sideSum.gain.value = 0;
    const vocalOut = this.ctx.createGain();

    // 5. 8D Spatial Orbit + Pinna Depth Filter
    const panner8d = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : this.ctx.createGain();
    const pinnaFilter = this.ctx.createBiquadFilter();
    pinnaFilter.type = 'lowpass';
    pinnaFilter.frequency.value = 18000;

    const lfo8d = this.ctx.createOscillator();
    lfo8d.type = 'sine';
    lfo8d.frequency.value = 0.18;
    const lfoPanGain = this.ctx.createGain();
    lfoPanGain.gain.value = 0;
    const lfoPinnaGain = this.ctx.createGain();
    lfoPinnaGain.gain.value = 0;

    lfo8d.connect(lfoPanGain);
    if (panner8d.pan) lfoPanGain.connect(panner8d.pan);
    lfo8d.connect(lfoPinnaGain);
    lfoPinnaGain.connect(pinnaFilter.frequency);
    lfo8d.start();

    // 6. Warm Stereo Hall Reverb (Dry / Wet)
    const dryRev = this.ctx.createGain();
    dryRev.gain.value = 1;
    const wetRev = this.ctx.createGain();
    wetRev.gain.value = 0;
    const convolver = this.ctx.createConvolver();
    convolver.buffer = createHallImpulse(this.ctx, 3.0, 2.5);
    const revOut = this.ctx.createGain();

    // 7. Sleep Wind-Down Lowpass + Gain
    const sleepLpf = this.ctx.createBiquadFilter();
    sleepLpf.type = 'lowpass';
    sleepLpf.frequency.value = 20000;
    const sleepGain = this.ctx.createGain();
    sleepGain.gain.value = 1;

    // 8. Brickwall Limiter + Balance + Master + Analyser
    const limiter = this.ctx.createDynamicsCompressor();
    limiter.threshold.value = -1.0;
    limiter.knee.value = 2;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;

    const balancePan = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : this.ctx.createGain();
    const masterGain = this.ctx.createGain();
    masterGain.gain.value = 0.88;

    const analyser = this.ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.82;

    sumBus.connect(hpf);
    let curr = hpf;
    eqNodes.forEach((f) => {
      curr.connect(f);
      curr = f;
    });
    curr.connect(subShelf);
    subShelf.connect(subPunch);
    subPunch.connect(shaper);

    shaper.connect(dryVocalGain);
    dryVocalGain.connect(vocalOut);
    shaper.connect(splitter);
    splitter.connect(sideSum, 0);
    splitter.connect(invertR, 1);
    invertR.connect(sideSum);
    sideSum.connect(vocalOut);

    vocalOut.connect(panner8d);
    panner8d.connect(pinnaFilter);

    pinnaFilter.connect(dryRev);
    dryRev.connect(revOut);
    pinnaFilter.connect(convolver);
    convolver.connect(wetRev);
    wetRev.connect(revOut);

    revOut.connect(sleepLpf);
    sleepLpf.connect(sleepGain);
    sleepGain.connect(limiter);
    limiter.connect(balancePan);
    balancePan.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(this.ctx.destination);

    // 4 Procedural Atmosphere Layer Generators
    const ambBus = this.ctx.createGain();
    ambBus.connect(limiter);

    const makeNoiseBuf = (mode) => {
      const len = this.ctx.sampleRate * 3;
      const b = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          if (mode === 'brown') {
            last = (last + 0.02 * w) / 1.02;
            d[i] = last * 3.4;
          } else if (mode === 'vinyl') {
            const pop = Math.random() > 0.9988 ? (Math.random() * 2 - 1) * 0.9 : 0;
            d[i] = w * 0.04 + pop;
          } else {
            d[i] = w * 0.45;
          }
        }
      }
      return b;
    };

    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = makeNoiseBuf('rain');
    rainSrc.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 1800;
    rainFilter.Q.value = 0.7;
    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(ambBus);
    rainSrc.start();

    const vinylSrc = this.ctx.createBufferSource();
    vinylSrc.buffer = makeNoiseBuf('vinyl');
    vinylSrc.loop = true;
    const vinylGain = this.ctx.createGain();
    vinylGain.gain.value = 0;
    vinylSrc.connect(vinylGain);
    vinylGain.connect(ambBus);
    vinylSrc.start();

    const brownSrc = this.ctx.createBufferSource();
    brownSrc.buffer = makeNoiseBuf('brown');
    brownSrc.loop = true;
    const brownGain = this.ctx.createGain();
    brownGain.gain.value = 0;
    brownSrc.connect(brownGain);
    brownGain.connect(ambBus);
    brownSrc.start();

    const gOscL = this.ctx.createOscillator();
    const gOscR = this.ctx.createOscillator();
    gOscL.frequency.value = 200;
    gOscR.frequency.value = 240;
    const gMerger = this.ctx.createChannelMerger(2);
    const gammaGain = this.ctx.createGain();
    gammaGain.gain.value = 0;
    gOscL.connect(gMerger, 0, 0);
    gOscR.connect(gMerger, 0, 1);
    gMerger.connect(gammaGain);
    gammaGain.connect(ambBus);
    gOscL.start();
    gOscR.start();

    this.nodes = {
      deckGains: [deckGain0, deckGain1],
      hpf,
      eqNodes,
      subShelf,
      subPunch,
      shaper,
      dryVocalGain,
      sideSum,
      panner8d,
      pinnaFilter,
      lfo8d,
      lfoPanGain,
      lfoPinnaGain,
      dryRev,
      wetRev,
      sleepLpf,
      sleepGain,
      limiter,
      balancePan,
      masterGain,
      analyser,
      rainGain,
      vinylGain,
      brownGain,
      gammaGain,
    };
  }

  getActiveEl() {
    return this.decks[this.activeSlot] || null;
  }

  getActiveBlobCount() {
    return this.deckUrls.filter(Boolean).length;
  }

  async loadAndPlay(blob, { crossfadeSec = 2, autoPlay = true, dsp = DEFAULT_DSP } = {}) {
    this.ensureInit();
    if (!this.ctx || !blob) return;

    const myToken = ++this.loadToken;
    const prevSlot = this.activeSlot;
    const nextSlot = prevSlot === 0 ? 1 : 0;
    const prevEl = this.decks[prevSlot];
    const nextEl = this.decks[nextSlot];

    if (this.deckUrls[nextSlot]) {
      URL.revokeObjectURL(this.deckUrls[nextSlot]);
      this.deckUrls[nextSlot] = null;
    }

    const url = URL.createObjectURL(blob);
    this.deckUrls[nextSlot] = url;
    nextEl.src = url;
    nextEl.currentTime = 0;

    this.applyTapeRate(nextEl, dsp);

    this.activeSlot = nextSlot;
    const now = this.ctx.currentTime;
    const prevGain = this.nodes.deckGains[prevSlot].gain;
    const nextGain = this.nodes.deckGains[nextSlot].gain;

    const prevWasPlaying = prevEl && !prevEl.paused && prevEl.src;
    const fade = prevWasPlaying && crossfadeSec > 0.1 ? crossfadeSec : 0.04;

    prevGain.cancelScheduledValues(now);
    nextGain.cancelScheduledValues(now);
    prevGain.setValueAtTime(prevGain.value, now);
    nextGain.setValueAtTime(0, now);

    prevGain.linearRampToValueAtTime(0, now + fade);
    nextGain.linearRampToValueAtTime(1, now + fade);

    if (prevEl && prevWasPlaying) {
      setTimeout(() => {
        if (this.activeSlot !== prevSlot) {
          prevEl.pause();
        }
      }, fade * 1000 + 80);
    }

    if (autoPlay) {
      try {
        if (this.ctx.state === 'suspended') await this.ctx.resume();
        if (myToken !== this.loadToken) return;
        await nextEl.play();
      } catch {
        // Autoplay restriction handled by UI play button
      }
    }
  }

  applyTapeRate(el, dsp) {
    if (!el) return;
    const rate = dsp.slowedReverb ? clamp(dsp.tapeSpeed || 0.86, 0.72, 1.15) : 1.0;
    el.playbackRate = rate;
    const preserve = !dsp.slowedReverb;
    if ('preservesPitch' in el) el.preservesPitch = preserve;
    if ('mozPreservesPitch' in el) el.mozPreservesPitch = preserve;
    if ('webkitPreservesPitch' in el) el.webkitPreservesPitch = preserve;
  }

  applyDsp(dsp, prefs, volume, muted, bypassHeavy = false) {
    if (!this.ctx || !this.nodes) return;
    const now = this.ctx.currentTime;
    const n = this.nodes;

    n.hpf.frequency.setTargetAtTime(prefs.hpfHz || 20, now, 0.03);
    n.eqNodes.forEach((node, idx) => {
      const g = bypassHeavy ? 0 : dsp.eq[idx] || 0;
      node.gain.setTargetAtTime(g, now, 0.03);
    });

    const subOn = !bypassHeavy && dsp.subExciter;
    n.subShelf.gain.setTargetAtTime(subOn ? 5.5 + dsp.subDrive * 5 : 0, now, 0.04);
    n.subPunch.gain.setTargetAtTime(subOn ? 2.5 + dsp.subDrive * 2.5 : 0, now, 0.04);
    n.shaper.curve = makeSoftClipCurve(subOn ? clamp(dsp.subDrive, 0.1, 0.9) : 0.01);

    const vs = !bypassHeavy && dsp.vocalStripper;
    n.dryVocalGain.gain.setTargetAtTime(vs ? 0 : 1, now, 0.04);
    n.sideSum.gain.setTargetAtTime(vs ? 1.45 : 0, now, 0.04);

    const d8 = !bypassHeavy && dsp.spatial8d;
    n.lfo8d.frequency.setTargetAtTime(clamp(dsp.spatialSpeed || 0.18, 0.08, 0.5), now, 0.05);
    n.lfoPanGain.gain.setTargetAtTime(d8 ? 0.86 : 0, now, 0.06);
    n.pinnaFilter.frequency.setTargetAtTime(d8 ? 11000 : 18500, now, 0.06);
    n.lfoPinnaGain.gain.setTargetAtTime(d8 ? 5200 : 0, now, 0.06);

    const revOn = !bypassHeavy && dsp.slowedReverb;
    const wet = revOn ? clamp(dsp.reverbWet || 0.42, 0, 0.85) : 0;
    n.dryRev.gain.setTargetAtTime(1 - wet * 0.35, now, 0.05);
    n.wetRev.gain.setTargetAtTime(wet * 1.15, now, 0.05);

    this.decks.forEach((el) => this.applyTapeRate(el, bypassHeavy ? { ...dsp, slowedReverb: false } : dsp));

    n.rainGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.rainGain || 0) * 0.38, now, 0.05);
    n.vinylGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.vinylGain || 0) * 0.42, now, 0.05);
    n.brownGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.brownGain || 0) * 0.28, now, 0.05);
    n.gammaGain.gain.setTargetAtTime(bypassHeavy ? 0 : (dsp.gammaGain || 0) * 0.16, now, 0.05);

    n.limiter.threshold.setTargetAtTime(clamp(prefs.limiterCeiling ?? -1, -6, 0), now, 0.03);
    if (n.balancePan.pan) {
      n.balancePan.pan.setTargetAtTime(clamp(prefs.balance || 0, -1, 1), now, 0.03);
    }
    const autoGain = prefs.autoLevel ? 0.94 : 1.0;
    n.masterGain.gain.setTargetAtTime(muted ? 0 : clamp(volume, 0, 1) * autoGain, now, 0.03);
  }

  applySleepWindDown(progress01) {
    if (!this.ctx || !this.nodes) return;
    const now = this.ctx.currentTime;
    const p = clamp(progress01, 0, 1);
    const gain = Math.pow(1 - p, 2.2);
    const freq = 20000 - p * 17800;
    this.nodes.sleepGain.gain.setTargetAtTime(gain, now, 0.15);
    this.nodes.sleepLpf.frequency.setTargetAtTime(Math.max(2200, freq), now, 0.15);
  }

  resetSleepWindDown() {
    if (!this.ctx || !this.nodes) return;
    const now = this.ctx.currentTime;
    this.nodes.sleepGain.gain.setTargetAtTime(1, now, 0.05);
    this.nodes.sleepLpf.frequency.setTargetAtTime(20000, now, 0.05);
  }

  getGainReduction() {
    if (!this.nodes?.limiter) return 0;
    return Math.abs(this.nodes.limiter.reduction || 0);
  }

  getAnalyser() {
    return this.nodes?.analyser || null;
  }

  destroy() {
    this.deckUrls.forEach((u) => {
      if (u) URL.revokeObjectURL(u);
    });
    if (this.ctx) {
      this.ctx.close().catch(() => {});
    }
  }
}

// ============================================================================
// 6. ERROR BOUNDARY & INDUSTRIAL HARDWARE UI SUB-COMPONENTS
// ============================================================================

class PulseErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch() {
    // Captured safely by boundary
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-sm w-full rounded-2xl border border-violet-500/40 bg-zinc-950 p-6 space-y-4">
            <div className="text-xs font-mono uppercase tracking-[0.22em] text-violet-300">
              PULSE AUDIO · Safe Recovery
            </div>
            <p className="text-sm text-white/75">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                try {
                  Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
                } catch {
                  // Ignore
                }
                window.location.reload();
              }}
              className="w-full py-2.5 rounded-xl bg-violet-600 text-white text-xs font-mono uppercase tracking-[0.16em] cursor-pointer"
            >
              Reset & Relaunch Rig
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function PulseLogoMark({ accent = '#8b5cf6', size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className="shrink-0">
      <circle cx="20" cy="20" r="18" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
      <circle cx="20" cy="20" r="13" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
      <path d="M20 4 A16 16 0 0 1 35 24" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="20" r="4.5" stroke={accent} strokeWidth="1.5" />
      <circle cx="20" cy="20" r="1.6" fill="#fff" />
      <line x1="29" y1="9" x2="22.5" y2="17.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function FingerprintMark({ accent = '#8b5cf6', size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={accent}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d="M12 11v4" />
      <path d="M8.5 11.5a3.5 3.5 0 0 1 7 0v2.2a7 7 0 0 1-.8 3.3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 1 13 0v1.5c0 2.5-.6 4.7-1.6 6.5" />
      <path d="M3 12a9 9 0 0 1 17.5-3" />
      <path d="M8.5 15.5c-.3 1.7-.9 3.2-1.8 4.5" />
      <path d="M12 18.5c-.2 1-.5 1.8-.9 2.5" />
    </svg>
  );
}

function EditorialArtwork({ type = 'rings', accent = '#8b5cf6', title = 'PULSE', coverUrl = null, compact = false }) {
  if (coverUrl) {
    return <img src={coverUrl} alt={title} className="w-full h-full object-cover block" />;
  }

  return (
    <div
      className="w-full h-full relative overflow-hidden flex items-center justify-center"
      style={{
        background: `radial-gradient(circle at 30% 25%, ${accent}44 0%, #09090d 66%, #020204 100%)`,
      }}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full">
        {type === 'rings' && (
          <g fill="none">
            <circle cx="100" cy="100" r="78" stroke={accent} strokeOpacity="0.24" strokeWidth="1.4" />
            <circle cx="100" cy="100" r="56" stroke={accent} strokeOpacity="0.52" strokeWidth="1.8" />
            <circle cx="100" cy="100" r="34" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.4" />
            <path d="M22 146 Q100 72 178 146" stroke={accent} strokeOpacity="0.72" strokeWidth="2.2" />
          </g>
        )}
        {type === 'waves' && (
          <g fill="none">
            {[46, 74, 102, 130, 156].map((y, idx) => (
              <path
                key={y}
                d={`M12 ${y} Q56 ${y - 22} 100 ${y} T188 ${y}`}
                stroke={idx === 2 ? '#ffffff' : accent}
                strokeOpacity={idx === 2 ? 0.55 : 0.28 + idx * 0.12}
                strokeWidth={idx === 2 ? 2.2 : 1.5}
              />
            ))}
          </g>
        )}
        {type === 'prism' && (
          <g fill="none">
            <polygon points="100,26 172,158 28,158" stroke={accent} strokeWidth="2" strokeOpacity="0.8" />
            <polygon points="100,56 146,142 54,142" stroke="#ffffff" strokeWidth="1.4" strokeOpacity="0.4" />
            <line x1="20" y1="104" x2="180" y2="104" stroke={accent} strokeOpacity="0.45" strokeWidth="1.5" />
          </g>
        )}
        {type === 'grid' && (
          <g fill="none">
            {[40, 80, 120, 160].map((p) => (
              <React.Fragment key={p}>
                <line x1={p} y1="18" x2={p} y2="182" stroke={accent} strokeOpacity="0.24" strokeWidth="1.2" />
                <line x1="18" y1={p} x2="182" y2={p} stroke={accent} strokeOpacity="0.24" strokeWidth="1.2" />
              </React.Fragment>
            ))}
            <circle cx="100" cy="100" r="44" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.8" />
          </g>
        )}
      </svg>

      {!compact && (
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.2em] text-white/55 pointer-events-none">
          <span>PULSE</span>
          <span>24-BIT</span>
        </div>
      )}
    </div>
  );
}

function HardwareToggle({ checked, onChange, accent = '#8b5cf6' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-11 h-6 rounded-full p-0.5 transition-all relative shrink-0 cursor-pointer border"
      style={{
        backgroundColor: checked ? `${accent}30` : 'rgba(255,255,255,0.06)',
        borderColor: checked ? accent : 'rgba(255,255,255,0.16)',
      }}
    >
      <span
        className="block w-4.5 h-4.5 rounded-full transition-transform duration-200"
        style={{
          width: '18px',
          height: '18px',
          transform: checked ? 'translateX(20px)' : 'translateX(0px)',
          backgroundColor: checked ? accent : '#a1a1aa',
          boxShadow: checked ? `0 0 10px ${accent}` : 'none',
        }}
      />
    </button>
  );
}

function TactileSlider({ label, value, min, max, step = 0.01, accent = '#8b5cf6', displayValue, onChange }) {
  const pct = max > min ? clamp(((value - min) / (max - min)) * 100, 0, 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-white/75">{label}</span>
        <span style={{ color: accent }}>{displayValue}</span>
      </div>
      <div className="relative h-6 flex items-center">
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: accent }} />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
        <div
          className="w-3.5 h-3.5 rounded-full bg-white border-2 pointer-events-none absolute -translate-x-1/2"
          style={{ left: `${pct}%`, borderColor: accent, boxShadow: `0 0 10px ${accent}` }}
        />
      </div>
    </div>
  );
}

function VerticalFader({ label, value = 0, accent = '#8b5cf6', onChange }) {
  const trackRef = useRef(null);
  const pct = clamp(((value + 12) / 24) * 100, 0, 100);

  const updateFromY = (clientY) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
    let db = Math.round((ratio * 24 - 12) * 2) / 2;
    if (Math.abs(db) <= 0.5) db = 0;
    onChange(db);
  };

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <span className="text-[10px] font-mono" style={{ color: value === 0 ? 'rgba(255,255,255,0.45)' : accent }}>
        {value > 0 ? `+${value.toFixed(1)}` : value.toFixed(1)}
      </span>
      <div
        ref={trackRef}
        onDoubleClick={() => onChange(0)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          updateFromY(e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) updateFromY(e.clientY);
        }}
        className="relative w-10 h-36 flex items-center justify-center cursor-pointer touch-none"
      >
        <div className="w-1.5 h-full rounded-full bg-white/10 relative overflow-hidden">
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-white/35" />
          <div
            className="absolute inset-x-0 rounded-full"
            style={{
              backgroundColor: accent,
              bottom: value >= 0 ? '50%' : `${pct}%`,
              height: `${Math.abs(pct - 50)}%`,
            }}
          />
        </div>
        <div
          className="absolute w-6 h-3.5 rounded-md bg-zinc-900 border-2 flex items-center justify-center pointer-events-none"
          style={{
            bottom: `calc(${pct}% - 7px)`,
            borderColor: accent,
            boxShadow: `0 0 10px ${accent}66`,
          }}
        >
          <div className="w-3 h-[1.5px] bg-white/80 rounded-full" />
        </div>
      </div>
      <span className="text-[10px] font-mono text-white/55">{label}</span>
    </div>
  );
}

function EqResponseCurve({ eq = [0, 0, 0, 0, 0], accent = '#8b5cf6' }) {
  const pts = eq.map((db, idx) => {
    const x = 18 + (idx / 4) * 284;
    const y = 44 - (clamp(db, -12, 12) / 12) * 32;
    return { x, y };
  });

  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    d += ` C ${mx} ${pts[i].y}, ${mx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
  }
  const fillPath = `${d} L 302 88 L 18 88 Z`;

  return (
    <div className="w-full h-24 rounded-xl bg-black/60 border border-white/10 p-1.5 overflow-hidden">
      <svg viewBox="0 0 320 88" className="w-full h-full">
        <defs>
          <linearGradient id="pulseEqFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <line x1="12" y1="44" x2="308" y2="44" stroke="rgba(255,255,255,0.16)" strokeDasharray="3 4" />
        <path d={fillPath} fill="url(#pulseEqFill)" />
        <path d={d} fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        {pts.map((p, idx) => (
          <circle key={idx} cx={p.x} cy={p.y} r="3.5" fill="#fff" stroke={accent} strokeWidth="1.8" />
        ))}
      </svg>
    </div>
  );
}

function WaveformScrubber({
  waveform = [],
  currentTime = 0,
  duration = 1,
  accent = '#8b5cf6',
  autoPins = [],
  loopA = null,
  loopB = null,
  onSeek,
}) {
  const ref = useRef(null);
  const progress = duration > 0 ? clamp(currentTime / duration, 0, 1) : 0;

  const seekAt = (clientX) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || duration <= 0) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    onSeek(ratio * duration);
  };

  return (
    <div
      ref={ref}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        seekAt(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) seekAt(e.clientX);
      }}
      className="relative w-full h-9 flex items-center gap-[2px] cursor-pointer select-none touch-none"
    >
      {loopA !== null && loopB !== null && duration > 0 && loopB > loopA && (
        <div
          className="absolute top-1 bottom-1 rounded pointer-events-none"
          style={{
            left: `${(loopA / duration) * 100}%`,
            width: `${((loopB - loopA) / duration) * 100}%`,
            backgroundColor: `${accent}26`,
            borderLeft: `1.5px solid ${accent}`,
            borderRight: `1.5px solid ${accent}`,
          }}
        />
      )}

      {(waveform.length ? waveform : makeSeedWaveform('default')).map((h, i, arr) => {
        const barRatio = i / Math.max(1, arr.length - 1);
        const passed = barRatio <= progress;
        return (
          <div
            key={i}
            className="flex-1 rounded-full transition-colors duration-150"
            style={{
              height: `${Math.round(clamp(h, 0.14, 0.98) * 100)}%`,
              backgroundColor: passed ? accent : 'rgba(255,255,255,0.18)',
            }}
          />
        );
      })}

      {duration > 0 &&
        (autoPins || []).map((pin, idx) => (
          <div
            key={`${pin.label}-${idx}`}
            className="absolute top-0.5 w-1.5 h-1.5 rounded-full -translate-x-1/2 pointer-events-none"
            style={{
              left: `${clamp((pin.time / duration) * 100, 2, 98)}%`,
              backgroundColor: '#fff',
              boxShadow: `0 0 8px ${accent}`,
            }}
          />
        ))}

      <div
        className="absolute top-0.5 bottom-0.5 w-0.5 rounded-full bg-white pointer-events-none"
        style={{
          left: `${progress * 100}%`,
          boxShadow: `0 0 10px ${accent}`,
        }}
      />
    </div>
  );
}

function SpectrumCanvas({ engine, isPlaying, accent, fpsCap = 60 }) {
  const canvasRef = useRef(null);
  const peaksRef = useRef(new Float32Array(32));
  const dataRef = useRef(new Uint8Array(128));

  useEffect(() => {
    let rafId = 0;
    let lastDraw = 0;
    const minInterval = 1000 / Math.max(15, fpsCap || 60);

    const draw = (now) => {
      rafId = requestAnimationFrame(draw);
      if (document.hidden || now - lastDraw < minInterval) return;
      lastDraw = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(120, Math.floor(rect.width * dpr));
      const h = Math.max(120, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      const analyser = engine?.getAnalyser();
      const bars = 32;
      const peaks = peaksRef.current;

      if (analyser && isPlaying) {
        if (dataRef.current.length !== analyser.frequencyBinCount) {
          dataRef.current = new Uint8Array(analyser.frequencyBinCount);
        }
        analyser.getByteFrequencyData(dataRef.current);
      } else {
        for (let i = 0; i < dataRef.current.length; i++) {
          dataRef.current[i] = Math.max(0, dataRef.current[i] - 5);
        }
      }

      const gap = 4 * dpr;
      const barW = Math.max(2 * dpr, (w - gap * (bars + 1)) / bars);
      const centerY = h * 0.55;

      for (let i = 0; i < bars; i++) {
        const binIdx = Math.min(dataRef.current.length - 1, Math.floor((i / bars) * 64));
        const val = (dataRef.current[binIdx] || 0) / 255;
        const idle = !isPlaying ? 0.05 + 0.03 * Math.sin(now * 0.002 + i * 0.4) : 0;
        const mag = Math.max(val, idle);
        const bh = mag * (h * 0.44);

        if (bh > peaks[i]) peaks[i] = bh;
        else peaks[i] = Math.max(0, peaks[i] - 1.4 * dpr);

        const x = gap + i * (barW + gap);
        ctx.fillStyle = accent;
        ctx.fillRect(x, centerY - bh, barW, bh);

        ctx.globalAlpha = 0.28;
        ctx.fillRect(x, centerY + 2 * dpr, barW, bh * 0.52);
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, centerY - peaks[i] - 4 * dpr, barW, 2.2 * dpr);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [engine, isPlaying, accent, fpsCap]);

  return <canvas ref={canvasRef} className="w-full h-full block rounded-2xl" />;
}

// ============================================================================
// 7. MAIN PULSE AUDIO APPLICATION
// ============================================================================

function PulseAudioCore() {
  // ---------------- CORE STATE ----------------
  const [prefs, setPrefs] = useState(() => ({
    ...DEFAULT_PREFS,
    ...safeReadJson(STORAGE_KEYS.prefs, {}),
  }));
  const [dsp, setDsp] = useState(() => ({
    ...DEFAULT_DSP,
    ...safeReadJson(STORAGE_KEYS.dsp, {}),
  }));
  const [pinnedFxMap, setPinnedFxMap] = useState(() => safeReadJson(STORAGE_KEYS.pinned, {}));
  const [playlists, setPlaylists] = useState(() =>
    safeReadJson(STORAGE_KEYS.playlists, [
      { id: 'pl-late-night', name: 'Late Night Sessions', trackIds: ['demo-midnight-drive', 'demo-obsidian-rain'] },
    ])
  );
  const [listenHistory, setListenHistory] = useState(() => safeReadJson(STORAGE_KEYS.history, []));

  const [tracks, setTracks] = useState(() =>
    DEMO_TRACK_SEEDS.map((s) => ({
      ...s,
      waveform: makeSeedWaveform(s.id),
      analyzed: true,
    }))
  );
  const [queueIds, setQueueIds] = useState(() => DEMO_TRACK_SEEDS.map((s) => s.id));
  const [currentTrackId, setCurrentTrackId] = useState(DEMO_TRACK_SEEDS[0].id);

  // Playback State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(DEMO_TRACK_SEEDS[0].duration);
  const [volume, setVolume] = useState(0.88);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('all'); // off | all | one
  const [loopA, setLoopA] = useState(null);
  const [loopB, setLoopB] = useState(null);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [limiterGr, setLimiterGr] = useState(0);

  // Navigation & View State
  const [activePage, setActivePage] = useState('deck'); // deck | library | studio
  const [deckView, setDeckView] = useState('vinyl'); // vinyl | cover | spectrum
  const [studioTab, setStudioTab] = useState('eq'); // eq | fx | ambience
  const [libraryTab, setLibraryTab] = useState('all'); // all | cloud | local | playlists
  const [moodFilter, setMoodFilter] = useState('all');
  const [librarySearch, setLibrarySearch] = useState('');
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Overlays & Security State
  const [showQueue, setShowQueue] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsSection, setSettingsSection] = useState('audio');
  const [settingsSearch, setSettingsSearch] = useState('');
  const [showCmd, setShowCmd] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [zenMode, setZenMode] = useState(false);
  const [nightClock, setNightClock] = useState(false);
  const [openingAct, setOpeningAct] = useState(() =>
    safeReadJson(STORAGE_KEYS.prefs, DEFAULT_PREFS).bootOpening === false ? 0 : 1
  );
  const [locked, setLocked] = useState(() => {
    const saved = safeReadJson(STORAGE_KEYS.prefs, DEFAULT_PREFS);
    return Boolean(saved.pinHash || saved.pinCode || saved.biometricCredId);
  });
  const [pinEntry, setPinEntry] = useState('');
  const [pinDraft, setPinDraft] = useState('');
  const [bioSupported, setBioSupported] = useState(false);
  const [bioBusy, setBioBusy] = useState(false);
  const [failedPinCount, setFailedPinCount] = useState(
    () => safeReadJson(STORAGE_KEYS.lockout, { count: 0, until: 0 }).count || 0
  );
  const [lockoutUntil, setLockoutUntil] = useState(
    () => safeReadJson(STORAGE_KEYS.lockout, { count: 0, until: 0 }).until || 0
  );
  const [lockoutSec, setLockoutSec] = useState(0);
  const [factoryConfirm, setFactoryConfirm] = useState(false);

  // Hardware, Telemetry & Visual Polish
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState('');
  const [vaultBytes, setVaultBytes] = useState(0);
  const [persistGranted, setPersistGranted] = useState(false);
  const [batteryInfo, setBatteryInfo] = useState({ level: 1, charging: true });
  const [sleepEndAt, setSleepEndAt] = useState(null);
  const [sleepFinishTrack, setSleepFinishTrack] = useState(false);
  const [nowClock, setNowClock] = useState(() => new Date());

  // ---------------- REFS ----------------
  const engineRef = useRef(null);
  const demoBlobsRef = useRef({});
  const memoryBlobsRef = useRef({});
  const coverUrlsRef = useRef({});
  const listenLoggedRef = useRef({});
  const toastTimerRef = useRef(null);
  const deckSwipeXRef = useRef(null);
  const colorSwipeXRef = useRef(null);
  const hiddenAtRef = useRef(0);
  const fileInputRef = useRef(null);

  if (!engineRef.current) {
    engineRef.current = new PulseDspEngine();
  }

  // ---------------- BASE HELPERS ----------------
  const triggerHaptic = useCallback(
    (pattern = 10) => {
      if (!prefs.haptics) return;
      try {
        if (navigator.vibrate) navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported browsers
      }
    },
    [prefs.haptics]
  );

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2300);
  }, []);

  const cyclePurpleShade = useCallback(
    (dir = 1) => {
      triggerHaptic(10);
      setPrefs((p) => {
        const idx = PURPLE_SHADE_ORDER.indexOf(p.purpleShade);
        const nextIdx = (idx + dir + PURPLE_SHADE_ORDER.length) % PURPLE_SHADE_ORDER.length;
        const nextShade = PURPLE_SHADE_ORDER[nextIdx];
        const shadeObj = PURPLE_SHADES[nextShade];
        showToast(`Signature Shade · ${shadeObj.name}`);
        return { ...p, purpleShade: nextShade, lyricReactive: false };
      });
    },
    [triggerHaptic, showToast]
  );

  // ---------------- DERIVED STATE ----------------
  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentTrackId) || tracks[0],
    [tracks, currentTrackId]
  );

  const effectivePowerTier = useMemo(() => {
    if (prefs.powerTier !== 'auto') return prefs.powerTier;
    if (!batteryInfo.charging && batteryInfo.level < 0.2) return 'saver';
    if (!batteryInfo.charging && batteryInfo.level <= 0.35) return 'eco';
    return 'full';
  }, [prefs.powerTier, batteryInfo]);

  const activeLyricIndex = useMemo(() => {
    const lines = currentTrack?.lyrics || [];
    if (!lines.length) return -1;
    const adjusted = currentTime + (prefs.btLyricsOffsetMs || 0) / 1000;
    let idx = 0;
    for (let i = 0; i < lines.length; i++) {
      if (adjusted >= lines[i].time) idx = i;
      else break;
    }
    return idx;
  }, [currentTrack, currentTime, prefs.btLyricsOffsetMs]);

  const activeLyricText = activeLyricIndex >= 0 ? currentTrack?.lyrics?.[activeLyricIndex]?.text || '' : '';

  const theme = useMemo(
    () =>
      resolveLyricTheme(
        prefs.purpleShade,
        prefs.lyricReactive,
        activeLyricText,
        currentTrack?.lyrics || [],
        isPlaying || currentTime > 0.2
      ),
    [prefs.purpleShade, prefs.lyricReactive, activeLyricText, currentTrack, isPlaying, currentTime]
  );

  const activeAccent = theme.accent;
  const hasVaultSecurity = Boolean(prefs.pinHash || prefs.pinCode || prefs.biometricCredId);

  const weeklyAnthem = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const counts = {};
    listenHistory.forEach((h) => {
      if (h.ts >= cutoff) counts[h.trackId] = (counts[h.trackId] || 0) + 1;
    });
    let bestId = null;
    let bestC = 0;
    Object.entries(counts).forEach(([id, c]) => {
      if (c > bestC) {
        bestC = c;
        bestId = id;
      }
    });
    const track = tracks.find((t) => t.id === bestId) || tracks[0];
    return { track, plays: bestC };
  }, [listenHistory, tracks]);

  const smartMatch = useMemo(() => {
    if (!currentTrack) return null;
    const e = currentTrack.energy || 60;
    const b = currentTrack.bpm || 100;
    if (e >= 74 || b >= 120) {
      return { label: 'Beast Sub-Punch', reason: `${b} BPM · High Energy (${e}%) detected`, vibe: 'beast' };
    }
    if (b <= 92) {
      return { label: '2 AM Slowed Hall', reason: `${b} BPM · Atmospheric slow groove detected`, vibe: 'twoAm' };
    }
    return { label: 'Studio Reference + Vocal Air', reason: `${b} BPM · Balanced late-night spectrum`, vibe: 'studio' };
  }, [currentTrack]);

  const filteredTracks = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    return tracks.filter((t) => {
      if (libraryTab === 'local' && t.source !== 'local') return false;
      if (libraryTab === 'cloud' && t.source !== 'demo' && t.source !== 'cloud') return false;
      if (moodFilter === 'pinned' && !pinnedFxMap[t.id]) return false;
      if (moodFilter !== 'all' && moodFilter !== 'pinned' && t.mood !== moodFilter) return false;
      if (q) {
        const hay = `${t.title} ${t.artist} ${t.album || ''} ${t.mood || ''} ${t.musicalKey || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tracks, libraryTab, moodFilter, librarySearch, pinnedFxMap]);

  // ---------------- PERSISTENCE & LIFECYCLE EFFECTS ----------------
  useEffect(() => safeWriteJson(STORAGE_KEYS.prefs, prefs), [prefs]);
  useEffect(() => safeWriteJson(STORAGE_KEYS.dsp, dsp), [dsp]);
  useEffect(() => safeWriteJson(STORAGE_KEYS.pinned, pinnedFxMap), [pinnedFxMap]);
  useEffect(() => safeWriteJson(STORAGE_KEYS.playlists, playlists), [playlists]);
  useEffect(() => safeWriteJson(STORAGE_KEYS.history, listenHistory.slice(-200)), [listenHistory]);
  useEffect(
    () => safeWriteJson(STORAGE_KEYS.lockout, { count: failedPinCount, until: lockoutUntil }),
    [failedPinCount, lockoutUntil]
  );

  // Automatic 3-Act Opening Sequence
  useEffect(() => {
    if (openingAct === 0) return;
    if (openingAct === 1) {
      const t = setTimeout(() => setOpeningAct(2), 1150);
      return () => clearTimeout(t);
    }
    if (openingAct === 2) {
      const t = setTimeout(() => setOpeningAct(0), 1750);
      return () => clearTimeout(t);
    }
  }, [openingAct]);

  // Hydrate Offline Vault & Request OS Storage Persistence
  useEffect(() => {
    let mounted = true;
    if (navigator.storage?.persist) {
      navigator.storage
        .persist()
        .then((ok) => {
          if (mounted) setPersistGranted(Boolean(ok));
        })
        .catch(() => {});
    }

    vaultGetAllMeta().then((savedMetas) => {
      if (!mounted || !savedMetas.length) return;
      let bytes = 0;
      const hydrated = savedMetas.map((m) => {
        bytes += m.fileSize || 0;
        let coverUrl = null;
        if (m.coverBlob instanceof Blob) {
          coverUrl = URL.createObjectURL(m.coverBlob);
          coverUrlsRef.current[m.id] = coverUrl;
        }
        return { ...m, coverUrl };
      });
      setVaultBytes(bytes);
      setTracks((prev) => {
        const existingIds = new Set(prev.map((x) => x.id));
        const fresh = hydrated.filter((h) => !existingIds.has(h.id));
        return [...fresh, ...prev];
      });
      setQueueIds((prev) => {
        const existing = new Set(prev);
        const freshIds = hydrated.map((h) => h.id).filter((id) => !existing.has(id));
        return [...freshIds, ...prev];
      });
    });

    if (navigator.getBattery) {
      navigator
        .getBattery()
        .then((bat) => {
          if (!mounted) return;
          const syncBat = () => setBatteryInfo({ level: bat.level, charging: bat.charging });
          syncBat();
          bat.addEventListener('levelchange', syncBat);
          bat.addEventListener('chargingchange', syncBat);
        })
        .catch(() => {});
    }

    return () => {
      mounted = false;
      Object.values(coverUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
      engineRef.current?.destroy();
    };
  }, []);

  // Check Platform Biometrics & Auto-Migrate Legacy Plaintext PIN to Salted SHA-256
  useEffect(() => {
    let alive = true;
    checkPlatformBiometrics().then((ok) => {
      if (alive) setBioSupported(ok);
    });
    if (prefs.pinCode && !prefs.pinHash) {
      const salt = generateRandomHex(16);
      hashPinSalted(prefs.pinCode, salt).then((digest) => {
        if (!alive) return;
        setPrefs((p) => ({ ...p, pinSalt: salt, pinHash: digest, pinCode: '' }));
      });
    }
    return () => {
      alive = false;
    };
  }, [prefs.pinCode, prefs.pinHash]);

  // Brute-Force Lockout Countdown Ticker
  useEffect(() => {
    if (!lockoutUntil) {
      setLockoutSec(0);
      return;
    }
    const tick = () => {
      const rem = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (rem <= 0) {
        setLockoutUntil(0);
        setLockoutSec(0);
        setFailedPinCount(0);
      } else {
        setLockoutSec(rem);
      }
    };
    tick();
    const iv = setInterval(tick, 500);
    return () => clearInterval(iv);
  }, [lockoutUntil]);

  // Background Auto-Lock Watcher
  useEffect(() => {
    if (!hasVaultSecurity || !prefs.autoLockMinutes) return;
    const onVis = () => {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current > 0) {
        const elapsedMs = Date.now() - hiddenAtRef.current;
        hiddenAtRef.current = 0;
        if (elapsedMs >= prefs.autoLockMinutes * 60 * 1000) {
          setLocked(true);
          setPinEntry('');
        }
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [hasVaultSecurity, prefs.autoLockMinutes]);

  // Live DSP Parameter Sync
  useEffect(() => {
    engineRef.current?.applyDsp(dsp, prefs, volume, muted, effectivePowerTier === 'saver');
  }, [dsp, prefs, volume, muted, effectivePowerTier]);

  // ---------------- SECURITY HANDLERS ----------------
  const handleBiometricUnlock = useCallback(async () => {
    if (!prefs.biometricCredId || bioBusy) return;
    setBioBusy(true);
    try {
      const ok = await verifyHardwareBiometric(prefs.biometricCredId);
      if (ok) {
        triggerHaptic([10, 20, 10]);
        setLocked(false);
        setPinEntry('');
        setFailedPinCount(0);
        setLockoutUntil(0);
        showToast('Biometric Vault Unlocked');
      }
    } catch {
      showToast('Fingerprint cancelled or unavailable');
    } finally {
      setBioBusy(false);
    }
  }, [prefs.biometricCredId, bioBusy, triggerHaptic, showToast]);

  const handleEnrollBiometric = useCallback(async () => {
    if (bioBusy) return;
    setBioBusy(true);
    try {
      const credId = await registerHardwareBiometric();
      triggerHaptic([12, 24, 12]);
      setPrefs((p) => ({ ...p, biometricCredId: credId }));
      showToast('Hardware Fingerprint Linked');
    } catch (err) {
      showToast(err?.message || 'Biometric setup requires HTTPS device');
    } finally {
      setBioBusy(false);
    }
  }, [bioBusy, triggerHaptic, showToast]);

  const handleSaveSecurePin = useCallback(async () => {
    if (pinDraft.length !== 4) {
      showToast('Enter exactly 4 digits');
      return;
    }
    const salt = generateRandomHex(16);
    const digest = await hashPinSalted(pinDraft, salt);
    setPrefs((p) => ({ ...p, pinSalt: salt, pinHash: digest, pinCode: '' }));
    setPinDraft('');
    triggerHaptic(14);
    showToast('SHA-256 Salted Vault PIN Saved');
  }, [pinDraft, triggerHaptic, showToast]);

  // ---------------- AUDIO BLOB & PLAYBACK CONTROLS ----------------
  const getTrackBlob = useCallback(async (track) => {
    if (!track) return null;
    if (track.source === 'demo') {
      if (!demoBlobsRef.current[track.id]) {
        demoBlobsRef.current[track.id] = generateDemoWavBlob(track);
      }
      return demoBlobsRef.current[track.id];
    }
    if (memoryBlobsRef.current[track.id]) {
      return memoryBlobsRef.current[track.id];
    }
    const fromDb = await vaultGetBlob(track.id);
    if (fromDb) return fromDb;
    return null;
  }, []);

  const playTrackById = useCallback(
    async (id, autoPlay = true) => {
      const target = tracks.find((t) => t.id === id);
      if (!target) return;
      setCurrentTrackId(id);
      setCurrentTime(0);
      setDuration(target.duration || 0);
      setLoopEnabled(false);
      setLoopA(null);
      setLoopB(null);
      listenLoggedRef.current[id] = false;

      const pinned = pinnedFxMap[id];
      const nextDsp = pinned ? { ...DEFAULT_DSP, ...pinned } : dsp;
      if (pinned) {
        setDsp(nextDsp);
      }

      const blob = await getTrackBlob(target);
      if (!blob) {
        showToast('Audio file missing from local vault');
        return;
      }

      engineRef.current.resetSleepWindDown();
      await engineRef.current.loadAndPlay(blob, {
        crossfadeSec: prefs.crossfadeSec,
        autoPlay,
        dsp: nextDsp,
      });
      engineRef.current.applyDsp(nextDsp, prefs, volume, muted, effectivePowerTier === 'saver');
      setIsPlaying(autoPlay);
    },
    [tracks, pinnedFxMap, dsp, getTrackBlob, prefs, volume, muted, effectivePowerTier, showToast]
  );

  const handleTogglePlay = useCallback(async () => {
    triggerHaptic(12);
    const eng = engineRef.current;
    const el = eng.getActiveEl();
    if (!el || !el.src) {
      await playTrackById(currentTrackId, true);
      return;
    }
    eng.ensureInit();
    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        showToast('Tap Play again to unlock audio');
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [triggerHaptic, playTrackById, currentTrackId, showToast]);

  const handleNext = useCallback(() => {
    triggerHaptic([10, 24, 10]);
    if (!queueIds.length) return;
    if (shuffle && queueIds.length > 1) {
      const others = queueIds.filter((id) => id !== currentTrackId);
      const pick = others[Math.floor(Math.random() * others.length)];
      playTrackById(pick, true);
      return;
    }
    const idx = queueIds.indexOf(currentTrackId);
    const nextIdx = (idx + 1) % queueIds.length;
    playTrackById(queueIds[nextIdx], true);
  }, [triggerHaptic, queueIds, shuffle, currentTrackId, playTrackById]);

  const handlePrev = useCallback(() => {
    triggerHaptic([10, 24, 10]);
    const el = engineRef.current.getActiveEl();
    if (el && el.currentTime > 3) {
      el.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    if (!queueIds.length) return;
    const idx = queueIds.indexOf(currentTrackId);
    const prevIdx = (idx - 1 + queueIds.length) % queueIds.length;
    playTrackById(queueIds[prevIdx], true);
  }, [triggerHaptic, queueIds, currentTrackId, playTrackById]);

  const handleSeek = useCallback(
    (sec) => {
      const el = engineRef.current.getActiveEl();
      if (el && el.src) {
        el.currentTime = clamp(sec, 0, el.duration || duration || 1);
      }
      setCurrentTime(sec);
    },
    [duration]
  );

  // Playback Progress, A-B Loop, Sleep Wind-Down & Limiter GR Poller
  useEffect(() => {
    const iv = setInterval(() => {
      const eng = engineRef.current;
      const el = eng?.getActiveEl();
      if (el && el.src) {
        const ct = el.currentTime || 0;
        const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : currentTrack?.duration || 0;
        setCurrentTime(ct);
        if (dur > 0) setDuration(dur);
        setIsPlaying(!el.paused);

        if (dur > 0 && ct / dur >= 0.4 && currentTrack && !listenLoggedRef.current[currentTrack.id]) {
          listenLoggedRef.current[currentTrack.id] = true;
          setListenHistory((prev) => [...prev, { trackId: currentTrack.id, ts: Date.now() }]);
        }

        if (loopEnabled && loopA !== null && loopB !== null && loopB > loopA + 0.4 && ct >= loopB) {
          el.currentTime = loopA;
        }

        if (dur > 1 && ct >= dur - 0.18 && !el.paused) {
          if (sleepFinishTrack) {
            el.pause();
            setIsPlaying(false);
            setSleepFinishTrack(false);
            showToast('Sleep Timer · Track finished');
          } else if (repeatMode === 'one') {
            el.currentTime = 0;
            el.play().catch(() => {});
          } else if (repeatMode === 'all' || queueIds.indexOf(currentTrackId) < queueIds.length - 1) {
            handleNext();
          } else {
            el.pause();
            setIsPlaying(false);
          }
        }
      }

      if (eng) {
        setLimiterGr(eng.getGainReduction());
      }

      if (sleepEndAt) {
        const remaining = (sleepEndAt - Date.now()) / 1000;
        if (remaining <= 0) {
          const activeEl = eng?.getActiveEl();
          if (activeEl) activeEl.pause();
          setIsPlaying(false);
          setSleepEndAt(null);
          eng?.resetSleepWindDown();
          showToast('Sleep Timer complete · Paused');
        } else if (prefs.sleepWindDown && remaining <= 45) {
          eng?.applySleepWindDown(1 - remaining / 45);
        }
      }

      if (nightClock) setNowClock(new Date());
    }, 180);

    return () => clearInterval(iv);
  }, [
    currentTrack,
    currentTrackId,
    queueIds,
    loopEnabled,
    loopA,
    loopB,
    repeatMode,
    sleepEndAt,
    sleepFinishTrack,
    prefs.sleepWindDown,
    nightClock,
    handleNext,
    showToast,
  ]);

  // OS MediaSession Lock-Screen Integration
  useEffect(() => {
    if (!prefs.mediaSession || !('mediaSession' in navigator) || !currentTrack) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album || 'PULSE AUDIO',
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', handleTogglePlay);
      navigator.mediaSession.setActionHandler('pause', handleTogglePlay);
      navigator.mediaSession.setActionHandler('nexttrack', handleNext);
      navigator.mediaSession.setActionHandler('previoustrack', handlePrev);
    } catch {
      // Ignore browser quirks
    }
  }, [prefs.mediaSession, currentTrack, isPlaying, handleTogglePlay, handleNext, handlePrev]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCmd((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setShowCmd(false);
        setShowQueue(false);
        setShowSettings(false);
        setZenMode(false);
        setNightClock(false);
        return;
      }
      if (typing) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key.toLowerCase() === 'z') {
        setZenMode((v) => !v);
      } else if (e.key.toLowerCase() === 'q') {
        setShowQueue((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleTogglePlay]);

  // ---------------- QUEUE, VIBE MODES & STUDIO ACTIONS ----------------
  const moveQueueItem = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= queueIds.length) return;
    setQueueIds((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const smartFillQueue = () => {
    if (!currentTrack) return;
    const sameMood = tracks.filter((t) => t.mood === currentTrack.mood && !queueIds.includes(t.id));
    const fallback = tracks.filter((t) => !queueIds.includes(t.id));
    const picks = (sameMood.length ? sameMood : fallback).map((t) => t.id);
    if (!picks.length) {
      showToast('All library tracks are already queued');
      return;
    }
    setQueueIds((prev) => [...prev, ...picks]);
    showToast(`Smart Fill added ${picks.length} matching track${picks.length > 1 ? 's' : ''}`);
  };

  const saveQueueAsPlaylist = () => {
    if (!queueIds.length) return;
    const name = `Session ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    setPlaylists((prev) => [{ id: `pl-${Date.now()}`, name, trackIds: [...queueIds] }, ...prev]);
    showToast(`Saved Queue as "${name}"`);
  };

  const applyVibeMode = useCallback(
    (vibeId) => {
      triggerHaptic(12);
      if (vibeId === 'studio') {
        setDsp({ ...DEFAULT_DSP, vibe: 'studio' });
        showToast('Vibe · Studio Reference');
      } else if (vibeId === 'twoAm') {
        setDsp({
          ...DEFAULT_DSP,
          vibe: 'twoAm',
          eq: [...EQ_PRESETS.midnight.values],
          slowedReverb: true,
          tapeSpeed: 0.86,
          reverbWet: 0.48,
          rainGain: 0.35,
          vinylGain: 0.28,
        });
        showToast('Vibe · 2 AM Slowed Hall');
      } else if (vibeId === 'beast') {
        setDsp({
          ...DEFAULT_DSP,
          vibe: 'beast',
          eq: [...EQ_PRESETS.subBass.values],
          subExciter: true,
          subDrive: 0.68,
        });
        showToast('Vibe · Beast Sub-Punch');
      } else if (vibeId === 'focus') {
        setDsp({
          ...DEFAULT_DSP,
          vibe: 'focus',
          eq: [2.0, 1.0, -1.5, -1.0, 0.5],
          brownGain: 0.32,
          gammaGain: 0.42,
        });
        showToast('Vibe · Deep Focus + 40Hz');
      }
    },
    [triggerHaptic, showToast]
  );

  const togglePinFxToTrack = useCallback(() => {
    if (!currentTrack) return;
    triggerHaptic(14);
    setPinnedFxMap((prev) => {
      const next = { ...prev };
      if (next[currentTrack.id]) {
        delete next[currentTrack.id];
        showToast(`Unpinned FX from ${currentTrack.title}`);
      } else {
        next[currentTrack.id] = { ...dsp };
        showToast(`Pinned Mastering FX to ${currentTrack.title}`);
      }
      return next;
    });
  }, [currentTrack, dsp, triggerHaptic, showToast]);

  const applyMasterRigPreset = (preset) => {
    triggerHaptic(14);
    if (preset === 'flagship') {
      setPrefs((p) => ({
        ...p,
        pureOled: true,
        auraIntensity: 0.8,
        spectrumFps: 60,
        haptics: true,
        powerTier: 'full',
        bootOpening: true,
      }));
      showToast('Master Rig · Flagship');
    } else if (preset === 'balanced') {
      setPrefs((p) => ({
        ...p,
        pureOled: true,
        auraIntensity: 0.55,
        spectrumFps: 60,
        haptics: true,
        powerTier: 'auto',
        bootOpening: true,
      }));
      showToast('Master Rig · Balanced');
    } else {
      setPrefs((p) => ({
        ...p,
        pureOled: true,
        auraIntensity: 0.25,
        spectrumFps: 30,
        haptics: false,
        powerTier: 'eco',
        bootOpening: false,
      }));
      showToast('Master Rig · Pure Minimal');
    }
  };

  // ---------------- LOCAL AUDIO IMPORT & REAL PCM ANALYSIS ----------------
  const handleImportFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(
      (f) => f.type.startsWith('audio/') || /\.(mp3|wav|flac|m4a|ogg|aac)$/i.test(f.name)
    );
    if (!files.length) return;
    showToast(`Importing ${files.length} audio file${files.length > 1 ? 's' : ''}...`);
    setIsAnalyzing(true);

    const newTracks = [];
    for (const file of files) {
      const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const baseName = file.name.replace(/\.[^.]+$/, '');
      const id3 = prefs.autoId3 ? await parseID3v2(file) : {};
      const title = id3.title || baseName;
      const artist = id3.artist || 'Local Vault';
      const album = id3.album || 'Offline UFS Vault';

      let coverUrl = null;
      if (id3.coverBlob) {
        coverUrl = URL.createObjectURL(id3.coverBlob);
        coverUrlsRef.current[id] = coverUrl;
      }

      const pcm = await analyzeAudioBlob(file);
      const lyrics = prefs.autoLrclib ? await fetchLrclibLyrics(title, artist) : [];

      const meta = {
        id,
        title,
        artist,
        album,
        bpm: pcm?.bpm || 104,
        musicalKey: pcm?.musicalKey || 'A Minor',
        mood: pcm?.mood || 'Late Night',
        energy: pcm?.energy || 60,
        duration: pcm?.duration || 0,
        waveform: pcm?.waveform || makeSeedWaveform(id),
        autoPins: pcm?.autoPins || [],
        lyrics,
        artType: 'rings',
        source: 'local',
        fileSize: file.size,
        analyzed: Boolean(pcm?.analyzed),
        coverBlob: id3.coverBlob || null,
      };

      memoryBlobsRef.current[id] = file;
      await vaultPutTrack(meta, file);
      newTracks.push({ ...meta, coverUrl });
    }

    setVaultBytes((b) => b + files.reduce((acc, f) => acc + (f.size || 0), 0));
    setTracks((prev) => [...newTracks, ...prev]);
    setQueueIds((prev) => [...newTracks.map((t) => t.id), ...prev]);
    setIsAnalyzing(false);
    showToast(`Saved ${newTracks.length} track${newTracks.length > 1 ? 's' : ''} to Offline Vault`);
    if (newTracks[0]) {
      playTrackById(newTracks[0].id, true);
    }
  };

  const handleScanUnanalyzed = async () => {
    const targets = tracks.filter((t) => t.source === 'local' && !t.analyzed);
    if (!targets.length) {
      showToast('All local tracks are already PCM-analyzed');
      return;
    }
    setIsAnalyzing(true);
    let done = 0;
    for (const t of targets) {
      const blob = memoryBlobsRef.current[t.id] || (await vaultGetBlob(t.id));
      const pcm = await analyzeAudioBlob(blob);
      if (pcm) {
        done++;
        setTracks((prev) => prev.map((x) => (x.id === t.id ? { ...x, ...pcm } : x)));
        const { coverUrl, ...storable } = { ...t, ...pcm };
        await vaultUpdateMeta(storable);
      }
    }
    setIsAnalyzing(false);
    showToast(`Analyzed ${done} track${done !== 1 ? 's' : ''}`);
  };

  const handleDeleteLocalTrack = async (track) => {
    if (deleteConfirmId !== track.id) {
      setDeleteConfirmId(track.id);
      setTimeout(() => setDeleteConfirmId((cur) => (cur === track.id ? null : cur)), 3200);
      return;
    }
    setDeleteConfirmId(null);
    await vaultDeleteTrack(track.id);
    delete memoryBlobsRef.current[track.id];
    setVaultBytes((b) => Math.max(0, b - (track.fileSize || 0)));
    setTracks((prev) => prev.filter((x) => x.id !== track.id));
    setQueueIds((prev) => prev.filter((id) => id !== track.id));
    showToast(`Deleted ${track.title}`);
  };

  // ---------------- BACKUP JSON EXPORT / COPY / IMPORT ----------------
  const handleExportConfig = () => {
    const payload = JSON.stringify({ prefs, dsp, pinnedFxMap, playlists }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pulse-audio-rig-backup.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Exported PULSE AUDIO Rig JSON');
  };

  const handleCopyConfig = async () => {
    try {
      const payload = JSON.stringify({ prefs, dsp, pinnedFxMap, playlists }, null, 2);
      await navigator.clipboard.writeText(payload);
      showToast('Copied Rig JSON to Clipboard');
    } catch {
      showToast('Clipboard blocked — use Export JSON');
    }
  };

  const handleImportConfig = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.prefs) setPrefs((p) => ({ ...p, ...parsed.prefs }));
        if (parsed.dsp) setDsp((d) => ({ ...d, ...parsed.dsp }));
        if (parsed.pinnedFxMap) setPinnedFxMap(parsed.pinnedFxMap);
        if (parsed.playlists) setPlaylists(parsed.playlists);
        showToast('Imported PULSE AUDIO Rig JSON');
      } catch {
        showToast('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  };

  // ---------------- HARDWARE BIOMETRIC & SHA-256 PIN BOOT GATE ----------------
  if (locked && hasVaultSecurity) {
    const pressDigit = async (d) => {
      if (lockoutSec > 0 || !prefs.pinHash) return;
      triggerHaptic(10);
      const next = (pinEntry + d).slice(0, 4);
      setPinEntry(next);
      if (next.length === 4) {
        const candidateHash = await hashPinSalted(next, prefs.pinSalt || '');
        if (candidateHash === prefs.pinHash) {
          setLocked(false);
          setPinEntry('');
          setFailedPinCount(0);
          setLockoutUntil(0);
          showToast('PULSE AUDIO Vault Unlocked');
        } else {
          const nextFails = failedPinCount + 1;
          setFailedPinCount(nextFails);
          setTimeout(() => setPinEntry(''), 260);
          if (nextFails >= 5) {
            setLockoutUntil(Date.now() + 30 * 1000);
            showToast('5 failed attempts · Locked for 30s');
          } else {
            showToast(`Incorrect PIN (${5 - nextFails} left)`);
          }
        }
      }
    };

    return (
      <div
        className="min-h-[100dvh] bg-black text-white flex flex-col items-center justify-center p-6 select-none relative overflow-hidden"
        style={{
          background: `radial-gradient(circle at 50% 24%, rgba(${theme.rgb}, 0.22) 0%, #000000 68%)`,
        }}
      >
        <PulseLogoMark accent={activeAccent} size={52} />
        <div className="mt-4 text-xs font-mono uppercase tracking-[0.26em] text-white/75">
          PULSE AUDIO · PRIVATE VAULT
        </div>
        <div className="mt-1 text-[10px] font-mono text-white/40">
          {prefs.biometricCredId ? 'Hardware Biometric + SHA-256 Guard' : 'Salted SHA-256 PIN Guard'}
        </div>

        {prefs.biometricCredId && (
          <button
            type="button"
            disabled={bioBusy}
            onClick={handleBiometricUnlock}
            className="mt-6 px-5 py-3 rounded-2xl border flex items-center gap-3 text-xs font-mono uppercase tracking-[0.16em] active:scale-95 transition cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: `rgba(${theme.rgb}, 0.16)`,
              borderColor: activeAccent,
              color: theme.soft,
              boxShadow: `0 0 24px rgba(${theme.rgb}, 0.28)`,
            }}
          >
            <FingerprintMark accent={activeAccent} size={24} />
            {bioBusy ? 'Scanning Sensor...' : 'Unlock with Fingerprint'}
          </button>
        )}

        {prefs.pinHash && (
          <>
            <div className="flex gap-3 my-6">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-3.5 h-3.5 rounded-full border transition-all"
                  style={{
                    borderColor: lockoutSec > 0 ? '#ef4444' : activeAccent,
                    backgroundColor: pinEntry.length > i ? activeAccent : 'transparent',
                    boxShadow: pinEntry.length > i ? `0 0 12px ${activeAccent}` : 'none',
                  }}
                />
              ))}
            </div>

            {lockoutSec > 0 ? (
              <div className="px-4 py-3 rounded-2xl bg-red-500/15 border border-red-400/40 text-xs font-mono text-red-200 text-center">
                Security Cooldown · Retry in {lockoutSec}s
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 w-64">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k, idx) =>
                  k === '' ? (
                    <div key={idx} />
                  ) : (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => (k === '⌫' ? setPinEntry((p) => p.slice(0, -1)) : pressDigit(k))}
                      className="h-14 rounded-2xl bg-white/[0.05] border border-white/10 text-lg font-mono active:scale-95 transition cursor-pointer"
                    >
                      {k}
                    </button>
                  )
                )}
              </div>
            )}
          </>
        )}

        {toast && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-zinc-900/95 border border-white/15 text-[11px] font-mono text-white">
            {toast}
          </div>
        )}
      </div>
    );
  }

  // ---------------- ROOT CSS DESIGN TOKENS ----------------
  const rootStyle = {
    '--accent': activeAccent,
    '--accent-soft': theme.soft,
    '--accent-deep': theme.deep,
    '--accent-rgb': theme.rgb,
    backgroundColor: prefs.pureOled ? '#000000' : '#07080c',
  };

  const vinylDuration = prefs.rpm === 45 ? '4.8s' : '6.8s';
  const showAura = effectivePowerTier !== 'saver' && prefs.auraIntensity > 0;

  return (
    <div
      style={rootStyle}
      className="min-h-[100dvh] text-white relative overflow-x-hidden flex flex-col selection:bg-violet-500/30"
    >
      <style>{`
        @keyframes pulseSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulseDraw {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }
        .pulse-card {
          background: rgba(255, 255, 255, 0.035);
          border: 1px solid rgba(255, 255, 255, 0.085);
        }
        .pulse-btn-active {
          background: rgba(var(--accent-rgb), 0.18);
          border: 1px solid var(--accent);
          color: var(--accent-soft);
          box-shadow: 0 0 18px rgba(var(--accent-rgb), 0.22);
        }
        .pulse-vinyl-spin {
          animation: pulseSpin ${vinylDuration} linear infinite;
        }
        .pulse-vinyl-paused {
          animation-play-state: paused;
        }
      `}</style>

      {/* Hidden File Input for Local Audio Import */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="audio/*,.mp3,.wav,.flac,.m4a,.ogg"
        className="hidden"
        onChange={(e) => {
          handleImportFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Dynamic Ambient Aura Backdrop (Smooth 700ms Color Morph) */}
      {showAura && (
        <div
          className="fixed inset-0 pointer-events-none transition-all duration-700 z-0"
          style={{
            opacity: prefs.auraIntensity,
            background: `radial-gradient(circle at 50% 18%, rgba(${theme.rgb}, 0.24) 0%, rgba(${theme.rgb}, 0.06) 42%, transparent 72%)`,
          }}
        />
      )}

      {/* ---------------- TOP UTILITY BAR ---------------- */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-black/75 border-b border-white/[0.07] px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <PulseLogoMark accent={activeAccent} size={32} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-[0.18em]">
              <span>PULSE</span>
              <span className="transition-colors duration-500" style={{ color: activeAccent }}>
                AUDIO
              </span>
            </div>
            <div className="text-[9px] font-mono text-white/45 truncate">
              {DEVICE_PROFILES[prefs.deviceProfile]?.label || 'USB-C IEM'} ·{' '}
              {(engineRef.current.sampleRate / 1000).toFixed(1)}kHz ·{' '}
              <span style={{ color: theme.soft }}>{theme.label}</span>
            </div>
          </div>
        </div>

        {/* Desktop Center 3-Page Navigation */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-white/[0.04] border border-white/10">
          {[
            { id: 'deck', label: 'Deck', icon: Disc },
            { id: 'library', label: 'Library', icon: Music },
            { id: 'studio', label: 'Studio', icon: Sliders },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activePage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setActivePage(tab.id);
                }}
                className={`px-4 py-1.5 rounded-xl text-xs font-mono uppercase tracking-[0.12em] flex items-center gap-2 transition cursor-pointer ${
                  active ? 'pulse-btn-active font-semibold' : 'text-white/55 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Top-Right Utility Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowCmd(true)}
            className="w-9 h-9 rounded-xl pulse-card flex items-center justify-center text-white/70 hover:text-white active:scale-95 transition cursor-pointer"
            aria-label="Command Palette"
          >
            <Command className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZenMode(true)}
            className="w-9 h-9 rounded-xl pulse-card flex items-center justify-center text-white/70 hover:text-white active:scale-95 transition cursor-pointer"
            aria-label="Zen Mode"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              setShowSettings(true);
            }}
            className="w-9 h-9 rounded-xl pulse-card flex items-center justify-center text-white/75 hover:text-white active:scale-95 transition cursor-pointer"
            aria-label="Settings Vault"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ---------------- MAIN WORKSPACE (3 DEDICATED PAGES) ---------------- */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-4 pb-[190px] md:pb-[116px]">
        {/* ======================== PAGE 1: DECK ======================== */}
        {activePage === 'deck' && currentTrack && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left / Center Stage */}
            <div className="lg:col-span-7 flex flex-col items-center">
              {/* 3-Mode Deck Switcher */}
              <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white/[0.04] border border-white/10 mb-4">
                {[
                  { id: 'vinyl', label: 'Vinyl' },
                  { id: 'cover', label: 'Cover' },
                  { id: 'spectrum', label: 'Spectrum' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setDeckView(m.id);
                    }}
                    className={`px-4 py-1.5 rounded-xl text-[11px] font-mono uppercase tracking-[0.14em] transition cursor-pointer ${
                      deckView === m.id ? 'pulse-btn-active font-semibold' : 'text-white/50 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* VIEW A: 12" Brushed Circular Vinyl Platter + Titanium S-Tonearm */}
              {deckView === 'vinyl' && (
                <div
                  onPointerDown={(e) => {
                    deckSwipeXRef.current = e.clientX;
                  }}
                  onPointerUp={(e) => {
                    if (deckSwipeXRef.current === null) return;
                    const dx = e.clientX - deckSwipeXRef.current;
                    deckSwipeXRef.current = null;
                    if (Math.abs(dx) > 48) {
                      if (dx < 0) handleNext();
                      else handlePrev();
                    }
                  }}
                  className="relative w-[264px] h-[264px] sm:w-[300px] sm:h-[300px] flex items-center justify-center my-1 touch-pan-y select-none"
                >
                  <div
                    className="absolute inset-0 rounded-full transition-all duration-700 pointer-events-none"
                    style={{
                      boxShadow: isPlaying
                        ? `0 0 60px rgba(${theme.rgb}, 0.34), inset 0 0 28px rgba(${theme.rgb}, 0.16)`
                        : `0 0 26px rgba(${theme.rgb}, 0.14)`,
                    }}
                  />

                  <div
                    className={`w-[244px] h-[244px] sm:w-[276px] sm:h-[276px] rounded-full relative flex items-center justify-center border border-white/10 shadow-2xl ${
                      effectivePowerTier !== 'saver' ? 'pulse-vinyl-spin' : ''
                    } ${!isPlaying ? 'pulse-vinyl-paused' : ''}`}
                    style={{
                      background:
                        'repeating-radial-gradient(circle at center, #0d0d12 0px, #0d0d12 2px, #16161d 3px, #0a0a0e 5px)',
                    }}
                  >
                    <div
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{
                        background:
                          'conic-gradient(from 40deg, transparent 0deg, rgba(255,255,255,0.08) 45deg, transparent 90deg, transparent 220deg, rgba(255,255,255,0.06) 265deg, transparent 310deg)',
                      }}
                    />

                    <div
                      className="w-[102px] h-[102px] sm:w-[114px] sm:h-[114px] rounded-full overflow-hidden border-2 relative shadow-xl transition-colors duration-700"
                      style={{ borderColor: activeAccent }}
                    >
                      <EditorialArtwork
                        type={currentTrack.artType}
                        accent={activeAccent}
                        title={currentTrack.title}
                        coverUrl={currentTrack.coverUrl}
                        compact
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-4 h-4 rounded-full bg-black border border-white/40" />
                      </div>
                    </div>
                  </div>

                  {/* Machined Titanium S-Tonearm */}
                  <svg
                    viewBox="0 0 120 180"
                    className="absolute -right-2 -top-1 w-24 h-36 pointer-events-none transition-transform duration-700 origin-[76%_16%]"
                    style={{
                      transform: isPlaying ? 'rotate(16deg)' : 'rotate(-4deg)',
                    }}
                  >
                    <circle cx="91" cy="29" r="14" fill="#18181f" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
                    <circle cx="91" cy="29" r="5" fill={activeAccent} />
                    <path
                      d="M91 29 C93 74, 88 106, 62 128"
                      fill="none"
                      stroke="#d4d4d8"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <rect
                      x="48"
                      y="124"
                      width="18"
                      height="10"
                      rx="3"
                      transform="rotate(-38 57 129)"
                      fill="#18181f"
                      stroke={activeAccent}
                      strokeWidth="1.8"
                    />
                  </svg>
                </div>
              )}

              {/* VIEW B: 3D-Tilt High-Res Album Cover Sleeve */}
              {deckView === 'cover' && (
                <div
                  onPointerDown={(e) => {
                    deckSwipeXRef.current = e.clientX;
                  }}
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
                    const y = ((e.clientY - r.top) / r.height - 0.5) * -14;
                    setTilt({ x, y });
                  }}
                  onPointerUp={(e) => {
                    if (deckSwipeXRef.current === null) return;
                    const dx = e.clientX - deckSwipeXRef.current;
                    deckSwipeXRef.current = null;
                    if (Math.abs(dx) > 48) {
                      if (dx < 0) handleNext();
                      else handlePrev();
                    }
                  }}
                  onPointerLeave={() => {
                    setTilt({ x: 0, y: 0 });
                    deckSwipeXRef.current = null;
                  }}
                  className="w-[258px] h-[258px] sm:w-[292px] sm:h-[292px] rounded-2xl overflow-hidden border border-white/15 relative transition-transform duration-200 my-1 touch-pan-y select-none"
                  style={{
                    transform: `perspective(800px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
                    boxShadow: `0 22px 60px rgba(${theme.rgb}, 0.28)`,
                  }}
                >
                  <EditorialArtwork
                    type={currentTrack.artType}
                    accent={activeAccent}
                    title={currentTrack.title}
                    coverUrl={currentTrack.coverUrl}
                  />
                </div>
              )}

              {/* VIEW C: 60 FPS Mirrored RTA Spectrum Analyzer */}
              {deckView === 'spectrum' && (
                <div
                  className="w-full max-w-md h-[256px] sm:h-[280px] rounded-2xl pulse-card p-3 my-1 relative overflow-hidden"
                  style={{ borderColor: `rgba(${theme.rgb}, 0.35)` }}
                >
                  <div className="absolute top-3 left-3.5 text-[9px] font-mono uppercase tracking-[0.18em] text-white/45 z-10">
                    RTA · {prefs.spectrumFps} FPS · PEAK HOLD
                  </div>
                  <SpectrumCanvas
                    engine={engineRef.current}
                    isPlaying={isPlaying}
                    accent={activeAccent}
                    fpsCap={effectivePowerTier === 'eco' ? 30 : prefs.spectrumFps}
                  />
                </div>
              )}

              {/* Track Title + Always-Visible Clickable Album Cover Preview */}
              <div className="w-full max-w-md mt-4 flex items-center gap-3.5 px-1">
                {deckView !== 'cover' && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setDeckView('cover');
                    }}
                    className="w-14 h-14 rounded-xl overflow-hidden border shrink-0 shadow-lg active:scale-95 transition cursor-pointer"
                    style={{ borderColor: `rgba(${theme.rgb}, 0.48)` }}
                    aria-label="Open Album Cover"
                  >
                    <EditorialArtwork
                      type={currentTrack.artType}
                      accent={activeAccent}
                      title={currentTrack.title}
                      coverUrl={currentTrack.coverUrl}
                      compact
                    />
                  </button>
                )}

                <div className="min-w-0 flex-1">
                  <div className="text-[9px] font-mono uppercase tracking-[0.22em]" style={{ color: theme.soft }}>
                    Now Mastering
                  </div>
                  <h1 className="text-xl sm:text-2xl font-semibold tracking-tight truncate">{currentTrack.title}</h1>
                  <p className="text-xs font-mono text-white/55 truncate">
                    {currentTrack.artist} · {currentTrack.bpm} BPM · {currentTrack.musicalKey}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={togglePinFxToTrack}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition active:scale-95 cursor-pointer ${
                    pinnedFxMap[currentTrack.id] ? 'pulse-btn-active' : 'pulse-card text-white/60 hover:text-white'
                  }`}
                  aria-label="Pin FX to Track"
                >
                  <Pin className="w-4 h-4" />
                </button>
              </div>

              {/* 4 One-Tap Vibe Mode Pills */}
              <div className="w-full max-w-md grid grid-cols-4 gap-2 mt-4">
                {VIBE_MODES.map((v) => {
                  const active = dsp.vibe === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => applyVibeMode(v.id)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-mono uppercase tracking-[0.12em] transition active:scale-95 cursor-pointer ${
                        active ? 'pulse-btn-active font-semibold' : 'pulse-card text-white/60 hover:text-white'
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Swipeable Lyric-Reactive Theme Pill + Clickable Synced Lyrics */}
            <div className="lg:col-span-5 pulse-card rounded-2xl p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    colorSwipeXRef.current = e.clientX;
                  }}
                  onPointerUp={(e) => {
                    if (colorSwipeXRef.current === null) return;
                    const dx = e.clientX - colorSwipeXRef.current;
                    colorSwipeXRef.current = null;
                    if (Math.abs(dx) > 26) {
                      cyclePurpleShade(dx < 0 ? 1 : -1);
                    }
                  }}
                  onClick={() => {
                    triggerHaptic(8);
                    setPrefs((p) => {
                      const next = !p.lyricReactive;
                      showToast(
                        next ? 'Lyric-Reactive Colors · ON' : `Locked · ${PURPLE_SHADES[p.purpleShade]?.name}`
                      );
                      return { ...p, lyricReactive: next };
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase tracking-[0.12em] border transition cursor-pointer touch-pan-y select-none"
                  style={{
                    borderColor: prefs.lyricReactive ? activeAccent : 'rgba(255,255,255,0.14)',
                    backgroundColor: prefs.lyricReactive ? `rgba(${theme.rgb}, 0.16)` : 'rgba(255,255,255,0.03)',
                    color: prefs.lyricReactive ? theme.soft : 'rgba(255,255,255,0.55)',
                  }}
                >
                  <Sparkles className="w-3 h-3" />
                  {prefs.lyricReactive
                    ? `Lyric Reactive · ${theme.label}`
                    : `Locked · ${PURPLE_SHADES[prefs.purpleShade]?.name}`}
                </button>
                <span className="text-[10px] font-mono text-white/40">{currentTrack.mood}</span>
              </div>

              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {(currentTrack.lyrics || []).length > 0 ? (
                  currentTrack.lyrics.map((line, i) => {
                    const active = i === activeLyricIndex;
                    const linePal = getLineMoodPalette(line.text, prefs.purpleShade);
                    return (
                      <button
                        key={`${line.time}-${i}`}
                        type="button"
                        onClick={async () => {
                          triggerHaptic(8);
                          const el = engineRef.current.getActiveEl();
                          if (!el || !el.src) {
                            await playTrackById(currentTrack.id, true);
                          }
                          handleSeek(line.time + 0.05);
                          setCurrentTime(line.time + 0.05);
                        }}
                        className={`w-full text-left transition-all duration-300 cursor-pointer rounded-xl px-2.5 py-2 flex items-center gap-2.5 ${
                          active
                            ? 'text-white text-sm sm:text-base font-medium'
                            : 'text-white/45 text-xs sm:text-sm hover:text-white/75'
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: `rgba(${theme.rgb}, 0.16)`,
                                borderLeft: `2px solid ${activeAccent}`,
                                textShadow: `0 0 18px rgba(${theme.rgb}, 0.5)`,
                              }
                            : undefined
                        }
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: linePal.accent,
                            opacity: active ? 1 : 0.5,
                            boxShadow: active ? `0 0 8px ${linePal.accent}` : 'none',
                          }}
                        />
                        <span className="flex-1">{line.text}</span>
                      </button>
                    );
                  })
                ) : (
                  <p className="text-xs font-mono text-white/40 py-6 text-center">
                    No synced lyrics cached yet for this track.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================== PAGE 2: SMART LIBRARY ======================== */}
        {activePage === 'library' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  placeholder="Search tracks, artists, BPM, mood..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-white/30"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl pulse-btn-active text-xs font-mono uppercase tracking-[0.12em] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Import Audio
                </button>
                <button
                  type="button"
                  onClick={handleScanUnanalyzed}
                  disabled={isAnalyzing}
                  className="px-3.5 py-2.5 rounded-xl pulse-card text-xs font-mono uppercase tracking-[0.1em] text-white/75 hover:text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Activity className="w-3.5 h-3.5" /> {isAnalyzing ? 'Scanning...' : 'Scan BPM'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white/[0.04] border border-white/10">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'cloud', label: 'Studio Demos' },
                  { id: 'local', label: `Offline Vault (${tracks.filter((t) => t.source === 'local').length})` },
                  { id: 'playlists', label: 'Playlists' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLibraryTab(t.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-mono transition cursor-pointer ${
                      libraryTab === t.id ? 'pulse-btn-active font-semibold' : 'text-white/55 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="text-[10px] font-mono text-white/45">
                Offline Vault · {formatBytes(vaultBytes)}
              </span>
            </div>

            {libraryTab !== 'playlists' && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'All Vibes' },
                  { id: 'Late Night', label: 'Late Night' },
                  { id: 'High Energy', label: 'High Energy' },
                  { id: 'Deep Focus', label: 'Deep Focus' },
                  { id: 'pinned', label: 'Pinned FX' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMoodFilter(m.id)}
                    className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.12em] shrink-0 transition cursor-pointer ${
                      moodFilter === m.id ? 'pulse-btn-active' : 'pulse-card text-white/55 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}

            {libraryTab !== 'playlists' && weeklyAnthem.track && (
              <div
                className="rounded-2xl p-3.5 border flex items-center justify-between gap-3"
                style={{
                  background: `linear-gradient(120deg, rgba(${theme.rgb}, 0.16) 0%, rgba(255,255,255,0.02) 70%)`,
                  borderColor: `rgba(${theme.rgb}, 0.35)`,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/15 shrink-0">
                    <EditorialArtwork
                      type={weeklyAnthem.track.artType}
                      accent={activeAccent}
                      title={weeklyAnthem.track.title}
                      coverUrl={weeklyAnthem.track.coverUrl}
                      compact
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[9px] font-mono uppercase tracking-[0.2em]" style={{ color: theme.soft }}>
                      #1 Weekly Anthem · {weeklyAnthem.plays > 0 ? `${weeklyAnthem.plays} Plays` : 'Ready to Spin'}
                    </div>
                    <div className="text-sm font-semibold truncate">{weeklyAnthem.track.title}</div>
                    <div className="text-[11px] font-mono text-white/55 truncate">
                      {weeklyAnthem.track.artist} · {weeklyAnthem.track.bpm} BPM
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => playTrackById(weeklyAnthem.track.id, true)}
                  className="px-3.5 py-2 rounded-xl pulse-btn-active text-[11px] font-mono uppercase tracking-[0.12em] shrink-0 cursor-pointer"
                >
                  Play
                </button>
              </div>
            )}

            {libraryTab === 'playlists' ? (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    placeholder="New playlist name..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-white/35 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newPlaylistName.trim()) return;
                      setPlaylists((prev) => [
                        {
                          id: `pl-${Date.now()}`,
                          name: newPlaylistName.trim(),
                          trackIds: currentTrack ? [currentTrack.id] : [],
                        },
                        ...prev,
                      ]);
                      setNewPlaylistName('');
                      showToast('Created playlist');
                    }}
                    className="px-4 py-2 rounded-xl pulse-btn-active text-xs font-mono uppercase cursor-pointer"
                  >
                    Create
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {playlists.map((pl) => (
                    <div key={pl.id} className="pulse-card rounded-2xl p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{pl.name}</div>
                        <div className="text-[11px] font-mono text-white/50">{pl.trackIds.length} tracks</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!pl.trackIds.length) return;
                          setQueueIds(pl.trackIds);
                          playTrackById(pl.trackIds[0], true);
                          showToast(`Playing ${pl.name}`);
                        }}
                        className="px-3.5 py-2 rounded-xl pulse-btn-active text-xs font-mono uppercase cursor-pointer"
                      >
                        Play All
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {filteredTracks.map((t) => {
                  const active = t.id === currentTrackId;
                  return (
                    <div
                      key={t.id}
                      className={`rounded-2xl p-3 flex items-center gap-3 transition border ${
                        active ? 'bg-white/[0.07]' : 'pulse-card hover:bg-white/[0.05]'
                      }`}
                      style={active ? { borderColor: activeAccent } : undefined}
                    >
                      <button
                        type="button"
                        onClick={() => playTrackById(t.id, true)}
                        className="w-12 h-12 rounded-xl overflow-hidden border border-white/15 shrink-0 relative cursor-pointer"
                      >
                        <EditorialArtwork
                          type={t.artType}
                          accent={activeAccent}
                          title={t.title}
                          coverUrl={t.coverUrl}
                          compact
                        />
                        {active && (
                          <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                            {isPlaying ? <Pause className="w-4 h-4 text-white" /> : <Play className="w-4 h-4 text-white" />}
                          </div>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => playTrackById(t.id, true)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-medium truncate">{t.title}</span>
                          {pinnedFxMap[t.id] && <Pin className="w-3 h-3 shrink-0" style={{ color: activeAccent }} />}
                        </div>
                        <div className="text-[11px] font-mono text-white/50 truncate">
                          {t.artist} · {t.bpm} BPM · {t.musicalKey}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[9px] font-mono uppercase text-white/60">
                            {t.source === 'local' ? 'OFFLINE' : 'DEMO'}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-white/[0.05] text-[9px] font-mono text-white/50">
                            {t.mood}
                          </span>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (!queueIds.includes(t.id)) {
                              setQueueIds((prev) => [...prev, t.id]);
                              showToast(`Queued ${t.title}`);
                            } else {
                              showToast('Already in Queue');
                            }
                          }}
                          className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center text-white/65 hover:text-white cursor-pointer"
                          aria-label="Add to Queue"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        {t.source === 'local' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteLocalTrack(t)}
                            className={`px-2 h-8 rounded-lg text-[10px] font-mono flex items-center justify-center cursor-pointer ${
                              deleteConfirmId === t.id
                                ? 'bg-red-500/30 border border-red-400 text-red-100'
                                : 'bg-white/[0.05] text-white/55 hover:text-red-300'
                            }`}
                          >
                            {deleteConfirmId === t.id ? 'Sure?' : <Trash2 className="w-3.5 h-3.5" />}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================== PAGE 3: STUDIO CONSOLE ======================== */}
        {activePage === 'studio' && (
          <div className="space-y-4">
            {smartMatch && (
              <div
                className="rounded-2xl p-3.5 border flex items-center justify-between gap-3"
                style={{
                  background: `linear-gradient(120deg, rgba(${theme.rgb}, 0.16) 0%, rgba(255,255,255,0.02) 75%)`,
                  borderColor: `rgba(${theme.rgb}, 0.35)`,
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 shrink-0" style={{ color: activeAccent }} />
                    <span className="text-[9px] font-mono uppercase tracking-[0.18em]" style={{ color: theme.soft }}>
                      Smart Mastering Match · {smartMatch.label}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-white/55 truncate mt-0.5">{smartMatch.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => applyVibeMode(smartMatch.vibe)}
                  className="px-3 py-1.5 rounded-xl pulse-btn-active text-[10px] font-mono uppercase tracking-[0.12em] shrink-0 cursor-pointer"
                >
                  Apply Match
                </button>
              </div>
            )}

            <div className="pulse-card rounded-2xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { key: 'subExciter', label: '55Hz Sub' },
                    { key: 'slowedReverb', label: 'Slowed + Hall' },
                    { key: 'spatial8d', label: '8D Orbit' },
                    { key: 'vocalStripper', label: 'Vocal Strip' },
                  ].map((chip) => {
                    const on = Boolean(dsp[chip.key]);
                    return (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => {
                          triggerHaptic(10);
                          setDsp((d) => ({ ...d, [chip.key]: !d[chip.key] }));
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-mono uppercase tracking-[0.1em] flex items-center gap-1.5 transition cursor-pointer ${
                          on ? 'pulse-btn-active font-semibold' : 'bg-white/[0.04] border border-white/10 text-white/55'
                        }`}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: on ? activeAccent : '#52525b' }}
                        />
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={togglePinFxToTrack}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-mono uppercase tracking-[0.12em] flex items-center gap-1.5 cursor-pointer ${
                    currentTrack && pinnedFxMap[currentTrack.id]
                      ? 'pulse-btn-active'
                      : 'bg-white/[0.05] border border-white/10 text-white/70'
                  }`}
                >
                  <Pin className="w-3 h-3" />
                  {currentTrack && pinnedFxMap[currentTrack.id] ? 'Pinned' : 'Pin FX'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/50 border border-white/10">
                {[
                  { id: 'eq', label: 'EQ & Tone' },
                  { id: 'fx', label: 'FX & Spatial' },
                  { id: 'ambience', label: 'Ambience & Loop' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setStudioTab(t.id);
                    }}
                    className={`py-2 rounded-lg text-[10px] sm:text-xs font-mono uppercase tracking-[0.1em] transition cursor-pointer ${
                      studioTab === t.id ? 'pulse-btn-active font-semibold' : 'text-white/50 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {studioTab === 'eq' && (
              <div className="space-y-4">
                <div className="pulse-card rounded-2xl p-4 space-y-4">
                  <EqResponseCurve eq={dsp.eq} accent={activeAccent} />

                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(EQ_PRESETS).map(([k, p]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          triggerHaptic(8);
                          setDsp((d) => ({ ...d, eq: [...p.values] }));
                          showToast(`EQ · ${p.label}`);
                        }}
                        className="px-3 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-[10px] font-mono text-white/75 hover:text-white cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-5 gap-1 pt-2">
                    {EQ_BANDS.map((b, idx) => (
                      <VerticalFader
                        key={b.freq}
                        label={b.label}
                        value={dsp.eq[idx] || 0}
                        accent={activeAccent}
                        onChange={(val) => {
                          if (val === 0) triggerHaptic(8);
                          setDsp((d) => {
                            const next = [...d.eq];
                            next[idx] = val;
                            return { ...d, eq: next };
                          });
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="pulse-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold">55Hz Sub-Bass Exciter</div>
                        <div className="text-[10px] font-mono text-white/45">Harmonic soft-clip saturation</div>
                      </div>
                      <HardwareToggle
                        checked={dsp.subExciter}
                        onChange={(v) => setDsp((d) => ({ ...d, subExciter: v }))}
                        accent={activeAccent}
                      />
                    </div>
                    <TactileSlider
                      label="Exciter Drive"
                      value={dsp.subDrive}
                      min={0.1}
                      max={0.9}
                      step={0.02}
                      accent={activeAccent}
                      displayValue={`${Math.round(dsp.subDrive * 100)}%`}
                      onChange={(v) => setDsp((d) => ({ ...d, subDrive: v }))}
                    />
                  </div>

                  <div className="pulse-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold">Brickwall Peak Limiter</div>
                        <div className="text-[10px] font-mono text-white/45">
                          Ceiling {prefs.limiterCeiling.toFixed(1)} dB
                        </div>
                      </div>
                      <span className="text-xs font-mono" style={{ color: activeAccent }}>
                        GR -{limiterGr.toFixed(1)} dB
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full transition-all duration-100 rounded-full"
                        style={{
                          width: `${clamp((limiterGr / 12) * 100, 2, 100)}%`,
                          backgroundColor: activeAccent,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {studioTab === 'fx' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="pulse-card rounded-2xl p-4 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold">Slowed + Warm Hall Reverb</div>
                      <div className="text-[10px] font-mono text-white/45">True tape pitch-drop + stereo hall IR</div>
                    </div>
                    <HardwareToggle
                      checked={dsp.slowedReverb}
                      onChange={(v) => setDsp((d) => ({ ...d, slowedReverb: v }))}
                      accent={activeAccent}
                    />
                  </div>
                  <TactileSlider
                    label="Tape Speed"
                    value={dsp.tapeSpeed}
                    min={0.72}
                    max={1.15}
                    step={0.01}
                    accent={activeAccent}
                    displayValue={`${dsp.tapeSpeed.toFixed(2)}x`}
                    onChange={(v) => setDsp((d) => ({ ...d, tapeSpeed: v }))}
                  />
                  <TactileSlider
                    label="Hall Reverb Wet"
                    value={dsp.reverbWet}
                    min={0}
                    max={0.85}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.reverbWet * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, reverbWet: v }))}
                  />
                </div>

                <div className="space-y-3">
                  <div className="pulse-card rounded-2xl p-4 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold">8D Spatial Orbit + Pinna Filter</div>
                        <div className="text-[10px] font-mono text-white/45">Audio-thread LFO pan & depth sweep</div>
                      </div>
                      <HardwareToggle
                        checked={dsp.spatial8d}
                        onChange={(v) => setDsp((d) => ({ ...d, spatial8d: v }))}
                        accent={activeAccent}
                      />
                    </div>
                    <TactileSlider
                      label="Orbit Speed"
                      value={dsp.spatialSpeed}
                      min={0.08}
                      max={0.5}
                      step={0.01}
                      accent={activeAccent}
                      displayValue={`${dsp.spatialSpeed.toFixed(2)} Hz`}
                      onChange={(v) => setDsp((d) => ({ ...d, spatialSpeed: v }))}
                    />
                  </div>

                  <div className="pulse-card rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold">Mid/Side Vocal Stripper (L − R)</div>
                      <div className="text-[10px] font-mono text-white/45">Zero-latency side-channel karaoke mode</div>
                    </div>
                    <HardwareToggle
                      checked={dsp.vocalStripper}
                      onChange={(v) => setDsp((d) => ({ ...d, vocalStripper: v }))}
                      accent={activeAccent}
                    />
                  </div>
                </div>
              </div>
            )}

            {studioTab === 'ambience' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="pulse-card rounded-2xl p-4 space-y-3">
                  <div className="text-xs font-semibold flex items-center gap-2">
                    <Waves className="w-3.5 h-3.5" style={{ color: activeAccent }} />
                    4 Procedural Atmosphere Layers
                  </div>
                  <TactileSlider
                    label="Midnight Rain"
                    value={dsp.rainGain}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.rainGain * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, rainGain: v }))}
                  />
                  <TactileSlider
                    label="Vinyl Crackle"
                    value={dsp.vinylGain}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.vinylGain * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, vinylGain: v }))}
                  />
                  <TactileSlider
                    label="Deep Brown Noise"
                    value={dsp.brownGain}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.brownGain * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, brownGain: v }))}
                  />
                  <TactileSlider
                    label="40Hz Gamma Binaural"
                    value={dsp.gammaGain}
                    min={0}
                    max={1}
                    step={0.02}
                    accent={activeAccent}
                    displayValue={`${Math.round(dsp.gammaGain * 100)}%`}
                    onChange={(v) => setDsp((d) => ({ ...d, gammaGain: v }))}
                  />
                </div>

                <div className="pulse-card rounded-2xl p-4 space-y-4">
                  <div className="text-xs font-semibold">A-B Looper & Auto "Best Part" Pins</div>
                  <div className="grid grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLoopA(currentTime);
                        showToast(`Loop A · ${formatTime(currentTime)}`);
                      }}
                      className="py-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-mono cursor-pointer"
                    >
                      A: {loopA !== null ? formatTime(loopA) : '--'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoopB(currentTime);
                        if (loopA !== null && currentTime > loopA) setLoopEnabled(true);
                        showToast(`Loop B · ${formatTime(currentTime)}`);
                      }}
                      className="py-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-mono cursor-pointer"
                    >
                      B: {loopB !== null ? formatTime(loopB) : '--'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoopEnabled((v) => !v)}
                      className={`py-2 rounded-xl text-[11px] font-mono cursor-pointer ${
                        loopEnabled ? 'pulse-btn-active' : 'bg-white/[0.05] border border-white/10 text-white/60'
                      }`}
                    >
                      {loopEnabled ? 'Loop ON' : 'Loop OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoopA(null);
                        setLoopB(null);
                        setLoopEnabled(false);
                      }}
                      className="py-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-mono text-white/60 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/45">
                      Detected Auto Pins (1-Tap Loop)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(currentTrack?.autoPins || []).map((pin, idx) => (
                        <button
                          key={`${pin.label}-${idx}`}
                          type="button"
                          onClick={() => {
                            const end = Math.min(duration, pin.time + 8);
                            setLoopA(pin.time);
                            setLoopB(end);
                            setLoopEnabled(true);
                            handleSeek(pin.time);
                            showToast(`Looping ${pin.label} (${formatTime(pin.time)})`);
                          }}
                          className="px-3 py-1.5 rounded-xl pulse-card text-[11px] font-mono hover:border-white/30 cursor-pointer"
                        >
                          {pin.label} · {formatTime(pin.time)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ---------------- CENTERED UP NEXT QUEUE POPOVER ---------------- */}
      {showQueue && (
        <div className="fixed inset-x-3 bottom-[168px] md:bottom-[98px] z-40 flex justify-center pointer-events-none">
          <div
            className="pointer-events-auto w-full max-w-md rounded-2xl bg-zinc-950/95 backdrop-blur-2xl border p-4 shadow-2xl space-y-3"
            style={{ borderColor: `rgba(${theme.rgb}, 0.42)` }}
          >
            <div className="flex items-center justify-between">
              <div className="text-xs font-mono uppercase tracking-[0.18em]" style={{ color: theme.soft }}>
                Up Next Queue · {queueIds.length}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={smartFillQueue}
                  className="px-2 py-1 rounded-lg bg-white/[0.06] text-[10px] font-mono text-white/75 cursor-pointer"
                >
                  Smart Fill
                </button>
                <button
                  type="button"
                  onClick={saveQueueAsPlaylist}
                  className="px-2 py-1 rounded-lg bg-white/[0.06] text-[10px] font-mono text-white/75 cursor-pointer"
                >
                  Save PL
                </button>
                <button
                  type="button"
                  onClick={() => setShowQueue(false)}
                  className="w-7 h-7 rounded-lg bg-white/[0.06] flex items-center justify-center text-white/70 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
              {queueIds.map((id, idx) => {
                const t = tracks.find((x) => x.id === id);
                if (!t) return null;
                const active = id === currentTrackId;
                return (
                  <div
                    key={`${id}-${idx}`}
                    className={`rounded-xl px-2.5 py-2 flex items-center gap-2.5 border ${
                      active ? 'bg-white/[0.08]' : 'bg-white/[0.02] border-white/5'
                    }`}
                    style={active ? { borderColor: activeAccent } : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => playTrackById(t.id, true)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="text-xs font-medium truncate">{t.title}</div>
                      <div className="text-[10px] font-mono text-white/45 truncate">{t.artist}</div>
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveQueueItem(idx, -1)}
                        className="w-6 h-6 rounded flex items-center justify-center text-white/50 hover:text-white cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveQueueItem(idx, 1)}
                        className="w-6 h-6 rounded flex items-center justify-center text-white/50 hover:text-white cursor-pointer"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setQueueIds((prev) => prev.filter((_, i) => i !== idx))}
                        className="w-6 h-6 rounded flex items-center justify-center text-white/45 hover:text-red-300 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- PERSISTENT ALIGNED PLAY BAR + MOBILE DOCK ---------------- */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-black/92 backdrop-blur-2xl border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
        <div className="w-full h-[2px] bg-white/10">
          <div
            className="h-full transition-all duration-150"
            style={{
              width: `${duration > 0 ? clamp((currentTime / duration) * 100, 0, 100) : 0}%`,
              backgroundColor: activeAccent,
              boxShadow: `0 0 10px ${activeAccent}`,
            }}
          />
        </div>

        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5">
          {/* Mobile 2-Row Balanced Layout */}
          <div className="md:hidden space-y-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActivePage('deck')}
                className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/15 shrink-0">
                  <EditorialArtwork
                    type={currentTrack?.artType}
                    accent={activeAccent}
                    title={currentTrack?.title}
                    coverUrl={currentTrack?.coverUrl}
                    compact
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{currentTrack?.title}</div>
                  <div className="text-[10px] font-mono text-white/50 truncate">{currentTrack?.artist}</div>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white/75 active:scale-95 cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white active:scale-95 transition cursor-pointer"
                  style={{
                    backgroundColor: activeAccent,
                    boxShadow: `0 0 22px rgba(${theme.rgb}, 0.55)`,
                  }}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white/75 active:scale-95 cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowQueue((v) => !v)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
                    showQueue ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/70'
                  }`}
                >
                  <ListMusic className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-[10px] font-mono text-white/50 w-8 shrink-0">{formatTime(currentTime)}</span>
              <WaveformScrubber
                waveform={currentTrack?.waveform}
                currentTime={currentTime}
                duration={duration}
                accent={activeAccent}
                autoPins={currentTrack?.autoPins}
                loopA={loopA}
                loopB={loopB}
                onSeek={handleSeek}
              />
              <span className="text-[10px] font-mono text-white/50 w-8 text-right shrink-0">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Desktop 3-Column Balanced Layout */}
          <div className="hidden md:grid grid-cols-12 items-center gap-4">
            <div className="col-span-3 flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActivePage('deck')}
                className="w-11 h-11 rounded-xl overflow-hidden border border-white/15 shrink-0 cursor-pointer"
              >
                <EditorialArtwork
                  type={currentTrack?.artType}
                  accent={activeAccent}
                  title={currentTrack?.title}
                  coverUrl={currentTrack?.coverUrl}
                  compact
                />
              </button>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{currentTrack?.title}</div>
                <div className="text-[11px] font-mono text-white/50 truncate">{currentTrack?.artist}</div>
              </div>
            </div>

            <div className="col-span-6 flex flex-col items-center gap-1">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShuffle((v) => !v)}
                  className={`p-1.5 rounded-lg cursor-pointer ${shuffle ? '' : 'text-white/45 hover:text-white'}`}
                  style={shuffle ? { color: activeAccent } : undefined}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={handlePrev} className="p-1.5 text-white/75 hover:text-white cursor-pointer">
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white active:scale-95 transition cursor-pointer"
                  style={{
                    backgroundColor: activeAccent,
                    boxShadow: `0 0 20px rgba(${theme.rgb}, 0.5)`,
                  }}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button type="button" onClick={handleNext} className="p-1.5 text-white/75 hover:text-white cursor-pointer">
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRepeatMode((m) => (m === 'all' ? 'one' : m === 'one' ? 'off' : 'all'))}
                  className={`p-1.5 rounded-lg text-[10px] font-mono flex items-center gap-0.5 cursor-pointer ${
                    repeatMode !== 'off' ? '' : 'text-white/45 hover:text-white'
                  }`}
                  style={repeatMode !== 'off' ? { color: activeAccent } : undefined}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  {repeatMode === 'one' && <span>1</span>}
                </button>
              </div>
              <div className="w-full flex items-center gap-2.5">
                <span className="text-[10px] font-mono text-white/45 w-8">{formatTime(currentTime)}</span>
                <WaveformScrubber
                  waveform={currentTrack?.waveform}
                  currentTime={currentTime}
                  duration={duration}
                  accent={activeAccent}
                  autoPins={currentTrack?.autoPins}
                  loopA={loopA}
                  loopB={loopB}
                  onSeek={handleSeek}
                />
                <span className="text-[10px] font-mono text-white/45 w-8 text-right">{formatTime(duration)}</span>
              </div>
            </div>

            <div className="col-span-3 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowQueue((v) => !v)}
                className={`w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer ${
                  showQueue ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/70 hover:text-white'
                }`}
              >
                <ListMusic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMuted((v) => !v)}
                className="text-white/65 hover:text-white cursor-pointer"
              >
                {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setMuted(false);
                  setVolume(parseFloat(e.target.value));
                }}
                className="w-20 accent-violet-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Mobile Bottom 3-Tab Thumb-Zone Dock */}
        <nav className="md:hidden grid grid-cols-3 border-t border-white/[0.07] px-3 py-1.5">
          {[
            { id: 'deck', label: 'Deck', icon: Disc },
            { id: 'library', label: 'Library', icon: Music },
            { id: 'studio', label: 'Studio', icon: Sliders },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activePage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setActivePage(tab.id);
                }}
                className="py-1.5 flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono uppercase tracking-[0.12em] cursor-pointer"
                style={{ color: active ? activeAccent : 'rgba(255,255,255,0.48)' }}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* ---------------- ENTERPRISE 6-SECTION SETTINGS VAULT ---------------- */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-end md:items-center justify-center p-0 md:p-6">
          <div className="w-full max-w-4xl h-[90dvh] md:h-[82dvh] rounded-t-3xl md:rounded-3xl bg-zinc-950 border border-white/15 flex flex-col overflow-hidden">
            {/* Settings Header + 3 Master Rig Presets */}
            <div className="p-4 border-b border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4" style={{ color: activeAccent }} />
                  <span className="text-xs font-mono uppercase tracking-[0.2em]">Settings Vault</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center text-white/75 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="grid grid-cols-3 gap-1.5 flex-1">
                  {['flagship', 'balanced', 'minimal'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => applyMasterRigPreset(p)}
                      className="py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-[10px] font-mono uppercase tracking-[0.12em] hover:border-white/30 cursor-pointer"
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={settingsSearch}
                  onChange={(e) => setSettingsSearch(e.target.value)}
                  placeholder="Filter settings..."
                  className="sm:w-48 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder:text-white/35 focus:outline-none"
                />
              </div>
            </div>

            {/* Two-Pane Body */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              <div className="flex md:flex-col gap-1 p-2.5 border-b md:border-b-0 md:border-r border-white/10 overflow-x-auto md:w-56 shrink-0">
                {[
                  { id: 'audio', label: 'Audio & Mastering', icon: Headphones },
                  { id: 'display', label: 'Appearance & Color', icon: Sparkles },
                  { id: 'hardware', label: 'Hardware & Input', icon: Cpu },
                  { id: 'power', label: 'Power & Sleep', icon: Battery },
                  { id: 'storage', label: 'Security & Vault', icon: Shield },
                  { id: 'telemetry', label: 'Telemetry & Backup', icon: Activity },
                ].map((s) => {
                  const Icon = s.icon;
                  const active = settingsSection === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSettingsSection(s.id)}
                      className={`px-3 py-2 rounded-xl text-[11px] font-mono flex items-center gap-2 shrink-0 transition cursor-pointer ${
                        active ? 'pulse-btn-active font-semibold' : 'text-white/55 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {s.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* 1. AUDIO & MASTERING */}
                {(settingsSection === 'audio' || settingsSearch.trim()) && (
                  <div className="space-y-3">
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/45">
                      Output Device Profiles
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.values(DEVICE_PROFILES).map((prof) => (
                        <button
                          key={prof.id}
                          type="button"
                          onClick={() => {
                            setPrefs((p) => ({
                              ...p,
                              deviceProfile: prof.id,
                              hpfHz: prof.hpf,
                              btLyricsOffsetMs: prof.btOffset,
                            }));
                            setDsp((d) => ({ ...d, eq: [...prof.eq] }));
                            showToast(`Profile · ${prof.label}`);
                          }}
                          className={`p-2.5 rounded-xl text-left text-xs font-mono cursor-pointer ${
                            prefs.deviceProfile === prof.id ? 'pulse-btn-active' : 'pulse-card text-white/65'
                          }`}
                        >
                          <div>{prof.label}</div>
                          <div className="text-[10px] opacity-65">HPF {prof.hpf}Hz</div>
                        </button>
                      ))}
                    </div>

                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <TactileSlider
                        label="HPF Rumble Cutoff"
                        value={prefs.hpfHz}
                        min={20}
                        max={120}
                        step={5}
                        accent={activeAccent}
                        displayValue={`${prefs.hpfHz} Hz`}
                        onChange={(v) => setPrefs((p) => ({ ...p, hpfHz: v }))}
                      />
                      <TactileSlider
                        label="Dual-Deck Crossfade"
                        value={prefs.crossfadeSec}
                        min={0}
                        max={8}
                        step={0.5}
                        accent={activeAccent}
                        displayValue={`${prefs.crossfadeSec.toFixed(1)} s`}
                        onChange={(v) => setPrefs((p) => ({ ...p, crossfadeSec: v }))}
                      />
                      <TactileSlider
                        label="Brickwall Limiter Ceiling"
                        value={prefs.limiterCeiling}
                        min={-6}
                        max={0}
                        step={0.5}
                        accent={activeAccent}
                        displayValue={`${prefs.limiterCeiling.toFixed(1)} dB`}
                        onChange={(v) => setPrefs((p) => ({ ...p, limiterCeiling: v }))}
                      />
                      <TactileSlider
                        label="Stereo Balance (L / R)"
                        value={prefs.balance}
                        min={-1}
                        max={1}
                        step={0.05}
                        accent={activeAccent}
                        displayValue={
                          prefs.balance === 0
                            ? 'Center'
                            : prefs.balance < 0
                            ? `L ${Math.round(-prefs.balance * 100)}%`
                            : `R ${Math.round(prefs.balance * 100)}%`
                        }
                        onChange={(v) => setPrefs((p) => ({ ...p, balance: v }))}
                      />
                      <TactileSlider
                        label="Bluetooth Lyrics Offset"
                        value={prefs.btLyricsOffsetMs}
                        min={-300}
                        max={300}
                        step={10}
                        accent={activeAccent}
                        displayValue={`${prefs.btLyricsOffsetMs > 0 ? '+' : ''}${prefs.btLyricsOffsetMs} ms`}
                        onChange={(v) => setPrefs((p) => ({ ...p, btLyricsOffsetMs: v }))}
                      />
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-white/80">Auto-Level Loudness Normalization</span>
                        <HardwareToggle
                          checked={prefs.autoLevel}
                          onChange={(v) => setPrefs((p) => ({ ...p, autoLevel: v }))}
                          accent={activeAccent}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. APPEARANCE & COLOR CUSTOMIZATION */}
                {(settingsSection === 'display' || settingsSearch.trim()) && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/45">
                        Signature Purple Shades
                      </div>
                      <span className="text-[10px] font-mono" style={{ color: theme.soft }}>
                        Active · {theme.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {PURPLE_SHADE_ORDER.map((id) => {
                        const sh = PURPLE_SHADES[id];
                        const active = prefs.purpleShade === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              triggerHaptic(8);
                              setPrefs((p) => ({ ...p, purpleShade: id }));
                              showToast(`Signature Shade · ${sh.name}`);
                            }}
                            className={`p-2.5 rounded-xl flex items-center gap-2 text-xs font-mono cursor-pointer ${
                              active ? 'pulse-btn-active' : 'pulse-card text-white/70'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0"
                              style={{
                                backgroundColor: sh.accent,
                                boxShadow: active ? `0 0 10px ${sh.accent}` : 'none',
                              }}
                            />
                            <span className="truncate">{sh.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs text-white">Lyric-Reactive Theme Engine</div>
                          <div className="text-[10px] font-mono text-white/45">
                            Morphs accent per lyric line (swipe badge on Deck anytime)
                          </div>
                        </div>
                        <HardwareToggle
                          checked={prefs.lyricReactive}
                          onChange={(v) => setPrefs((p) => ({ ...p, lyricReactive: v }))}
                          accent={activeAccent}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white">True #000000 Pure OLED Black</span>
                        <HardwareToggle
                          checked={prefs.pureOled}
                          onChange={(v) => setPrefs((p) => ({ ...p, pureOled: v }))}
                          accent={activeAccent}
                        />
                      </div>
                      <TactileSlider
                        label="Ambient Aura Intensity"
                        value={prefs.auraIntensity}
                        min={0}
                        max={1}
                        step={0.05}
                        accent={activeAccent}
                        displayValue={`${Math.round(prefs.auraIntensity * 100)}%`}
                        onChange={(v) => setPrefs((p) => ({ ...p, auraIntensity: v }))}
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/80">Vinyl Platter Speed</span>
                        <div className="flex gap-1.5">
                          {[33.3, 45].map((rpm) => (
                            <button
                              key={rpm}
                              type="button"
                              onClick={() => setPrefs((p) => ({ ...p, rpm }))}
                              className={`px-3 py-1 rounded-lg text-[11px] font-mono cursor-pointer ${
                                prefs.rpm === rpm ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/60'
                              }`}
                            >
                              {rpm} RPM
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/80">Spectrum RTA Cap</span>
                        <div className="flex gap-1.5">
                          {[60, 30].map((fps) => (
                            <button
                              key={fps}
                              type="button"
                              onClick={() => setPrefs((p) => ({ ...p, spectrumFps: fps }))}
                              className={`px-3 py-1 rounded-lg text-[11px] font-mono cursor-pointer ${
                                prefs.spectrumFps === fps ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/60'
                              }`}
                            >
                              {fps} FPS
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-white/10">
                        <span className="text-xs text-white/80">3-Act Cinematic Boot Opening</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowSettings(false);
                              setOpeningAct(1);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.06] text-[10px] font-mono text-white/75 cursor-pointer"
                          >
                            Replay
                          </button>
                          <HardwareToggle
                            checked={prefs.bootOpening}
                            onChange={(v) => setPrefs((p) => ({ ...p, bootOpening: v }))}
                            accent={activeAccent}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. HARDWARE & INPUT */}
                {(settingsSection === 'hardware' || settingsSearch.trim()) && (
                  <div className="space-y-3">
                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white">X-Axis Linear Motor Haptics</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => triggerHaptic([12, 30, 12])}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.06] text-[10px] font-mono text-white/75 cursor-pointer"
                          >
                            Test Pulse
                          </button>
                          <HardwareToggle
                            checked={prefs.haptics}
                            onChange={(v) => setPrefs((p) => ({ ...p, haptics: v }))}
                            accent={activeAccent}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white">OS Lock-Screen MediaSession</span>
                        <HardwareToggle
                          checked={prefs.mediaSession}
                          onChange={(v) => setPrefs((p) => ({ ...p, mediaSession: v }))}
                          accent={activeAccent}
                        />
                      </div>
                    </div>

                    <div className="pulse-card rounded-2xl p-3.5 space-y-2.5">
                      <div className="text-[10px] font-mono uppercase tracking-[0.16em]" style={{ color: theme.soft }}>
                        iQOO Neo 10R · OriginOS 6 Survival Checklist
                      </div>
                      {[
                        'Background power consumption -> Allow',
                        'App Battery -> Unrestricted (disable auto-pause)',
                        'Lock PULSE AUDIO app card in Recents',
                      ].map((step, idx) => {
                        const done = Boolean(prefs.originChecklist?.[idx]);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setPrefs((p) => {
                                const arr = [...(p.originChecklist || [false, false, false])];
                                arr[idx] = !arr[idx];
                                return { ...p, originChecklist: arr };
                              })
                            }
                            className="w-full flex items-center gap-2.5 text-left text-xs text-white/80 cursor-pointer"
                          >
                            <span
                              className="w-4 h-4 rounded border flex items-center justify-center shrink-0"
                              style={{
                                borderColor: done ? activeAccent : 'rgba(255,255,255,0.25)',
                                backgroundColor: done ? activeAccent : 'transparent',
                              }}
                            >
                              {done && <Check className="w-3 h-3 text-white" />}
                            </span>
                            <span className={done ? 'line-through text-white/45' : ''}>{step}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. POWER & SLEEP */}
                {(settingsSection === 'power' || settingsSearch.trim()) && (
                  <div className="space-y-3">
                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-white/60">Battery Telemetry</span>
                        <span>
                          {Math.round(batteryInfo.level * 100)}% {batteryInfo.charging ? '· Charging' : '· On Battery'} ·
                          Tier: <span style={{ color: activeAccent }}>{effectivePowerTier.toUpperCase()}</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {['auto', 'full', 'eco', 'saver'].map((tier) => (
                          <button
                            key={tier}
                            type="button"
                            onClick={() => setPrefs((p) => ({ ...p, powerTier: tier }))}
                            className={`py-1.5 rounded-xl text-[10px] font-mono uppercase cursor-pointer ${
                              prefs.powerTier === tier ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/60'
                            }`}
                          >
                            {tier}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold flex items-center gap-2">
                          <Moon className="w-3.5 h-3.5" style={{ color: activeAccent }} />
                          True Sleep Timer & 45s Wind-Down
                        </span>
                        <HardwareToggle
                          checked={prefs.sleepWindDown}
                          onChange={(v) => setPrefs((p) => ({ ...p, sleepWindDown: v }))}
                          accent={activeAccent}
                        />
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {[15, 30, 45, 60].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => {
                              setSleepFinishTrack(false);
                              setSleepEndAt(Date.now() + m * 60 * 1000);
                              showToast(`Sleep Timer · ${m} min`);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/[0.06] text-xs font-mono cursor-pointer"
                          >
                            {m}m
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setSleepEndAt(null);
                            setSleepFinishTrack(true);
                            showToast('Sleep · Stop after current track');
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-mono cursor-pointer ${
                            sleepFinishTrack ? 'pulse-btn-active' : 'bg-white/[0.06]'
                          }`}
                        >
                          Track End
                        </button>
                        {(sleepEndAt || sleepFinishTrack) && (
                          <button
                            type="button"
                            onClick={() => {
                              setSleepEndAt(null);
                              setSleepFinishTrack(false);
                              engineRef.current.resetSleepWindDown();
                              showToast('Sleep Timer cancelled');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-red-500/20 text-xs font-mono text-red-200 cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSettings(false);
                          setNightClock(true);
                        }}
                        className="w-full py-2.5 rounded-xl pulse-btn-active text-xs font-mono uppercase tracking-[0.14em] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" /> Launch #000000 OLED Night Clock
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. SECURITY & VAULT */}
                {(settingsSection === 'storage' || settingsSearch.trim()) && (
                  <div className="space-y-3">
                    <div className="pulse-card rounded-2xl p-3.5 space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-semibold flex items-center gap-2">
                          {hasVaultSecurity ? (
                            <Lock className="w-3.5 h-3.5" style={{ color: activeAccent }} />
                          ) : (
                            <Unlock className="w-3.5 h-3.5 text-white/50" />
                          )}
                          Hardware Biometric & SHA-256 Vault Lock
                        </div>
                        {hasVaultSecurity && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowSettings(false);
                              setLocked(true);
                            }}
                            className="px-2.5 py-1 rounded-lg pulse-btn-active text-[10px] font-mono uppercase cursor-pointer"
                          >
                            Lock Now
                          </button>
                        )}
                      </div>

                      {/* WebAuthn Fingerprint Row */}
                      <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FingerprintMark accent={prefs.biometricCredId ? activeAccent : '#71717a'} size={22} />
                          <div className="min-w-0">
                            <div className="text-xs text-white">Device Fingerprint / Passkey</div>
                            <div className="text-[10px] font-mono text-white/45 truncate">
                              {prefs.biometricCredId
                                ? 'Enrolled · Verified via Hardware Sensor'
                                : bioSupported
                                ? 'Sensor Ready · Tap Enroll'
                                : 'Requires HTTPS on Android / Desktop'}
                            </div>
                          </div>
                        </div>
                        {prefs.biometricCredId ? (
                          <button
                            type="button"
                            onClick={() => {
                              setPrefs((p) => ({ ...p, biometricCredId: '' }));
                              showToast('Fingerprint lock removed');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-[10px] font-mono text-red-200 shrink-0 cursor-pointer"
                          >
                            Remove
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={bioBusy}
                            onClick={handleEnrollBiometric}
                            className="px-3 py-1.5 rounded-lg pulse-btn-active text-[10px] font-mono uppercase shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            {bioBusy ? '...' : 'Enroll'}
                          </button>
                        )}
                      </div>

                      {/* Salted SHA-256 PIN Setup */}
                      <div className="space-y-2">
                        <div className="text-[10px] font-mono text-white/50">
                          {prefs.pinHash
                            ? 'SHA-256 Salted PIN Active (5-try 30s lockout)'
                            : 'Set 4-Digit Cryptographic Backup PIN'}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={pinDraft}
                            onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            placeholder="4-digit PIN"
                            className="w-32 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-mono text-white"
                          />
                          <button
                            type="button"
                            onClick={handleSaveSecurePin}
                            className="px-3 py-1.5 rounded-xl pulse-btn-active text-[11px] font-mono cursor-pointer"
                          >
                            {prefs.pinHash ? 'Update PIN' : 'Save PIN'}
                          </button>
                          {prefs.pinHash && (
                            <button
                              type="button"
                              onClick={() => {
                                setPrefs((p) => ({ ...p, pinHash: '', pinSalt: '', pinCode: '' }));
                                showToast('Vault PIN cleared');
                              }}
                              className="px-3 py-1.5 rounded-xl bg-red-500/20 text-[11px] font-mono text-red-200 cursor-pointer"
                            >
                              Clear PIN
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Auto-Lock Timer */}
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                        <span className="text-[11px] text-white/75">Auto-Lock After Background</span>
                        <div className="flex gap-1">
                          {[0, 1, 5, 15].map((mins) => (
                            <button
                              key={mins}
                              type="button"
                              onClick={() => setPrefs((p) => ({ ...p, autoLockMinutes: mins }))}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono cursor-pointer ${
                                prefs.autoLockMinutes === mins ? 'pulse-btn-active' : 'bg-white/[0.05] text-white/55'
                              }`}
                            >
                              {mins === 0 ? 'Off' : `${mins}m`}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Split IndexedDB Offline Vault */}
                    <div className="pulse-card rounded-2xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span>Split IndexedDB Offline Vault</span>
                        <span style={{ color: theme.soft }}>{formatBytes(vaultBytes)}</span>
                      </div>
                      <div className="text-[10px] font-mono text-white/45">
                        Persistent Storage: {persistGranted ? 'Protected by OS' : 'Standard Browser Quota'}
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await vaultClearAll();
                          setVaultBytes(0);
                          setTracks((prev) => prev.filter((t) => t.source !== 'local'));
                          showToast('Cleared local offline vault');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-400/40 text-[10px] font-mono text-red-200 cursor-pointer"
                      >
                        Clear Local Vault
                      </button>
                    </div>

                    <div className="pulse-card rounded-2xl p-3.5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white">Auto ID3v2 Cover & Tag Extraction</span>
                        <HardwareToggle
                          checked={prefs.autoId3}
                          onChange={(v) => setPrefs((p) => ({ ...p, autoId3: v }))}
                          accent={activeAccent}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white">Auto LRCLIB Synced Lyrics Fetch</span>
                        <HardwareToggle
                          checked={prefs.autoLrclib}
                          onChange={(v) => setPrefs((p) => ({ ...p, autoLrclib: v }))}
                          accent={activeAccent}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. TELEMETRY & BACKUP */}
                {(settingsSection === 'telemetry' || settingsSearch.trim()) && (
                  <div className="space-y-3">
                    <div className="pulse-card rounded-2xl p-3.5 grid grid-cols-3 gap-2 text-center font-mono">
                      <div>
                        <div className="text-[10px] text-white/45">DAC RATE</div>
                        <div className="text-sm">{(engineRef.current.sampleRate / 1000).toFixed(1)}kHz</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/45">RAM BLOBS</div>
                        <div className="text-sm">{engineRef.current.getActiveBlobCount()} / 2</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/45">ANALYZED</div>
                        <div className="text-sm">
                          {tracks.filter((t) => t.analyzed).length} / {tracks.length}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleExportConfig}
                        className="px-4 py-2 rounded-xl pulse-btn-active text-xs font-mono flex items-center gap-2 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Export Rig JSON
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyConfig}
                        className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-mono text-white/80 flex items-center gap-2 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy JSON
                      </button>
                      <label className="px-4 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-mono text-white/80 flex items-center gap-2 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" /> Import JSON
                        <input
                          type="file"
                          accept=".json,application/json"
                          className="hidden"
                          onChange={(e) => handleImportConfig(e.target.files?.[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (!factoryConfirm) {
                            setFactoryConfirm(true);
                            setTimeout(() => setFactoryConfirm(false), 3500);
                            return;
                          }
                          Object.values(STORAGE_KEYS).forEach((k) => {
                            try {
                              window.localStorage.removeItem(k);
                            } catch {
                              // Ignore
                            }
                          });
                          setPrefs(DEFAULT_PREFS);
                          setDsp(DEFAULT_DSP);
                          setPinnedFxMap({});
                          setFactoryConfirm(false);
                          showToast('Factory Reset complete');
                        }}
                        className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-400/40 text-xs font-mono text-red-200 flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />{' '}
                        {factoryConfirm ? 'Tap Again to Reset' : 'Factory Reset'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- COMMAND PALETTE (CTRL+K) ---------------- */}
      {showCmd && (
        <div
          onClick={() => setShowCmd(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-lg flex items-start justify-center pt-16 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-zinc-950 border border-white/15 p-3 space-y-2.5 shadow-2xl"
          >
            <div className="flex items-center gap-2 px-2">
              <Search className="w-4 h-4 text-white/45" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to track, vibe, or shade..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none py-1.5"
              />
              <button type="button" onClick={() => setShowCmd(false)} className="text-white/50 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1">
              {tracks
                .filter((t) => `${t.title} ${t.artist} ${t.mood}`.toLowerCase().includes(cmdQuery.toLowerCase()))
                .map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      playTrackById(t.id, true);
                      setShowCmd(false);
                      setCmdQuery('');
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="text-xs font-medium truncate">{t.title}</span>
                    <span className="text-[10px] font-mono text-white/45">{t.bpm} BPM</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------------- ZEN MODE OVERLAY ---------------- */}
      {zenMode && currentTrack && (
        <div
          className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center"
          style={{
            background: `radial-gradient(circle at 50% 45%, rgba(${theme.rgb}, 0.25) 0%, #000000 72%)`,
          }}
        >
          <button
            type="button"
            onClick={() => setZenMode(false)}
            className="fixed top-5 right-5 w-10 h-10 rounded-xl pulse-card flex items-center justify-center text-white/75 cursor-pointer"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <div className="w-60 h-60 rounded-3xl overflow-hidden border border-white/15 shadow-2xl mb-6">
            <EditorialArtwork
              type={currentTrack.artType}
              accent={activeAccent}
              title={currentTrack.title}
              coverUrl={currentTrack.coverUrl}
            />
          </div>
          <h2 className="text-2xl font-semibold">{currentTrack.title}</h2>
          <p className="text-xs font-mono text-white/50 mt-1">{currentTrack.artist}</p>
          {activeLyricText && (
            <p className="mt-6 max-w-md text-base font-medium transition-colors duration-500" style={{ color: theme.soft }}>
              {activeLyricText}
            </p>
          )}
          <button
            type="button"
            onClick={handleTogglePlay}
            className="mt-8 w-14 h-14 rounded-full flex items-center justify-center text-white cursor-pointer"
            style={{ backgroundColor: activeAccent, boxShadow: `0 0 30px rgba(${theme.rgb}, 0.6)` }}
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
          </button>
        </div>
      )}

      {/* ---------------- #000000 OLED NIGHT CLOCK OVERLAY ---------------- */}
      {nightClock && (
        <div
          onClick={() => setNightClock(false)}
          className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center cursor-pointer"
        >
          <div className="text-6xl font-mono tracking-wider text-white/35">
            {nowClock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="mt-4 text-xs font-mono text-white/25">
            {currentTrack?.title} · Tap anywhere to exit
          </div>
        </div>
      )}

      {/* ---------------- AUTOMATIC 3-ACT OPENING SEQUENCE ---------------- */}
      {openingAct > 0 && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center">
          <button
            type="button"
            onClick={() => setOpeningAct(0)}
            className="fixed top-5 right-5 px-3 py-1.5 rounded-xl bg-white/[0.06] text-[10px] font-mono uppercase tracking-[0.16em] text-white/60 cursor-pointer"
          >
            Skip
          </button>
          {openingAct === 1 && (
            <div className="flex flex-col items-center" style={{ animation: 'pulseDraw 0.8s ease forwards' }}>
              <PulseLogoMark accent={activeAccent} size={64} />
              <div className="mt-4 text-sm font-semibold tracking-[0.28em]">
                PULSE <span style={{ color: activeAccent }}>AUDIO</span>
              </div>
              <div className="mt-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-white/45">
                Private Mastering Rig
              </div>
            </div>
          )}
          {openingAct === 2 && weeklyAnthem.track && (
            <div className="flex flex-col items-center space-y-4" style={{ animation: 'pulseDraw 0.6s ease forwards' }}>
              <div className="text-[10px] font-mono uppercase tracking-[0.22em]" style={{ color: theme.soft }}>
                #1 Weekly Anthem
              </div>
              <div
                className="w-36 h-36 rounded-full overflow-hidden border-2 pulse-vinyl-spin shadow-2xl"
                style={{ borderColor: activeAccent, boxShadow: `0 0 40px rgba(${theme.rgb}, 0.4)` }}
              >
                <EditorialArtwork
                  type={weeklyAnthem.track.artType}
                  accent={activeAccent}
                  title={weeklyAnthem.track.title}
                  coverUrl={weeklyAnthem.track.coverUrl}
                  compact
                />
              </div>
              <div>
                <div className="text-lg font-semibold">{weeklyAnthem.track.title}</div>
                <div className="text-xs font-mono text-white/50">{weeklyAnthem.track.artist}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------------- FLOATING HARDWARE TOAST (ABOVE PLAY BAR) ---------------- */}
      {toast && (
        <div
          className="fixed bottom-[174px] md:bottom-[104px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-zinc-900/95 border text-[11px] font-mono text-white shadow-xl pointer-events-none whitespace-nowrap"
          style={{ borderColor: `rgba(${theme.rgb}, 0.45)` }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <PulseErrorBoundary>
      <PulseAudioCore />
    </PulseErrorBoundary>
  );
}

export default App;
