import { useCallback, useEffect, useMemo, useState } from 'react'
import type { HiddenEntry, Place, PlaceCache, SpinSettings, Theme, TriedEntry } from './types'
import { usePersistentState } from './lib/storage'
import { sampleCache, SAMPLE_CENTER } from './lib/sample'
import { buildPool, triedCuisines } from './lib/pool'
import { milesBetween } from './lib/geo'
import { fetchGooglePlaces, REQUESTS_PER_LOAD } from './lib/google'
import { blockReason, current, MONTHLY_LIMIT, type Usage } from './lib/usage'
import { today } from './lib/format'
import { SpinView } from './components/SpinView'
import { TriedView } from './components/TriedView'
import { PlacesView } from './components/PlacesView'
import { PlaceSheet, type VisitInput } from './components/PlaceSheet'

type Tab = 'spin' | 'tried' | 'places'
type LatLng = { lat: number; lng: number }

const THEMES: Record<Theme, { next: Theme; icon: string; label: string }> = {
  light: { next: 'dark', icon: '☀️', label: 'Light' },
  dark: { next: 'auto', icon: '🌙', label: 'Dark' },
  auto: { next: 'light', icon: '🌗', label: 'Auto' },
}
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'spin', label: 'Spin', icon: '🎲' },
  { id: 'tried', label: 'Tried', icon: '✅' },
  { id: 'places', label: 'Places', icon: '📍' },
]
const DEFAULT_SETTINGS: SpinSettings = { radiusMiles: 15, prices: [], openNow: true, newCuisineOnly: false }

function getPosition(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('This device has no location service.'))
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => reject(new Error('Location is turned off for this app. Allow location, then try again.')),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 5 * 60 * 1000 },
    )
  })
}

export default function App() {
  const [tab, setTab] = usePersistentState<Tab>('tab', () => 'spin')
  const [theme, setTheme] = usePersistentState<Theme>('theme', () => 'light')
  const [settings, setSettings] = usePersistentState<SpinSettings>('settings', () => DEFAULT_SETTINGS)
  const [cache, setCache] = usePersistentState<PlaceCache | null>('places', sampleCache)
  const [tried, setTried] = usePersistentState<Record<string, TriedEntry>>('tried', () => ({}))
  const [hidden, setHidden] = usePersistentState<Record<string, HiddenEntry>>('hidden', () => ({}))
  const [apiKey, setApiKey] = usePersistentState<string>('google-key', () => '')
  const [usage, setUsage] = usePersistentState<Usage | null>('google-usage', () => null)
  const [gps, setGps] = useState<LatLng | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState<{ id: string; log: boolean } | null>(null)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#2a2c30' : '#2f7d4f')
  }, [theme])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab])

  // Keep "open now" honest while the app sits open.
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  // With a real list, measure distance from where the phone is now.
  useEffect(() => {
    if (cache?.source !== 'google') return
    getPosition().then(setGps, () => {})
  }, [cache?.source])

  const here: LatLng = cache?.source === 'google' ? (gps ?? cache.center) : SAMPLE_CENTER
  const places = useMemo(() => new Map((cache?.places ?? []).map((p) => [p.id, p])), [cache])
  const pool = useMemo(
    () => buildPool({ places: cache?.places ?? [], here, settings, tried, hidden, now }),
    [cache, here.lat, here.lng, settings, tried, hidden, now],
  )
  const farFromList = cache?.source === 'google' && gps && milesBetween(gps, cache.center) > 15

  const logVisit = useCallback(
    (place: Place, v: VisitInput) =>
      setTried((all) => {
        const prev = all[place.id]
        const visits = [...(prev?.visits ?? []), v.date || today()].sort()
        return { ...all, [place.id]: { name: place.name, cuisine: place.cuisine, visits, rating: v.rating, notes: v.notes, goAgain: v.goAgain } }
      }),
    [setTried],
  )
  const updateTried = useCallback(
    (id: string, patch: Partial<TriedEntry>) => setTried((all) => (all[id] ? { ...all, [id]: { ...all[id], ...patch } } : all)),
    [setTried],
  )
  const removeTried = useCallback(
    (id: string) =>
      setTried((all) => {
        const next = { ...all }
        delete next[id]
        return next
      }),
    [setTried],
  )
  const hide = useCallback((place: Place) => setHidden((all) => ({ ...all, [place.id]: { name: place.name, date: today() } })), [setHidden])
  const unhide = useCallback(
    (id: string) =>
      setHidden((all) => {
        const next = { ...all }
        delete next[id]
        return next
      }),
    [setHidden],
  )

  async function loadGoogle() {
    setError(null)
    const day = today()
    const block = blockReason(current(usage, day), day, REQUESTS_PER_LOAD)
    if (block) {
      setError(block)
      return
    }
    setLoading('Finding you…')
    let sent = 0
    try {
      const center = await getPosition()
      setGps(center)
      setLoading('Asking Google…')
      const res = await fetchGooglePlaces(
        apiKey,
        center,
        30,
        (d, t) => setLoading(`Asking Google… ${Math.round((d / t) * 100)}%`),
        () => sent++,
      )
      setUsage((u) => ({ ...current(u, day), lastLoad: day }))
      setCache({ source: 'google', fetchedAt: new Date().toISOString(), center, places: res.places, skipped: res.skipped })
    } catch (e) {
      const status = (e as { status?: number }).status
      if (status === 400 || status === 401 || status === 403) {
        setError('Google turned the key down. Check that "Places API (New)" is enabled, billing is on, and the key allows this app.')
      } else if (e instanceof TypeError) {
        setError("Couldn't reach Google. Check your connection and try again.")
      } else {
        setError((e as Error).message)
      }
    } finally {
      const n = sent
      if (n) setUsage((u) => ({ ...current(u, day), requests: current(u, day).requests + n }))
      setLoading(null)
    }
  }

  const openPlace = open ? places.get(open.id) : undefined

  return (
    <div className="app">
      <header className="app-bar">
        <span className="app-name">Restaurant Roulette</span>
        <button type="button" className="theme-btn" aria-label={`Theme: ${THEMES[theme].label}. Tap to change.`} onClick={() => setTheme(THEMES[theme].next)}>
          <span aria-hidden="true">{THEMES[theme].icon}</span> {THEMES[theme].label}
        </button>
      </header>
      <main>
        {cache?.source === 'sample' && tab !== 'places' && (
          <p className="sample-note">Sample places in a made-up town until Google is connected.</p>
        )}
        {farFromList && tab === 'spin' && (
          <p className="sample-note">
            You're far from where this list was loaded.{' '}
            <button type="button" className="link" onClick={() => setTab('places')}>Refresh it for here</button>
          </p>
        )}
        {tab === 'spin' && (
          <SpinView
            pool={pool}
            settings={settings}
            setSettings={setSettings}
            newCuisineCount={triedCuisines(tried).size}
            onOpen={(p, log) => setOpen({ id: p.id, log: !!log })}
            onHide={hide}
            noPlaces={!cache}
            goToPlaces={() => setTab('places')}
          />
        )}
        {tab === 'tried' && <TriedView tried={tried} places={places} onOpen={(id) => setOpen({ id, log: false })} onUpdate={updateTried} />}
        {tab === 'places' && (
          <PlacesView
            cache={cache}
            here={here}
            tried={tried}
            hidden={hidden}
            apiKey={apiKey}
            usageLine={`Google lookups this month: ${current(usage, today()).requests} of ${MONTHLY_LIMIT} (stays free under 1,000).`}
            setApiKey={setApiKey}
            loading={loading}
            error={error}
            onLoadGoogle={loadGoogle}
            onLoadSample={() => setCache(sampleCache())}
            onOpen={(id) => setOpen({ id, log: false })}
            onUnhide={unhide}
          />
        )}
      </main>
      <nav className="tabs" aria-label="Sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? 'on' : ''} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            <span aria-hidden="true">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
      {openPlace && (
        <PlaceSheet
          key={openPlace.id + String(open?.log)}
          place={openPlace}
          miles={milesBetween(here, openPlace)}
          tried={tried[openPlace.id]}
          hidden={hidden[openPlace.id]}
          startLogging={open?.log}
          onClose={() => setOpen(null)}
          onLogVisit={logVisit}
          onUpdateTried={updateTried}
          onRemoveTried={(id) => {
            removeTried(id)
          }}
          onHide={(p) => {
            hide(p)
            setOpen(null)
          }}
          onUnhide={unhide}
        />
      )}
    </div>
  )
}
