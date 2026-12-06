interface ChipOption {
  id: string
  label: string
}

export function ChipGroup({
  options,
  selected,
  onToggle,
  label,
}: {
  options: ChipOption[]
  selected: string[]
  onToggle: (id: string) => void
  label: string
}) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => {
        const on = selected.includes(o.id)
        return (
          <button
            key={o.id}
            type="button"
            className={on ? 'chip on' : 'chip'}
            aria-pressed={on}
            onClick={() => onToggle(o.id)}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
}
