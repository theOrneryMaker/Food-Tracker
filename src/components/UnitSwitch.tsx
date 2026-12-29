import { useUnits, type UnitSystem } from '../lib/units'

const OPTIONS: { id: UnitSystem; label: string }[] = [
  { id: 'imperial', label: 'Imperial' },
  { id: 'metric', label: 'Metric' },
]

/** Show weights in oz and lb, or in g and kg. The choice is kept on this phone. */
export function UnitSwitch() {
  const [units, setUnits] = useUnits()
  return (
    <div className="ink-switch unit-switch no-print" role="group" aria-label="Show weights in">
      {OPTIONS.map((o) => (
        <button key={o.id} type="button" className={units === o.id ? 'on' : ''} aria-pressed={units === o.id} onClick={() => setUnits(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
