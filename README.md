# food-tracker

An all-in-one food tracking app for the family. It's a web app that installs to a phone's home screen and works offline.

## What works now

- **Weekly meal planner**: pick which days to plan, which meals each day (breakfast, lunch, dinner, snack) and a food profile for each day (vegetarian, vegan, high protein, low carb, gluten free, dairy free, quick, kid friendly). Generate a random week from the recipe pool, without repeats when enough recipes fit. Swap any meal (🔄) or choose one yourself (☰). Lock single meals (🔓) to keep them when you regenerate, or lock the whole week so nothing changes by accident.
- **Printing**: a half-page weekly menu (portrait calendar) and the week's recipes, one per page, with amounts scaled for your household.
- **Light, dark or auto theme**: switch it from the tab bar.
- **Grocery list**: built from the week's recipes, scaled to the number of people eating (in half-batch steps), merged across recipes and grouped by store aisle. Check off what's already on hand, add extra items, then share, download (.txt) or print what's left to buy.
- **Recipes**: browse and search the pool. Each recipe shows calories and macros per serving, for the whole recipe and per 100 g, plus a calculator for a weighed portion.

Plans and checkmarks are saved in the browser on each device. There is no server and no shared AI key.

## Coming next

- Calorie tracker (log what you eat).
- Add your own recipes, with your own serving count and weight.
- Sync between family devices.

## Recipe data

To add recipes, see [tools/recipe-pool/README.md](tools/recipe-pool/README.md).

`src/data/recipes.json` holds the 60-recipe starter pool. Calories come from the USDA SR28 database (raw ingredient weight × USDA per-100 g values); recipe weights are estimates.

## Development

```sh
npm install
npm run dev      # local dev server
npm test         # unit tests (planner, grocery list)
npm run build    # production build in dist/
```

Stack: Vite, React, TypeScript, vite-plugin-pwa.

## Hosting (Cloudflare Workers, static assets)

The site is a static build served by Cloudflare Workers Builds; `wrangler.jsonc` tells Cloudflare to serve `dist/` as a single-page app.

In the Cloudflare dashboard, under the `food-tracker` Worker's **Settings → Build**:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (the default)
- Production branch: `main`

Every merge to `main` redeploys automatically. The Worker name in the dashboard must match `name` in `wrangler.jsonc`.

To install on a phone, open the site, then use **Share → Add to Home Screen** (iPhone) or **⋮ → Install app** (Android).
