export function generateRandomHex(byteLen = 16): string {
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

export async function hashPinSalted(pin: string, salt: string): Promise<string> {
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

export async function derivePbkdf2Fortress(secret: string, salt: string, iterations = 150000): Promise<string> {
  const cleanSecret = String(secret || '');
  try {
    if (window.crypto?.subtle) {
      const enc = new TextEncoder();
      const keyMat = await window.crypto.subtle.importKey(
        'raw',
        enc.encode(`PULSE_FORTRESS_V3:${cleanSecret}`),
        { name: 'PBKDF2' },
        false,
        ['deriveBits']
      );
      const bits = await window.crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: enc.encode(salt),
          iterations,
          hash: 'SHA-256',
        },
        keyMat,
        256
      );
      return `pbkdf2_${Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('')}`;
    }
  } catch {
    // Fallback to salted SHA-256 if subtle PBKDF2 is unavailable
  }
  return hashPinSalted(cleanSecret, salt);
}

export async function verifyFortressSecret(candidate: string, salt: string, storedHash: string): Promise<boolean> {
  if (!storedHash || !candidate) return false;
  if (storedHash.startsWith('pbkdf2_')) {
    const derived = await derivePbkdf2Fortress(candidate, salt || '');
    return derived === storedHash;
  }
  const legacy = await hashPinSalted(candidate, salt || '');
  return legacy === storedHash;
}

export function generateSovereignRecoveryKey() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(12);
  try {
    window.crypto.getRandomValues(bytes);
  } catch {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return `PULSE-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

export async function computeIntegritySeal(
  p: Partial<{
    ownerEmail: string;
    ownerCallsign: string;
    pinHash: string;
    passphraseHash: string;
    recoveryKeyHash: string;
    biometricCredId: string;
    rigFingerprint: string;
  }>
): Promise<string> {
  const payload = [
    p.ownerEmail || '',
    p.ownerCallsign || '',
    p.pinHash || '',
    p.passphraseHash || '',
    p.recoveryKeyHash || '',
    p.biometricCredId || '',
    p.rigFingerprint || '',
  ].join('|');
  return hashPinSalted(payload, 'PULSE_SOVEREIGN_SEAL_V3');
}

export function bufToBase64Url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlToUint8Array(str: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export async function checkPlatformBiometrics() {
  try {
    if (typeof window === 'undefined' || !window.PublicKeyCredential) return false;
    if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function') return false;
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export async function registerHardwareBiometric(): Promise<string> {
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
  if (!(cred instanceof PublicKeyCredential) || !cred.rawId) throw new Error('Enrollment cancelled');
  return bufToBase64Url(cred.rawId);
}

export async function verifyHardwareBiometric(credId: string): Promise<boolean> {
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

// ---------------- ZERO-TRUST GOOGLE IDENTITY SERVICES & DRIVE API ----------------
