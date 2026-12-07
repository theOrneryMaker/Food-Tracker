# Restaurant Roulette

A separate little app (to be merged into Food Tracker later) that spins for a nearby
local restaurant: no chains, no fast food. Places you've been move to a **Tried** list
with a rating, notes and a "go again" switch that puts them back in the spin.

- **Spin:** radius (5 to 30 miles), price, open now, and "new cuisines only".
- **Tried:** visits, star rating, notes, go again.
- **Places:** every place on the list, mark ones you've already been, and "not for us".

## Data

Until a Google Places API key is entered in the Places tab, the app uses made-up sample
restaurants (`src/lib/sample.ts`). With a key, it loads restaurants within 30 miles of
the phone from Google Places (New) Nearby Search (`src/lib/google.ts`), about 35
requests per load, and saves the list on the phone. Spinning never calls Google.
The key is stored only on the device, never in this repo.

Chain and fast food rule (`src/lib/chains.ts`): skip places Google types as fast food
(or coffee, dessert, etc.), names on a chain list, and names found at 3+ places nearby.

## Commands

```
npm install
npm run dev     # local dev server
npm test        # unit tests
npm run build   # dist/ (relative paths, works in a sub-folder or a preview)
```
