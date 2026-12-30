import { useEffect, useState, useSyncExternalStore } from 'react'
import stock from '../data/stock-photos.json'
import { readSaved, saveValue, watchKey } from './storage'
import { erasePhoto, readPhoto, writePhotos } from './photoStore'
import { loadSync, useSyncState } from './syncStatus'

/**
 * Recipe photos. A recipe shows, in order: the family's own photo, a stock photo that comes
 * with the app (public/photos, sources in data/stock-photos.json), or its line-drawn icon.
 *
 * The family's photos are private: the pictures live on the phone (lib/photoStore.ts) and,
 * when signed in, in the family database, one document each (lib/sync.ts). What's shared like
 * other saved data is only a short list, recipe id to version id, so opening the app doesn't
 * download every picture: each phone fetches a photo the first time it's shown and keeps it.
 */
export const PHOTOS_KEY = 'food-tracker:v1:photos'
/** Photos made here that the family database hasn't confirmed yet. Kept per phone. */
export const UNSENT_KEY = 'food-tracker:v1:photos-unsent'

type Versions = Record<string, string>
/** Recipe id to the photo's number on Pexels (free to use, no credit needed; the app links to it anyway). */
const STOCK = stock as Record<string, number>

export const stockPage = (id: string) => (STOCK[id] ? `https://www.pexels.com/photo/${STOCK[id]}/` : undefined)
const stockSrc = (id: string) => `${import.meta.env.BASE_URL}photos/${id}.jpg`

const read = (key: string): Versions => {
  const v = readSaved<Versions>(key)
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {}
}
let versions = read(PHOTOS_KEY)
const listeners = new Set<() => void>()
watchKey(PHOTOS_KEY, () => {
  versions = read(PHOTOS_KEY)
  listeners.forEach((l) => l())
})

const newVersion = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const photoVersion = (id: string): string | undefined => versions[id]
export const unsentPhotos = () => read(UNSENT_KEY)

/** The database has this photo now. Puts it back on the shared list if another phone's change dropped it. */
export function photoSent(id: string, v: string) {
  const unsent = read(UNSENT_KEY)
  if (unsent[id] !== v) return // replaced or removed meanwhile
  delete unsent[id]
  saveValue(UNSENT_KEY, unsent)
  if (versions[id] !== v) saveValue(PHOTOS_KEY, { ...versions, [id]: v })
}

/** Nothing left to send for this photo (the picture isn't on this phone). */
export function forgetUnsent(id: string) {
  const { [id]: _, ...rest } = read(UNSENT_KEY)
  saveValue(UNSENT_KEY, rest)
}

/** Save photos (data URLs) for recipes, and share them when signed in. False if this device had no room to keep them. */
export async function savePhotos(photos: Record<string, string>): Promise<boolean> {
  const v = newVersion()
  const ids = Object.keys(photos)
  const kept = await writePhotos(ids.map((id) => [id, { v, data: photos[id] }]))
  const mine = Object.fromEntries(ids.map((id) => [id, v]))
  saveValue(UNSENT_KEY, { ...read(UNSENT_KEY), ...mine })
  saveValue(PHOTOS_KEY, { ...versions, ...mine })
  void loadSync().then((m) => m.sendPhotos(), () => {})
  return kept
}

/** Take the family's photo off a recipe; it goes back to its stock photo or icon. */
export function removePhoto(id: string) {
  if (!versions[id]) return
  const { [id]: _, ...rest } = versions
  forgetUnsent(id)
  saveValue(PHOTOS_KEY, rest)
  void erasePhoto(id)
  void loadSync().then((m) => m.deletePhoto(id), () => {})
}

const PHOTO_DATA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/

/** Reads a photo file ({"photos": {recipe id: picture}}). Null when the text isn't one. */
export function parsePhotoFile(text: string): Record<string, string> | null {
  try {
    const p = (JSON.parse(text) as { photos?: unknown } | null)?.photos
    if (!p || typeof p !== 'object') return null
    // A database document holds 1 MiB; ours are far smaller.
    const good = Object.entries(p).filter(([, d]) => typeof d === 'string' && d.length < 900_000 && PHOTO_DATA.test(d))
    return good.length ? (Object.fromEntries(good) as Record<string, string>) : null
  } catch {
    return null
  }
}

export const PHOTO_W = 480
export const PHOTO_H = 360

/** The middle part of a picture that has the photo's shape. */
export function cropBox(w: number, h: number) {
  const scale = Math.min(w / PHOTO_W, h / PHOTO_H)
  const cw = PHOTO_W * scale
  const ch = PHOTO_H * scale
  return { x: (w - cw) / 2, y: (h - ch) / 2, w: cw, h: ch }
}

/** Shrink a camera picture to a small photo (480 x 360, about 30 to 50 KB). */
export async function shrinkPhoto(file: Blob): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const c = document.createElement('canvas')
    c.width = PHOTO_W
    c.height = PHOTO_H
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff' // see-through pictures get a white background, not black
    ctx.fillRect(0, 0, PHOTO_W, PHOTO_H)
    ctx.imageSmoothingQuality = 'high'
    const b = cropBox(img.naturalWidth, img.naturalHeight)
    ctx.drawImage(img, b.x, b.y, b.w, b.h, 0, 0, PHOTO_W, PHOTO_H)
    return c.toDataURL('image/jpeg', 0.75)
  } finally {
    URL.revokeObjectURL(url)
  }
}

const loading = new Map<string, Promise<string | null>>()
/** Pictures shown lately, so scrolling back doesn't flash. */
const recent = new Map<string, string>()

/** This phone's copy, or the family database's (kept here after). */
function loadPhoto(id: string, v: string): Promise<string | null> {
  const key = `${id}@${v}`
  let p = loading.get(key)
  if (!p) {
    p = (async () => {
      const here = await readPhoto(id)
      if (here?.v === v) return here.data
      const there = await (await loadSync()).fetchPhoto(id).catch(() => null)
      if (!there) return here?.data ?? null
      if (there.v === v) await writePhotos([[id, there]])
      return there.data
    })()
      .catch(() => null)
      .then((data) => {
        loading.delete(key)
        if (data) {
          recent.delete(key)
          recent.set(key, data)
          if (recent.size > 80) recent.delete(recent.keys().next().value!)
        }
        return data
      })
    loading.set(key, p)
  }
  return p
}

export type ShownPhoto = { src: string; kind: 'family' | 'stock' } | null

/** The photo to show for a recipe. `wanted` false waits (a row not on screen yet). */
export function usePhoto(id: string, wanted = true): ShownPhoto {
  const v = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => void listeners.delete(l)
    },
    () => versions[id],
  )
  const key = v && `${id}@${v}`
  const [got, setGot] = useState<{ key: string; src: string | null } | null>(null)
  const signedIn = useSyncState().kind === 'signed-in' // try again once the database can be asked
  useEffect(() => {
    if (!key || !v || !wanted) return
    let gone = false
    void loadPhoto(id, v).then((src) => !gone && setGot({ key, src }))
    return () => {
      gone = true
    }
  }, [id, v, key, wanted, signedIn])
  if (key) {
    const src = got?.key === key ? got.src : recent.get(key)
    if (src) return { src, kind: 'family' }
    if (got?.key !== key) return null // still loading: the icon, rather than a flash of the stock photo
  }
  return STOCK[id] ? { src: stockSrc(id), kind: 'stock' } : null
}
