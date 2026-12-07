import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the same build works at /roulette/ on the live site and inside a preview.
export default defineConfig({
  base: './',
  plugins: [react()],
})
