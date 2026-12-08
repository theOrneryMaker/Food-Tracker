
/** Google's opening-hours period: day 0 is Sunday. A period with no close is open all the time. */
export interface Period {
  open: { day: number; hour: number; minute: number }
  close?: { day: number; hour: number; minute: number }
}

export interface Place {
  id: string
  name: string
  /** Short cuisine label such as "Thai" or "Mexican". */
  cuisine: string
  lat: number
  lng: number
  address: string
  /** 1 to 4 dollar signs, or null when unknown. */
  price: number | null
  rating?: number
  ratingCount?: number
  hours?: Period[]
  mapsUrl?: string
  /** "US", "CA" or another country name, read from Google's full address. Missing on lists loaded before it was added. */
  country?: string
}

export interface TriedEntry {
  name: string
  cuisine: string
  /** ISO dates of each visit, newest last. */
  visits: string[]
  rating: number
  notes: string
  /** Put back into the spin. */
  goAgain: boolean
}

export interface HiddenEntry {
  name: string
  date: string
}

export interface SpinSettings {
  radiusMiles: number
  prices: number[]
  openNow: boolean
  newCuisineOnly: boolean
  /** Skip places outside the United States (handy right on the Canadian border). */
  usOnly?: boolean
}

export interface PlaceCache {
  source: 'sample' | 'google'
  fetchedAt: string
  center: { lat: number; lng: number }
  places: Place[]
  /** How many were dropped as chains or fast food. */
  skipped: number
}
