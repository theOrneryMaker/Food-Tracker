import { Icon } from '../../components/Icon'

const FIVE = [1, 2, 3, 4, 5]

export function Stars({ value, onChange, size = 'md' }: { value: number; onChange?: (n: number) => void; size?: 'sm' | 'md' }) {
  const px = size === 'sm' ? 17 : 30
  if (!onChange) {
    return (
      <span className={`stars ${size}`} role="img" aria-label={value ? `${value} of 5 stars` : 'Not rated'}>
        {FIVE.map((n) => (
          <Icon key={n} name="star" size={px} className={n <= value ? 'on filled' : ''} />
        ))}
      </span>
    )
  }
  return (
    <span className={`stars ${size} edit`} role="group" aria-label="Your rating">
      {FIVE.map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={n <= value ? 'on' : ''}
          onClick={() => onChange(value === n ? 0 : n)}
        >
          <Icon name="star" size={px} className={n <= value ? 'filled' : ''} />
        </button>
      ))}
    </span>
  )
}

/** A Google rating, such as a star and "4.6". */
export function Rating({ value }: { value: number }) {
  return (
    <span className="rating">
      <Icon name="star" size={14} className="filled" label="Rated" />
      {value.toFixed(1)}
    </span>
  )
}
