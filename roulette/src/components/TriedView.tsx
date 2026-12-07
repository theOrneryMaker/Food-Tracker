import { useMemo, useState } from 'react'
import type { Place, TriedEntry } from '../types'
import { Stars } from './Stars'
import { niceDate } from '../lib/format'

interface Props {
  tried: Record<string, TriedEntry>
  places: Map<string, Place>
  onOpen: (id: string) => void
  onUpdate: (id: string, patch: Partial<TriedEntry>) => void
}

type Sort = 'recent' | 'rating' | 'cuisine'

export function TriedView({ tried, places, onOpen, onUpdate }: Props) {
  const [sort, setSort] = useState<Sort>('recent')
  const rows = useMemo(() => {
    const list = Object.entries(tried).map(([id, t]) => ({ id, t, last: t.visits[t.visits.length - 1] ?? '' }))
    if (sort === 'recent') list.sort((a, b) => b.last.localeCompare(a.last))
    if (sort === 'rating') list.sort((a, b) => b.t.rating - a.t.rating || b.last.localeCompare(a.last))
    if (sort === 'cuisine') list.sort((a, b) => a.t.cuisine.localeCompare(b.t.cuisine) || a.t.name.localeCompare(b.t.name))
    return list
  }, [tried, sort])
  const cuisines = new Set(Object.values(tried).map((t) => t.cuisine))

  if (rows.length === 0) {
    return (
      <div className="card empty">
        <p>Nothing tried yet.</p>
        <p className="muted">Spin, go eat, then tap "We went". Places you've already been can be marked from the Places tab.</p>
      </div>
    )
  }

  return (
    <>
      <p className="muted intro">
        {rows.length} place{rows.length === 1 ? '' : 's'}, {cuisines.size} cuisine{cuisines.size === 1 ? '' : 's'} tried.
      </p>
      <div className="chips">
        {(['recent', 'rating', 'cuisine'] as Sort[]).map((s) => (
          <button key={s} type="button" className={`chip ${sort === s ? 'on' : ''}`} onClick={() => setSort(s)}>
            {s === 'recent' ? 'Most recent' : s === 'rating' ? 'Best rated' : 'By cuisine'}
          </button>
        ))}
      </div>
      <ul className="list">
        {rows.map(({ id, t, last }) => (
          <li key={id} className="card tried-row">
            <button type="button" className="row-main" onClick={() => places.has(id) && onOpen(id)}>
              <span className="row-title">{t.name}</span>
              <span className="muted">
                {t.cuisine} · {last ? niceDate(last) : ''}
                {t.visits.length > 1 ? ` · ${t.visits.length} visits` : ''}
              </span>
              <Stars value={t.rating} size="sm" />
              {t.notes && <span className="notes clamp">{t.notes}</span>}
            </button>
            <label className="again-toggle">
              <input type="checkbox" checked={t.goAgain} onChange={(e) => onUpdate(id, { goAgain: e.target.checked })} />
              <span>Go again</span>
            </label>
          </li>
        ))}
      </ul>
    </>
  )
}
