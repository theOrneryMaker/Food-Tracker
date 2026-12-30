import { useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { usePanel } from '../lib/panels'
import { Icon } from './Icon'

/** Full-height panel that slides over the app; closes with Back or Escape. */
export function Sheet({ title, onClose, children, action }: { title: string; onClose: () => void; children: ReactNode; action?: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null)
  usePanel(panel, onClose, title)
  return createPortal(
    <div ref={panel} className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
      <header className="sheet-head">
        <button type="button" className="sheet-back" onClick={onClose}>
          <Icon name="back" size={22} />
          Back
        </button>
        <h2>{title}</h2>
        {action}
      </header>
      <div className="sheet-body">{children}</div>
    </div>,
    document.body,
  )
}
