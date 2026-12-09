// Recipe page relay for the Meal Planner website (see README "Recipe import").
//
// A website can't read other websites, so the app asks this small function for a recipe
// page. It answers signed-in family members only (Firebase sign-in token), fetches the
// page like a phone browser would, and sends back just the page's JSON-LD blocks, where
// recipe sites keep their recipe card. It won't fetch addresses inside Google's network.
const functions = require('@google-cloud/functions-framework')
const { initializeApp } = require('firebase-admin/app')
const { getAuth } = require('firebase-admin/auth')
const dns = require('node:dns').promises
const net = require('node:net')

initializeApp()

const MAX_BYTES = 4 * 1024 * 1024
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
  Accept: 'text/html,application/xhtml+xml',
  'Accept-Language': 'en-US,en;q=0.9',
}

function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number)
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224
  }
  const v = ip.toLowerCase()
  if (v.startsWith('::ffff:')) return privateIp(v.slice(7))
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80')
}

async function checkHost(u) {
  if (!/^https?:$/.test(u.protocol)) throw new Error('Only web page links (http or https) can be read.')
  if (u.port && u.port !== '80' && u.port !== '443') throw new Error("That address can't be read.")
  const host = u.hostname.replace(/^\[|\]$/g, '')
  if (/(^|\.)(internal|local|localhost)$/i.test(host)) throw new Error("That address can't be read.")
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true })
  if (!addrs.length || addrs.some((a) => privateIp(a.address))) throw new Error("That address can't be read.")
}

async function readCapped(res) {
  const reader = res.body.getReader()
  const chunks = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > MAX_BYTES) {
      await reader.cancel()
      break
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks).toString('utf8')
}

async function fetchPage(start) {
  let u = new URL(start)
  for (let hop = 0; hop < 6; hop++) {
    await checkHost(u)
    const res = await fetch(u, { headers: HEADERS, redirect: 'manual', signal: AbortSignal.timeout(15000) })
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      u = new URL(res.headers.get('location'), u)
      continue
    }
    if (!res.ok) throw Object.assign(new Error(`That site wouldn't share the page (error ${res.status}). Some sites block readers like this one; try another recipe site, or the Android app.`), { status: 502 })
    return { url: u.href, html: await readCapped(res) }
  }
  throw new Error('That link redirects too many times.')
}

function jsonLdBlocks(html) {
  const out = []
  const re = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi
  for (let m = re.exec(html); m; m = re.exec(html)) out.push(m[1])
  return out
}

functions.http('recipePage', async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*')
  res.set('Access-Control-Allow-Headers', 'Authorization')
  res.set('Cache-Control', 'no-store')
  if (req.method === 'OPTIONS') return res.status(204).send('')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' })

  const token = (req.get('Authorization') || '').replace(/^Bearer\s+/i, '')
  try {
    await getAuth().verifyIdToken(token)
  } catch {
    return res.status(401).json({ error: 'Sign in to family sharing first (👥 Share at the top), then try again.' })
  }

  const url = String(req.query.url || '')
  try {
    const page = await fetchPage(url)
    res.json({ url: page.url, blocks: jsonLdBlocks(page.html) })
  } catch (e) {
    const msg = e && e.name === 'TimeoutError' ? 'That page took too long to load. Try again.' : (e && e.message) || 'Couldn’t read that page.'
    res.status(e && e.status ? e.status : 400).json({ error: msg })
  }
})

module.exports = { privateIp, jsonLdBlocks }
