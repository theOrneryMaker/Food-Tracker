import type { Period, PlaceCache } from '../types'
import { filterChains } from './chains'

/** Made-up restaurants around a made-up town, for trying the app before Google is connected. */
export const SAMPLE_CENTER = { lat: 40.0, lng: -76.0 }

const RAW: [name: string, cuisine: string, price: number | null, rating: number, miles: number, hours: string][] = [
  ['Lantern Thai Kitchen', 'Thai', 2, 4.6, 3.1, 'lunch-dinner'],
  ['Casa Marisol', 'Mexican', 2, 4.4, 1.8, 'lunch-dinner'],
  ['Saffron Road Indian Grill', 'Indian', 2, 4.7, 6.4, 'lunch-dinner'],
  ['The Rusty Spoon Diner', 'Diner', 1, 4.3, 0.9, 'breakfast'],
  ['Bella Notte Trattoria', 'Italian', 3, 4.6, 8.2, 'dinner'],
  ['Pho Saigon House', 'Vietnamese', 1, 4.5, 4.4, 'lunch-dinner'],
  ['Kimchi & Grill', 'Korean', 2, 4.4, 11.5, 'lunch-dinner'],
  ['Olympia Taverna', 'Greek', 2, 4.5, 7.0, 'lunch-dinner'],
  ['Smoke Hollow BBQ', 'Barbecue', 2, 4.7, 13.9, 'lunch-dinner'],
  ['Harbor Light Seafood', 'Seafood', 3, 4.3, 18.6, 'dinner'],
  ['Sakura Sushi Bar', 'Sushi', 3, 4.6, 5.3, 'dinner'],
  ['Addis Ethiopian Cafe', 'Ethiopian', 2, 4.8, 21.4, 'lunch-dinner'],
  ['El Fogón Peruano', 'Peruvian', 2, 4.6, 24.7, 'lunch-dinner'],
  ['Beirut Garden', 'Lebanese', 2, 4.5, 9.8, 'lunch-dinner'],
  ['Le Petit Bistro', 'French', 4, 4.7, 16.2, 'dinner'],
  ['Golden Dragon', 'Chinese', 1, 4.1, 2.6, 'lunch-dinner'],
  ['Istanbul Kebab House', 'Turkish', 2, 4.6, 12.3, 'lunch-dinner'],
  ['Green Sprout Kitchen', 'Vegan', 2, 4.4, 6.9, 'lunch'],
  ['Ironwood Steakhouse', 'Steakhouse', 4, 4.5, 14.8, 'dinner'],
  ['Mama Lucia Pizzeria', 'Pizza', 1, 4.5, 1.2, 'lunch-dinner'],
  ['Ramen Ya', 'Ramen', 2, 4.6, 10.1, 'lunch-dinner'],
  ['Sunrise Griddle', 'Breakfast', 1, 4.4, 3.8, 'breakfast'],
  ['Havana Nights', 'Cuban', 2, 4.5, 19.9, 'lunch-dinner'],
  ['Brasa Brazilian Grill', 'Brazilian', 3, 4.4, 22.8, 'dinner'],
  ['Tapas del Sol', 'Spanish', 3, 4.3, 17.4, 'dinner'],
  ['Mill Street Burger Co.', 'Burgers', 2, 4.5, 2.2, 'lunch-dinner'],
  ['Jade Garden Dim Sum', 'Chinese', 2, 4.6, 15.6, 'lunch'],
  ['Spice Island Jerk Shack', 'Caribbean', 1, 4.7, 27.3, 'lunch-dinner'],
  ['Little Manila Kitchen', 'Filipino', 1, 4.6, 26.1, 'lunch-dinner'],
  ['Copper Kettle Tavern', 'American', 2, 4.2, 4.9, 'lunch-dinner'],
  ['Nonna Rosa', 'Italian', 2, 4.4, 3.3, 'dinner'],
  ['Taqueria La Esquina', 'Mexican', 1, 4.7, 5.8, 'lunch-dinner'],
  ['Cedar & Sage Mediterranean', 'Mediterranean', 2, 4.5, 8.8, 'lunch-dinner'],
  ['Bangkok Street Noodle', 'Thai', 1, 4.3, 12.9, 'lunch-dinner'],
  ['Silk Road Afghan Kitchen', 'Afghan', 2, 4.7, 29.2, 'dinner'],
  ['Brick Oven Deli', 'Sandwiches', 1, 4.4, 1.5, 'lunch'],
  ['Highland Hearth', 'American', 3, 4.6, 20.5, 'dinner'],
  // These show the chain and fast food rule in action: they never reach the spin.
  ["Applebee's Grill + Bar", 'American', 2, 3.9, 2.0, 'lunch-dinner'],
  ['Olive Garden Italian Restaurant', 'Italian', 2, 4.0, 6.0, 'lunch-dinner'],
  ["McDonald's", 'Fast food', 1, 3.5, 1.0, 'lunch-dinner'],
  ['Burger Barn Express', 'Fast food', 1, 3.8, 3.0, 'lunch-dinner'],
]

function hoursFor(kind: string): Period[] {
  const span = kind === 'breakfast' ? [6, 14] : kind === 'lunch' ? [10, 15] : kind === 'dinner' ? [16, 22] : [11, 21]
  // Closed Mondays, like plenty of small places.
  return [0, 2, 3, 4, 5, 6].map((day) => ({
    open: { day, hour: span[0], minute: 0 },
    close: { day, hour: span[1], minute: 0 },
  }))
}

export function sampleCache(): PlaceCache {
  const raw = RAW.map(([name, cuisine, price, rating, miles, hours], i) => {
    const angle = (i * 137.5 * Math.PI) / 180 // spread around the compass
    const dLat = (miles / 69) * Math.cos(angle)
    const dLng = ((miles / 69) * Math.sin(angle)) / Math.cos((SAMPLE_CENTER.lat * Math.PI) / 180)
    return {
      id: `sample-${i}`,
      name,
      cuisine,
      types: cuisine === 'Fast food' ? ['fast_food_restaurant'] : ['restaurant'],
      lat: SAMPLE_CENTER.lat + dLat,
      lng: SAMPLE_CENTER.lng + dLng,
      address: `${100 + i * 17} Sample St`,
      price,
      rating,
      ratingCount: 40 + ((i * 53) % 900),
      hours: hoursFor(hours),
    }
  })
  const { keep, skipped } = filterChains(raw)
  return {
    source: 'sample',
    fetchedAt: new Date().toISOString(),
    center: SAMPLE_CENTER,
    places: keep.map(({ types: _types, ...p }) => p),
    skipped: skipped.length,
  }
}
