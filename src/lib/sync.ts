import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth'
import {
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocFromServer,
  initializeFirestore,
  memoryLocalCache,
  onSnapshot,
  persistentLocalCache,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore'
import { applyRemote, onLocalChange, readRaw, SHARED_KEYS } from './storage'
import { setSyncState } from './syncStatus'

/**
 * Family sharing: Josh's and his wife's phones keep the same plan, favorites and Eat Out
 * lists in a free Firebase database (project "meal-planner-cf696", Spark plan, no billing).
 *
 * - Sign-in is email and password. Accounts are made in the Firebase console (Authentication >
 *   Users); the app can't create them, and the database only answers signed-in people.
 * - Each shared storage key is one document, households/family/data/<key>, holding the
 *   key's saved JSON as text. The last change wins. A value too big for one document (the
 *   family recipes, once the cookbooks are in) is split across <key>~part0, <key>~part1, …;
 *   the key's own document then holds only how many parts there are and an id that ties them together.
 * - Shared data wins: a phone that signs in takes whatever is already shared, and shares
 *   only what the family doesn't have yet (so the first phone to sign in shares everything).
 *
 * This web config isn't secret: it only names the project. Access is guarded by sign-in
 * and the database rules.
 */
const firebaseConfig = {
  apiKey: 'AIzaSyBLiVPXv_x9KJP7ywKshFa_M-plsRWnt1c',
  authDomain: 'meal-planner-cf696.firebaseapp.com',
  projectId: 'meal-planner-cf696',
  storageBucket: 'meal-planner-cf696.firebasestorage.app',
  messagingSenderId: '410355742301',
  appId: '1:410355742301:web:d4e7433025285688f23fb4',
}

const HOUSEHOLD = 'family'
const MAX_CHARS = 900_000 // a database document holds at most 1 MiB
const MAX_PARTS = 8 // a shared value can be up to about 7 MB, well inside the phone's storage

// For testing on a computer: `VITE_FIREBASE_EMULATOR=1` talks to local Firebase emulators instead.
const emulator = import.meta.env.VITE_FIREBASE_EMULATOR === '1'
const app = initializeApp(emulator ? { ...firebaseConfig, projectId: 'demo-meal' } : firebaseConfig)
const auth = getAuth(app)
if (emulator) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
let db: Firestore
try {
  // Keep a copy on the phone so changes made offline are sent once it's back online.
  db = initializeFirestore(app, { localCache: persistentLocalCache() })
} catch {
  db = initializeFirestore(app, { localCache: memoryLocalCache() })
}
if (emulator) connectFirestoreEmulator(db, '127.0.0.1', 8080)

const keyDoc = (key: string) => doc(db, 'households', HOUSEHOLD, 'data', key)
const partDoc = (key: string, i: number) => doc(db, 'households', HOUSEHOLD, 'data', `${key}~part${i}`)
const householdDoc = () => doc(db, 'households', HOUSEHOLD)

/** Cut a value into pieces that each fit in one document. */
function splitValue(raw: string, size = MAX_CHARS): string[] {
  const parts: string[] = []
  for (let i = 0; i < raw.length; i += size) parts.push(raw.slice(i, i + size))
  return parts.length ? parts : ['']
}

/** Write one key's value: one document, or its parts and then the document that lists them, all at once. */
function writeValue(batch: ReturnType<typeof writeBatch>, key: string, raw: string, who: string): boolean {
  if (raw.length <= MAX_CHARS) {
    batch.set(keyDoc(key), { value: raw, updatedAt: serverTimestamp(), by: who })
    return true
  }
  const parts = splitValue(raw)
  if (parts.length > MAX_PARTS) return false
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  parts.forEach((p, i) => batch.set(partDoc(key, i), { value: p, id }))
  batch.set(keyDoc(key), { parts: parts.length, id, updatedAt: serverTimestamp(), by: who })
  return true
}

/** Put a split value back together. Returns null if the parts don't all belong to the same save yet. */
async function readParts(key: string, count: number, id: string): Promise<string | null> {
  const get = async (i: number) => {
    try {
      return await getDocFromServer(partDoc(key, i))
    } catch {
      return getDoc(partDoc(key, i)) // offline: the copy kept on the phone
    }
  }
  const snaps = await Promise.all(Array.from({ length: count }, (_, i) => get(i)))
  if (snaps.some((s) => s.get('id') !== id || typeof s.get('value') !== 'string')) return null
  return snaps.map((s) => s.get('value') as string).join('')
}

let unsubs: Unsubscribe[] = []
let lastSync: string | null = null

function stop() {
  unsubs.forEach((u) => u())
  unsubs = []
  onLocalChange(null)
}

function push(key: string, raw: string, who: string) {
  if (raw.length <= MAX_CHARS) {
    void setDoc(keyDoc(key), { value: raw, updatedAt: serverTimestamp(), by: who }).catch(() => {})
    return
  }
  const batch = writeBatch(db)
  if (writeValue(batch, key, raw, who)) void batch.commit().catch(() => {})
}

/** Apply a split value once all its parts have arrived (a few tries, as the parts can lag a moment). */
async function applyParts(key: string, count: number, id: string, tries = 4) {
  for (let t = 0; t < tries; t++) {
    const raw = await readParts(key, count, id).catch(() => null)
    if (raw != null) return applyRemote(key, raw)
    await new Promise((r) => setTimeout(r, 1500))
  }
}

async function start(user: User) {
  stop()
  const who = user.email ?? user.uid
  const show = (online: boolean) => setSyncState({ kind: 'signed-in', email: who, online, lastSync })
  show(navigator.onLine)

  // First phone ever to sign in: share what this phone has.
  try {
    const house = await getDoc(householdDoc())
    if (!house.exists()) {
      const batch = writeBatch(db)
      for (const key of SHARED_KEYS) {
        const raw = readRaw(key)
        if (raw != null) writeValue(batch, key, raw, who)
      }
      batch.set(householdDoc(), { createdAt: serverTimestamp(), createdBy: who })
      await batch.commit()
    }
  } catch {
    /* offline: the listeners below catch up once back online */
  }
  if (auth.currentUser?.uid !== user.uid) return

  onLocalChange((key, raw) => {
    if ((SHARED_KEYS as readonly string[]).includes(key)) push(key, raw, who)
  })
  for (const key of SHARED_KEYS) {
    unsubs.push(
      onSnapshot(
        keyDoc(key),
        { includeMetadataChanges: true },
        (snap) => {
          const raw = snap.get('value')
          const parts = snap.get('parts')
          if (typeof raw === 'string') applyRemote(key, raw)
          else if (typeof parts === 'number' && typeof snap.get('id') === 'string') {
            if (!snap.metadata.hasPendingWrites) void applyParts(key, parts, snap.get('id'))
          } else if (!snap.exists() && !snap.metadata.fromCache) {
            // Nothing shared for this yet: fill the gap with what this phone has.
            const local = readRaw(key)
            if (local != null) push(key, local, who)
          }
          if (!snap.metadata.fromCache) {
            lastSync = new Date().toISOString()
            show(true)
          }
        },
        () => show(false),
      ),
    )
  }
}

onAuthStateChanged(auth, (user) => {
  if (user) void start(user)
  else {
    stop()
    setSyncState({ kind: 'signed-out' })
  }
})

/** Sign in, or explain in plain words why it didn't work. */
export async function signIn(email: string, password: string): Promise<string | null> {
  try {
    await signInWithEmailAndPassword(auth, email.trim(), password)
    return null
  } catch (e) {
    const code = (e as { code?: string }).code ?? ''
    if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found') || code.includes('invalid-email'))
      return "That email and password don't match. Check both and try again."
    if (code.includes('too-many-requests')) return 'Too many tries. Wait a few minutes, or reset the password.'
    if (code.includes('network')) return "Couldn't reach the internet. Check your connection."
    return `Sign-in didn't work (${code || 'unknown error'}).`
  }
}

export async function resetPassword(email: string): Promise<string> {
  try {
    await sendPasswordResetEmail(auth, email.trim())
    return 'If that email has an account, a reset link is on its way. Check your inbox (and spam).'
  } catch {
    return "Couldn't send the reset email. Check the address and your connection."
  }
}

export function signOut() {
  void fbSignOut(auth)
}

/** A short-lived proof of sign-in for our own small server (the recipe page relay), or null when signed out. */
export async function idToken(): Promise<string | null> {
  try {
    return (await auth.currentUser?.getIdToken()) ?? null
  } catch {
    return null
  }
}
