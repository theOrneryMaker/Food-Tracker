export function Stepper({ value, onChange, label, min = 1, max = 20 }: { value: number; onChange: (n: number) => void; label: string; min?: number; max?: number }) {
  return (
    <div className="stepper">
      <button type="button" aria-label={`Fewer: ${label}`} aria-disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        −
      </button>
      <output aria-label={label}>{value}</output>
      <button type="button" aria-label={`More: ${label}`} aria-disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        +
      </button>
    </div>
  )
}
