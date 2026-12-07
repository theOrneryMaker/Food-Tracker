import type { CapacitorConfig } from '@capacitor/cli'

// The Android app wraps the same web app. Build it with `npm run build:app`.
const config: CapacitorConfig = {
  appId: 'com.theornerymaker.mealplanner',
  appName: 'Meal Planner',
  webDir: 'dist',
  android: {
    // Ask Android for a green status bar area and our light background while loading.
    backgroundColor: '#f7f4ee',
  },
}

export default config
