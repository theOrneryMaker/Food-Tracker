import { CapacitorHttp } from '@capacitor/core'
import { isNativeApp } from '../native'
import { loadSync } from '../syncStatus'
import { jsonLdBlocks, recipeFromBlocks, type PageRecipe } from './page'

/**
 * Getting a recipe page. The Android app fetches it itself. A website can't read other
 * websites, so on the website the page comes through our relay (functions/ in this repo, a
 * small Firebase function) that only answers signed-in family members and only sends
 * back the page's recipe blocks.
 */
export const RELAY_URL = import.meta.env.VITE_RECIPE_RELAY_URL || 'https://us-central1-meal-planner-cf696.cloudfunctions.net/recipePage'

export class ImportError extends Error {}

const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'en-US,en;q=0.9',
}

export function checkUrl(input: string): string {
  let u: URL
  try {
    u = new URL(input.trim().replace(/^(?!https?:\/\/)/i, 'https://'))
  } catch {
    throw new ImportError("That doesn't look like a web address. Copy the recipe page's link and paste it here.")
  }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) throw new ImportError("That doesn't look like a web address. Copy the recipe page's link and paste it here.")
  return u.href
}

async function blocksFromApp(url: string): Promise<{ url: string; blocks: string[] }> {
  let res
  try {
    res = await CapacitorHttp.get({ url, headers: BROWSER_HEADERS, responseType: 'text', connectTimeout: 15000, readTimeout: 20000 })
  } catch {
    throw new ImportError("Couldn't reach that page. Check the phone's internet connection and try again.")
  }
  if (res.status >= 400) throw new ImportError(`That site wouldn't share the page (error ${res.status}). Some sites block apps; try another recipe site.`)
  const html = typeof res.data === 'string' ? res.data : ''
  return { url: res.url || url, blocks: jsonLdBlocks(html) }
}

async function blocksFromRelay(url: string): Promise<{ url: string; blocks: string[] }> {
  const token = await (await loadSync()).idToken()
  if (!token) throw new ImportError('On the website, importing needs family sharing. Tap 👥 Share at the top and sign in, then try again. (The Android app can import without signing in.)')
  let res: Response
  try {
    res = await fetch(`${RELAY_URL}?url=${encodeURIComponent(url)}`, { headers: { Authorization: `Bearer ${token}` } })
  } catch {
    throw new ImportError("Couldn't reach the recipe reader. Check your internet connection. If that's fine, recipe import on the website may not be switched on yet; the Android app can still import.")
  }
  const body = (await res.json().catch(() => null)) as { url?: string; blocks?: string[]; error?: string } | null
  if (!res.ok || !body?.blocks) throw new ImportError(body?.error || `The recipe reader had a problem (error ${res.status}). Try again in a minute.`)
  return { url: body.url || url, blocks: body.blocks }
}

/** The recipe on a web page, or an ImportError that explains in plain words what went wrong. */
export async function fetchRecipe(input: string): Promise<PageRecipe> {
  const url = checkUrl(input)
  const page = isNativeApp ? await blocksFromApp(url) : await blocksFromRelay(url)
  const recipe = recipeFromBlocks(page.blocks, page.url)
  if (!recipe) throw new ImportError("Couldn't find a recipe on that page. Some sites don't include the standard recipe card; you can type this one in instead.")
  return recipe
}
