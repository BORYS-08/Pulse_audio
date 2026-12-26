import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  onSnapshot,
  setDoc,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';

export const PULSE_APP_ID = 'pulse-audio';

const firebaseConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY || '').trim(),
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (import.meta.env.VITE_FIREBASE_APP_ID || '').trim(),
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let firebaseDb: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    firebaseAuth = getAuth(firebaseApp);
    firebaseDb = getFirestore(firebaseApp);
  } catch {
    firebaseApp = null;
    firebaseAuth = null;
    firebaseDb = null;
  }
}

export { firebaseApp, firebaseAuth, firebaseDb };
export type FirebaseUser = User;

export function subscribeFirebaseAuth(cb: (user: User | null) => void): () => void {
  if (!firebaseAuth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(firebaseAuth, cb);
}

export async function signInWithFirebaseEmail(email: string, password: string): Promise<User> {
  if (!firebaseAuth) throw new Error('Firebase is not configured. Use Continue Offline or add .env.local keys.');
  const cred = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
  return cred.user;
}

export async function signUpWithFirebaseEmail(email: string, password: string): Promise<User> {
  if (!firebaseAuth) throw new Error('Firebase is not configured. Use Continue Offline or add .env.local keys.');
  const cred = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
  return cred.user;
}

export async function sendFirebasePasswordReset(email: string): Promise<void> {
  if (!firebaseAuth) throw new Error('Firebase is not configured. Use Continue Offline or add .env.local keys.');
  await sendPasswordResetEmail(firebaseAuth, email.trim());
}

export async function signInWithFirebaseGoogle(): Promise<User> {
  if (!firebaseAuth) throw new Error('Firebase is not configured. Use Continue Offline or add .env.local keys.');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(firebaseAuth, provider);
  return cred.user;
}

export async function signOutFirebase(): Promise<void> {
  if (!firebaseAuth) return;
  await signOut(firebaseAuth);
}

export interface RemoteRigState {
  prefs?: Record<string, unknown>;
  dsp?: Record<string, unknown>;
  pinnedFxMap?: Record<string, unknown>;
  customPresets?: unknown[];
  playlists?: unknown[];
  listenHistory?: unknown[];
  securityEvents?: unknown[];
  updatedAt?: number;
}

export function subscribeUserRigState(
  uid: string,
  onData: (data: RemoteRigState) => void,
  onError?: (err: Error) => void,
  appId = PULSE_APP_ID
): Unsubscribe {
  if (!firebaseDb || !uid) return () => {};
  const ref = doc(firebaseDb, 'artifacts', appId, 'users', uid, 'state', 'rig');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as RemoteRigState);
      }
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function saveUserRigState(
  uid: string,
  payload: RemoteRigState,
  appId = PULSE_APP_ID
): Promise<void> {
  if (!firebaseDb || !uid) return;
  const ref = doc(firebaseDb, 'artifacts', appId, 'users', uid, 'state', 'rig');
  await setDoc(ref, { ...payload, updatedAt: Date.now() }, { merge: true });
}
