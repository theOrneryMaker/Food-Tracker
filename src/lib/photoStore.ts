/**
 * Where the photo pictures themselves are kept on this device: IndexedDB, because the storage
 * used for everything else (localStorage) only holds about 5 MB. Each picture is a small JPEG
 * as a data URL, saved with the version id it had in the photo list (lib/photos.ts).
 */
export interface StoredPhoto {
  v: string
  data: string
}

const memory = new Map<string, StoredPhoto>()
let opening: Promise<IDBDatabase | null> | null = null

function open(): Promise<IDBDatabase | null> {
  opening ??= new Promise((resolve) => {
    try {
      const req = indexedDB.open('meal-planner-photos', 1)
      req.onupgradeneeded = () => req.result.createObjectStore('photos')
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null) // blocked (private mode): keep photos in memory until the app closes
    }
  })
  return opening
}

export async function readPhoto(id: string): Promise<StoredPhoto | undefined> {
  const db = await open()
  if (!db) return memory.get(id)
  return new Promise((resolve) => {
    const req = db.transaction('photos').objectStore('photos').get(id)
    req.onsuccess = () => resolve((req.result as StoredPhoto | undefined) ?? memory.get(id))
    req.onerror = () => resolve(memory.get(id))
  })
}

/** Save pictures. Resolves to false when the device had no room, so they only last until the app closes. */
export async function writePhotos(photos: [string, StoredPhoto][]): Promise<boolean> {
  const db = await open()
  const ok =
    !!db &&
    (await new Promise<boolean>((resolve) => {
      const tx = db.transaction('photos', 'readwrite')
      for (const [id, p] of photos) tx.objectStore('photos').put(p, id)
      tx.oncomplete = () => resolve(true)
      tx.onerror = () => resolve(false)
      tx.onabort = () => resolve(false)
    }))
  for (const [id, p] of photos) {
    if (ok) memory.delete(id)
    else memory.set(id, p)
  }
  return ok
}

export async function erasePhoto(id: string): Promise<void> {
  memory.delete(id)
  const db = await open()
  db?.transaction('photos', 'readwrite').objectStore('photos').delete(id)
}
