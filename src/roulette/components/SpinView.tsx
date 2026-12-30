import { useEffect, useRef, useState } from 'react'
import type { HiddenEntry, Place, PlaceCache, SpinSettings } from '../types'
import type { RefreshCheck } from '../lib/refresh'
import { pickRandom, type Candidate } from '../lib/pool'
import { dollars } from '../lib/format'
import { formatMiles } from '../lib/geo'
import type { LatLng } from '../../lib/native'
import { Icon } from '../../components/Icon'
import { PlaceMap } from './PlaceMap'
import { Rating } from './Stars'

interface Props {
  pool: Candidate[]
  /** When nothing matches: filter changes that would find places. */
  wider: { label: string; patch: Partial<SpinSettings>; count: number }[]
  hidden: Record<string, HiddenEntry>
  settings: SpinSettings
  setSettings: (s: SpinSettings) => void
  newCuisineCount: number
  onOpen: (place: Place, log?: boolean) => void
  onHide: (place: Place) => void
  noPlaces: boolean
  goToPlaces: () => void
  /** The loaded list is from before addresses kept their country, so "US only" can't tell yet. */
  countryUnknown?: boolean
  /** The restaurant list and its Refresh button. */
  list: { cache: PlaceCache | null; hasKey: boolean; refresh: RefreshCheck; loading: string | null; error: string | null; onRefresh: () => void }
  /** Where distances are measured from, for the map. */
  here: LatLng
  apiKey: string
  /** A real Google list (not the sample town), so a real map can be shown. */
  live: boolean
}

const RADII = [5, 10, 15, 20, 30]
const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function SpinView({ pool, wider, hidden, settings, setSettings, newCuisineCount, onOpen, onHide, noPlaces, goToPlaces, countryUnknown, list, here, apiKey, live }: Props) {
  // The pick stays put when a filter changes; only a new spin or "Not for us" replaces it.
  const [picked, setPicked] = useState<Candidate | null>(null)
  const resultId = picked?.place.id ?? null
  const [rolling, setRolling] = useState<string | null>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const matching = pool.find((c) => c.place.id === resultId)
  const result = picked && !hidden[picked.place.id] ? (matching ?? picked) : null
  const resultRef = useRef<HTMLElement>(null)
  const rollRef = useRef<HTMLDivElement>(null)
  const rollingNow = rolling != null
  useEffect(() => {
    const el = rollingNow ? rollRef.current : resultRef.current
    el?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' })
  }, [resultId, rollingNow])

  function spin() {
    const pick = pickRandom(pool, resultId ?? undefined)
    if (!pick) return
    timers.current.forEach(clearTimeout)
    timers.current = []
    if (reduceMotion() || pool.length < 2) {
      setPicked(pick)
      return
    }
    setPicked(null)
    // Flick through names, slowing down, then land on the pick.
    let t = 0
    const steps = 16
    for (let i = 0; i < steps; i++) {
      t += 40 + i * i * 1.6
      const name = i === steps - 1 ? pick.place.name : pool[Math.floor(Math.random() * pool.length)].place.name
      timers.current.push(window.setTimeout(() => setRolling(name), t))
    }
    timers.current.push(
      window.setTimeout(() => {
        setRolling(null)
        setPicked(pick)
      }, t + 250),
    )
  }

  const togglePrice = (n: number) => {
    const has = settings.prices.includes(n)
    setSettings({ ...settings, prices: has ? settings.prices.filter((p) => p !== n) : [...settings.prices, n].sort() })
  }

  if (noPlaces) {
    return (
      <div className="card empty">
        <p>No restaurant list yet.</p>
        <button type="button" className="primary" onClick={goToPlaces}>Load restaurants</button>
      </div>
    )
  }

  return (
    <>
      <section className="card">
        <span className="field-label">How far?</span>
        <div className="radius-grid" role="group" aria-label="How far?">
          {RADII.map((r) => (
            <button key={r} type="button" className={`chip ${settings.radiusMiles === r ? 'on' : ''}`} aria-pressed={settings.radiusMiles === r} onClick={() => setSettings({ ...settings, radiusMiles: r })}>
              {r} mi
            </button>
          ))}
        </div>
        <div className="row-between price-head">
          <span className="field-label">Price</span>
          {settings.prices.length > 0 && (
            <button type="button" className="link small" onClick={() => setSettings({ ...settings, prices: [] })}>Any price</button>
          )}
        </div>
        <div className="price-grid" role="group" aria-label="Price">
          {[1, 2, 3, 4].map((n) => (
            <button key={n} type="button" className={`chip ${settings.prices.includes(n) ? 'on' : ''}`} aria-pressed={settings.prices.includes(n)} onClick={() => togglePrice(n)}>
              {dollars(n)}
            </button>
          ))}
        </div>
        <label className="check-row">
          <input type="checkbox" checked={settings.openNow} onChange={(e) => setSettings({ ...settings, openNow: e.target.checked })} />
          <span><strong>Open now</strong></span>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={!!settings.usOnly} onChange={(e) => setSettings({ ...settings, usOnly: e.target.checked })} />
          <span>
            <strong>US only</strong>
            <br />
            <span className="muted">
              {settings.usOnly && countryUnknown ? (
                <>
                  Refresh the restaurant list once (button at the bottom) so the app can tell which side of the border each place is on.
                </>
              ) : (
                'Skip places across the border in Canada.'
              )}
            </span>
          </span>
        </label>
        <label className="check-row">
          <input type="checkbox" checked={settings.newCuisineOnly} onChange={(e) => setSettings({ ...settings, newCuisineOnly: e.target.checked })} />
          <span>
            <strong>New cuisines only</strong>
            <br />
            <span className="muted">Skip kinds of food you've already tried.{newCuisineCount ? ` ${newCuisineCount} tried so far.` : ''}</span>
          </span>
        </label>
      </section>

      <p className="pool-count muted">
        {pool.length === 0 ? (wider.length ? 'Nothing matches right now.' : 'Nothing left to spin. Everything nearby is tried or marked “Not for us”.') : `${pool.length} place${pool.length === 1 ? '' : 's'} in the spin`}
      </p>
      {wider.length > 0 && (
        <div className="chips wider">
          {wider.map((w) => (
            <button key={w.label} type="button" className="pill" onClick={() => setSettings({ ...settings, ...w.patch })}>
              {w.label} ({w.count})
            </button>
          ))}
        </div>
      )}

      <button type="button" className="primary big spin-btn" disabled={pool.length === 0 || rolling != null} onClick={spin}>
        <Icon name="shuffle" size={22} />
        {result ? 'Spin again' : 'Spin'}
      </button>

      {rolling && (
        <div ref={rollRef} className="card result rolling" aria-hidden="true">
          <p className="result-name">{rolling}</p>
        </div>
      )}

      <p className="sr-only" role="status">{result && !rolling ? `Tonight you’re trying ${result.place.name}, ${result.place.cuisine}` : ''}</p>
      {result && !rolling && (
        <section ref={resultRef} className="card result">
          <PlaceMap place={result.place} here={here} apiKey={apiKey} live={live} />
          <p className="eyebrow">Tonight you're trying…</p>
          <button type="button" className="result-name as-link" onClick={() => onOpen(result.place)}>{result.place.name}</button>
          <p className="meta">
            <span className="tag">{result.place.cuisine}</span>
            {result.place.price != null && <span className="tag butter">{dollars(result.place.price)}</span>}
            {result.place.rating != null && <span className="tag butter"><Rating value={result.place.rating} /></span>}
            <span className="tag plain">{formatMiles(result.miles)}</span>
            {result.open != null && <span className={result.open ? 'tag open' : 'tag closed'}>{result.open ? 'Open now' : 'Closed now'}</span>}
          </p>
          {result.again && <p className="muted">You've been here before and marked it "go again".</p>}
          {!matching && <p className="muted">This pick doesn’t match the filters above any more.</p>}
          <div className="result-actions">
            <button type="button" className="primary" onClick={() => onOpen(result.place, true)}>
              <Icon name="check" size={18} />
              We went
            </button>
            <button type="button" className="secondary" onClick={() => onOpen(result.place)}>Details</button>
            <button
              type="button"
              className="secondary"
              onClick={() => onHide(result.place)}
            >
              <Icon name="hide" size={18} />
              Not for us
            </button>
          </div>
        </section>
      )}

      {list.cache?.source === 'google' && (
        <section className="card list-card">
          <div className="row-between">
            <span>
              <strong>Restaurant list</strong>
              <br />
              <span className="muted">
                Loaded {new Date(list.cache.fetchedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {list.cache.places.length} places
              </span>
            </span>
            <button
              type="button"
              className="secondary"
              disabled={!list.hasKey || !!list.loading || !list.refresh.allowed}
              onClick={list.onRefresh}
            >
              {list.loading ?? (
                <>
                  <Icon name="swap" size={18} />
                  Refresh
                </>
              )}
            </button>
          </div>
          {!list.loading && <p className="fine">{list.hasKey ? list.refresh.why : 'Add your Google key in Places to refresh.'}</p>}
          <div role="alert">{list.error && <p className="warn">{list.error}</p>}</div>
        </section>
      )}
    </>
  )
}
