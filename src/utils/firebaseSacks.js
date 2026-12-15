import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import {
  initializeFirestore,
  setLogLevel,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
} from 'firebase/firestore';

setLogLevel('debug');

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
};

const hasConfig = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
const app = hasConfig
  ? getApps().length
    ? getApps()[0]
    : initializeApp(firebaseConfig)
  : null;
const db = app
  ? initializeFirestore(app, {
      experimentalForceLongPolling: true,
    })
  : null;
const auth = app ? getAuth(app) : null;

let authPromise = null;

export function isCloudEnabled() {
  return Boolean(db && auth);
}

export async function ensureAnonymousAuth() {
  if (!auth) return null;
  if (auth.currentUser) return auth.currentUser;

  if (!authPromise) {
    authPromise = signInAnonymously(auth)
      .then((cred) => cred.user)
      .finally(() => {
        authPromise = null;
      });
  }

  return authPromise;
}

function generateSecureToken(length = 12) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  let token = '';
  for (let i = 0; i < length; i++) {
    token += alphabet[bytes[i] % alphabet.length];
  }
  return token;
}

export function generateSackId(ownerName = 'lazo') {
  const cleanSlug =
    ownerName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 14) || 'saco';

  return `${cleanSlug}-${generateSecureToken(12)}`;
}

export async function createSackInCloud(sackData) {
  const id = sackData.id || generateSackId(sackData.ownerName);

  if (!db || !auth) {
    console.error('Firebase no inicializado:', { db: !!db, auth: !!auth });
    return { ...sackData, id, ownerUid: null };
  }

  try {
    console.log('1. Iniciando sesión anónima...');
    const user = await ensureAnonymousAuth();
    console.log('2. Sesión lista, UID:', user?.uid);

    const ownerUid = user?.uid || null;
    const fullSack = { ...sackData, id, ownerUid };

    console.log('3. Guardando saco en Firestore...', id);
    const ref = doc(db, 'sacks', id);
    await setDoc(ref, {
      ownerUid,
      ownerName: fullSack.ownerName,
      bearColor: fullSack.bearColor,
      bearAccessory: fullSack.bearAccessory,
      gifts: [],
      createdAt: serverTimestamp(),
    });

    console.log('4. ¡Saco guardado con éxito!');
    return fullSack;
  } catch (err) {
    console.error('ERROR REAL DE FIREBASE:', err?.code, err?.message, err);
    throw err;
  }
}

export async function fetchSackFromCloud(sackId) {
  if (!db || !sackId) return null;

  await ensureAnonymousAuth().catch(() => null);

  const ref = doc(db, 'sacks', sackId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  const data = snap.data();
  return {
    id: snap.id,
    ownerUid: data.ownerUid || null,
    ownerName: data.ownerName,
    bearColor: data.bearColor || 'miel',
    bearAccessory: data.bearAccessory || 'bufanda',
    gifts: Array.isArray(data.gifts) ? data.gifts : [],
  };
}

export async function addGiftToCloudSack(sackId, gift) {
  if (!db || !sackId) return;

  await ensureAnonymousAuth();

  const ref = doc(db, 'sacks', sackId);
  await updateDoc(ref, {
    gifts: arrayUnion(gift),
  });
}

export async function updateBearInCloudSack(sackId, bearColor, bearAccessory) {
  if (!db || !sackId) return;

  await ensureAnonymousAuth();

  const ref = doc(db, 'sacks', sackId);
  await updateDoc(ref, {
    bearColor,
    bearAccessory,
  });
}