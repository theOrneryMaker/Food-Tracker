import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../components/Icon'

/** The short message at the bottom of the screen, usually with an Undo button. */
interface Notice {
  text: string
  undo?: () => void
  /** Said while a full screen panel was open; older messages wait under the panel instead of covering it. */
  overPanel?: boolean
}
interface Notices {
  notice: Notice | null
  /** Say something happened. With `undo`, offer to take it back. */
  show: (text: string, undo?: () => void) => void
  clear: () => void
}

const Ctx = createContext<Notices>({ notice: null, show: () => {}, clear: () => {} })
// eslint-disable-next-line react-refresh/only-export-components
export const useNotices = () => useContext(Ctx)

const SHOWN_MS = 12000

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null)
  const show = useCallback((text: string, undo?: () => void) => setNotice({ text, undo, overPanel: !!document.querySelector('.sheet') }), [])
  const clear = useCallback(() => setNotice(null), [])
  useEffect(() => {
    document.body.classList.toggle('has-notice', !!notice)
    if (!notice) return
    const t = setTimeout(clear, SHOWN_MS)
    return () => clearTimeout(t)
  }, [notice, clear])
  const value = useMemo(() => ({ notice, show, clear }), [notice, show, clear])
  return (
    <Ctx.Provider value={value}>
      {children}
      {createPortal(<UndoBar />, document.body)}
    </Ctx.Provider>
  )
}

/** Floats over the screen, or sits `inline` at the top of a slide-up panel (which hides the floating one). */
export function UndoBar({ inline }: { inline?: boolean }) {
  const { notice: latest, clear } = useNotices()
  // A panel only shows what happened while it was open.
  const [before] = useState(inline ? latest : null)
  const notice = latest === before ? null : latest
  return (
    <div className={`undo-spot no-print${inline ? ' inline' : notice?.overPanel ? '' : ' under'}`} role="status">
      {notice && (
        <div className="undo-bar">
          <span>{notice.text}</span>
          {notice.undo && (
            <button
              type="button"
              className="undo-do"
              onClick={() => {
                notice.undo!()
                clear()
              }}
            >
              Undo
            </button>
          )}
          <button type="button" className="undo-close" aria-label="Dismiss" onClick={clear}>
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
