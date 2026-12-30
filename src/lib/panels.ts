import { useEffect, useRef, type RefObject } from 'react'
import { isNativeApp } from './native'

/**
 * Every open panel (full screen or slide-up), oldest first. Only the top one takes the keyboard,
 * Escape and Back; the rest of the app is inert (no taps, no keyboard) until it closes.
 */
interface Panel {
  el: HTMLElement
  close: () => void
}
const open: Panel[] = []
let cameFrom: Element | null = null

const page = () => document.getElementById('root')

function refresh() {
  const root = page()
  if (root) root.inert = open.length > 0
  open.forEach((p, i) => (p.el.inert = i < open.length - 1))
  document.body.classList.toggle('sheet-open', open.length > 0)
}

const focus = (el: Element | null | undefined) => {
  if (el instanceof HTMLElement && el.isConnected) el.focus({ preventScroll: true })
}

/*
 * The browser's Back button (or a swipe back) closes the top panel instead of leaving the site.
 * While any panel is open there is one extra history entry to go back to. The Android app has
 * its own Back handling (setupBackButton in native.ts), which presses Escape.
 */
let entry = !isNativeApp && typeof history !== 'undefined' && !!history.state?.panel // left over from a reload
let undoing = false
function syncHistory() {
  if (isNativeApp || undoing) return
  if (open.length && !entry) {
    try {
      history.pushState({ panel: true }, '')
      entry = true
    } catch {
      // Some embedded previews don't allow it; the on-screen Back still works.
    }
  } else if (!open.length && entry) {
    entry = false
    undoing = true
    history.back()
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') open.at(-1)?.close()
  })
  if (!isNativeApp) {
    history.scrollRestoration = 'manual'
    window.addEventListener('popstate', () => {
      if (undoing) undoing = false
      else {
        entry = false
        open.at(-1)?.close()
      }
      setTimeout(syncHistory, 100)
    })
  }
}

/** Makes an element a panel for as long as it is on screen. `title` changing means new contents. */
export function usePanel(ref: RefObject<HTMLElement | null>, onClose: () => void, title: string) {
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const from = document.activeElement
    if (!open.length) cameFrom = from
    const panel: Panel = { el, close: () => close.current() }
    open.push(panel)
    if (!el.contains(from)) focus(el)
    refresh()
    setTimeout(syncHistory)
    return () => {
      open.splice(open.indexOf(panel), 1)
      refresh()
      if (!open.length) focus(cameFrom)
      else if (from && open.at(-1)!.el.contains(from)) focus(from)
      else focus(open.at(-1)!.el)
      setTimeout(syncHistory)
    }
  }, [ref])
  // The same panel showing something new: start at its top.
  const shown = useRef(title)
  useEffect(() => {
    if (shown.current === title) return
    shown.current = title
    if (ref.current) ref.current.scrollTop = 0
    focus(ref.current)
  }, [ref, title])
}
