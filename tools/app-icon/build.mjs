// Draws every size of the app icon from icon.svg. Needs Playwright with Chromium:
//   node tools/app-icon/build.mjs
// After changing the background color, also change android/.../values/ic_launcher_background.xml
// and AppMark in src/components/Icon.tsx.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

const root = new URL('../../', import.meta.url).pathname
const res = root + 'android/app/src/main/res/'
const svg = readFileSync(new URL('icon.svg', import.meta.url), 'utf8')
const art = svg.replace(/<rect id="bg"[^>]*>/, '')
const jobs = []
const icon = (path, size, radius = '0', source = svg, scale = 1) => jobs.push({ path, w: size, h: size, px: size * scale, radius, source, bg: 'transparent' })

icon(root + 'public/favicon.png', 64)
icon(root + 'public/apple-touch-icon.png', 180)
icon(root + 'public/pwa-192.png', 192)
icon(root + 'public/pwa-512.png', 512)
icon(root + 'public/pwa-maskable-512.png', 512)
for (const [dpi, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  icon(`${res}mipmap-${dpi}/ic_launcher.png`, 48 * k, '22%')
  icon(`${res}mipmap-${dpi}/ic_launcher_round.png`, 48 * k, '50%')
  // Adaptive icon: phones show the middle 72 of 108 units, cut to their own shape.
  icon(`${res}mipmap-${dpi}/ic_launcher_foreground.png`, 108 * k, '0', art, 72 / 108)
}
const splash = { mdpi: [320, 480], hdpi: [480, 800], xhdpi: [720, 1280], xxhdpi: [960, 1600], xxxhdpi: [1280, 1920] }
const start = (path, w, h) => jobs.push({ path, w, h, px: Math.round(Math.min(w, h) * 0.3), radius: '22%', source: svg, bg: '#fff' })
start(res + 'drawable/splash.png', 480, 320)
for (const [dpi, [w, h]] of Object.entries(splash)) {
  start(`${res}drawable-port-${dpi}/splash.png`, w, h)
  start(`${res}drawable-land-${dpi}/splash.png`, h, w)
}

const browser = await chromium.launch()
const page = await browser.newPage()
for (const { path, w, h, px, radius, source, bg } of jobs) {
  await page.setViewportSize({ width: w, height: h })
  await page.setContent(`<style>html,body{margin:0;height:100%;background:${bg}}body{display:grid;place-items:center}svg{display:block;width:${px}px;height:${px}px;border-radius:${radius}}</style>${source}`)
  await page.screenshot({ path, omitBackground: true })
}
await browser.close()
console.log(`${jobs.length} pictures written`)
