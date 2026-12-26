import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Command, Disc, Maximize2, Music, Settings, Sliders, User } from 'lucide-react';

import { COLOR_THEMES, COLOR_THEME_ORDER, SPECTRUM_PALETTES, EQ_BANDS, EQ_PRESETS, VIBE_MODES, STUDIO_FX_PRESETS, DEVICE_PROFILES, DEFAULT_PREFS, DEFAULT_DSP, DEMO_TRACK_SEEDS, hexToRgbStr, hslToHex, clamp, formatTime, formatBytes, makeSeedWaveform } from './constants/presets';
import { resolveLyricTheme } from './theme/lyricTheme';
import { STORAGE_KEYS, SECURITY_PREF_KEYS, safeReadJson, safeWriteJson, setActiveVaultUid, vaultPutTrack, vaultUpdateMeta, vaultGetAllMeta, vaultGetBlob, vaultDeleteTrack, vaultClearAll } from './storage/vaultDb';
import { generateRandomHex, hashPinSalted, derivePbkdf2Fortress, verifyFortressSecret, generateSovereignRecoveryKey, computeIntegritySeal, bufToBase64Url, base64UrlToUint8Array, checkPlatformBiometrics, registerHardwareBiometric, verifyHardwareBiometric } from './security/authCrypto';
import { loadGoogleGsiScript, revokeGoogleAccessToken, fetchGoogleProfile, fetchDriveAudioFiles, fetchDriveMediaBlob } from './cloud/googleDrive';
import { isFirebaseConfigured, subscribeFirebaseAuth, signInWithFirebaseEmail, signUpWithFirebaseEmail, sendFirebasePasswordReset, signInWithFirebaseGoogle, signOutFirebase, subscribeUserRigState, saveUserRigState, type FirebaseUser } from './cloud/firebase';
import { generateDemoWavBlob, createHallImpulse, makeSoftClipCurve } from './audio/synthDemo';
import { parseID3v2, fetchLrclibLyrics } from './audio/metadata';
import { analyzeAudioBlob } from './audio/analyzer';
import { PulseDspEngine } from './audio/dspEngine';
import { PulseErrorBoundary, PulseLogoMark, FingerprintMark, GoogleColorMark, CloudMark, KeyMark, LogoutMark, RefreshMark, AlertMark, EditorialArtwork, HardwareToggle, TactileSlider, VerticalFader, EqResponseCurve, WaveformScrubber, SpectrumCanvas } from './components/Controls';

import AuthGate from './components/AuthGate';
import DeckView from './components/DeckView';
import LibraryView from './components/LibraryView';
import StudioView from './components/StudioView';
import PlayBarAndQueue from './components/PlayBarAndQueue';
import SettingsVault from './components/SettingsVault';
import Overlays from './components/Overlays';
import type { AppCloudSession, AppDsp, AppPrefs, AppPreset, AppTrack } from './types/appView';

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function PulseAudioCore() {
  // ---------------- CORE STATE ----------------
  const [prefs, setPrefs] = useState<AppPrefs>(() => ({
    ...DEFAULT_PREFS,
    ...safeReadJson(STORAGE_KEYS.prefs, {} as Partial<AppPrefs>),
  }));
  const [dsp, setDsp] = useState<AppDsp>(() => ({
    ...DEFAULT_DSP,
    ...safeReadJson(STORAGE_KEYS.dsp, {} as Partial<AppDsp>),
  }));
  const [pinnedFxMap, setPinnedFxMap] = useState<Record<string, AppDsp>>(() =>
    safeReadJson(STORAGE_KEYS.pinned, {})
  );
  const [customPresets, setCustomPresets] = useState<AppPreset[]>(() =>
    safeReadJson(STORAGE_KEYS.customPresets, [])
  );
  const [presetNameDraft, setPresetNameDraft] = useState('');
  const [showPresetCreator, setShowPresetCreator] = useState(false);
  const [playlists, setPlaylists] = useState<Array<{ id: string; name: string; trackIds: string[] }>>(() =>
    safeReadJson(STORAGE_KEYS.playlists, [
      { id: 'pl-late-night', name: 'Late Night Sessions', trackIds: ['demo-midnight-drive', 'demo-obsidian-rain'] },
    ])
  );
  const [listenHistory, setListenHistory] = useState<Array<{ trackId: string; ts: number; timestamp?: number; playedAt?: number }>>(() =>
    safeReadJson(STORAGE_KEYS.history, [])
  );

  const [tracks, setTracks] = useState<AppTrack[]>(() =>
    DEMO_TRACK_SEEDS.map((s) => ({
      ...s,
      waveform: makeSeedWaveform(s.id),
      analyzed: true,
    }))
  );
  const [queueIds, setQueueIds] = useState<string[]>(() => DEMO_TRACK_SEEDS.map((s) => s.id));
  const [currentTrackId, setCurrentTrackId] = useState(DEMO_TRACK_SEEDS[0].id);

  // Playback State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(DEMO_TRACK_SEEDS[0].duration);
  const [volume, setVolume] = useState(0.88);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('all'); // off | all | one
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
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
  const [playlistPickerTrackId, setPlaylistPickerTrackId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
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
    const saved = { ...DEFAULT_PREFS, ...safeReadJson(STORAGE_KEYS.prefs, {}) };
    return Boolean(saved.requireAuthGate || saved.pinHash || saved.pinCode || saved.biometricCredId || saved.ownerEmail);
  });
  const [authTab, setAuthTab] = useState('signin'); // signin | signup
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [firebaseAuthBusy, setFirebaseAuthBusy] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [stealthTapCount, setStealthTapCount] = useState(0);
  const [ownerPortalUnlocked, setOwnerPortalUnlocked] = useState(false);
  const [passphraseEntry, setPassphraseEntry] = useState('');
  const [showPassphraseLogin, setShowPassphraseLogin] = useState(false);
  const [ownerCallsignDraft, setOwnerCallsignDraft] = useState(
    () => safeReadJson(STORAGE_KEYS.prefs, DEFAULT_PREFS).ownerCallsign || ''
  );
  const [passphraseDraft, setPassphraseDraft] = useState('');
  const [generatedRecoveryKey, setGeneratedRecoveryKey] = useState('');
  const [tamperDetected, setTamperDetected] = useState(false);
  const [cloudSession, setCloudSession] = useState<AppCloudSession | null>(null); // NO token in state
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [driveAuthBusy, setDriveAuthBusy] = useState(false);
  const [driveStatusMsg, setDriveStatusMsg] = useState('');
  const [showClientIdSetup, setShowClientIdSetup] = useState(false);
  const [clientIdDraft, setClientIdDraft] = useState(() => safeReadJson(STORAGE_KEYS.prefs, DEFAULT_PREFS).googleClientId || '');
  const [ownerNameDraft, setOwnerNameDraft] = useState(() => safeReadJson(STORAGE_KEYS.prefs, DEFAULT_PREFS).ownerName || '');
  const [ownerEmailDraft, setOwnerEmailDraft] = useState(() => safeReadJson(STORAGE_KEYS.prefs, DEFAULT_PREFS).ownerEmail || '');
  const [securityEvents, setSecurityEvents] = useState<
    Array<{ id: string; ts: number; type: string; detail: string }>
  >(() => safeReadJson(STORAGE_KEYS.secLog, []));
  const [cachingDriveId, setCachingDriveId] = useState<string | null>(null);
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
  const [wipeVaultConfirm, setWipeVaultConfirm] = useState(false);

  // Hardware, Telemetry & Visual Polish
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState('');
  const [vaultBytes, setVaultBytes] = useState(0);
  const [persistGranted, setPersistGranted] = useState(false);
  const [batteryInfo, setBatteryInfo] = useState({ level: 1, charging: true });
  const [sleepEndAt, setSleepEndAt] = useState<number | null>(null);
  const [sleepFinishTrack, setSleepFinishTrack] = useState(false);
  const [nowClock, setNowClock] = useState(() => new Date());

  // ---------------- REFS ----------------
  const engineRef = useRef<PulseDspEngine>(null!);
  const driveTokenRef = useRef<{ token: string; expiresAt: number } | null>(null); // STRICT RAM-ONLY OAuth Access Token
  const demoBlobsRef = useRef<Record<string, Blob>>({});
  const memoryBlobsRef = useRef<Record<string, Blob>>({});
  const memoryBlobOrderRef = useRef<string[]>([]); // Strict 2-track LRU RAM cache
  const coverUrlsRef = useRef<Record<string, string>>({});
  const listenLoggedRef = useRef<Record<string, boolean>>({});
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deckSwipeXRef = useRef<number | null>(null);
  const colorSwipeXRef = useRef<number | null>(null);
  const hiddenAtRef = useRef(0);
  const stealthTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const applyingRemoteRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeLyricRef = useRef<HTMLButtonElement | null>(null);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  if (!engineRef.current) {
    engineRef.current = new PulseDspEngine();
  }

  // ---------------- BASE HELPERS ----------------
  const triggerHaptic = useCallback(
    (pattern: number | number[] = 10) => {
      if (!prefs.haptics) return;
      try {
        if (navigator.vibrate) navigator.vibrate(pattern);
      } catch {
        // Ignore on unsupported browsers
      }
    },
    [prefs.haptics]
  );

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2300);
  }, []);

  const cacheBlobLru = useCallback((trackId: string, blob: Blob) => {
    if (!trackId || !blob) return;
    memoryBlobsRef.current[trackId] = blob;
    const order = memoryBlobOrderRef.current.filter((id) => id !== trackId);
    order.push(trackId);
    while (order.length > 2) {
      const oldest = order.shift();
      if (oldest) delete memoryBlobsRef.current[oldest];
    }
    memoryBlobOrderRef.current = order;
  }, []);

  const updateSecurityPrefs = useCallback((patchOrFn: Partial<AppPrefs> | ((prefs: AppPrefs) => Partial<AppPrefs>)) => {
    setPrefs((prev) => {
      const patch = typeof patchOrFn === 'function' ? patchOrFn(prev) : patchOrFn;
      const next = { ...prev, ...patch };
      if (next.integritySeal || next.rigFingerprint || next.passphraseHash) {
        computeIntegritySeal(next).then((seal) => {
          setPrefs((cur) => (cur.integritySeal === seal ? cur : { ...cur, integritySeal: seal }));
        });
      }
      return next;
    });
  }, []);

  const cyclePurpleShade = useCallback(
    (dir = 1) => {
      triggerHaptic(10);
      setPrefs((p) => {
        const idx = COLOR_THEME_ORDER.indexOf(p.purpleShade as (typeof COLOR_THEME_ORDER)[number]);
        const nextIdx = (idx + dir + COLOR_THEME_ORDER.length) % COLOR_THEME_ORDER.length;
        const nextShade = COLOR_THEME_ORDER[nextIdx];
        const shadeObj = COLOR_THEMES[nextShade];
        showToast(`Theme · ${shadeObj.name}`);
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
        isPlaying || currentTime > 0.2,
        prefs.customAccentHex
      ),
    [prefs.purpleShade, prefs.lyricReactive, activeLyricText, currentTrack, isPlaying, currentTime, prefs.customAccentHex]
  );

  const activeAccent = theme.accent;
  const hasVaultSecurity = Boolean(prefs.pinHash || prefs.pinCode || prefs.passphraseHash || prefs.biometricCredId);
  const isOwnerBound = Boolean(prefs.ownerEmail || hasVaultSecurity || prefs.rigFingerprint);
  const showOwnerInfo = Boolean(prefs.ownerDiagnostics);

  const weeklyAnthem = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const counts: Record<string, number> = {};
    listenHistory.forEach((h) => {
      if (h.ts >= cutoff) counts[h.trackId] = (counts[h.trackId] || 0) + 1;
    });
    let bestId: string | null = null;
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
  useEffect(() => safeWriteJson(STORAGE_KEYS.customPresets, customPresets), [customPresets]);
  useEffect(() => safeWriteJson(STORAGE_KEYS.playlists, playlists), [playlists]);
  useEffect(() => safeWriteJson(STORAGE_KEYS.history, listenHistory.slice(-200)), [listenHistory]);
  useEffect(
    () => safeWriteJson(STORAGE_KEYS.lockout, { count: failedPinCount, until: lockoutUntil }),
    [failedPinCount, lockoutUntil]
  );
  useEffect(() => safeWriteJson(STORAGE_KEYS.secLog, securityEvents.slice(0, 25)), [securityEvents]);

  // Automatic 3-Act Opening Sequence (waits until Auth Gate unlocks)
  useEffect(() => {
    if (locked || openingAct === 0) return;
    if (openingAct === 1) {
      const t = setTimeout(() => setOpeningAct(2), 1150);
      return () => clearTimeout(t);
    }
    if (openingAct === 2) {
      const t = setTimeout(() => setOpeningAct(0), 1750);
      return () => clearTimeout(t);
    }
  }, [locked, openingAct]);

  const hydrateActiveVault = useCallback(async (uid: string | null) => {
    setActiveVaultUid(uid);
    const savedMetas = await vaultGetAllMeta();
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
      const demoOrCloud = prev.filter((x) => x.source === 'demo' || x.source === 'cloud');
      const existingIds = new Set(demoOrCloud.map((x) => x.id));
      const fresh = hydrated.filter((h) => !existingIds.has(h.id));
      return [...fresh, ...demoOrCloud];
    });
    setQueueIds((prev) => {
      const existing = new Set(prev);
      const freshIds = hydrated.map((h) => h.id).filter((id) => !existing.has(id));
      return [...freshIds, ...prev];
    });
  }, []);

  // Option 2: Subscribe to Firebase Auth & Per-User Isolated Firestore Rig Sync
  useEffect(() => {
    const unsub = subscribeFirebaseAuth((user) => {
      setFirebaseUser(user);
      void hydrateActiveVault(user?.uid || null);
      if (user) {
        setOfflineMode(false);
        if (!hasVaultSecurity) {
          setLocked(false);
        }
      }
    });
    return () => unsub();
  }, [hydrateActiveVault, hasVaultSecurity]);

  useEffect(() => {
    if (!firebaseUser?.uid) return;
    const unsub = subscribeUserRigState(
      firebaseUser.uid,
      (remote) => {
        applyingRemoteRef.current = true;
        try {
          if (remote.prefs && typeof remote.prefs === 'object') {
            const cleanRemotePrefs = { ...remote.prefs } as Record<string, unknown>;
            SECURITY_PREF_KEYS.forEach((k) => delete cleanRemotePrefs[k]);
            setPrefs((prev) => ({ ...prev, ...(cleanRemotePrefs as Partial<AppPrefs>) }));
          }
          if (remote.dsp && typeof remote.dsp === 'object') {
            setDsp((prev) => ({ ...prev, ...(remote.dsp as AppDsp) }));
          }
          if (remote.pinnedFxMap && typeof remote.pinnedFxMap === 'object') {
            setPinnedFxMap(remote.pinnedFxMap as Record<string, AppDsp>);
          }
          if (Array.isArray(remote.customPresets)) {
            setCustomPresets(remote.customPresets as AppPreset[]);
          }
          if (Array.isArray(remote.playlists)) {
            setPlaylists(remote.playlists as Array<{ id: string; name: string; trackIds: string[] }>);
          }
          if (Array.isArray(remote.listenHistory)) {
            setListenHistory(
              (remote.listenHistory as Array<{ trackId: string; ts: number; timestamp?: number; playedAt?: number }>).slice(0, 200)
            );
          }
          if (Array.isArray(remote.securityEvents)) {
            setSecurityEvents(
              (remote.securityEvents as Array<{ id: string; ts: number; type: string; detail: string }>).slice(0, 25)
            );
          }
        } finally {
          setTimeout(() => {
            applyingRemoteRef.current = false;
          }, 50);
        }
      },
      () => {}
    );
    return () => unsub();
  }, [firebaseUser?.uid]);

  useEffect(() => {
    if (!firebaseUser?.uid || applyingRemoteRef.current) return;
    const timer = setTimeout(() => {
      const safePrefs = { ...prefs } as Record<string, unknown>;
      SECURITY_PREF_KEYS.forEach((k) => delete safePrefs[k]);
      void saveUserRigState(firebaseUser.uid, {
        prefs: safePrefs,
        dsp,
        pinnedFxMap,
        customPresets,
        playlists,
        listenHistory: listenHistory.slice(0, 200),
        securityEvents: securityEvents.slice(0, 25),
      }).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [firebaseUser?.uid, prefs, dsp, pinnedFxMap, customPresets, playlists, listenHistory, securityEvents]);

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

    if (!isFirebaseConfigured) {
      void hydrateActiveVault(null);
    }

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
      derivePbkdf2Fortress(prefs.pinCode, salt).then((digest) => {
        if (!alive) return;
        setPrefs((p) => ({ ...p, pinSalt: salt, pinHash: digest, pinCode: '' }));
      });
    }
    // Verify Tamper-Evident Integrity Seal on boot
    if (prefs.integritySeal) {
      computeIntegritySeal(prefs).then((expected) => {
        if (!alive) return;
        if (expected !== prefs.integritySeal) {
          setTamperDetected(true);
          setLocked(true);
        } else {
          setTamperDetected(false);
        }
      });
    }
    return () => {
      alive = false;
    };
  }, [prefs.pinCode, prefs.pinHash, prefs.integritySeal]);

  // Brute-Force Lockout Countdown
  useEffect(() => {
    if (!lockoutUntil || lockoutUntil <= Date.now()) {
      setLockoutSec(0);
      return;
    }
    const tick = () => {
      const rem = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (rem <= 0) {
        setLockoutSec(0);
        setLockoutUntil(0);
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

  // Smooth Auto-Scroll for Active Synced Lyric Line
  useEffect(() => {
    if (activePage !== 'deck' || activeLyricIndex < 0) return;
    activeLyricRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeLyricIndex, activePage]);

  // Screen Wake Lock for Night Clock & Zen Mode
  useEffect(() => {
    let active = true;
    const acquire = async () => {
      try {
        if ((nightClock || zenMode) && navigator.wakeLock?.request) {
          const sentinel = await navigator.wakeLock.request('screen');
          if (active) wakeLockRef.current = sentinel;
          else sentinel.release().catch(() => {});
        }
      } catch {
        // Ignore unsupported or battery-restricted wake locks
      }
    };
    if (nightClock || zenMode) {
      acquire();
    } else if (wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
    }
    return () => {
      active = false;
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, [nightClock, zenMode]);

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
      updateSecurityPrefs({ biometricCredId: credId });
      showToast('Hardware Fingerprint Linked');
    } catch (err) {
      showToast(getErrorMessage(err, 'Biometric setup requires HTTPS device'));
    } finally {
      setBioBusy(false);
    }
  }, [bioBusy, triggerHaptic, updateSecurityPrefs, showToast]);

  const handleSaveSecurePin = useCallback(async () => {
    if (pinDraft.length !== 4) {
      showToast('Enter exactly 4 digits');
      return;
    }
    const salt = generateRandomHex(16);
    const digest = await derivePbkdf2Fortress(pinDraft, salt);
    updateSecurityPrefs({ pinSalt: salt, pinHash: digest, pinCode: '' });
    setPinDraft('');
    triggerHaptic(14);
    showToast('PBKDF2-150K Salted Vault PIN Saved');
  }, [pinDraft, triggerHaptic, updateSecurityPrefs, showToast]);

  const logSecurityEvent = useCallback((type: string, detail: string) => {
    setSecurityEvents((prev) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ts: Date.now(), type, detail },
      ...prev.slice(0, 24),
    ]);
  }, []);

  const syncGoogleDriveLibrary = useCallback(
    async (tokenOverride: { token: string; expiresAt: number } | null = null) => {
      const tokenObj = tokenOverride || driveTokenRef.current;
      if (!tokenObj?.token || Date.now() >= tokenObj.expiresAt) {
        showToast('Sign in with Google to sync Drive');
        return;
      }
      setCloudSyncing(true);
      setDriveStatusMsg('');
      try {
        const { folderFound, files } = await fetchDriveAudioFiles(
          tokenObj.token,
          prefs.driveFolderName || 'PULSEAUDIO_LIBRARY',
          prefs.driveStrictFolder
        );
        if (!folderFound && prefs.driveStrictFolder) {
          setDriveStatusMsg(
            `Folder "${prefs.driveFolderName || 'PULSEAUDIO_LIBRARY'}" not found in Drive yet. Create it and upload audio, or disable Strict Folder mode.`
          );
          showToast(`Create "${prefs.driveFolderName || 'PULSEAUDIO_LIBRARY'}" in Drive`);
          return;
        }
        const savedMeta = await vaultGetAllMeta();
        const cachedSet = new Set(savedMeta.map((m) => m.id));
        const mapped = files.map((f) => {
          const cleanName = (f.name || 'Drive Audio').replace(/\.[^.]+$/, '');
          const parts = cleanName.split(' - ');
          const artist = parts.length > 1 ? parts[0].trim() : 'Google Drive';
          const title = parts.length > 1 ? parts.slice(1).join(' - ').trim() : cleanName;
          const id = `gdrive-${f.id}`;
          return {
            id,
            driveId: f.id,
            title,
            artist,
            album: prefs.driveFolderName || 'PULSEAUDIO_LIBRARY',
            bpm: 108,
            musicalKey: 'A Minor',
            mood: 'Late Night',
            energy: 65,
            duration: 0,
            waveform: makeSeedWaveform(id),
            autoPins: [],
            lyrics: [],
            artType: 'waves',
            source: 'cloud',
            fileSize: Number(f.size || 0),
            mimeType: f.mimeType || 'audio/mpeg',
            cachedOffline: cachedSet.has(id),
            analyzed: false,
          };
        });

        setTracks((prev) => {
          const nonCloud = prev.filter((t) => t.source !== 'cloud');
          const existingMap = new Map(prev.map((t) => [t.id, t]));
          const mergedCloud = mapped.map((m) => {
            const old = existingMap.get(m.id);
            return old ? { ...m, ...old, driveId: m.driveId, cachedOffline: m.cachedOffline } : m;
          });
          return [...mergedCloud, ...nonCloud];
        });
        setQueueIds((prev) => {
          const existing = new Set(prev);
          const fresh = mapped.map((m) => m.id).filter((id) => !existing.has(id));
          return [...fresh, ...prev];
        });
        setDriveStatusMsg(
          mapped.length
            ? `Synced ${mapped.length} encrypted-transit audio file${mapped.length > 1 ? 's' : ''} from Drive`
            : `Connected · "${prefs.driveFolderName || 'PULSEAUDIO_LIBRARY'}" is currently empty`
        );
        logSecurityEvent('DRIVE_SYNC', `Synced ${mapped.length} files (read-only scope)`);
        showToast(`Drive Synced · ${mapped.length} track${mapped.length !== 1 ? 's' : ''}`);
      } catch (err) {
        logSecurityEvent('DRIVE_ERR', getErrorMessage(err, 'Drive sync error'));
        showToast(getErrorMessage(err, 'Drive sync failed'));
      } finally {
        setCloudSyncing(false);
      }
    },
    [prefs.driveFolderName, prefs.driveStrictFolder, logSecurityEvent, showToast]
  );

  const handleGoogleDriveSignIn = useCallback(
    async (overrideClientId: string | null = null) => {
      const cid = (overrideClientId ?? prefs.googleClientId ?? '').trim();
      if (!cid || !cid.includes('.apps.googleusercontent.com')) {
        setShowClientIdSetup(true);
        showToast('Enter your origin-locked Google OAuth Client ID first');
        return;
      }
      if (driveAuthBusy) return;
      setDriveAuthBusy(true);
      try {
        const oauth2 = await loadGoogleGsiScript();
        const client = oauth2.initTokenClient({
          client_id: cid,
          scope: 'openid email profile https://www.googleapis.com/auth/drive.readonly',
          prompt: 'select_account',
          callback: async (tokenResp) => {
            try {
              if (!tokenResp || tokenResp.error || !tokenResp.access_token) {
                throw new Error(tokenResp?.error_description || tokenResp?.error || 'Google sign-in cancelled');
              }
              const token = tokenResp.access_token;
              const expiresIn = Number(tokenResp.expires_in || 3500);
              const expiresAt = Date.now() + Math.max(300, expiresIn - 60) * 1000;

              const profile = await fetchGoogleProfile(token);
              const signedEmail = (profile?.email || '').toLowerCase().trim();
              const boundEmail = (prefs.ownerEmail || '').toLowerCase().trim();

              // ZERO-TRUST SINGLE-OWNER LOCKDOWN (Fix 3: block auto-bind if rig already sealed without email)
              if ((boundEmail && signedEmail !== boundEmail) || (!boundEmail && isOwnerBound && locked)) {
                await revokeGoogleAccessToken(token);
                driveTokenRef.current = null;
                setCloudSession(null);
                logSecurityEvent(
                  'BLOCKED_LOGIN',
                  boundEmail
                    ? `Rejected unauthorized Google account: ${signedEmail || 'unknown'}`
                    : `Blocked unbound Google login on sealed rig: ${signedEmail || 'unknown'}`
                );
                showToast(
                  boundEmail
                    ? 'Unauthorized account · Token immediately revoked'
                    : 'Bind your Gmail inside Settings first · Token revoked'
                );
                setDriveAuthBusy(false);
                return;
              }

              // Store token strictly in RAM (never localStorage/IndexedDB)
              const ramToken = { token, expiresAt };
              driveTokenRef.current = ramToken;
              setCloudSession({
                email: signedEmail,
                name: profile?.name || prefs.ownerName || 'PULSE Owner',
                picture: profile?.picture || '',
                expiresAt,
              });

              // First-time owner auto-binding if rig is not yet bound
              if (!boundEmail && signedEmail) {
                updateSecurityPrefs((p) => ({
                  ownerEmail: signedEmail,
                  ownerName: p.ownerName || profile?.name || '',
                  googleClientId: cid,
                }));
              } else if (cid !== prefs.googleClientId) {
                updateSecurityPrefs({ googleClientId: cid });
              }

              triggerHaptic([10, 20, 10]);
              setLocked(false);
              setPinEntry('');
              setFailedPinCount(0);
              setLockoutUntil(0);
              setShowClientIdSetup(false);
              logSecurityEvent('GOOGLE_LOGIN', `Verified ${signedEmail} (RAM-only read-only token)`);
              showToast(`Verified · ${signedEmail}`);
              syncGoogleDriveLibrary(ramToken);
            } catch (err) {
              logSecurityEvent('AUTH_FAIL', getErrorMessage(err, 'Google auth verification failed'));
              showToast(getErrorMessage(err, 'Google verification failed'));
            } finally {
              setDriveAuthBusy(false);
            }
          },
          error_callback: () => {
            setDriveAuthBusy(false);
            showToast('Google popup closed or blocked by browser');
          },
        });
        client.requestAccessToken();
      } catch (err) {
        setDriveAuthBusy(false);
        showToast(getErrorMessage(err, 'Could not start Google Sign-In'));
      }
    },
    [
      prefs.googleClientId,
      prefs.ownerEmail,
      prefs.ownerName,
      isOwnerBound,
      locked,
      driveAuthBusy,
      triggerHaptic,
      updateSecurityPrefs,
      logSecurityEvent,
      showToast,
      syncGoogleDriveLibrary,
    ]
  );

  const handleCacheDriveTrackOffline = useCallback(
    async (track: AppTrack) => {
      if (!track?.driveId || cachingDriveId) return;
      const tok = driveTokenRef.current;
      if (!tok?.token || Date.now() >= tok.expiresAt) {
        showToast('Re-authenticate with Google to cache offline');
        return;
      }
      setCachingDriveId(track.id);
      try {
        const blob = await fetchDriveMediaBlob(tok.token, track.driveId);
        const pcm = await analyzeAudioBlob(blob);
        const updatedMeta = {
          ...track,
          ...(pcm || {}),
          fileSize: blob.size,
          cachedOffline: true,
        };
        const { coverUrl, ...storable } = updatedMeta;
        await vaultPutTrack(storable, blob);
        cacheBlobLru(track.id, blob);
        setVaultBytes((b) => b + blob.size);
        setTracks((prev) => prev.map((t) => (t.id === track.id ? updatedMeta : t)));
        logSecurityEvent('OFFLINE_CACHE', `Cached Drive track locally: ${track.title}`);
        showToast(`Saved "${track.title}" to Offline Vault`);
      } catch (err) {
        showToast(getErrorMessage(err, 'Offline cache failed'));
      } finally {
        setCachingDriveId(null);
      }
    },
    [cachingDriveId, cacheBlobLru, logSecurityEvent, showToast]
  );

  const handleFirebaseEmailSignIn = useCallback(
    async (email: string, password: string, isSignUp = false) => {
      if (!email.trim() || !password) {
        showToast('Enter email and password');
        return;
      }
      setFirebaseAuthBusy(true);
      try {
        const user = isSignUp
          ? await signUpWithFirebaseEmail(email, password)
          : await signInWithFirebaseEmail(email, password);
        setOfflineMode(false);
        setLocked(false);
        logSecurityEvent('FIREBASE_AUTH', `${isSignUp ? 'Created account' : 'Signed in'}: ${user.email || user.uid}`);
        showToast(isSignUp ? 'Account Created & Synced' : 'Signed In · Cloud Rig Active');
      } catch (err) {
        showToast(getErrorMessage(err, 'Firebase authentication failed'));
      } finally {
        setFirebaseAuthBusy(false);
      }
    },
    [logSecurityEvent, showToast]
  );

  const handleFirebaseGoogleSignIn = useCallback(async () => {
    setFirebaseAuthBusy(true);
    try {
      const user = await signInWithFirebaseGoogle();
      setOfflineMode(false);
      setLocked(false);
      logSecurityEvent('FIREBASE_GOOGLE_AUTH', `Signed in with Google: ${user.email || user.uid}`);
      showToast(`Signed In · ${user.email || 'Cloud Rig Active'}`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Google Sign-In failed'));
    } finally {
      setFirebaseAuthBusy(false);
    }
  }, [logSecurityEvent, showToast]);

  const handleFirebasePasswordReset = useCallback(
    async (email: string) => {
      if (!email.trim()) {
        showToast('Enter your email address first');
        return;
      }
      setFirebaseAuthBusy(true);
      try {
        await sendFirebasePasswordReset(email);
        showToast('Password reset email sent');
      } catch (err) {
        showToast(getErrorMessage(err, 'Could not send reset email'));
      } finally {
        setFirebaseAuthBusy(false);
      }
    },
    [showToast]
  );

  const handleFirebaseSignOut = useCallback(async () => {
    await signOutFirebase();
    setOfflineMode(false);
    setLocked(true);
    logSecurityEvent('FIREBASE_SIGN_OUT', 'Signed out of cloud rig');
    showToast('Signed Out');
  }, [logSecurityEvent, showToast]);

  const handleContinueOffline = useCallback(() => {
    triggerHaptic(8);
    setOfflineMode(true);
    void hydrateActiveVault(null);
    setLocked(false);
    showToast('Entered Offline Mode · Scoped Local Vault');
  }, [hydrateActiveVault, showToast, triggerHaptic]);

  const handlePanicRevokeAndLock = useCallback(async () => {
    const activeToken = driveTokenRef.current?.token;
    driveTokenRef.current = null;
    setCloudSession(null);
    const activeEl = engineRef.current?.getActiveEl();
    if (activeEl) activeEl.pause();
    setIsPlaying(false);
    // Strip non-cached cloud entries from memory
    setTracks((prev) => prev.filter((t) => t.source !== 'cloud' || t.cachedOffline));
    if (activeToken) {
      await revokeGoogleAccessToken(activeToken);
    }
    logSecurityEvent('PANIC_LOCK', 'Revoked RAM OAuth token & locked private vault');
    setShowSettings(false);
    setLocked(true);
    setPinEntry('');
    triggerHaptic([15, 30, 15]);
    showToast('Token Revoked · Rig Locked');
  }, [logSecurityEvent, triggerHaptic, showToast]);

  const handleCompleteOwnerSetup = useCallback(async () => {
    const emailClean = ownerEmailDraft.trim().toLowerCase();
    const nameClean = ownerNameDraft.trim();
    const callsignClean = ownerCallsignDraft.trim().toUpperCase();
    const cidClean = clientIdDraft.trim();
    const passClean = passphraseDraft.trim();

    if (!passClean || passClean.length < 6) {
      showToast('Create a unique Secret Master Passphrase (min 6 chars)');
      return;
    }
    if (!emailClean && pinDraft.length !== 4 && !prefs.biometricCredId) {
      showToast('Enter Owner Email or a 4-Digit PIN alongside Passphrase');
      return;
    }
    let nextPinSalt = prefs.pinSalt;
    let nextPinHash = prefs.pinHash;
    if (pinDraft.length > 0) {
      if (pinDraft.length !== 4) {
        showToast('Hardware PIN must be exactly 4 digits');
        return;
      }
      nextPinSalt = generateRandomHex(16);
      nextPinHash = await derivePbkdf2Fortress(pinDraft, nextPinSalt);
    }

    const passSalt = generateRandomHex(16);
    const passHash = await derivePbkdf2Fortress(passClean, passSalt);

    const recKey = generateSovereignRecoveryKey();
    const recSalt = generateRandomHex(16);
    const recHash = await derivePbkdf2Fortress(recKey, recSalt);

    const fpRaw = generateRandomHex(4).toUpperCase();
    const rigFp = prefs.rigFingerprint || `${fpRaw.slice(0, 4)}-${fpRaw.slice(4, 8)}`;

    const nextPrefs = {
      ...prefs,
      ownerName: nameClean || prefs.ownerName,
      ownerCallsign: callsignClean || (nameClean ? `${nameClean.toUpperCase()} · SOVEREIGN` : 'SOVEREIGN OWNER'),
      ownerEmail: emailClean || prefs.ownerEmail,
      googleClientId: cidClean || prefs.googleClientId,
      pinSalt: nextPinSalt,
      pinHash: nextPinHash,
      pinCode: '',
      passphraseSalt: passSalt,
      passphraseHash: passHash,
      recoveryKeySalt: recSalt,
      recoveryKeyHash: recHash,
      rigFingerprint: rigFp,
      requireAuthGate: true,
    };
    const seal = await computeIntegritySeal(nextPrefs);
    setPrefs({ ...nextPrefs, integritySeal: seal });
    setPinDraft('');
    setPassphraseDraft('');
    setGeneratedRecoveryKey(recKey);
    setTamperDetected(false);
    logSecurityEvent('SOVEREIGN_BOUND', `Fortress sealed (${rigFp}) · PBKDF2-150K active`);
    triggerHaptic([12, 24, 12, 24, 12]);
    showToast('Sovereign Fortress Sealed · Save Your Master Key');
  }, [
    ownerEmailDraft,
    ownerNameDraft,
    ownerCallsignDraft,
    clientIdDraft,
    passphraseDraft,
    pinDraft,
    prefs,
    logSecurityEvent,
    triggerHaptic,
    showToast,
  ]);

  // ---------------- PLAYBACK, LIBRARY & CONFIG HANDLERS ----------------
  const resolveTrackBlob = useCallback(
    async (track: AppTrack) => {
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
      const vaulted = await vaultGetBlob(track.id);
      if (vaulted) {
        cacheBlobLru(track.id, vaulted);
        return vaulted;
      }
      if (track.source === 'cloud' && track.driveId) {
        const tok = driveTokenRef.current;
        if (!tok?.token || Date.now() >= tok.expiresAt) {
          showToast('Sign in with Google to stream Drive tracks');
          return null;
        }
        const blob = await fetchDriveMediaBlob(tok.token, track.driveId);
        cacheBlobLru(track.id, blob);
        return blob;
      }
      return null;
    },
    [cacheBlobLru, showToast]
  );

  const playTrackById = useCallback(
    async (id: string, autoPlay = true) => {
      const track = tracks.find((t) => t.id === id);
      if (!track) return;
      try {
        const targetDsp = pinnedFxMap[track.id] ? { ...DEFAULT_DSP, ...pinnedFxMap[track.id] } : dsp;
        if (pinnedFxMap[track.id]) setDsp(targetDsp);
        setCurrentTrackId(track.id);
        setCurrentTime(0);
        setDuration(track.duration || 0);
        setLoopA(null);
        setLoopB(null);
        setLoopEnabled(false);

        const blob = await resolveTrackBlob(track);
        if (!blob) {
          showToast('Audio file unavailable offline');
          return;
        }
        await engineRef.current.loadAndPlay(blob, {
          crossfadeSec: prefs.crossfadeSec,
          autoPlay,
          dsp: targetDsp,
        });
        setIsPlaying(Boolean(autoPlay));
      } catch (err) {
        showToast(getErrorMessage(err, 'Playback failed'));
        setIsPlaying(false);
      }
    },
    [tracks, pinnedFxMap, dsp, prefs.crossfadeSec, resolveTrackBlob, showToast]
  );

  const handleTogglePlay = useCallback(async () => {
    triggerHaptic(10);
    const el = engineRef.current.getActiveEl();
    if (!el || !el.src) {
      if (currentTrack) await playTrackById(currentTrack.id, true);
      return;
    }
    try {
      engineRef.current.ensureInit();
      if (el.paused) {
        await el.play();
        setIsPlaying(true);
      } else {
        el.pause();
        setIsPlaying(false);
      }
    } catch {
      showToast('Tap Play again to resume audio');
    }
  }, [triggerHaptic, currentTrack, playTrackById, showToast]);

  const handleSeek = useCallback(
    (sec: number) => {
      if (!Number.isFinite(sec)) return;
      const el = engineRef.current.getActiveEl();
      const maxDur = el && Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration || 0;
      const target = clamp(sec, 0, Math.max(0, maxDur));
      if (el && el.src) {
        el.currentTime = target;
      }
      setCurrentTime(target);
    },
    [duration]
  );

  const handleNext = useCallback(() => {
    triggerHaptic([10, 24, 10]);
    const list = queueIds.length ? queueIds : tracks.map((t) => t.id);
    if (!list.length) return;
    const idx = list.indexOf(currentTrackId);
    let nextId = list[0];
    if (shuffle && list.length > 1) {
      let randIdx = idx;
      while (randIdx === idx) randIdx = Math.floor(Math.random() * list.length);
      nextId = list[randIdx];
    } else {
      nextId = list[(idx + 1) % list.length];
    }
    playTrackById(nextId, true);
  }, [triggerHaptic, queueIds, tracks, currentTrackId, shuffle, playTrackById]);

  const handlePrev = useCallback(() => {
    triggerHaptic([10, 24, 10]);
    if (currentTime > 3) {
      handleSeek(0);
      return;
    }
    const list = queueIds.length ? queueIds : tracks.map((t) => t.id);
    if (!list.length) return;
    const idx = list.indexOf(currentTrackId);
    const prevIdx = idx <= 0 ? list.length - 1 : idx - 1;
    playTrackById(list[prevIdx], true);
  }, [triggerHaptic, currentTime, handleSeek, queueIds, tracks, currentTrackId, playTrackById]);

  // Live Playback Clock, A-B Loop, Limiter GR, Listen Tracker & Sleep Wind-Down
  useEffect(() => {
    const iv = setInterval(() => {
      setNowClock(new Date());
      const el = engineRef.current?.getActiveEl();
      if (!el) return;

      const t = el.currentTime || 0;
      const d = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration;
      if (!el.paused) {
        setCurrentTime(t);
        if (d > 0 && d !== duration) setDuration(d);
        setLimiterGr(engineRef.current.getGainReduction());

        // A-B Loop Enforcement
        if (loopEnabled && loopA !== null && loopB !== null && loopB > loopA && t >= loopB) {
          el.currentTime = loopA;
          setCurrentTime(loopA);
        }

        // Rolling 7-Day Weekly Anthem Tracker (Logs past 40% playback)
        if (currentTrackId && d > 4 && t / d >= 0.4 && !listenLoggedRef.current[currentTrackId]) {
          listenLoggedRef.current[currentTrackId] = true;
          setListenHistory((prev) => [...prev.slice(-199), { trackId: currentTrackId, ts: Date.now() }]);
        }
      }

      // Handle Track End
      if (el.ended && isPlaying) {
        listenLoggedRef.current[currentTrackId] = false;
        if (sleepFinishTrack) {
          setSleepFinishTrack(false);
          setIsPlaying(false);
          showToast('Sleep Timer · Stopped at track end');
        } else if (repeatMode === 'one') {
          el.currentTime = 0;
          el.play().catch(() => {});
        } else if (repeatMode === 'off') {
          const list = queueIds.length ? queueIds : tracks.map((x) => x.id);
          if (list.indexOf(currentTrackId) >= list.length - 1) {
            setIsPlaying(false);
          } else {
            handleNext();
          }
        } else {
          handleNext();
        }
      }

      // Sleep Timer & 45s Wind-Down
      if (sleepEndAt) {
        const remMs = sleepEndAt - Date.now();
        if (remMs <= 0) {
          el.pause();
          setIsPlaying(false);
          setSleepEndAt(null);
          engineRef.current.resetSleepWindDown();
          showToast('Sleep Timer Complete · Paused');
        } else if (prefs.sleepWindDown && remMs <= 45000) {
          engineRef.current.applySleepWindDown(1 - remMs / 45000);
        }
      }
    }, 200);
    return () => clearInterval(iv);
  }, [
    duration,
    loopEnabled,
    loopA,
    loopB,
    currentTrackId,
    isPlaying,
    sleepFinishTrack,
    repeatMode,
    queueIds,
    tracks,
    sleepEndAt,
    prefs.sleepWindDown,
    handleNext,
    showToast,
  ]);

  const handleImportFiles = useCallback(
    async (fileList: FileList | null) => {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      setIsAnalyzing(true);
      let addedCount = 0;
      let addedBytes = 0;
      const newTracks: AppTrack[] = [];

      for (const file of files) {
        try {
          const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const baseName = file.name.replace(/\.[^.]+$/, '');
          const parts = baseName.split(' - ');
          let title = parts.length > 1 ? parts.slice(1).join(' - ').trim() : baseName;
          let artist = parts.length > 1 ? parts[0].trim() : 'Local Vault';
          let album = 'Offline Vault';
          let coverBlob: Blob | null = null;

          if (prefs.autoId3) {
            const tags = await parseID3v2(file);
            if (tags.title) title = tags.title;
            if (tags.artist) artist = tags.artist;
            if (tags.album) album = tags.album;
            if (tags.coverBlob) coverBlob = tags.coverBlob;
          }

          const pcm = await analyzeAudioBlob(file);
          const lyrics = prefs.autoLrclib ? await fetchLrclibLyrics(title, artist) : [];
          let coverUrl: string | null = null;
          if (coverBlob) {
            coverUrl = URL.createObjectURL(coverBlob);
            coverUrlsRef.current[id] = coverUrl;
          }

          const meta = {
            id,
            title,
            artist,
            album,
            bpm: pcm?.bpm || 108,
            musicalKey: pcm?.musicalKey || 'A Minor',
            mood: pcm?.mood || 'Late Night',
            energy: pcm?.energy || 62,
            duration: pcm?.duration || 0,
            waveform: pcm?.waveform || makeSeedWaveform(id),
            autoPins: pcm?.autoPins || [],
            lyrics,
            artType: 'rings',
            source: 'local',
            fileSize: file.size || 0,
            coverBlob,
            analyzed: Boolean(pcm?.analyzed),
          };

          await vaultPutTrack(meta, file);
          cacheBlobLru(id, file);
          newTracks.push({ ...meta, coverUrl });
          addedCount++;
          addedBytes += file.size || 0;
        } catch {
          // Skip unreadable file
        }
      }

      if (newTracks.length) {
        setTracks((prev) => [...newTracks, ...prev]);
        setQueueIds((prev) => [...newTracks.map((t) => t.id), ...prev]);
        setVaultBytes((b) => b + addedBytes);
        showToast(`Imported ${addedCount} track${addedCount > 1 ? 's' : ''} to Offline Vault`);
      }
      setIsAnalyzing(false);
    },
    [prefs.autoId3, prefs.autoLrclib, cacheBlobLru, showToast]
  );

  const handleScanUnanalyzed = useCallback(async () => {
    if (isAnalyzing) return;
    const targets = tracks.filter((t) => !t.analyzed && (t.source === 'local' || t.cachedOffline));
    if (!targets.length) {
      showToast('All local tracks are already analyzed');
      return;
    }
    setIsAnalyzing(true);
    let updated = 0;
    for (const t of targets) {
      const blob = await resolveTrackBlob(t);
      if (!blob) continue;
      const pcm = await analyzeAudioBlob(blob);
      if (pcm) {
        const nextTrack = { ...t, ...pcm };
        const { coverUrl, ...storable } = nextTrack;
        await vaultUpdateMeta(storable);
        setTracks((prev) => prev.map((x) => (x.id === t.id ? nextTrack : x)));
        updated++;
      }
    }
    setIsAnalyzing(false);
    showToast(`Scanned ${updated} track${updated !== 1 ? 's' : ''} (BPM, Key & Auto Pins)`);
  }, [isAnalyzing, tracks, resolveTrackBlob, showToast]);

  const handleDeleteLocalTrack = useCallback(
    async (track: AppTrack) => {
      if (deleteConfirmId !== track.id) {
        setDeleteConfirmId(track.id);
        setTimeout(() => setDeleteConfirmId((cur) => (cur === track.id ? null : cur)), 3000);
        return;
      }
      setDeleteConfirmId(null);
      // Fix 5: Immediately stop & clear active deck if deleting the currently playing track
      if (track.id === currentTrackId) {
        engineRef.current?.stopAndClear();
        setIsPlaying(false);
        setCurrentTime(0);
      }
      await vaultDeleteTrack(track.id);
      delete memoryBlobsRef.current[track.id];
      memoryBlobOrderRef.current = memoryBlobOrderRef.current.filter((id) => id !== track.id);
      if (coverUrlsRef.current[track.id]) {
        URL.revokeObjectURL(coverUrlsRef.current[track.id]);
        delete coverUrlsRef.current[track.id];
      }
      setVaultBytes((b) => Math.max(0, b - (track.fileSize || 0)));
      setTracks((prev) => prev.filter((x) => x.id !== track.id));
      setQueueIds((prev) => prev.filter((id) => id !== track.id));
      showToast(`Removed "${track.title}" from Vault`);
    },
    [deleteConfirmId, currentTrackId, showToast]
  );

  const applyMasterRigPreset = useCallback(
    (preset: string) => {
      triggerHaptic(12);
      if (preset === 'flagship') {
        setPrefs((p) => ({
          ...p,
          rigPreset: 'flagship',
          pureOled: true,
          auraIntensity: 0.78,
          spectrumFps: 60,
          haptics: true,
          crossfadeSec: 2.5,
          autoLevel: true,
          powerTier: 'full',
        }));
        showToast('Flagship · 60 FPS, 78% Aura, Full DSP, Haptics ON');
      } else if (preset === 'balanced') {
        setPrefs((p) => ({
          ...p,
          rigPreset: 'balanced',
          pureOled: true,
          auraIntensity: 0.42,
          spectrumFps: 30,
          haptics: true,
          crossfadeSec: 1.5,
          autoLevel: true,
          powerTier: 'auto',
        }));
        showToast('Balanced · 30 FPS, 42% Aura, Auto Power');
      } else {
        setPrefs((p) => ({
          ...p,
          rigPreset: 'minimal',
          pureOled: true,
          auraIntensity: 0,
          spectrumFps: 30,
          haptics: false,
          crossfadeSec: 0,
          autoLevel: false,
          powerTier: 'saver',
        }));
        showToast('Minimal · Zero Aura, No Crossfade, Ultra Saver');
      }
    },
    [triggerHaptic, showToast]
  );

  const buildSafeConfigPayload = useCallback(() => {
    const {
      pinCode,
      pinHash,
      pinSalt,
      passphraseHash,
      passphraseSalt,
      recoveryKeyHash,
      recoveryKeySalt,
      integritySeal,
      biometricCredId,
      ...safePrefs
    } = prefs;
    return JSON.stringify({ version: 2, prefs: safePrefs, dsp, pinnedFxMap, customPresets, playlists }, null, 2);
  }, [prefs, dsp, pinnedFxMap, customPresets, playlists]);

  const handleExportConfig = useCallback(() => {
    try {
      const blob = new Blob([buildSafeConfigPayload()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pulse-audio-rig-config.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Exported Rig JSON');
    } catch {
      showToast('Export failed');
    }
  }, [buildSafeConfigPayload, showToast]);

  const handleCopyConfig = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(buildSafeConfigPayload());
      showToast('Rig JSON copied to clipboard');
    } catch {
      showToast('Clipboard permission unavailable');
    }
  }, [buildSafeConfigPayload, showToast]);

  const handleImportConfig = useCallback(
    async (file?: File) => {
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (parsed?.prefs && typeof parsed.prefs === 'object') {
          // Fix 1: Strip all security, identity & OAuth fields so imported JSON cannot bypass lock
          const sanitized = { ...parsed.prefs };
          SECURITY_PREF_KEYS.forEach((k) => delete sanitized[k]);
          setPrefs((p) => ({ ...p, ...sanitized }));
        }
        if (parsed?.dsp) setDsp((d) => ({ ...d, ...parsed.dsp }));
        if (parsed?.pinnedFxMap) setPinnedFxMap(parsed.pinnedFxMap);
        if (Array.isArray(parsed?.customPresets)) setCustomPresets(parsed.customPresets);
        if (Array.isArray(parsed?.playlists)) setPlaylists(parsed.playlists);
        showToast('Imported Safe Rig Configuration');
      } catch {
        showToast('Invalid JSON config file');
      }
    },
    [showToast]
  );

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
    const onKey = (e: KeyboardEvent) => {
      const target = e.target instanceof HTMLElement ? e.target : null;
      const tag = (target?.tagName || '').toLowerCase();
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
  const moveQueueItem = (idx: number, delta: number) => {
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
    (vibeId: string) => {
      triggerHaptic(12);
      const custom = customPresets.find((c) => c.id === vibeId);
      if (custom) {
        setDsp({ ...DEFAULT_DSP, ...custom.dsp, vibe: custom.id });
        showToast(`Preset · ${custom.label}`);
        return;
      }
      if (vibeId === 'studio') {
        setDsp({ ...DEFAULT_DSP, vibe: 'studio' });
        showToast('Preset · Studio Reference');
      } else if (vibeId === 'twoAm') {
        setDsp({
          ...DEFAULT_DSP,
          vibe: 'twoAm',
          eq: [...EQ_PRESETS.midnight.values],
          reverbEnabled: true,
          slowedReverb: true,
          tapeSpeed: 0.86,
          reverbWet: 0.48,
          rainGain: 0.35,
          vinylGain: 0.28,
        });
        showToast('Preset · 2 AM Slowed Hall');
      } else if (vibeId === 'beast') {
        setDsp({
          ...DEFAULT_DSP,
          vibe: 'beast',
          eq: [...EQ_PRESETS.subBass.values],
          subExciter: true,
          subDrive: 0.68,
        });
        showToast('Preset · Beast Sub-Punch');
      } else if (vibeId === 'focus') {
        setDsp({
          ...DEFAULT_DSP,
          vibe: 'focus',
          eq: [2.0, 1.0, -1.5, -1.0, 0.5],
          brownGain: 0.32,
          gammaGain: 0.42,
        });
        showToast('Preset · Deep Focus + 40Hz');
      }
    },
    [customPresets, triggerHaptic, showToast]
  );

  const handleSaveCustomPreset = useCallback(() => {
    const clean = presetNameDraft.trim();
    if (!clean) {
      showToast('Enter a preset name');
      return;
    }
    const id = `custom-${Date.now()}`;
    const nextPreset = { id, label: clean.slice(0, 18), dsp: { ...dsp, vibe: id } };
    setCustomPresets((prev) => [nextPreset, ...prev.slice(0, 7)]);
    setDsp((d) => ({ ...d, vibe: id }));
    setPresetNameDraft('');
    setShowPresetCreator(false);
    triggerHaptic(12);
    showToast(`Saved Custom Preset · ${nextPreset.label}`);
  }, [presetNameDraft, dsp, triggerHaptic, showToast]);

  const togglePinFxToTrack = useCallback(() => {
    if (!currentTrack) return;
    triggerHaptic(10);
    setPinnedFxMap((prev) => {
      const next = { ...prev };
      if (next[currentTrack.id]) {
        delete next[currentTrack.id];
        showToast(`Removed saved FX from ${currentTrack.title}`);
      } else {
        next[currentTrack.id] = { ...dsp };
        showToast(`Saved FX to ${currentTrack.title}`);
      }
      return next;
    });
  }, [currentTrack, dsp, triggerHaptic, showToast]);

  // ---------------- SOVEREIGN ACCESS GATE (STEALTH OWNER PORTAL & PBKDF2-150K) ----------------
  const appContext = { prefs, setPrefs, dsp, setDsp, pinnedFxMap, setPinnedFxMap, customPresets, setCustomPresets, presetNameDraft, setPresetNameDraft, showPresetCreator, setShowPresetCreator, playlists, setPlaylists, listenHistory, setListenHistory, tracks, setTracks, queueIds, setQueueIds, currentTrackId, setCurrentTrackId, isPlaying, setIsPlaying, currentTime, setCurrentTime, duration, setDuration, volume, setVolume, muted, setMuted, shuffle, setShuffle, repeatMode, setRepeatMode, loopA, setLoopA, loopB, setLoopB, loopEnabled, setLoopEnabled, limiterGr, setLimiterGr, activePage, setActivePage, deckView, setDeckView, studioTab, setStudioTab, libraryTab, setLibraryTab, moodFilter, setMoodFilter, librarySearch, setLibrarySearch, newPlaylistName, setNewPlaylistName, playlistPickerTrackId, setPlaylistPickerTrackId, deleteConfirmId, setDeleteConfirmId, isAnalyzing, setIsAnalyzing, showQueue, setShowQueue, showSettings, setShowSettings, settingsSection, setSettingsSection, settingsSearch, setSettingsSearch, showCmd, setShowCmd, cmdQuery, setCmdQuery, zenMode, setZenMode, nightClock, setNightClock, openingAct, setOpeningAct, locked, setLocked, authTab, setAuthTab, firebaseUser, isFirebaseConfigured, firebaseAuthBusy, offlineMode, setOfflineMode, handleFirebaseEmailSignIn, handleFirebaseGoogleSignIn, handleFirebasePasswordReset, handleFirebaseSignOut, handleContinueOffline, stealthTapCount, setStealthTapCount, ownerPortalUnlocked, setOwnerPortalUnlocked, passphraseEntry, setPassphraseEntry, showPassphraseLogin, setShowPassphraseLogin, ownerCallsignDraft, setOwnerCallsignDraft, passphraseDraft, setPassphraseDraft, generatedRecoveryKey, setGeneratedRecoveryKey, tamperDetected, setTamperDetected, cloudSession, setCloudSession, cloudSyncing, setCloudSyncing, driveAuthBusy, setDriveAuthBusy, driveStatusMsg, setDriveStatusMsg, showClientIdSetup, setShowClientIdSetup, clientIdDraft, setClientIdDraft, ownerNameDraft, setOwnerNameDraft, ownerEmailDraft, setOwnerEmailDraft, securityEvents, setSecurityEvents, cachingDriveId, setCachingDriveId, pinEntry, setPinEntry, pinDraft, setPinDraft, bioSupported, setBioSupported, bioBusy, setBioBusy, failedPinCount, setFailedPinCount, lockoutUntil, setLockoutUntil, lockoutSec, setLockoutSec, factoryConfirm, setFactoryConfirm, wipeVaultConfirm, setWipeVaultConfirm, tilt, setTilt, toast, setToast, vaultBytes, setVaultBytes, persistGranted, setPersistGranted, batteryInfo, setBatteryInfo, sleepEndAt, setSleepEndAt, sleepFinishTrack, setSleepFinishTrack, nowClock, setNowClock, engineRef, driveTokenRef, demoBlobsRef, memoryBlobsRef, memoryBlobOrderRef, coverUrlsRef, listenLoggedRef, toastTimerRef, deckSwipeXRef, colorSwipeXRef, hiddenAtRef, stealthTapTimerRef, fileInputRef, activeLyricRef, wakeLockRef, triggerHaptic, showToast, cacheBlobLru, updateSecurityPrefs, cyclePurpleShade, currentTrack, effectivePowerTier, activeLyricIndex, activeLyricText, theme, activeAccent, hasVaultSecurity, isOwnerBound, showOwnerInfo, weeklyAnthem, smartMatch, filteredTracks, handleBiometricUnlock, handleEnrollBiometric, handleSaveSecurePin, logSecurityEvent, syncGoogleDriveLibrary, handleGoogleDriveSignIn, handleCacheDriveTrackOffline, handlePanicRevokeAndLock, handleCompleteOwnerSetup, resolveTrackBlob, playTrackById, handleTogglePlay, handleSeek, handleNext, handlePrev, handleImportFiles, handleScanUnanalyzed, handleDeleteLocalTrack, applyMasterRigPreset, buildSafeConfigPayload, handleExportConfig, handleCopyConfig, handleImportConfig, moveQueueItem, smartFillQueue, saveQueueAsPlaylist, applyVibeMode, handleSaveCustomPreset, togglePinFxToTrack, useState, useEffect, useRef, useMemo, useCallback, React, COLOR_THEMES, COLOR_THEME_ORDER, SPECTRUM_PALETTES, EQ_BANDS, EQ_PRESETS, VIBE_MODES, STUDIO_FX_PRESETS, DEVICE_PROFILES, DEFAULT_PREFS, DEFAULT_DSP, DEMO_TRACK_SEEDS, hexToRgbStr, hslToHex, clamp, formatTime, formatBytes, makeSeedWaveform, resolveLyricTheme, STORAGE_KEYS, SECURITY_PREF_KEYS, safeReadJson, safeWriteJson, vaultPutTrack, vaultUpdateMeta, vaultGetAllMeta, vaultGetBlob, vaultDeleteTrack, vaultClearAll, generateRandomHex, hashPinSalted, derivePbkdf2Fortress, verifyFortressSecret, generateSovereignRecoveryKey, computeIntegritySeal, bufToBase64Url, base64UrlToUint8Array, checkPlatformBiometrics, registerHardwareBiometric, verifyHardwareBiometric, loadGoogleGsiScript, revokeGoogleAccessToken, fetchGoogleProfile, fetchDriveAudioFiles, fetchDriveMediaBlob, generateDemoWavBlob, createHallImpulse, makeSoftClipCurve, parseID3v2, fetchLrclibLyrics, analyzeAudioBlob, PulseDspEngine, PulseErrorBoundary, PulseLogoMark, FingerprintMark, GoogleColorMark, CloudMark, KeyMark, LogoutMark, RefreshMark, AlertMark, EditorialArtwork, HardwareToggle, TactileSlider, VerticalFader, EqResponseCurve, WaveformScrubber, SpectrumCanvas };

  if (locked) return <AuthGate app={appContext} />;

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
        @keyframes pulseBreathe {
          0%, 100% { transform: scale(1); opacity: 0.72; }
          50% { transform: scale(1.045); opacity: 1; }
        }
        .pulse-card {
          background: linear-gradient(165deg, rgba(255, 255, 255, 0.048) 0%, rgba(255, 255, 255, 0.014) 100%);
          border: 1px solid rgba(255, 255, 255, 0.085);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.065), 0 12px 34px rgba(0, 0, 0, 0.45);
          backdrop-filter: blur(22px);
        }
        .pulse-btn-active {
          background: linear-gradient(160deg, rgba(var(--accent-rgb), 0.24) 0%, rgba(var(--accent-rgb), 0.1) 100%);
          border: 1px solid rgba(var(--accent-rgb), 0.72);
          color: var(--accent-soft);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 0 22px rgba(var(--accent-rgb), 0.22);
        }
        .pulse-lyrics-mask {
          -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%);
          mask-image: linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%);
        }
        .pulse-halo-breathe {
          animation: pulseBreathe 3.8s ease-in-out infinite;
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
            background:
              prefs.purpleShade === 'custom' && !prefs.lyricReactive
                ? `radial-gradient(circle at 32% 16%, rgba(${theme.rgb}, 0.24) 0%, transparent 52%), radial-gradient(circle at 72% 24%, rgba(${hexToRgbStr(prefs.customSecondaryHex)}, 0.16) 0%, transparent 58%)`
                : `radial-gradient(circle at 50% 18%, rgba(${theme.rgb}, 0.24) 0%, rgba(${theme.rgb}, 0.06) 42%, transparent 72%)`,
          }}
        />
      )}

      {/* ---------------- TOP UTILITY BAR (LUXURY MINIMALIST · CLICKABLE LOGO · SINGLE SETTINGS) ---------------- */}
      <header className="sticky top-0 z-30 backdrop-blur-2xl bg-black/75 border-b border-white/[0.06] px-3.5 sm:px-6 h-14 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(8);
            setActivePage('deck');
            setShowQueue(false);
            setShowSettings(false);
          }}
          className="flex items-center gap-2.5 min-w-0 text-left active:scale-[0.98] transition cursor-pointer"
          aria-label="Return to PULSE AUDIO Deck"
        >
          <PulseLogoMark accent={activeAccent} size={30} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold tracking-[0.2em]">
              <span>PULSE</span>
              <span className="transition-colors duration-500" style={{ color: activeAccent }}>
                AUDIO
              </span>
            </div>
            <div className="text-[9px] font-mono text-white/45 truncate">
              {showOwnerInfo
                ? `${DEVICE_PROFILES[prefs.deviceProfile as keyof typeof DEVICE_PROFILES]?.label || 'USB-C IEM'} · ${(engineRef.current.sampleRate / 1000).toFixed(1)}kHz · ${theme.label}`
                : cloudSession
                ? `Drive Connected · ${theme.label}`
                : theme.label}
            </div>
          </div>
        </button>

        {/* Desktop Center 3-Page Navigation */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-white/[0.03] border border-white/[0.07]">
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

        {/* Top-Right Utility Controls (Clean, Single Settings Shortcut) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowCmd(true)}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl pulse-card flex items-center justify-center text-white/65 hover:text-white active:scale-95 transition cursor-pointer"
            aria-label="Search & Jump"
          >
            <Command className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZenMode(true)}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl pulse-card flex items-center justify-center text-white/65 hover:text-white active:scale-95 transition cursor-pointer"
            aria-label="Zen Mode"
          >
            <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              if (firebaseUser) {
                setSettingsSection('security');
                setShowSettings(true);
              } else {
                setLocked(true);
              }
            }}
            className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-xl pulse-card flex items-center gap-1.5 text-[11px] font-mono text-white/80 hover:text-white active:scale-95 transition cursor-pointer"
            aria-label={firebaseUser ? 'Account Profile' : 'Sign In / Profile'}
          >
            <span
              className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-semibold uppercase"
              style={{
                backgroundColor: firebaseUser ? `rgba(${theme.rgb}, 0.25)` : 'rgba(255,255,255,0.08)',
                color: firebaseUser ? theme.soft : 'rgba(255,255,255,0.7)',
              }}
            >
              {firebaseUser ? (firebaseUser.email?.[0] || 'U').toUpperCase() : <User className="w-2.5 h-2.5" />}
            </span>
            <span className="hidden sm:inline max-w-[110px] truncate">
              {firebaseUser ? firebaseUser.email?.split('@')[0] || 'Account' : 'Sign In'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              setShowSettings(true);
            }}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl pulse-card flex items-center justify-center text-white/75 hover:text-white active:scale-95 transition cursor-pointer relative"
            aria-label="Settings"
          >
            <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            {(cloudSession || firebaseUser) && (
              <span
                className="w-1.5 h-1.5 rounded-full absolute top-1.5 right-1.5"
                style={{ backgroundColor: activeAccent, boxShadow: `0 0 6px ${activeAccent}` }}
              />
            )}
          </button>
        </div>
      </header>

      {/* ---------------- MAIN WORKSPACE (3 DEDICATED PAGES) ---------------- */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-4 pb-[190px] md:pb-[116px]">
        <DeckView app={appContext} />
        <LibraryView app={appContext} />
        <StudioView app={appContext} />
      </main>
      <PlayBarAndQueue app={appContext} />
      <SettingsVault app={appContext} />
      <Overlays app={appContext} />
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
