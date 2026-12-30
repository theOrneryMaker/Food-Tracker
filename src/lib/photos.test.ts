import { beforeEach, describe, expect, it, vi } from 'vitest'

const store = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
})
vi.mock('./sync', () => ({ sendPhotos: vi.fn(), deletePhoto: vi.fn(), fetchPhoto: vi.fn(async () => null) }))

const { cropBox, parsePhotoFile, photoSent, photoVersion, removePhoto, savePhotos, unsentPhotos } = await import('./photos')
const { readPhoto } = await import('./photoStore')
const { applyRemote } = await import('./storage')
const JPG = 'data:image/jpeg;base64,/9j/4AAQ'

describe('photo files', () => {
  it('reads pictures by recipe id and drops anything that is not one', () => {
    expect(parsePhotoFile(JSON.stringify({ photos: { a: JPG, b: 'https://x.test/a.jpg', c: 'data:image/svg+xml;base64,AAAA', d: 4 } }))).toEqual({ a: JPG })
  })
  it('leaves recipe files and other text alone', () => {
    expect(parsePhotoFile('[{"id":"a"}]')).toBeNull()
    expect(parsePhotoFile('nope')).toBeNull()
    expect(parsePhotoFile('null')).toBeNull()
  })
})

describe('cropBox', () => {
  it('takes the middle of a tall and a wide picture', () => {
    expect(cropBox(3000, 4000)).toEqual({ x: 0, y: 875, w: 3000, h: 2250 })
    const wide = cropBox(4000, 1500)
    expect([wide.x, wide.y, wide.w, wide.h].map(Math.round)).toEqual([1000, 0, 2000, 1500])
  })
})

describe('family photos', () => {
  beforeEach(() => applyRemote('food-tracker:v1:photos', '{}'))

  it('keeps a photo and marks it to send', async () => {
    await savePhotos({ soup: JPG })
    expect(photoVersion('soup')).toBeTruthy()
    expect(unsentPhotos().soup).toBe(photoVersion('soup'))
    expect((await readPhoto('soup'))?.data).toBe(JPG)
  })

  it('goes back on the shared list if another phone’s list arrived without it', async () => {
    await savePhotos({ soup: JPG })
    const v = photoVersion('soup')!
    applyRemote('food-tracker:v1:photos', '{"stew":"1"}')
    expect(photoVersion('soup')).toBeUndefined()
    photoSent('soup', v)
    expect(photoVersion('soup')).toBe(v)
    expect(photoVersion('stew')).toBe('1')
    expect(unsentPhotos().soup).toBeUndefined()
  })

  it('stays off once removed, even if an upload finishes late', async () => {
    await savePhotos({ soup: JPG })
    const v = photoVersion('soup')!
    removePhoto('soup')
    photoSent('soup', v)
    expect(photoVersion('soup')).toBeUndefined()
  })
})
