import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { HiddenEntry, Place, PlaceCache, SpinSettings, TriedEntry } from './types'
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
import { getPosition, type LatLng } from '../lib/native'
import { refreshCheck, type RefreshCheck } from './lib/refresh'
import { Band } from '../components/Band'
import { Discard } from '../components/Discard'
import { useNotices } from '../lib/undo'
import { Icon, type IconName } from '../components/Icon'

type Tab = 'spin' | 'tried' | 'places'
const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'spin', label: 'Spin', icon: 'shuffle' },
  { id: 'tried', label: 'Tried', icon: 'check' },
  { id: 'places', label: 'Places', icon: 'pin' },
]
const DEFAULT_SETTINGS: SpinSettings = { radiusMiles: 15, prices: [], openNow: true, newCuisineOnly: false }

/**
 * Restaurant Roulette, as the Eat Out tab. It keeps its own saved data (keys starting
 * "roulette:v1:"), so lists from the old separate Roulette app carry over.
 */
export function EatOutView() {
  const [tab, setTab] = usePersistentState<Tab>('tab', () => 'spin')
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
  const { show } = useNotices()
  const unsaved = useRef(false)
  const [askDiscard, setAskDiscard] = useState(false)
  const closePlace = () => {
    unsaved.current = false
    setAskDiscard(false)
    setOpen(null)
  }
  const [now, setNow] = useState(() => new Date())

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
  // Nothing to spin: offer the changes that would bring places back.
  const wider = useMemo(() => {
    if (pool.length || !cache) return []
    const options: { label: string; patch: Partial<SpinSettings> }[] = []
    if (settings.openNow) options.push({ label: 'Include closed places', patch: { openNow: false } })
    if (settings.radiusMiles < 30) options.push({ label: 'Look within 30 miles', patch: { radiusMiles: 30 } })
    if (settings.prices.length) options.push({ label: 'Any price', patch: { prices: [] } })
    if (settings.newCuisineOnly) options.push({ label: 'Any cuisine', patch: { newCuisineOnly: false } })
    if (settings.usOnly) options.push({ label: 'Include Canada', patch: { usOnly: false } })
    const count = (patch: Partial<SpinSettings>) => buildPool({ places: cache.places, here, settings: { ...settings, ...patch }, tried, hidden, now }).length
    const useful = options.map((o) => ({ ...o, count: count(o.patch) })).filter((o) => o.count > 0)
    if (useful.length || !options.length) return useful
    const all = { openNow: false, radiusMiles: 30, prices: [], newCuisineOnly: false, usOnly: false }
    const n = count(all)
    return n ? [{ label: 'Clear every filter', patch: all, count: n }] : []
  }, [pool, cache, here.lat, here.lng, settings, tried, hidden, now])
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
  const unhide = useCallback(
    (id: string) =>
      setHidden((all) => {
        const next = { ...all }
        delete next[id]
        return next
      }),
    [setHidden],
  )

  const hide = useCallback(
    (place: Place) => {
      setHidden((all) => ({ ...all, [place.id]: { name: place.name, date: today() } }))
      show(`${place.name} won’t come up again`, () => unhide(place.id))
    },
    [setHidden, show, unhide],
  )

  async function loadGoogle() {
    setError(null)
    const day = today()
    const early = refreshCheck(cache, gps, new Date())
    if (!early.allowed) {
      setError(early.why)
      return
    }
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
      const rule = refreshCheck(cache, center, new Date())
      if (!rule.allowed) {
        setError(rule.why)
        return
      }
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

  const refresh: RefreshCheck = refreshCheck(cache, gps, now)
  const listControls = {
    cache,
    hasKey: !!apiKey,
    refresh,
    loading,
    error,
    onRefresh: () => void loadGoogle(),
  }

  const openTried = open ? tried[open.id] : undefined
  const inList = open ? places.get(open.id) : undefined
  // A place we've been to may no longer be in the list; its notes still open.
  const openPlace: Place | undefined =
    inList ?? (open && openTried ? { id: open.id, name: openTried.name, cuisine: openTried.cuisine, lat: here.lat, lng: here.lng, address: '', price: null } : undefined)

  return (
    <div className="eatout">
      <Band>
        <div className="band-head">
          <div>
            <h1>Eat Out</h1>
            <p>{cache?.source === 'google' ? `${cache.places.length} places near you` : 'Spin for somewhere new tonight'}</p>
          </div>
        </div>
        <div className="band-segmented" role="tablist" aria-label="Eat Out sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" className={tab === t.id ? 'on' : ''} aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
              <Icon name={t.icon} size={18} />
              {t.label}
            </button>
          ))}
        </div>
      </Band>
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
            wider={wider}
            hidden={hidden}
            settings={settings}
            setSettings={setSettings}
            newCuisineCount={triedCuisines(tried).size}
            onOpen={(p, log) => setOpen({ id: p.id, log: !!log })}
            onHide={hide}
            noPlaces={!cache}
            goToPlaces={() => setTab('places')}
            countryUnknown={cache?.source === 'google' && cache.places.some((p) => !p.country)}
            list={listControls}
            here={here}
            apiKey={apiKey}
            live={cache?.source === 'google'}
          />
        )}
        {tab === 'tried' && <TriedView tried={tried} onOpen={(id) => setOpen({ id, log: false })} onUpdate={updateTried} />}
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
            refresh={refresh}
            onLoadSample={() => setCache(sampleCache())}
            onOpen={(id) => setOpen({ id, log: false })}
            onUnhide={unhide}
          />
        )}
      {openPlace && (
        <PlaceSheet
          key={openPlace.id + String(open?.log)}
          place={openPlace}
          miles={milesBetween(here, openPlace)}
          tried={tried[openPlace.id]}
          hidden={hidden[openPlace.id]}
          startLogging={open?.log}
          notesOnly={!inList}
          unsaved={unsaved}
          onClose={() => (unsaved.current ? setAskDiscard(true) : closePlace())}
          onLogVisit={logVisit}
          onUpdateTried={updateTried}
          onRemoveTried={(id) => {
            const entry = tried[id]
            removeTried(id)
            if (!inList) closePlace()
            show(`Removed ${entry.name} from your tried list`, () => setTried((all) => ({ ...all, [id]: entry })))
          }}
          onHide={(p) => {
            hide(p)
            closePlace()
          }}
          onUnhide={unhide}
        />
      )}
      {openPlace && askDiscard && <Discard what="What you wrote about this visit hasn’t been saved." onKeep={() => setAskDiscard(false)} onDiscard={closePlace} />}
    </div>
  )
}
