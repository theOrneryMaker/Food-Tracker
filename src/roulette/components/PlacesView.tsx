import { useMemo, useState } from 'react'
import type { HiddenEntry, PlaceCache, TriedEntry } from '../types'
import type { RefreshCheck } from '../lib/refresh'
import { Icon } from '../../components/Icon'
import { dollars } from '../lib/format'
import { formatMiles, milesBetween } from '../lib/geo'

interface Props {
  cache: PlaceCache | null
  here: { lat: number; lng: number }
  tried: Record<string, TriedEntry>
  hidden: Record<string, HiddenEntry>
  apiKey: string
  usageLine: string
  setApiKey: (k: string) => void
  loading: string | null
  error: string | null
  onLoadGoogle: () => void
  refresh: RefreshCheck
  onLoadSample: () => void
  onOpen: (id: string) => void
  onUnhide: (id: string) => void
}

type Filter = 'all' | 'untried' | 'tried'

export function PlacesView(p: Props) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [setupOpen, setSetupOpen] = useState(!p.cache)

  const rows = useMemo(() => {
    if (!p.cache) return []
    const term = q.trim().toLowerCase()
    return p.cache.places
      .filter((pl) => !p.hidden[pl.id])
      .filter((pl) => (filter === 'tried' ? !!p.tried[pl.id] : filter === 'untried' ? !p.tried[pl.id] : true))
      .filter((pl) => !term || pl.name.toLowerCase().includes(term) || pl.cuisine.toLowerCase().includes(term))
      .map((pl) => ({ pl, miles: milesBetween(p.here, pl) }))
      .sort((a, b) => a.miles - b.miles)
  }, [p.cache, p.here, p.tried, p.hidden, q, filter])

  const hiddenRows = Object.entries(p.hidden)

  return (
    <>
      <section className="card source">
        <button type="button" className="row-between source-head" onClick={() => setSetupOpen(!setupOpen)} aria-expanded={setupOpen}>
          <span>
            <strong>Restaurant list</strong>
            <br />
            <span className="muted">
              {!p.cache
                ? 'Not loaded yet'
                : `${p.cache.source === 'sample' ? 'Sample places (made-up town)' : 'From Google'} · ${p.cache.places.length} places · ${p.cache.skipped} chains or fast food skipped`}
            </span>
          </span>
          <Icon name="chevron" className={setupOpen ? 'flipped' : ''} />
        </button>
        {setupOpen && (
          <div className="source-body">
            {p.cache && <p className="muted">Last loaded {new Date(p.cache.fetchedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}.</p>}
            <details className="advanced" open={!p.apiKey}>
              <summary>Google key{p.apiKey && ' (saved)'}</summary>
              <label className="field-label" htmlFor="api-key">Google Places API key</label>
            <input
              id="api-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder="Paste your key here"
              value={p.apiKey}
              onChange={(e) => p.setApiKey(e.target.value.trim())}
            />
            <p className="fine">The key is saved on this phone, and shared with your family when you’re signed in to family sharing.</p>
              <p className="fine">Each load uses about 35 Google lookups. Spinning uses none.</p>
            <p className="fine">{p.usageLine}</p>
            </details>
            <p className="fine">Loading uses your location to find restaurants near you. You can refresh the list once it’s 30 days old, or when you’re 15 or more miles from where it was loaded.</p>
            <div className="form-actions">
              {p.cache?.source !== 'google' && (
                <button type="button" className="link" onClick={p.onLoadSample} disabled={!!p.loading}>Use sample places</button>
              )}
              <button type="button" className="primary" onClick={p.onLoadGoogle} disabled={!p.apiKey || !!p.loading || !p.refresh.allowed}>
                {p.loading ?? (p.cache?.source === 'google' ? 'Refresh for here' : 'Load restaurants near me')}
              </button>
            </div>
            {p.cache?.source === 'google' && !p.loading && <p className="fine">{p.refresh.why}</p>}
            <div role="alert">{p.error && <p className="warn">{p.error}</p>}</div>
          </div>
        )}
      </section>

      {p.cache && (
        <>
          <input type="search" placeholder="Search name or cuisine" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search places" />
          <div className="chips" role="group" aria-label="Show">
            {(['all', 'untried', 'tried'] as Filter[]).map((f) => (
              <button key={f} type="button" className={`chip ${filter === f ? 'on' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : f === 'untried' ? 'Not tried' : 'Tried'}
              </button>
            ))}
          </div>
          <p className="fine">Been somewhere already? Tap it and choose "We went here" so it leaves the spin.</p>
          <ul className="list">
            {rows.map(({ pl, miles }) => (
              <li key={pl.id}>
                <button type="button" className="card place-row" onClick={() => p.onOpen(pl.id)}>
                  <span className="row-title">
                    {pl.name} {p.tried[pl.id] && <span className="badge"><Icon name="tick" size={14} className="inline-icon" />Tried</span>}
                  </span>
                  <span className="muted">
                    {pl.cuisine} {dollars(pl.price) && `· ${dollars(pl.price)}`} · {formatMiles(miles)}
                  </span>
                </button>
              </li>
            ))}
            {rows.length === 0 && (
              <li className="no-match">
                <p className="muted flush">No places match.</p>
                {(q || filter !== 'all') && (
                  <button
                    type="button"
                    className="pill"
                    onClick={() => {
                      setQ('')
                      setFilter('all')
                    }}
                  >
                    Clear search and filters
                  </button>
                )}
              </li>
            )}
          </ul>
        </>
      )}

      {hiddenRows.length > 0 && (
        <>
          <h2 className="list-head">Not for us</h2>
          <ul className="list">
            {hiddenRows.map(([id, h]) => (
              <li key={id} className="card row-between">
                <span>{h.name}</span>
                <button type="button" className="link" onClick={() => p.onUnhide(id)}>Put back</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
