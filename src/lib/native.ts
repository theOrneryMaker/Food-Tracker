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
    if (document.querySelector('.sheet')) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    else void App.minimizeApp()
  })
}
