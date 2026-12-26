export const STORAGE_KEYS = {
  prefs: 'pulse_audio_prefs_v2',
  dsp: 'pulse_audio_dsp_v2',
  pinned: 'pulse_audio_pinned_v2',
  customPresets: 'pulse_audio_custom_presets_v1',
  playlists: 'pulse_audio_playlists_v2',
  history: 'pulse_audio_history_v2',
  lockout: 'pulse_audio_lockout_v2',
  secLog: 'pulse_audio_seclog_v2',
};

export const SECURITY_PREF_KEYS = [
  'pinCode',
  'pinHash',
  'pinSalt',
  'passphraseHash',
  'passphraseSalt',
  'recoveryKeyHash',
  'recoveryKeySalt',
  'rigFingerprint',
  'ownerCallsign',
  'ownerName',
  'ownerEmail',
  'googleClientId',
  'scorchedEarth',
  'integritySeal',
  'biometricCredId',
  'requireAuthGate',
];

export interface VaultTrackMeta {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  bpm: number;
  musicalKey: string;
  mood: string;
  energy: number;
  artType: string;
  source: string;
  waveform: number[];
  lyrics: Array<{ time: number; text: string }>;
  autoPins: Array<{ label: string; time: number }>;
  fileSize?: number;
  coverBlob?: Blob | null;
  coverUrl?: string | null;
  cachedOffline?: boolean;
  analyzed?: boolean;
  driveId?: string;
  mimeType?: string;
  [key: string]: unknown;
}

export function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

export function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

const DB_PREFIX = 'PulseAudioVaultDB';
const DB_VERSION = 1;
let activeVaultUid: string | null = null;

export function setActiveVaultUid(uid: string | null): void {
  activeVaultUid = uid && uid.trim() ? uid.trim() : null;
}

export function getActiveVaultDbName(uidOverride?: string | null): string {
  const scope = uidOverride !== undefined ? uidOverride : activeVaultUid;
  return `${DB_PREFIX}_${scope || 'offline'}`;
}

export function openVaultDb(uidOverride?: string | null): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    try {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = window.indexedDB.open(getActiveVaultDbName(uidOverride), DB_VERSION);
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

export async function vaultPutTrack(meta: VaultTrackMeta, blob: Blob | null): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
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

export async function vaultUpdateMeta(meta: VaultTrackMeta): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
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

export async function vaultGetAllMeta(): Promise<VaultTrackMeta[]> {
  try {
    const db = await openVaultDb();
    const list = await new Promise<VaultTrackMeta[]>((resolve, reject) => {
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

export async function vaultGetBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openVaultDb();
    const row = await new Promise<Blob | null>((resolve, reject) => {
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

export async function vaultDeleteTrack(id: string): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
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

export async function vaultClearAll(): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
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
