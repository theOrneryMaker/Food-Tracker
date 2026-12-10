# Food Tracker: notes for Claude

A family meal planner (weekly plan generator, grocery list, recipes with calories) for Josh, who mostly uses his phone. Vite + React + TypeScript, installable PWA. Data lives in each device's browser storage: no backend and no shared AI keys. Restaurant Roulette is the Eat Out tab (`src/roulette/`). The Android app wraps the same web app with Capacitor (`android/`, see README "Android app"), so keep it free of server-only features and put any website/app difference in `src/lib/native.ts`. Family sharing syncs the keys in `SHARED_KEYS` (`src/lib/storage.ts`) through a free Firebase project with email and password sign-in (`src/lib/sync.ts`, README "Family sharing"); keep the Firebase project on the no-cost Spark plan.

## Working with Josh

- Settle the details of a change with him before building. Then build it on a branch and pull request.
- **Previews:** Build a preview and publish it as the Claude artifact "Food Tracker preview" for him to try: `npx vite build --base ./ --outDir <dir>`, remove `sw.js`, `workbox-*.js`, `registerSW.js` and `manifest.webmanifest` and their tags in `index.html`, then publish the files. Printing is blocked inside artifacts, so show printouts as PDFs instead.
- **Only merge when Josh says so.** Merging to `main` deploys the live site on GitHub Pages (`.github/workflows/pages.yml`, https://theornerymaker.github.io/Food-Tracker/). Josh shut down the old Cloudflare hosting on 2026-12-06; don't bring it back.
- Josh finds dashboard instructions hard to follow. Do setup steps yourself where you can.

## Adding recipes

See [tools/recipe-pool/README.md](tools/recipe-pool/README.md). Recipes are defined in Python under `tools/recipe-pool/` and built into `src/data/recipes.json`, with calories from USDA SR28. Josh collects new ones in the **Recipe Inbox** folder in his Google Drive. Separately, the family can add and edit recipes in the app itself (import from a link, README "Add and edit recipes"); those live in the shared database, not in `recipes.json`.

## Commands

```sh
npm run dev     # local dev server
npm test        # unit tests (planner, grocery list)
npm run build   # production build into dist/
npm run build:app  # web build copied into android/ (needs Node 24); GitHub builds the APK
```
