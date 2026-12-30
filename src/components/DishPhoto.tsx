import { useEffect, useRef, useState } from 'react'
import type { Recipe } from '../types'
import { photoVersion, removePhoto, savePhotos, shrinkPhoto, stockPhoto, usePhoto } from '../lib/photos'
import { DishIcon, toneFor } from './DishIcon'
import { Icon } from './Icon'

export const recipeTone = (r: Recipe) => toneFor(r.mealTypes.includes('dinner') ? 'dinner' : (r.mealTypes[0] ?? ''))

/** A recipe's small square picture in a list, or its line-drawn icon when it has none. */
export function DishThumb({ recipe }: { recipe: Recipe }) {
  const box = useRef<HTMLSpanElement>(null)
  // Long lists only load the photos that come near the screen.
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        seen.disconnect()
        setNear(true)
      },
      { rootMargin: '400px' },
    )
    seen.observe(el)
    return () => seen.disconnect()
  }, [])
  const photo = usePhoto(recipe.id, near)
  const [broken, setBroken] = useState('')
  return (
    <span className="dish-thumb" ref={box} aria-hidden="true">
      {near && photo && photo.src !== broken ? (
        <img src={photo.src} alt="" decoding="async" onError={() => setBroken(photo.src)} />
      ) : (
        <DishIcon recipe={recipe} tone={recipeTone(recipe)} />
      )}
    </span>
  )
}

const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

/** The photo at the top of an open recipe, with the buttons to add, replace or remove it. */
export function RecipePhoto({ recipe }: { recipe: Recipe }) {
  const photo = usePhoto(recipe.id)
  const [broken, setBroken] = useState('')
  const [choosing, setChoosing] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const camera = useRef<HTMLInputElement>(null)
  const album = useRef<HTMLInputElement>(null)
  const shown = photo && photo.src !== broken ? photo : null
  const credit = shown?.kind === 'stock' ? stockPhoto(recipe.id) : undefined
  const mine = !!photoVersion(recipe.id)

  const close = () => {
    setChoosing(false)
    setConfirmRemove(false)
  }
  const use = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setNote('')
    try {
      const kept = await savePhotos({ [recipe.id]: await shrinkPhoto(file) })
      if (!kept) setNote('This device is out of room, so the photo may be gone here once the app closes.')
      close()
    } catch {
      setNote('Couldn’t open that picture. Try another one.')
    } finally {
      setBusy(false)
    }
  }
  const picker = (ref: typeof camera, label: string, capture?: 'environment') => (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      capture={capture}
      hidden
      aria-label={label}
      onChange={(e) => {
        const file = e.target.files?.[0]
        e.target.value = ''
        void use(file)
      }}
    />
  )

  return (
    <div className={shown ? 'recipe-photo' : 'recipe-photo none'}>
      {shown ? <img src={shown.src} alt={recipe.name} onError={() => setBroken(shown.src)} /> : <DishIcon recipe={recipe} tone={recipeTone(recipe)} size={34} />}
      <div className="photo-bar no-print">
        {credit ? (
          <p className="photo-credit">
            Stock photo of a similar dish:{' '}
            <a href={credit.url} target="_blank" rel="noreferrer">
              {credit.credit}, {credit.license}
            </a>
          </p>
        ) : (
          <span />
        )}
        <button type="button" className="chip" aria-expanded={choosing} disabled={busy} onClick={() => (choosing ? close() : setChoosing(true))}>
          <Icon name="camera" size={18} />
          {busy ? 'Saving…' : shown ? 'Replace photo' : 'Add photo'}
        </button>
      </div>
      {choosing && (
        <div className="photo-choice no-print" role="group" aria-label="Photo">
          {touch && (
            <button type="button" className="chip" disabled={busy} onClick={() => camera.current?.click()}>
              Take a photo
            </button>
          )}
          <button type="button" className="chip" disabled={busy} onClick={() => album.current?.click()}>
            Choose a picture
          </button>
          {mine && (
            <button
              type="button"
              className={confirmRemove ? 'chip danger on' : 'chip danger'}
              onClick={() => {
                if (!confirmRemove) return setConfirmRemove(true)
                removePhoto(recipe.id)
                close()
              }}
            >
              {confirmRemove ? 'Tap again to remove it' : 'Remove our photo'}
            </button>
          )}
        </div>
      )}
      {picker(camera, 'Take a photo', 'environment')}
      {picker(album, 'Choose a picture')}
      <p className="muted share-note" role="status">{note}</p>
    </div>
  )
}
