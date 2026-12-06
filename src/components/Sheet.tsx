import { useEffect, type ReactNode } from 'react'

/** Full-height panel that slides over the app; closes with the back button or Escape. */
export function Sheet({ title, onClose, children, action }: { title: string; onClose: () => void; children: ReactNode; action?: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.classList.add('sheet-open')
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.classList.remove('sheet-open')
    }
  }, [onClose])
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
      <header className="sheet-head">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
          ‹ Back
        </button>
        <h2>{title}</h2>
        {action}
      </header>
      <div className="sheet-body">{children}</div>
    </div>
  )
}
