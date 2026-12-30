# food-tracker

An all-in-one food tracking app for the family. It's a web app that installs to a phone's home screen and works offline.

## What works now

- **Weekly meal planner**: the week opens straight to its seven days, with no setup step. Tap **+ Breakfast**, **+ Lunch** or **+ Dinner** on a day and pick a recipe, let the app pick one, or type your own ("Pizza night"; it shows on the printed menu and adds nothing to the shopping list); tap a meal to see its recipe, change its servings, swap or remove it. **Fill my week** picks random recipes for the empty spots only, for the meals, days and kinds of food chosen (vegetarian, vegan, high protein, low carb, gluten free, dairy free, quick, kid friendly). Lunches are preps: up to two recipes, each cooked once and packed for the days checked. **Usual servings** are what new meals start with. **Start a new week** begins empty or keeps the same spots with new recipes, for this week or next. The dates at the top show which week the plan is for (`src/lib/week.ts`, saved as `weekOf`); tap them to change it. Bigger changes can be undone from the message at the bottom (`src/lib/undo.tsx`). Hold a day by its dots for a moment, then drag it onto another to trade their meals.
- **Printing**: a half-page weekly menu (portrait calendar) and the week's recipes, one per page, with amounts scaled for your household.
- **Light, dark or auto theme**: switch it from the tab bar.
- **Shopping list**: built from the week's recipes, scaled to the number of people eating (in half-batch steps), merged across recipes and grouped by store aisle. Check off what's already on hand, add extra items, then share, download (.txt) or print what's left to buy.
- **Metric or imperial**: a switch on each recipe and on the shopping list shows weights in oz and lb or in g and kg (ml and fl oz follow too). Each phone keeps its own choice. Saved recipes are never changed, and cups, spoons, can sizes in notes and the steps stay as written.
- **Add and edit recipes** (Recipes tab → **Add**): paste a recipe page's link, or in the Android app tap **Share** on a recipe page in the browser and pick Meal Planner. The app reads the page's standard recipe card (schema.org `Recipe` JSON-LD, which most recipe sites include for Google; no AI, nothing guessed), matches each ingredient line to a food for calories (`src/data/foods.json`: the recipe-pool catalog first, then USDA SR28), and shows a form to check before saving. You can also type a recipe in. Every recipe has **Edit this recipe**: family recipes change in place, and editing a starter recipe saves the family's version in its place (with "Undo my changes" to go back). Family recipes are saved under `food-tracker:v1:family-recipes`, shared through family sharing like the plan (one database document, so roughly 150 recipes fit). Code: `src/lib/import/`, `src/components/AddRecipe.tsx`, `RecipeForm.tsx`.
  - The Android app fetches pages itself. The website can't read other sites, so it asks the **recipe relay** (`functions/recipe-relay/`, a small Google Cloud function in the Firebase project) which answers only signed-in family members and returns only the page's recipe blocks. The relay needs the Firebase project on the pay-as-you-go Blaze plan (it stays inside the free allowance at family use). Deploy or update it from Google Cloud Shell:
    ```sh
    git clone https://github.com/theOrneryMaker/Food-Tracker && cd Food-Tracker/functions/recipe-relay
    gcloud functions deploy recipePage --gen2 --region=us-central1 --runtime=nodejs22 --source=. --entry-point=recipePage \
      --trigger-http --allow-unauthenticated --max-instances=2 --memory=256Mi --timeout=30s --project=meal-planner-cf696
    ```
    The app calls `https://us-central1-meal-planner-cf696.cloudfunctions.net/recipePage` (`src/lib/import/fetch.ts`).
  - To rebuild the food list after changing `tools/recipe-pool/catalog.py`: `python3 tools/recipe-pool/foods.py`.
- **Recipes**: browse and search the pool. Mark a recipe with ♥ (favorite: picked about 3 times as often), 👍 (tried and liked: just a note, picked as often as any other) or 👎 (kept out of random picks); each recipe has at most one mark. Each recipe shows calories and macros per serving, for the whole recipe and per 100 g, plus a calculator for a weighed portion.
- **Eat Out (Restaurant Roulette)**: spins for a nearby local restaurant, no chains or fast food. Spin (radius up to 30 miles, price, open now, new cuisines only), Tried (visits, stars, notes, go again) and Places (every place on the list, "not for us"). Without a Google Places key it uses made-up sample places (`src/roulette/lib/sample.ts`). With a key (typed in on the phone, never stored in this repo) it loads restaurants near the phone from Google Places (New) Nearby Search, about 35 requests per load, and keeps the list on the phone; spinning never calls Google. The app limits itself to 1 load a day and 900 requests a month (`src/roulette/lib/usage.ts`). `tools/roulette/spending-cap.sh` sets a $5 billing shut-off on the Google project. The old `/roulette/` address forwards to this tab.
- **Family sharing** (the people button at the top): sign in with email and password and both phones share the week plan, shopping list, favorites, liked and kept-out recipes, usual servings and Eat Out's lists and Google key. Theme and the open tab stay per phone. Data lives in a free Firebase project (`meal-planner-cf696`, Spark plan, no billing) in Cloud Firestore, one document per saved key under `households/family/data/` (`src/lib/sync.ts`). Shared data wins on sign-in; anything not shared yet is added from the phone. Accounts are made only in the Firebase console (Authentication → Users → Add user); sign-up from the app is turned off, and the database rules allow only signed-in users. To test on a computer, run the Firebase emulators (auth 9099, firestore 8080) and build with `VITE_FIREBASE_EMULATOR=1`.
- **Recipe photos**: every recipe can have a small photo (480 x 360) at the top and in the lists; the ones without keep their line-drawn icon. Built-in recipes come with a stock photo of a similar dish from Pexels (`public/photos/<recipe id>.jpg`, sources in `src/data/stock-photos.json`). Tap **Add photo** or **Replace photo** on a recipe to use your own. The family's photos are private: they're kept on the phone (IndexedDB) and in the family database, one document each (`photo~<recipe id>`), never in this repo or in backups (`src/lib/photos.ts`). **Load a recipe or photo file** under Add a recipe also takes a file of photos: `{"photos": {"<recipe id>": "data:image/jpeg;base64,…"}}`.
- **Backup and restore** (in the same panel): copies everything saved on the device into one block of text or a file, and puts it back. That's how data moves from the website into the Android app, or to another phone.

Plans, checkmarks and lists are saved on each device (`src/lib/storage.ts`; meal planner keys start with `food-tracker:v1:`, Eat Out keys with `roulette:v1:`), and copied to the family's shared database when signed in. There is no server of our own and no shared AI key.

## Coming next

- Calorie tracker (log what you eat).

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

Stack: Vite, React, TypeScript, vite-plugin-pwa, Capacitor (Android app).

## Android app

`android/` is a Capacitor project that wraps the same web app. `.github/workflows/android.yml` builds it on every push to `main` or a `claude/*` branch and puts the install file on the repo's Releases page, with links that stay the same between builds:

- From `main`: https://github.com/theOrneryMaker/Food-Tracker/releases/download/android/MealPlanner.apk
- Test builds from a branch: https://github.com/theOrneryMaker/Food-Tracker/releases/download/android-test/MealPlanner.apk

On the phone, tap the link, open the downloaded file and install (Android asks once to allow installs from the browser). Each build has a higher version number, so it installs over the last one and keeps the app's data.

To build it yourself: Node 24, JDK 21 and the Android SDK, then `npm run build:app` (web build without the service worker, recipes fetched from the live site, copied into `android/`) and `cd android && ./gradlew assembleRelease`.

Differences from the website live in `src/lib/native.ts`: location through Capacitor's Geolocation plugin, printing through a small Android plugin (`android/app/src/main/java/com/theornerymaker/mealplanner/PrinterPlugin.java`, since Android's web view ignores `window.print()`), and the Back button closing open panels.

**Signing.** Until the repo has the secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`, builds are signed with the test key in `android/app/test-signing.keystore`, whose password is public. Once the secrets are added, builds use that key instead; Android then needs the app uninstalled and reinstalled once (back up first).

**Google key.** In the app, requests to Google come from `https://localhost`, so the Places key's website restrictions must also allow `https://localhost/*`.

There is no iPhone app yet: iPhones use the website from the home screen. An iPhone app needs Apple's Developer Program (about $99 a year).

## Hosting (GitHub Pages)

The site is a static build published to GitHub Pages by `.github/workflows/pages.yml`, at https://theornerymaker.github.io/Food-Tracker/. Every push to `main` runs the tests, builds, and redeploys. In the repo's **Settings → Pages**, the source must be **GitHub Actions**.

The build also publishes `recipes.json`, which installed apps check for newer recipes each time they open.

To install on a phone, open the site, then use **Share → Add to Home Screen** (iPhone) or **⋮ → Install app** (Android).
