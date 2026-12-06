# Food Tracker: notes for Claude

A family meal planner (weekly plan generator, grocery list, recipes with calories) for Josh, who mostly uses his phone. Vite + React + TypeScript, installable PWA. Data lives in each device's browser storage: no backend and no shared AI keys. Later Josh plans to wrap it as a phone app (Capacitor is the expected path), so keep it free of server-only features.

## Working with Josh

- Settle the details of a change with him before building. Then build it on a branch and pull request.
- **Previews:** don't send him to Cloudflare. Build a preview and publish it as the Claude artifact "Food Tracker preview" for him to try: `npx vite build --base ./ --outDir <dir>`, remove `sw.js`, `workbox-*.js`, `registerSW.js` and `manifest.webmanifest` and their tags in `index.html`, then publish the files. Printing is blocked inside artifacts, so show printouts as PDFs instead.
- **Only merge when Josh says so.** Merging to `main` deploys the live site (Cloudflare Workers Builds, config in `wrangler.jsonc`, dashboard build command `npm run build`). Cloudflare's builds of pull request branches fail and can be ignored; only `main` matters.
- Josh finds dashboard instructions hard to follow. Do setup steps yourself where you can.

## Adding recipes

See [tools/recipe-pool/README.md](tools/recipe-pool/README.md). Recipes are defined in Python under `tools/recipe-pool/` and built into `src/data/recipes.json`, with calories from USDA SR28. Josh collects new ones in the **Recipe Inbox** folder in his Google Drive.

## Commands

```sh
npm run dev     # local dev server
npm test        # unit tests (planner, grocery list)
npm run build   # production build into dist/
```
