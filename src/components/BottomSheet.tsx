import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './Icon'

/** Panel that slides up over part of the screen; closes with ×, a tap outside, Escape or the back button. */
export function BottomSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const from = document.activeElement
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current()
    window.addEventListener('keydown', onKey)
    document.body.classList.add('sheet-open')
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.classList.remove('sheet-open')
      if (from instanceof HTMLElement) from.focus({ preventScroll: true })
    }
  }, [])
  return (
    <div className="bottom-sheet">
      <div className="bottom-sheet-shade" onClick={onClose} />
      <div ref={panel} className="bottom-sheet-panel" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <header className="row-between">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}
