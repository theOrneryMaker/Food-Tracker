import { useEffect, useRef, useState } from 'react'
import type { Place } from '../types'
import type { LatLng } from '../../lib/native'
import { Icon } from '../../components/Icon'
import { mapsLink } from '../lib/format'

/** The vector Map ID made for this app (Google default styles, light and dark). */
const MAP_ID = '4755ff538541661086e03bde'
/**
 * Google gives 10,000 map loads a month free. Each phone stops showing the map after
 * this many loads in a month, so two or three family phones together stay well under it.
 */
export const MAP_LOADS_PER_MONTH = 2500
const USAGE_KEY = 'roulette:v1:map-usage'

interface MapUsage {
  month: string
  loads: number
}
const thisMonth = () => new Date().toISOString().slice(0, 7)

function readUsage(): MapUsage {
  try {
    const u = JSON.parse(localStorage.getItem(USAGE_KEY) ?? 'null') as MapUsage | null
    if (u && u.month === thisMonth()) return u
  } catch {
    // fall through to a fresh month
  }
  return { month: thisMonth(), loads: 0 }
}
function countLoad() {
  const u = readUsage()
  localStorage.setItem(USAGE_KEY, JSON.stringify({ month: u.month, loads: u.loads + 1 }))
}

/* Just the parts of the Maps JavaScript API this file uses. */
interface GMap {
  setCenter(p: LatLng): void
  fitBounds(b: unknown, padding?: number): void
}
interface GMaps {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => GMap
  LatLngBounds: new () => { extend(p: LatLng): void }
  ColorScheme: { LIGHT: string; DARK: string; FOLLOW_SYSTEM: string }
  importLibrary(name: string): Promise<Record<string, unknown>>
}
interface MarkerLib {
  AdvancedMarkerElement: new (opts: Record<string, unknown>) => unknown
}
declare global {
  interface Window {
    google?: { maps: GMaps }
    __mapsReady?: () => void
  }
}

let loader: Promise<GMaps> | null = null
function loadMaps(key: string): Promise<GMaps> {
  if (window.google?.maps?.Map) return Promise.resolve(window.google.maps)
  loader ??= new Promise<GMaps>((resolve, reject) => {
    window.__mapsReady = () => resolve(window.google!.maps)
    const s = document.createElement('script')
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&libraries=marker&callback=__mapsReady`
    s.async = true
    s.onerror = () => {
      loader = null
      s.remove()
      reject(new Error('Maps could not load'))
    }
    document.head.append(s)
  })
  return loader
}

type Scheme = 'light' | 'dark' | 'auto'
/** Follows the app's Light / Dark / Auto setting. */
function useScheme(): Scheme {
  const read = () => (document.documentElement.dataset.theme as Scheme | undefined) ?? 'light'
  const [scheme, setScheme] = useState<Scheme>(read)
  useEffect(() => {
    const obs = new MutationObserver(() => setScheme(read()))
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => obs.disconnect()
  }, [])
  return scheme
}

function pin(color: string, label: string) {
  const el = document.createElement('div')
  el.className = 'map-pin'
  el.style.setProperty('--pin', color)
  el.setAttribute('aria-label', label)
  return el
}

/**
 * A real Google map of the picked restaurant and where you are, in the app's light or
 * dark look. With no key, sample places, no connection, or this month's loads used up,
 * it shows a drawn stand-in instead; the Directions button works either way.
 */
export function PlaceMap({ place, here, apiKey, live }: { place: Place; here: LatLng; apiKey: string; live: boolean }) {
  const scheme = useScheme()
  const box = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  const allowed = live && !!apiKey && !failed && readUsage().loads < MAP_LOADS_PER_MONTH

  useEffect(() => {
    if (!allowed || !box.current) return
    let gone = false
    loadMaps(apiKey)
      .then(async (maps) => {
        if (gone || !box.current) return
        const { AdvancedMarkerElement } = (await maps.importLibrary('marker')) as unknown as MarkerLib
        if (gone || !box.current) return
        countLoad()
        const map = new maps.Map(box.current, {
          mapId: MAP_ID,
          center: { lat: place.lat, lng: place.lng },
          zoom: 13,
          colorScheme: scheme === 'dark' ? maps.ColorScheme.DARK : scheme === 'auto' ? maps.ColorScheme.FOLLOW_SYSTEM : maps.ColorScheme.LIGHT,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: 'cooperative',
          clickableIcons: false,
        })
        const bounds = new maps.LatLngBounds()
        bounds.extend({ lat: place.lat, lng: place.lng })
        bounds.extend(here)
        map.fitBounds(bounds, 48)
        new AdvancedMarkerElement({ map, position: { lat: place.lat, lng: place.lng }, content: pin('var(--tomato)', place.name), title: place.name })
        new AdvancedMarkerElement({ map, position: here, content: pin('#2f7de1', 'You'), title: 'You' })
      })
      .catch(() => !gone && setFailed(true))
    return () => {
      gone = true
    }
    // One map per place and theme; the map itself is reused while those stay the same.
  }, [allowed, apiKey, place.id, scheme])

  return (
    <div className="place-map">
      {allowed ? (
        <div ref={box} className="map-canvas" key={scheme} role="img" aria-label={`Map of ${place.name}`} />
      ) : (
        <div className="map-canvas map-drawn" aria-hidden="true">
          <span className="road r1" />
          <span className="road r2" />
          <span className="road r3" />
          <span className="park" />
          <span className="drawn-pin">
            <Icon name="pin" size={30} />
          </span>
        </div>
      )}
      <a className="map-directions" href={mapsLink(place)} target="_blank" rel="noreferrer">
        <Icon name="directions" size={18} />
        Directions
      </a>
    </div>
  )
}
