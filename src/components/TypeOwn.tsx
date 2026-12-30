import { useState } from 'react'

/** One line of the person's own words for a meal that isn't a recipe. */
export function TypeOwn({ label, start = '', action, onSave }: { label: string; start?: string; action: string; onSave: (text: string) => void }) {
  const [text, setText] = useState(start)
  const clean = text.trim()
  return (
    <form
      className="type-own"
      onSubmit={(e) => {
        e.preventDefault()
        if (clean) onSave(clean)
      }}
    >
      <label>
        <span className="kinds-label">{label}</span>
        <input className="text-in" value={text} maxLength={80} enterKeyHint="done" placeholder="Leftovers, pizza night, eating out…" onChange={(e) => setText(e.target.value)} />
      </label>
      <button type="submit" className="pill" disabled={!clean || clean === start}>
        {action}
      </button>
    </form>
  )
}
