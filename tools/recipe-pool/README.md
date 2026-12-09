# Adding recipes to the pool

This is the how-to for adding recipes, written so any Claude session (or person) can pick it up without earlier context.

## Where things live

| What | Where |
| --- | --- |
| Recipe definitions (source of truth) | `tools/recipe-pool/recipes.py` |
| Ingredient catalog: USDA id, grocery aisle, diet flags, unit weights | `tools/recipe-pool/catalog.py` |
| Build script: calories, profiles, allergens | `tools/recipe-pool/build.py` |
| Output the app loads (generated: never hand-edit) | `src/data/recipes.json` |
| Spreadsheet copy (optional) | `python3 tools/recipe-pool/xlsx.py` writes `tools/recipe-pool/out/Food Tracker - Recipe Pool.xlsx` |
| Josh's inbox of recipes to add | Google Drive: **Food Tracker / Recipe Inbox** (see below) |

## Workflow

1. **Get the recipes.** Josh either sends them in chat (text, photo or link) or says "add the Recipe Inbox". The inbox is in Josh's Google Drive (use the Google Drive connector):
   - Folder **Recipe Inbox** (`1gBkxrQS9rzoSzrbHgI76OBk-HFu-je6C`) inside **Food Tracker** (`1QmLefvCj2ULAzWOvR5IJQg0URB2Ex0Iu`). Photos and screenshots of recipes go here.
   - Google Doc **Recipe links** (`1obL6a7j9YUWG47oWpEK02_rZYUmhAuyJTvKupHXD-eo`) in that folder: one link per line under "New links", sometimes with a note.
   - After adding, move each processed photo into the **Added** subfolder (`1sdGTj_5qeNK_zTonqTPDWDPXKzBzKIzD`) and move each processed link under "Done" in the doc, so nothing is added twice. If something can't be added (unreadable photo, page won't load), leave it and tell Josh why.
2. **Write the recipe** in `recipes.py` with the `R(...)` helper. Write ingredients and steps in your own words; don't copy a website's text. Keep Josh's own notes (for example "kids loved it").
   - `id`: kebab-case and unique. `meals`: any of breakfast, lunch, dinner, snack, side, condiment.
   - Ingredient lines: `(catalog_key, quantity, unit, note[, opts])`. Units: `g`, `oz` and `lb` always work; anything else (`cup`, `tbsp`, `each`, `can`...) needs a gram weight in the catalog entry. "To taste" items use quantity `0`, unit `""` and `G` (garnish).
   - Options: `{"absorb": f}` for pasta, rice and grains boiled in water that isn't listed (use `PASTA_ABSORB`, `RICE_ABSORB`...); `{"calc": [(key, grams)]}` when what's eaten differs from what's bought (for example bacon that cooks down).
   - `source=`: for Josh's recipes, `DRIVE + "<file name or link>"` (marks it as his); otherwise a short description. Set realistic `prep`/`cook` minutes (they drive the Quick profile) and `servings`. Use `cooked_factor` for meats that lose weight when roasted or smoked.
   - Add the recipe to `STORAGE` in `storage.py`: days it keeps in the fridge (FoodSafety.gov leftovers chart, or fewer if it goes soggy), whether it freezes, and an optional packing tip. The app uses this for lunch prep. `build.py` stops if a recipe has no entry.
   - Kid friendly is hand-picked: add the id to `KID` in `build.py` only if Josh says so or it's clearly mild and familiar, and say which you tagged.
3. **Add missing ingredients** to `CAT` in `catalog.py`: `key: (USDA NDB number, display name, aisle constant, flags, unit weights in grams)`.
   - Find the NDB number: `python3 tools/recipe-pool/sr.py 'chicken&breast&raw'` (`&`-separated regexes). Prefer the raw form of foods.
   - Flags drive profiles and allergens: `meat`, `poultry`, `pork`, `fish`, `shellfish`, `dairy`, `egg`, `honey`, `gluten`, `soy`, `peanut`, `tree_nut`, `sesame`, `oats`.
   - If USDA has no match, use a close stand-in and explain it in `NOTES`, or add label values to `CUSTOM`.
4. **Build and check:**
   ```sh
   tools/recipe-pool/fetch-usda.sh        # once per machine: USDA SR28 data via npm
   python3 tools/recipe-pool/build.py     # rewrites src/data/recipes.json; "problems: []" means it worked
   python3 tools/recipe-pool/foods.py     # if catalog.py changed: rewrites src/data/foods.json (food list for in-app recipe import)
   npm test
   ```
   Look over the printed row for each new recipe (kcal per serving, profiles) and make sure it makes sense.
5. **Ship it the way Josh wants:** open a pull request, put the app on the Claude artifact preview for him to try (see `CLAUDE.md`), and merge only after he says so. Merging to `main` deploys the live site.
   The build also publishes the list as `/recipes.json` on the site. Installed apps check that file each time they open and switch to newer recipes on their own (they keep a copy for offline use), so nobody has to reinstall. `build.py` stamps `version` and `updated`, which is how the app tells the newer list apart; don't edit them by hand.
6. Tell Josh what you added, with calories per serving, and anything you guessed (servings, weights, stand-in ingredients).

## How calories are worked out

Calories and macros are each ingredient's raw grams × its USDA SR28 per-100 g values, summed, then divided by servings. Recipe weight is an estimate: raw weight, plus water absorbed by grains, times a cooking-loss factor. Per-100 g numbers are only as good as that weight; the app tells people to weigh the finished dish for accuracy.

Profiles are applied by rule (see `PROFILES` in `build.py`): vegetarian, vegan, high protein (≥20 g and ≥25% of calories from protein), low carb (≤15 g net carbs per serving), gluten free, dairy free, quick (≤30 min). Kid friendly is the hand-picked `KID` list.
