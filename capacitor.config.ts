import type { CapacitorConfig } from '@capacitor/cli'

// The Android app wraps the same web app. Build it with `npm run build:app`.
const config: CapacitorConfig = {
  appId: 'com.theornerymaker.mealplanner',
  appName: 'Meal Planner',
  webDir: 'dist',
  android: {
    // White behind the page while loading, and around printouts.
    backgroundColor: '#ffffff',
  },
}

export default config
