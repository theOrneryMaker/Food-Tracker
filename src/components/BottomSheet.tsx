import { useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { usePanel } from '../lib/panels'
import { UndoBar } from '../lib/undo'
import { Icon } from './Icon'

/** Panel that slides up over part of the screen; closes with ×, a tap outside, Escape or Back. */
export function BottomSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null)
  usePanel(panel, onClose, title)
  return createPortal(
    <div className="bottom-sheet">
      <div className="bottom-sheet-shade" onClick={onClose} />
      <div ref={panel} className="bottom-sheet-panel" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <header className="row-between">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        <UndoBar inline />
        {children}
      </div>
    </div>,
    document.body,
  )
}
