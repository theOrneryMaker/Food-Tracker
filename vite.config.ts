import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'

// The Android app (npm run build:app) is the same site without the offline service worker:
// the app already has its files on the phone, and web views handle service workers poorly.
const forApp = process.env.APP_BUILD === '1'

export default defineConfig({
  plugins: [
    react(),
    // Also publish the recipe list as /recipes.json, which the app checks for updates.
    {
      name: 'recipes-file',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'recipes.json', source: JSON.stringify(JSON.parse(readFileSync('src/data/recipes.json', 'utf8'))) })
      },
    },
    !forApp && VitePWA({
      registerType: 'autoUpdate',
      // ./roulette/ is a small page that forwards the old Restaurant Roulette address to the Eat Out tab.
      workbox: { 
        navigateFallbackDenylist: [/\/roulette\//],
        // Stock recipe photos are kept as they're seen instead of all downloaded up front.
        runtimeCaching: [{ urlPattern: /\/photos\/[^/]+\.jpg$/, handler: 'CacheFirst', options: { cacheName: 'recipe-photos', expiration: { maxEntries: 300 } } }],
      },
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Meal Planner',
        short_name: 'Food',
        description: 'Weekly meal plans, grocery lists and calories for the family.',
        theme_color: '#1f7a4d',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: './',
        scope: './',
        // Android: the installed site shows up in the Share menu, to import a recipe link.
        share_target: { action: './', method: 'GET', params: { title: 'share-title', text: 'share-text', url: 'share-url' } },
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
