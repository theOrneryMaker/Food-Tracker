# food-tracker

An all-in-one food tracking app for the family. It's a web app that installs to a phone's home screen and works offline.

## What works now

- **Weekly meal planner**: pick which days to plan, which meals each day (breakfast, lunch, dinner, snack) and a food profile for each day (vegetarian, vegan, high protein, low carb, gluten free, dairy free, quick, kid friendly). Generate a random week from the recipe pool, without repeats when enough recipes fit. Swap any meal (🔄) or choose one yourself (☰).
- **Grocery list**: built from the week's recipes, scaled to the number of people eating (in half-batch steps), merged across recipes and grouped by store aisle. Check off what's already on hand, add extra items, then share, download (.txt) or print what's left to buy.
- **Recipes**: browse and search the pool. Each recipe shows calories and macros per serving, for the whole recipe and per 100 g, plus a calculator for a weighed portion.

Plans and checkmarks are saved in the browser on each device. There is no server and no shared AI key.

## Coming next

- Calorie tracker (log what you eat).
- Add your own recipes, with your own serving count and weight.
- Sync between family devices.

## Recipe data

`src/data/recipes.json` holds the 60-recipe starter pool. Calories come from the USDA SR28 database (raw ingredient weight × USDA per-100 g values); recipe weights are estimates.

## Development

```sh
npm install
npm run dev      # local dev server
npm test         # unit tests (planner, grocery list)
npm run build    # production build in dist/
```

Stack: Vite, React, TypeScript, vite-plugin-pwa.

## Hosting (Cloudflare Pages)

1. Sign in at dash.cloudflare.com (a free account works).
2. Go to **Workers & Pages → Create → Pages → Connect to Git**, and give Cloudflare access to `food-tracker`.
3. Build settings: framework preset **React (Vite)**, build command `npm run build`, output directory `dist`.
4. Save and deploy. Every merge to `main` redeploys automatically, and each pull request gets its own preview link.

To install on a phone, open the site, then use **Share → Add to Home Screen** (iPhone) or **⋮ → Install app** (Android).
