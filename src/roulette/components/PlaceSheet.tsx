import { useState } from 'react'
import type { HiddenEntry, Place, TriedEntry } from '../types'
import { Sheet } from '../../components/Sheet'
import { Stars } from './Stars'
import { dollars, mapsLink, niceDate, today } from '../lib/format'
import { formatMiles, isOpenAt } from '../lib/geo'

export interface VisitInput {
  date: string
  rating: number
  notes: string
  goAgain: boolean
}

interface Props {
  place: Place
  miles: number
  tried?: TriedEntry
  hidden?: HiddenEntry
  startLogging?: boolean
  onClose: () => void
  onLogVisit: (place: Place, v: VisitInput) => void
  onUpdateTried: (id: string, patch: Partial<TriedEntry>) => void
  onRemoveTried: (id: string) => void
  onHide: (place: Place) => void
  onUnhide: (id: string) => void
}

const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const hm = (h: number, m: number) => {
  const ap = h >= 12 && h < 24 ? 'pm' : 'am'
  const hh = h % 12 === 0 ? 12 : h % 12
  return m ? `${hh}:${String(m).padStart(2, '0')}${ap}` : `${hh}${ap}`
}

function HoursList({ place }: { place: Place }) {
  if (!place.hours?.length) return <p className="muted">Hours unknown.</p>
  if (place.hours.some((p) => !p.close)) return <p className="muted">Open 24 hours.</p>
  const byDay = DAY.map((label, d) => ({
    label,
    spans: place.hours!.filter((p) => p.open.day === d).map((p) => `${hm(p.open.hour, p.open.minute)}–${hm(p.close!.hour, p.close!.minute)}`),
  }))
  return (
    <table className="hours">
      <tbody>
        {byDay.map((d) => (
          <tr key={d.label}>
            <th scope="row">{d.label}</th>
            <td>{d.spans.length ? d.spans.join(', ') : 'Closed'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function VisitForm({ initial, onSave, onCancel, saveLabel }: { initial: VisitInput; onSave: (v: VisitInput) => void; onCancel: () => void; saveLabel: string }) {
  const [v, setV] = useState(initial)
  return (
    <form
      className="card visit-form"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(v)
      }}
    >
      <label className="field-label" htmlFor="visit-date">When</label>
      <input id="visit-date" type="date" value={v.date} max={today()} onChange={(e) => setV({ ...v, date: e.target.value || today() })} />
      <span className="field-label">How was it?</span>
      <Stars value={v.rating} onChange={(rating) => setV({ ...v, rating })} />
      <label className="field-label" htmlFor="visit-notes">Notes</label>
      <textarea id="visit-notes" rows={3} placeholder="What you ordered, what to try next time…" value={v.notes} onChange={(e) => setV({ ...v, notes: e.target.value })} />
      <label className="check-row">
        <input type="checkbox" checked={v.goAgain} onChange={(e) => setV({ ...v, goAgain: e.target.checked })} />
        <span>
          <strong>Go again</strong>
          <br />
          <span className="muted">Keep it in the spin.</span>
        </span>
      </label>
      <div className="form-actions">
        <button type="button" className="link" onClick={onCancel}>Cancel</button>
        <button type="submit" className="primary">{saveLabel}</button>
      </div>
    </form>
  )
}

export function PlaceSheet(props: Props) {
  const { place, miles, tried, hidden, onClose } = props
  const [mode, setMode] = useState<'view' | 'log' | 'edit'>(props.startLogging ? 'log' : 'view')
  const open = isOpenAt(place.hours, new Date())

  return (
    <Sheet title={place.name} onClose={onClose}>
      <div className="place-detail">
        <p className="meta">
          <span className="tag">{place.cuisine}</span> {dollars(place.price)}
          {place.rating != null && <> · ★ {place.rating.toFixed(1)}{place.ratingCount ? <span className="muted"> ({place.ratingCount})</span> : null}</>}
          {' · '}{formatMiles(miles)}
        </p>
        <p className="muted">{place.address}</p>
        {open != null && <p className={open ? 'open-now' : 'closed-now'}>{open ? 'Open now' : 'Closed now'}</p>}
        <a className="button-like" href={mapsLink(place)} target="_blank" rel="noreferrer">🗺️ Directions and menu</a>

        {hidden && (
          <div className="card notice">
            <p>You marked this "not for us" on {niceDate(hidden.date)}, so it stays out of the spin.</p>
            <button type="button" className="link" onClick={() => props.onUnhide(place.id)}>Put it back</button>
          </div>
        )}

        {tried && mode === 'view' && (
          <div className="card">
            <div className="row-between">
              <h3 className="flush">Your visits</h3>
              <Stars value={tried.rating} size="sm" />
            </div>
            <p className="muted">{tried.visits.map(niceDate).join(' · ')}</p>
            {tried.notes && <p className="notes">{tried.notes}</p>}
            <label className="check-row">
              <input type="checkbox" checked={tried.goAgain} onChange={(e) => props.onUpdateTried(place.id, { goAgain: e.target.checked })} />
              <span><strong>Go again</strong> <span className="muted">(keep it in the spin)</span></span>
            </label>
            <div className="form-actions">
              <button type="button" className="link" onClick={() => setMode('edit')}>Edit rating and notes</button>
              <button type="button" className="link" onClick={() => setMode('log')}>We went again</button>
            </div>
          </div>
        )}

        {mode === 'log' && (
          <VisitForm
            saveLabel={tried ? 'Add this visit' : 'Add to tried'}
            initial={{ date: today(), rating: tried?.rating ?? 0, notes: tried?.notes ?? '', goAgain: tried?.goAgain ?? false }}
            onCancel={() => (props.startLogging && !tried ? onClose() : setMode('view'))}
            onSave={(v) => {
              props.onLogVisit(place, v)
              setMode('view')
            }}
          />
        )}
        {mode === 'edit' && tried && (
          <VisitForm
            saveLabel="Save"
            initial={{ date: tried.visits[tried.visits.length - 1] ?? today(), rating: tried.rating, notes: tried.notes, goAgain: tried.goAgain }}
            onCancel={() => setMode('view')}
            onSave={(v) => {
              const visits = [...tried.visits]
              visits[visits.length - 1] = v.date
              props.onUpdateTried(place.id, { rating: v.rating, notes: v.notes, goAgain: v.goAgain, visits: visits.sort() })
              setMode('view')
            }}
          />
        )}

        {mode === 'view' && (
          <div className="action-stack">
            {!tried && <button type="button" className="primary big" onClick={() => setMode('log')}>✅ We went here</button>}
            {!hidden && <button type="button" className="secondary" onClick={() => props.onHide(place)}>🚫 Not for us</button>}
            {tried && (
              <button type="button" className="link danger" onClick={() => props.onRemoveTried(place.id)}>
                Remove from tried list
              </button>
            )}
          </div>
        )}

        <h3>Hours</h3>
        <HoursList place={place} />
      </div>
    </Sheet>
  )
}
