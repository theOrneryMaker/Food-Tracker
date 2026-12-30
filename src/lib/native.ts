import { Capacitor, registerPlugin } from '@capacitor/core'
import { App } from '@capacitor/app'
import { Geolocation } from '@capacitor/geolocation'

/**
 * The few places where the Android app and the website differ. Everything else is the
 * same code: the app is the website wrapped by Capacitor.
 */

/** True inside the installed Android app, false on the website. */
export const isNativeApp = Capacitor.isNativePlatform()

export type LatLng = { lat: number; lng: number }

const NO_LOCATION = 'Location is turned off for this app. Allow location, then try again.'

export async function getPosition(): Promise<LatLng> {
  if (isNativeApp) {
    try {
      const perm = await Geolocation.checkPermissions()
      if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
        const asked = await Geolocation.requestPermissions({ permissions: ['coarseLocation'] })
        if (asked.location !== 'granted' && asked.coarseLocation !== 'granted') throw new Error(NO_LOCATION)
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 15000, maximumAge: 5 * 60 * 1000 })
      return { lat: pos.coords.latitude, lng: pos.coords.longitude }
    } catch (e) {
      throw e instanceof Error && e.message === NO_LOCATION ? e : new Error(`${NO_LOCATION} If it is on, make sure the phone's location is on too.`)
    }
  }
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('This device has no location service.'))
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => reject(new Error(NO_LOCATION)),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 5 * 60 * 1000 },
    )
  })
}

/** Our own small Android plugin (android/app/src/main/java/.../PrinterPlugin.java). */
const Printer = registerPlugin<{ print(options: { name: string }): Promise<void> }>('Printer')

/**
 * Open the phone's print screen for the page as it looks now (print styles applied).
 * Resolves once the print screen is closed. The Android app's web view ignores
 * window.print(), so the app hands the page to Android's own printing instead.
 */
export async function printPage(name: string): Promise<void> {
  if (isNativeApp) {
    await Printer.print({ name })
    return
  }
  await new Promise<void>((resolve) => {
    const done = () => {
      window.removeEventListener('afterprint', done)
      resolve()
    }
    window.addEventListener('afterprint', done)
    window.print()
  })
}

/**
 * Android's Back button: close the open panel (recipe, place, backup) like the on-screen
 * "Back" does, and only leave the app when nothing is open.
 */
export function setupBackButton() {
  if (!isNativeApp) return
  void App.addListener('backButton', () => {
    if (document.querySelector('.sheet, .bottom-sheet')) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    else void App.minimizeApp()
  })
}

/** Our own small Android plugin that hands over text shared to the app (ShareTargetPlugin.java). */
const ShareTarget = registerPlugin<{
  addListener(event: 'shared', fn: (data: { text?: string }) => void): Promise<{ remove: () => Promise<void> }>
}>('ShareTarget')

/**
 * Text shared to the app: from Android's Share menu in the app, or the installed website's
 * share target on Android (manifest share_target, which opens ./?share-text=…).
 * Calls `fn` for anything waiting now and anything shared later. Returns a stop function.
 */
export function onSharedText(fn: (text: string) => void): () => void {
  const q = new URLSearchParams(location.search)
  const shared = [q.get('share-text'), q.get('share-url'), q.get('share-title')].filter(Boolean).join(' ')
  if (shared) {
    for (const k of ['share-text', 'share-url', 'share-title']) q.delete(k)
    const rest = q.toString()
    history.replaceState(null, '', location.pathname + (rest ? `?${rest}` : '') + location.hash)
    fn(shared)
  }
  if (!isNativeApp) return () => {}
  let stopped = false
  let handle: { remove: () => Promise<void> } | null = null
  void ShareTarget.addListener('shared', (d) => d.text && fn(d.text)).then((h) => {
    if (stopped) void h.remove()
    else handle = h
  })
  return () => {
    stopped = true
    void handle?.remove()
  }
}

/** Our own small Android plugin that opens Android's Share menu (ShareOutPlugin.java). */
const ShareOut = registerPlugin<{
  share(options: { title: string; text: string }): Promise<void>
  shareFile(options: { title: string; name: string; type: string; data: string }): Promise<void>
}>('ShareOut')

/**
 * Share text with the phone's Share menu (texts, email, chat apps). On a computer browser
 * with no Share menu, copies the text instead. Says which happened, or 'cancelled'.
 */
export async function shareText(title: string, text: string): Promise<'shared' | 'copied' | 'cancelled'> {
  if (isNativeApp) {
    await ShareOut.share({ title, text })
    return 'shared'
  }
  if (navigator.share) {
    try {
      await navigator.share({ title, text })
      return 'shared'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
      // Anything else (not allowed here): fall back to copying.
    }
  }
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    // Older browsers, or no clipboard permission: copy through a hidden text box.
    const box = document.createElement('textarea')
    box.value = text
    box.style.position = 'fixed'
    box.style.opacity = '0'
    document.body.append(box)
    box.select()
    const ok = document.execCommand('copy')
    box.remove()
    if (!ok) throw new Error('Copying is not allowed here.')
  }
  return 'copied'
}

/**
 * Share a file (such as a recipe PDF) with the phone's Share menu. Where the browser can't
 * share files (most computers), downloads it instead. Says which happened, or 'cancelled'.
 */
export async function shareFile(title: string, file: File): Promise<'shared' | 'downloaded' | 'cancelled'> {
  if (isNativeApp) {
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(file)
    })
    await ShareOut.shareFile({ title, name: file.name, type: file.type, data })
    return 'shared'
  }
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title, files: [file] })
      return 'shared'
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return 'downloaded'
}
