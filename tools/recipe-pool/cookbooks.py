"""Recipes from Josh's two Jalal Sameja cookbooks (added December 2026 at Josh's request).

The books are Josh's own PDFs (Drive: Food Tracker / Recipe Inbox / Cookbooks). Ingredient amounts
follow the books; the steps are rewritten in our own words, and each recipe credits its book and number.
Calories come from USDA like every other recipe; the book's own figure is in the notes for comparison.

Ingredient lines are short strings: "key qty [unit] [~rice|~pasta|~noodle] [; note]".
qty 0 means to taste / garnish. Spice mixes from the books are expanded with mix().
"""
from recipes import R, PASTA_ABSORB, RICE_ABSORB

MP = "The Meal Prep Cookbook by Jalal Sameja"
JC = "Jalal's Cookbook by Jalal Sameja"
ABSORB = {"~rice": RICE_ABSORB, "~pasta": PASTA_ABSORB, "~noodle": 1.0}

# The books' spice mixes, teaspoons per "1 serving" of mix.
TACO = dict(salt=1, black_pepper=1, onion_powder=1, garlic_powder=1, cumin=1, paprika=1, chili_powder=1, oregano=1)
CAJUN = dict(salt=1, black_pepper=1, garlic_powder=1, onion_powder=1, paprika=1, cayenne=1, thyme=1, oregano=1)
CHILI_LIME = dict(salt=1, black_pepper=1, onion_powder=1, chili_powder=1, cumin=1, paprika=1)
SHAWARMA = dict(salt=1, black_pepper=1, garlic_powder=1, paprika=1, chili_powder=1, cinnamon=1, nutmeg=1, cumin=1, ginger_ground=1)
PERI = dict(salt=1, paprika=1, chili_powder=1, garlic_powder=1, onion_powder=1, cumin=1, oregano=1)
TIKKA = dict(salt=1, garam_masala=1, turmeric=1, cumin=1, chili_powder=1)
BUTTER_CHICKEN = dict(salt=1, cumin=1, garlic_powder=1, paprika=1, garam_masala=1, turmeric=1, chili_powder=0.5)
FAJITA = dict(salt=1, oregano=1, garlic_powder=1, onion_powder=1, paprika=1, chili_powder=1, cumin=1)
GYROS = dict(salt=1, black_pepper=1, oregano=1, cumin=1, coriander_ground=1, paprika=1)


def mix(spices, servings, note=""):
    return [f"{k} {round(v * servings, 2):g} tsp" + (f"; {note}" if note else "") for k, v in spices.items()]


def ing(s):
    if not isinstance(s, str):
        return s
    main, _, note = s.partition(";")
    t = main.split()
    key, qty = t[0], float(t[1])
    unit, opts = "", {}
    for x in t[2:]:
        if x in ABSORB:
            opts["absorb"] = ABSORB[x]
        else:
            unit = x
    if qty == 0:
        opts["garnish"] = True
        note = note or "to taste"
    line = (key, qty, unit, note.strip())
    return line + (opts,) if opts else line


COOKBOOK, STORAGE = [], {}
MP_KCAL = {84: 452, 85: 508, 86: 566, 87: 510, 88: 523, 89: 529, 90: 520, 91: 511, 92: 455, 93: 523, 94: 547, 95: 535,
           96: 494, 97: 541, 98: 450, 99: 572, 100: 463, 101: 500, 102: 545, 103: 461, 104: 555, 105: 507, 106: 527,
           107: 471, 108: 484, 109: 440, 110: 587}  # book calories for recipes passed as 0


def J(book, n, id, name, kcal, ings, steps, *, meals=("lunch", "dinner"), servings=4, prep=15, cook=25,
      cuisine="Fusion", desc="", notes="", fridge=4, freezes=True, tip="", **kw):
    flat = []
    for x in ings:
        flat.extend(x if isinstance(x, list) else [x])
    ref = f"recipe {n}" if book == MP else f"page {n}"
    book_note = f"From {book}, {ref}."
    kcal = kcal or (MP_KCAL.get(n) if book == MP else None)
    if kcal:
        book_note += f" The book lists {kcal} kcal a serving."
    COOKBOOK.append(R(id, name, list(meals), servings, [ing(x) for x in flat], steps, source=f"{book}, {ref}",
                      cuisine=cuisine, prep=prep, cook=cook, desc=desc, notes=(book_note + " " + notes).strip(), **kw))
    STORAGE[id] = (fridge, freezes, tip)


SAUCE_TIP = "Keep the sauce in its own container and add it after reheating."
FRIES_TIP = "Reheat the potatoes in an air fryer or oven so they crisp up again."
SALAD_TIP = "Pack the salad separately and keep it cold."

# ---------------------------------------------------------------- The Meal Prep Cookbook
J(MP, 1, "honey-garlic-butter-chicken-mac", "Honey Garlic Butter Chicken Mac n Cheese", 597, [
    "chicken_breast 800 g; cubed", "salt 1.5 tsp", "black_pepper 1 tsp", "red_pepper_flakes 1 tsp; skip for less heat",
    "garlic_powder 1.5 tsp", "onion_powder 1.5 tsp", "paprika 1.5 tsp", "olive_oil 2 tsp",
    "light_butter 40 g", "garlic 50 g; minced, divided", "honey 30 g", "parsley 1.5 tbsp; chopped",
    "milk_1pct 300 g", "light_cream_cheese 160 g", "salt 1 tsp", "black_pepper 0.5 tsp", "paprika 1 tsp; smoked",
    "nutmeg 0.5 tsp", "light_cheddar 100 g; grated", "pasta 220 g ~pasta; macaroni"],
  ["Toss the cubed chicken with the salt, pepper, pepper flakes, garlic and onion powder, paprika and oil.",
   "Boil the macaroni about 8 minutes, until just short of done, and drain.",
   "Brown the chicken in two batches in a little butter over medium heat, about 5 minutes a side. Turn the heat down, add more butter, some of the garlic, the honey and parsley, and toss to glaze. Set aside.",
   "In the same pan on low, soften the rest of the garlic for 2 minutes. Stir in the milk and cream cheese with the salt, pepper, smoked paprika and nutmeg until smooth.",
   "Melt in the cheddar, fold in the macaroni, and divide into 4 containers with the chicken."],
  cook=30, cuisine="American")

J(MP, 2, "salt-pepper-chicken-chips", "Crispy Salt & Pepper Chicken and Fries", 436, [
    "chicken_breast 700 g; cubed", "soy_sauce 50 g; light and dark", "black_pepper 1.5 tsp", "garlic_powder 2 tsp",
    "cornstarch 28 g", "olive_oil 3 tsp; for cooking",
    "potato 800 g; cut into fries", "salt 1 tsp", "black_pepper 1 tsp", "garlic_powder 1 tsp", "paprika 1 tsp", "olive_oil 2 tsp",
    "onion 100 g; chopped", "red_pepper 100 g; chopped", "green_pepper 100 g; chopped",
    "salt 1 tsp", "black_pepper 1 tsp", "garlic_powder 1 tsp", "paprika 1 tsp", "red_pepper_flakes 1 tsp",
    "honey 20 g", "scallion 50 g; chopped"],
  ["Toss the chicken with the soy sauces, pepper, garlic powder and cornstarch.",
   "Season the fries with salt, pepper, garlic powder, paprika and oil. Bake at 420°F for 25 minutes or air fry about 15.",
   "Meanwhile pan-fry the chicken in a little oil over medium heat, 4 to 5 minutes a side, in batches, until crisp. Set aside.",
   "In the same pan soften the onion and peppers for 2 to 4 minutes, then add the spices, honey, fries, chicken and green onion. Toss for a minute or two and divide into 4."],
  cook=30, cuisine="Chinese-inspired", tip=FRIES_TIP)

J(MP, 3, "creamy-chipotle-steak-potatoes", "Creamy Chipotle Steak & Potatoes", 533, [
    "lean_steak 800 g; 1 inch cubes", "salt 1.5 tsp", "garlic_powder 1.5 tsp", "parsley_dried 1.5 tsp", "cumin 1 tsp",
    "paprika 1.5 tsp; smoked", "lime 1 each; juiced", "olive_oil 2 tsp", "light_butter 20 g", "parsley 2.5 tbsp; chopped",
    "potato 800 g; small cubes", "italian_seasoning 3 tsp", "garlic_powder 1.5 tsp", "paprika 1.5 tsp", "salt 1.5 tsp", "olive_oil 2 tsp; optional",
    "garlic 15 g; chopped", "red_onion 100 g; chopped", "chipotle_adobo 50 g; or chipotle paste",
    "light_evap_milk 250 g", "light_cream_cheese 100 g", "parmesan 30 g; grated"],
  ["Season the steak cubes with salt, garlic powder, dried parsley, cumin, smoked paprika, lime juice and oil.",
   "Toss the potatoes with Italian herbs, garlic powder, paprika, salt and oil, and roast or air fry at 400°F for 20 to 22 minutes.",
   "Sear the steak in two batches in a little butter over medium-high heat, 2 to 3 minutes a side. Off the heat, toss with a bit more butter and fresh parsley.",
   "In the same pan over medium-low, soften the garlic and red onion for 5 minutes, then stir in the Italian herbs and chipotle for 2 minutes. Add the evaporated milk, cream cheese and Parmesan and stir until smooth.",
   "Fold the potatoes into the sauce and divide into 4 with the steak."],
  cook=30, cuisine="Mexican-inspired")

J(MP, 4, "lemon-pepper-chicken-rice-bowls", "Lemon Pepper Chicken Rice Bowls", 531, [
    "chicken_thigh 800 g; trimmed and cubed", "salt 1.5 tsp", "black_pepper 2 tsp", "oregano 2 tsp", "red_pepper_flakes 1 tsp",
    "garlic_powder 2 tsp", "paprika 2 tsp", "lemon 2.5 each; zest of 1, juice divided", "olive_oil 2 tsp",
    "light_butter 20 g", "honey 30 g",
    "ff_yogurt 150 g", "light_mayo 80 g", "mustard 1 tsp; Dijon", "garlic_powder 1 tsp", "onion_powder 1 tsp", "salt 1 tsp",
    "black_pepper 1 tsp", "parsley 2 tbsp; chopped, divided", "tomato 150 g; chopped", "cucumber 100 g; chopped",
    "garlic 20 g; chopped", "onion 100 g; chopped", "salt 1 tsp", "paprika 1 tsp", "turmeric 1 tsp", "oregano 1 tsp",
    "white_rice 200 g ~rice; basmati, cooked ahead"],
  ["Season the chicken with salt, pepper, oregano, pepper flakes, garlic powder, paprika, lemon zest, the juice of 1 lemon and the oil. Cook the rice.",
   "Ranch salad: stir together the yogurt, mayo, mustard, garlic and onion powder, salt, pepper, some lemon juice and parsley, then fold in the tomato and cucumber.",
   "Sear the chicken in butter over medium-high heat for 6 to 7 minutes until golden. Turn the heat down, add more lemon juice and the honey, and toss to glaze.",
   "In the same pan soften the garlic and onion for 5 minutes, stir in the turmeric, paprika, salt and oregano for 2 minutes, then fold in the rice, parsley and a squeeze of lemon.",
   "Divide the rice, chicken and ranch salad into 4."],
  cook=30, cuisine="Mediterranean-inspired", tip=SALAD_TIP)

J(MP, 5, "cheesy-beef-taco-potato-bowls", "Cheesy Beef Taco Potato Bowls", 522, [
    "potato 800 g; small cubes", mix(TACO, 1), "olive_oil 2 tsp",
    "beef_95 800 g", "tomato_paste 40 g", mix(TACO, 1.5), "mozz_shredded 40 g", "butter 20 g",
    "greek_yogurt 100 g", "light_mayo 80 g", "chipotle_adobo 50 g", "hot_sauce 20 g", "honey 20 g",
    "salt 0.75 tsp", "paprika 0.75 tsp", "garlic_powder 0.75 tsp",
    "tomato 200 g; chopped", "red_onion 150 g; chopped", "red_pepper 75 g; chopped", "green_pepper 75 g; chopped",
    "cilantro 30 g; chopped", "salt 0.5 tsp", "black_pepper 0.5 tsp", "garlic_powder 0.5 tsp", "cumin 0.5 tsp", "paprika 0.5 tsp",
    "lime 1 each; juiced"],
  ["Toss the potatoes with 1 serving of taco spice and the oil and roast or air fry at 400°F for 20 to 22 minutes.",
   "Blend the yogurt, mayo, chipotle, hot sauce, honey, salt, paprika and garlic powder into a sauce.",
   "Pico de gallo: mix the tomatoes, onion, peppers and cilantro with the spices and lime juice.",
   "Brown the beef in the butter over medium-high heat for 8 minutes, then stir in the tomato paste and the rest of the taco spice for 4 minutes more.",
   "Top the beef with mozzarella and divide into 4 with the potatoes, pico and sauce."],
  cook=30, cuisine="Mexican-inspired", tip=SAUCE_TIP)

J(MP, 6, "grilled-chicken-alfredo-pasta", "Grilled Chicken Tomato Alfredo Pasta", 595, [
    "chicken_breast 800 g; cubed", "salt 1 tsp", "italian_seasoning 2 tsp", "parsley_dried 1.5 tsp", "red_pepper_flakes 1 tsp",
    "garlic_powder 1.5 tsp", "paprika 1.5 tsp", "olive_oil 2 tsp", "light_butter 20 g",
    "onion 80 g; chopped", "garlic 15 g; chopped", "salt 1 tsp", "italian_seasoning 1 tsp", "parsley_dried 1 tsp", "paprika 1 tsp",
    "red_pepper_flakes 0.5 tsp", "tomato_puree 150 g; passata", "light_evap_milk 300 g", "light_cream_cheese 130 g",
    "parmesan 30 g; grated", "pasta 210 g ~pasta; fettuccine"],
  ["Season the chicken with salt, Italian herbs, parsley, pepper flakes, garlic powder, paprika and oil.",
   "Cook the pasta 7 to 8 minutes, save ¼ cup of the water, and drain.",
   "Sear the chicken in two batches in a little butter, 3 to 4 minutes a side, then toss with a bit more butter off the heat.",
   "Soften the onion and garlic in the same pan for 5 minutes with the seasonings. Add the passata and simmer 5 minutes, then stir in the evaporated milk, cream cheese and Parmesan until smooth.",
   "Fold in the pasta, loosening with pasta water if needed, and divide into 4 with the chicken."],
  cook=30, cuisine="Italian-American")

J(MP, 7, "garlic-steak-bites-cajun-mac", "Garlic Butter Steak Bites & Cajun Mac n Cheese", 550, [
    "lean_steak 800 g; 1 inch cubes", "salt 1.5 tsp", "black_pepper 2 tsp", "garlic_powder 2 tsp", "parsley_dried 2 tsp",
    "chili_powder 1 tsp", "olive_oil 2 tsp", "light_butter 40 g", "garlic 30 g; minced", "parsley 2 tbsp; chopped",
    "milk_1pct 280 g", "light_cream_cheese 150 g", "light_cheddar 35 g", "mozz_shredded 35 g", mix(CAJUN, 1),
    "pasta 200 g ~pasta; macaroni"],
  ["Season the steak with salt, pepper, garlic powder, parsley, chili powder and oil and let it sit 10 minutes.",
   "Boil the macaroni about 8 minutes and drain.",
   "Sear the steak in two batches in butter over medium-high heat, about 3 minutes a side. Turn the heat to low, add more butter, the garlic and parsley, and toss. Set aside.",
   "In the same pan on low, stir the milk, cream cheese, cheddar, mozzarella and Cajun spice until smooth and creamy.",
   "Fold in the macaroni and divide into 4 with the steak bites."],
  cook=25, cuisine="Cajun")

J(MP, 8, "honey-chipotle-chicken", "Honey Chipotle Chicken with Cilantro Lime Rice", 546, [
    "chicken_thigh 1000 g", "salt 1.5 tsp", "oregano 1.5 tsp", "garlic_powder 1.5 tsp", "paprika 1.5 tsp; smoked", "cumin 1.5 tsp",
    "chipotle_adobo 70 g; or chipotle paste", "honey 50 g", "lime 2 each; juiced, divided",
    "light_butter 20 g", "onion 100 g; chopped", "salt 1 tsp", "turmeric 1 tsp", "garlic_powder 0.75 tsp", "paprika 0.75 tsp; smoked",
    "cumin 0.5 tsp", "white_rice 280 g ~rice; basmati, cooked ahead", "cilantro 0.5 cup; chopped",
    "plain_yogurt 100 g; low-fat or any", "light_mayo 50 g", "chipotle_adobo 25 g", "pineapple 50 g; chunks",
    "salt 0.5 tsp", "garlic_powder 0.5 tsp", "onion_powder 0.5 tsp"],
  ["Coat the chicken thighs with the salt, oregano, garlic powder, smoked paprika, cumin, chipotle, honey and most of a lime's juice.",
   "Soften the onion in butter for 5 to 6 minutes, toast the rice spices in for a minute or two, then fold in the cooked rice. Off the heat, stir in the cilantro and lime juice.",
   "Roast or air fry the chicken on a lined pan at 400°F for 20 to 23 minutes, until charred at the edges.",
   "Blend the yogurt, mayo, chipotle, pineapple, seasonings and a squeeze of lime until smooth.",
   "Slice the chicken and divide into 4 with the rice and sauce."],
  cook=30, cuisine="Mexican-inspired", tip=SAUCE_TIP)

J(MP, 9, "honey-chili-lime-chicken", "Honey Chili Lime Chicken with Rice & Avocado", 527, [
    "chicken_breast 800 g; cubed", "garlic 25 g; minced", mix(CHILI_LIME, 1.5), "honey 30 g; divided", "lime 1.5 each; juiced, divided",
    "cilantro 1 tbsp; chopped", "light_butter 20 g",
    "ff_yogurt 100 g", "light_mayo 100 g", "hot_sauce 50 g; habanero or your favorite", "honey 20 g", "chili_powder 1 tsp", "garlic_powder 1 tsp",
    "white_rice 215 g ~rice; basmati", "avocado 200 g; sliced"],
  ["Toss the chicken with the garlic, chili lime spice, some of the honey, the juice of a lime and the cilantro.",
   "Blend the yogurt, mayo, hot sauce, honey, chili powder, garlic powder and a squeeze of lime into a sauce.",
   "Cook the rice.",
   "Sauté the chicken in butter over medium heat for 6 to 8 minutes, in batches, then turn the heat down and glaze with a little more butter and honey for a minute or two.",
   "Divide the chicken, rice and avocado into 4 and top with the sauce."],
  cook=25, cuisine="Mexican-inspired", tip="Slice the avocado the day you eat it, or squeeze lime over it so it doesn't brown.")

J(MP, 10, "garlic-butter-chicken-creamy-potatoes", "Garlic Butter Chicken & Creamy Potatoes", 551, [
    "chicken_breast 800 g; cubed", "salt 1.5 tsp", "parsley_dried 2 tsp", "red_pepper_flakes 1 tsp", "garlic_powder 2 tsp", "onion_powder 2 tsp",
    "paprika 2 tsp", "olive_oil 2 tsp", "light_butter 30 g", "garlic 30 g; minced", "parsley 1.5 tbsp; chopped",
    "potato 800 g; small cubes", "salt 1 tsp", "parsley_dried 1 tsp", "red_pepper_flakes 1 tsp", "garlic_powder 1 tsp", "onion_powder 1 tsp",
    "paprika 1 tsp", "olive_oil 2 tsp; optional", "light_evap_milk 250 g", "light_cream_cheese 150 g; garlic and herb"],
  ["Season the chicken and, in another bowl, the potatoes with the same spices and a little oil.",
   "Roast or air fry the potatoes at 400°F for 20 to 22 minutes.",
   "Sear the chicken in two batches in butter over medium-high heat, 3 to 4 minutes a side. Lower the heat, add a little more butter, the garlic and parsley, and toss. Set aside.",
   "In the same pan on low, stir the evaporated milk and garlic-and-herb cream cheese for about 5 minutes until it thickens, then fold in the potatoes.",
   "Divide into 4 with the chicken."],
  cook=30, cuisine="American")

J(MP, 11, "philly-cheesesteak-mac", "Philly Cheesesteak Mac n Cheese", 546, [
    "beef_95 800 g", "butter 20 g", "garlic 20 g; minced", "onion 100 g; chopped", "red_pepper 75 g; chopped", "green_pepper 75 g; chopped",
    "red_pepper 75 g; yellow, chopped", "salt 1.5 tsp", "black_pepper 1.5 tsp", "paprika 1.5 tsp", "red_pepper_flakes 1.5 tsp",
    "light_cream_cheese 140 g", "mozz_shredded 50 g", "light_cheddar 3.5 slice; light cheese slices", "pasta 240 g ~pasta; macaroni",
    "parsley 0; to garnish"],
  ["Cook the macaroni 7 to 8 minutes, until slightly underdone. Save a cup of the water and drain.",
   "Meanwhile soften the garlic, onion and peppers in the butter over medium heat for 5 to 6 minutes.",
   "Push the vegetables aside, add the beef with the salt, pepper, paprika and pepper flakes, and brown it, breaking it up, then mix with the vegetables.",
   "Turn the heat to low and stir in the cream cheese, mozzarella, cheese slices and about ½ cup pasta water until melted and creamy.",
   "Fold in the macaroni, loosen with more pasta water if needed, and top with parsley."],
  cook=25, cuisine="American")

J(MP, 12, "creamy-honey-garlic-steak-noodles", "Creamy Honey Garlic Steak & Gochujang Noodles", 566, [
    "lean_steak 1000 g; 1 inch cubes", "salt 1.5 tsp", "black_pepper 2 tsp", "garlic_powder 1.5 tsp", "onion_powder 1.5 tsp",
    "paprika 1.5 tsp; smoked", "olive_oil 3 tsp", "light_butter 40 g", "garlic 55 g; minced, divided", "honey 35 g", "parsley 1 tbsp; chopped",
    "egg_noodles 300 g ~noodle", "gochujang 80 g; to your heat level", "milk_1pct 300 g", "light_cream_cheese 110 g", "parmesan 40 g; grated",
    "scallion 0; to garnish", "sesame_seeds 0; to garnish"],
  ["Season the steak cubes with salt, pepper, garlic and onion powder, smoked paprika and oil.",
   "Boil the noodles 4 to 5 minutes. Save a cup of the water, drain and rinse under cold water.",
   "Sear the steak in batches in butter over medium heat, 3 to 4 minutes a side. Lower the heat, add more butter, some garlic, the honey and parsley, and toss for a minute. Set aside.",
   "In the same pan on low, cook the rest of the garlic for 2 minutes, stir in the gochujang, then the milk, cream cheese and Parmesan until smooth. Loosen with ½ cup noodle water and let it thicken a minute or two.",
   "Toss the noodles in the sauce and serve with the steak, garnished with green onion and sesame seeds. A quick cucumber salad (cucumber, soy sauce, rice vinegar, garlic powder, sesame seeds) goes well alongside."],
  cook=30, cuisine="Korean-inspired")

J(MP, 13, "creamy-garlic-cheesy-chicken-potatoes", "Creamy Garlic Cheesy Chicken & Potatoes", 502, [
    "chicken_breast 800 g; cubed", "garlic 25 g; minced", "onion_powder 2 tsp", "italian_seasoning 2 tsp; mixed herbs", "red_pepper_flakes 1 tsp",
    "paprika 2 tsp", "salt 1 tsp", "olive_oil 2 tsp", "light_butter 20 g",
    "milk_1pct 120 g", "light_cream_cheese 100 g", "parmesan 40 g; grated", "salt 0.5 tsp", "garlic_powder 0.5 tsp", "italian_seasoning 0.5 tsp",
    "mozz_shredded 50 g", "parsley 0; to garnish",
    "potato 800 g; cubed", "salt 1 tsp", "garlic_powder 1 tsp", "italian_seasoning 1 tsp", "paprika 1 tsp", "red_pepper_flakes 0.5 tsp", "olive_oil 2 tsp; optional"],
  ["Season the chicken with the garlic, onion powder, herbs, pepper flakes, paprika, salt and oil.",
   "Season the potatoes and roast or air fry at 400°F for 20 to 23 minutes.",
   "Cook the chicken in batches in butter over medium-high heat for 6 to 8 minutes until golden.",
   "Turn the heat to low and stir in the milk, cream cheese, Parmesan and seasonings until smooth, then fold in the potatoes.",
   "Scatter the mozzarella and parsley over the top, cover for 3 to 4 minutes to melt, and divide into 4."],
  cook=30, cuisine="American")

J(MP, 14, "creamy-cajun-chicken-rice", "Creamy Cajun Chicken & Rice", 532, [
    "chicken_breast 800 g; butterflied into thin fillets", mix(CAJUN, 2.5), "olive_oil 2 tsp", "butter 55 g; divided",
    "red_onion 100 g; chopped", "garlic 20 g; chopped", "white_rice 205 g ~rice; basmati", "parsley 1 tbsp; chopped",
    "milk_1pct 250 g", "light_cream_cheese 150 g", "parmesan 40 g; grated"],
  ["Coat the chicken fillets with 1½ servings of the Cajun spice and the oil. Cook the rice.",
   "Cook the chicken in batches in butter over medium heat, 3 to 4 minutes a side, then set aside.",
   "In the same pan soften the onion and garlic for 5 minutes, stir in ½ serving of the spice, then fold in the rice and parsley.",
   "Sauce: melt a little butter on low, toast the last ½ serving of spice for a minute, then stir in the milk, cream cheese and Parmesan until creamy.",
   "Slice the chicken over the rice and spoon the sauce on top."],
  cook=30, cuisine="Cajun")

J(MP, 15, "garlic-butter-steak-bites-potatoes", "Garlic Butter Steak Bites with Crispy Potatoes", 480, [
    "lean_steak 800 g; 1 inch cubes", "salt 1.5 tsp", "black_pepper 2 tsp", "garlic_powder 2 tsp", "parsley_dried 2 tsp", "olive_oil 2 tsp",
    "light_butter 40 g", "garlic 30 g; minced", "parsley 1 tbsp; chopped",
    "potato 900 g; small cubes", "salt 1 tsp", "black_pepper 1 tsp", "paprika 1 tsp; smoked", "garlic_powder 1 tsp", "parsley_dried 1 tsp",
    "olive_oil 2 tsp; optional", "light_mayo 30 g", "sriracha 15 g", "lemon 0.25 each; juiced"],
  ["Season the steak with salt, pepper, garlic powder, parsley and oil.",
   "Season the potatoes and roast or air fry at 400°F until crisp, about 20 minutes.",
   "Sear the steak in two batches in butter over medium-high heat, 2 to 3 minutes a side. Lower the heat, add more butter, the garlic and parsley, and toss for a minute or two.",
   "Stir the mayo, sriracha and lemon juice together and serve over the steak and potatoes."],
  prep=10, cook=25, cuisine="American", tip=FRIES_TIP)

J(MP, 16, "crispy-garlic-chicken-fried-rice", "Crispy Garlic Chicken Fried Rice", 592, [
    "chicken_thigh 1000 g; cubed", "black_pepper 2 tsp", "red_pepper_flakes 1.5 tsp", "garlic_powder 2 tsp", "onion_powder 2 tsp",
    "soy_sauce 50 g; light and dark", "olive_oil 2 tsp; optional", "light_butter 50 g; divided", "parsley 1 tbsp; chopped",
    "white_rice 280 g ~rice; cooked a day ahead", "onion 150 g; finely chopped", "scallion 150 g; whites and greens separated",
    "carrot 100 g; finely chopped", "black_pepper 1 tsp", "onion_powder 1 tsp", "parsley_dried 1 tsp", "egg 2 each; beaten",
    "soy_sauce 40 g", "oyster_sauce 40 g",
    "light_mayo 150 g", "ketchup 75 g", "sriracha 75 g", "garlic 1 tsp; minced", "ginger_ground 0.5 tsp", "rice_vinegar 1 tbsp",
    "sesame_seeds 0; to garnish"],
  ["Toss the chicken with the pepper, pepper flakes, garlic and onion powder, soy sauces and oil.",
   "Yum yum sauce: stir the mayo, ketchup, sriracha, garlic, ginger and vinegar until smooth (thin with a splash of milk). It makes enough for about 8 meals.",
   "Cook the chicken in a little butter over medium heat, about 5 minutes a side, until crisp. Toss with parsley and set aside.",
   "Add more butter and the onion and cook 8 to 10 minutes until caramelized. Add the green onion whites, carrot and seasonings, push to one side and scramble the eggs in the gap.",
   "Add the rice, soy sauce, oyster sauce and green onion tops and toss well. Divide into 5 with the chicken and drizzle with the sauce."],
  servings=5, cook=35, cuisine="Chinese-inspired", tip=SAUCE_TIP)

J(MP, 17, "honey-bbq-chicken-parmesan-potatoes", "Honey BBQ Chicken & Garlic Parmesan Potatoes", 578, [
    "chicken_breast 1000 g; cubed", "garlic_powder 2 tsp", "paprika 2 tsp; smoked", "cumin 1.5 tsp", "salt 1.5 tsp", "black_pepper 2 tsp",
    "olive_oil 2 tsp", "light_butter 30 g", "honey 60 g", "bbq_sauce 160 g; sugar-free if you can", "parsley 2 tbsp; chopped",
    "potato 1000 g; cubed", "salt 1.5 tsp", "italian_seasoning 2 tsp", "paprika 2 tsp; smoked", "garlic_powder 1.5 tsp", "onion_powder 1.5 tsp",
    "parmesan 70 g; grated, divided", "olive_oil 2 tsp; optional",
    "ff_cottage 200 g", "milk_1pct 300 g", "italian_seasoning 1 tsp", "garlic_powder 1 tsp"],
  ["Season the chicken with garlic powder, smoked paprika, cumin, salt, pepper and oil.",
   "Toss the potatoes with the seasonings, 30 g of the Parmesan and the oil, and roast or air fry at 400°F until crisp.",
   "Cook the chicken in batches in butter over medium heat, about 5 minutes a side. Lower the heat and coat with the honey, BBQ sauce and parsley.",
   "Blend the cottage cheese and milk until smooth, warm it in the pan on low with the herbs, garlic powder and remaining Parmesan, then fold in the potatoes.",
   "Divide into 5 with the BBQ chicken."],
  servings=5, cook=35, cuisine="American",
  notes="The book uses sugar-free BBQ sauce; calories here are for regular BBQ sauce, so yours may come in lower.")

J(MP, 18, "garlic-alfredo-steak-mash", "Garlic Alfredo Steak & Mashed Potatoes", 577, [
    "lean_steak 1000 g; 1 inch cubes", "salt 2 tsp", "black_pepper 2 tsp", "garlic_powder 2 tsp", "parsley_dried 2 tsp", "olive_oil 3 tsp",
    "light_butter 65 g; divided", "garlic 40 g; minced, divided", "red_pepper_flakes 0.5 tsp", "parsley 2 tbsp; chopped",
    "potato 1100 g; peeled, in chunks", "light_cream_cheese 80 g", "milk_1pct 350 g; divided", "salt 1.5 tsp", "black_pepper 1 tsp", "garlic_powder 1 tsp",
    "paprika 1 tsp; smoked", "mustard 1 tbsp; Dijon", "ff_cottage 200 g"],
  ["Season the steak with salt, pepper, garlic powder, parsley and oil.",
   "Boil the potatoes 12 to 14 minutes until tender, drain and let them steam dry. Mash with a little butter, the cream cheese, 100 g milk, salt, pepper and garlic powder.",
   "Sear the steak in butter over medium-high heat, 2 to 3 minutes a side. Lower the heat and toss with more butter, some garlic, the pepper flakes and parsley.",
   "Blend the cottage cheese with the rest of the milk. In the pan on low, melt a little butter with the smoked paprika, garlic and mustard, then stir in the cottage cheese mix until smooth and hot.",
   "Divide the mash and steak into 5 and spoon over the sauce."],
  servings=5, cook=35, cuisine="American")

J(MP, 19, "chicken-shawarma-rice-bowls", "Chicken Shawarma Rice Bowls", 552, [
    "chicken_thigh 1000 g", "garlic 30 g; minced", "salt 2 tsp", "black_pepper 2 tsp", "paprika 2 tsp; smoked", "onion_powder 2 tsp",
    "cumin 1.5 tsp", "cinnamon 1.5 tsp", "sumac 1.5 tsp", "tomato_paste 80 g", "olive_oil 3 tsp", "lemon 0.75 each; juiced",
    "light_butter 20 g", "garlic 35 g; minced", "onion 200 g; finely chopped", "turmeric 1 tsp", "paprika 1 tsp; smoked", "salt 1 tsp",
    "white_rice 250 g ~rice; basmati, cooked in 600 g water",
    "ff_yogurt 150 g", "light_mayo 75 g", "honey 25 g", "salt 0.5 tsp", "black_pepper 0.5 tsp", "garlic_powder 1 tsp", "pickles 25 g; brine only",
    "red_onion 250 g; thinly sliced", "cherry_tomato 300 g; chopped", "pickles 200 g; thinly sliced", "parsley 2 tbsp; chopped",
    "salt 1 tsp", "black_pepper 1 tsp", "sumac 1 tsp"],
  ["Coat the chicken thighs with the garlic, spices, tomato paste, oil and lemon juice.",
   "White sauce: stir the yogurt, mayo, honey, salt, pepper, garlic powder and a splash of pickle juice until smooth.",
   "Soften the garlic and onion in butter for 5 to 6 minutes, add the turmeric, paprika and salt, then the rice and water. Simmer covered until the rice is tender.",
   "Roast or air fry the chicken on a lined pan at 400°F for 20 to 23 minutes, then slice.",
   "Slaw: toss the red onion, tomatoes, pickles and parsley with salt, pepper and sumac. Divide everything into 5 and drizzle with the sauce."],
  servings=5, cook=35, cuisine="Middle Eastern", tip=SAUCE_TIP)

J(MP, 20, "chicken-fajita-mac", "Chicken Fajita Mac n Cheese", 596, [
    "chicken_breast 1000 g; cubed", "salt 2 tsp", "oregano 3 tsp", "paprika 2.5 tsp; smoked", "garlic_powder 2.5 tsp", "onion_powder 2.5 tsp",
    "cumin 1.5 tsp", "olive_oil 15 g", "light_butter 40 g; divided", "honey 30 g", "parsley 2 tbsp; chopped",
    "onion 100 g; finely chopped", "red_onion 100 g; finely chopped", "green_pepper 100 g; chopped", "red_pepper 200 g; red and yellow, chopped",
    "salt 2 tsp", "oregano 2 tsp", "paprika 2 tsp; smoked", "garlic_powder 1 tsp", "onion_powder 1 tsp", "cumin 1 tsp", "garlic 30 g; minced",
    "milk_1pct 300 g", "light_cream_cheese 120 g", "ff_cottage 50 g", "light_cheddar 80 g; grated", "pasta 275 g ~pasta; macaroni"],
  ["Season the chicken with salt, oregano, smoked paprika, garlic and onion powder, cumin and oil. Boil the macaroni 8 to 10 minutes and drain.",
   "Soften the onions and peppers in butter with the veggie seasonings and garlic for 5 to 6 minutes. Set aside.",
   "Cook the chicken in a little more butter over medium heat, about 5 minutes a side. Lower the heat and toss with the honey, parsley and half the vegetables.",
   "Blend the milk, cream cheese and cottage cheese. Warm with the rest of the vegetables on medium-low, melt in the cheddar, then fold in the macaroni.",
   "Divide into 5 and top with the fajita chicken."],
  servings=5, cook=35, cuisine="Tex-Mex")

J(MP, 21, "orange-chicken-rice-bowls", "Orange Chicken Rice Bowls", 542, [
    "chicken_thigh 1000 g; cubed", "black_pepper 1.5 tsp", "garlic 20 g; minced", "ginger 20 g; paste", "red_pepper_flakes 2 tsp",
    "honey 30 g", "sriracha 30 g", "orange_juice 100 g; fresh", "soy_sauce 25 g; dark", "light_butter 15 g", "sesame_seeds 25 g",
    "garlic 20 g; minced", "white_rice 250 g ~rice; cooked a day ahead", "scallion 50 g; greens",
    "cabbage 300 g; thinly sliced", "cucumber 400 g; thinly sliced", "red_onion 200 g; thinly sliced", "carrot 200 g; grated",
    "scallion 150 g; chopped", "rice_vinegar 25 g", "red_pepper_flakes 1 tsp; optional", "honey 20 g"],
  ["Toss the chicken with the pepper, garlic, ginger, pepper flakes, honey, sriracha, orange juice and zest (about 1½ tsp) and dark soy sauce.",
   "Spread on a lined pan and roast or air fry at 400°F for 19 to 22 minutes, until glazed and golden.",
   "Toast the sesame seeds in the butter for about 5 minutes, add the garlic, then the rice and green onion and toss until hot.",
   "Slaw: toss the cabbage, cucumber, red onion, carrot and green onion with the vinegar, pepper flakes and honey.",
   "Divide the rice, chicken and slaw into 5, keeping the slaw separate if you'll reheat."],
  servings=5, cook=25, cuisine="Chinese-inspired", tip=SALAD_TIP)

J(MP, 22, "creamy-cajun-steak-parmesan-potatoes", "Creamy Cajun Steak & Parmesan Potatoes", 578, [
    "lean_steak 1000 g; 1 inch cubes", "salt 2.5 tsp", "italian_seasoning 2.5 tsp", "red_pepper_flakes 1.5 tsp", "garlic_powder 2.5 tsp",
    "onion_powder 2.5 tsp", "parsley_dried 2.5 tsp", "paprika 2.5 tsp", "olive_oil 3 tsp", "light_butter 30 g", "garlic 20 g; minced",
    "parsley 1 tbsp; chopped",
    "potato 900 g; small cubes", "broccoli 250 g; florets", "red_onion 200 g; chopped", "red_pepper 200 g; chopped",
    "garlic_powder 1.5 tsp", "paprika 1.5 tsp", "italian_seasoning 1.5 tsp", "parsley_dried 1.5 tsp", "parmesan 90 g; grated, divided",
    "olive_oil 15 g", "milk_1pct 250 g", "light_cream_cheese 150 g"],
  ["Season the steak with the salt, herbs, pepper flakes, garlic and onion powder, parsley, paprika and oil.",
   "Toss the potatoes, broccoli, onion and pepper with the seasonings, 50 g Parmesan and oil, and roast or air fry at 360°F for 20 to 24 minutes.",
   "Sear the steak in a little butter over medium-high heat, 3 to 4 minutes a side, then toss with the garlic and parsley.",
   "In the same pan on medium-low, toast ½ tsp each of the steak seasonings in a little butter, then stir in the milk, cream cheese and remaining Parmesan and simmer 2 to 3 minutes.",
   "Divide the vegetables and steak into 5 and spoon over the sauce."],
  servings=5, cook=30, cuisine="Cajun")

J(MP, 23, "caramelized-onion-creamy-chicken", "Caramelized Onion Creamy Chicken with Lemon Herb Rice", 609, [
    "chicken_breast 1000 g; cubed", "salt 1.5 tsp", "black_pepper 1.5 tsp", "garlic_powder 2 tsp", "oregano 2 tsp", "paprika 2 tsp; smoked",
    "basil_dried 2 tsp", "olive_oil 3 tsp", "light_butter 40 g; divided",
    "onion 350 g; finely sliced", "salt 0.5 tsp", "black_pepper 0.5 tsp", "paprika 1 tsp; smoked", "red_pepper_flakes 1 tsp",
    "sundried_tomato 80 g; chopped", "garlic 25 g; minced, divided", "milk_1pct 380 g", "light_cream_cheese 180 g", "parmesan 50 g; grated",
    "parsley 1 tbsp; chopped", "salt 0.5 tsp", "italian_seasoning 2 tsp", "white_rice 250 g ~rice; basmati", "lemon 0.5 each; zest and juice"],
  ["Season the chicken with salt, pepper, garlic powder, oregano, smoked paprika, basil and oil. Cook the rice.",
   "Sear the chicken in a little butter over medium heat, 4 to 5 minutes a side. Set aside.",
   "Add more butter and the onions and cook slowly on medium-low for 15 minutes or more until deep golden. Stir in the seasonings, sun-dried tomatoes and some garlic.",
   "Turn the heat right down and stir in the milk, cream cheese and Parmesan until smooth. Return the chicken with the parsley.",
   "For the rice, soften the rest of the garlic in butter, add the salt, herbs and rice, then the lemon zest and juice. Divide into 5 with the chicken."],
  servings=5, cook=40, cuisine="Mediterranean-inspired")

J(MP, 24, "sweet-sour-chicken-kimchi-fried-rice", "Sweet & Sour Chicken with Kimchi Fried Rice", 595, [
    "chicken_thigh 1000 g; cubed", "black_pepper 2 tsp", "onion_powder 2 tsp", "garlic 30 g; minced", "ketchup 100 g; low-sugar if you can",
    "pineapple_juice 75 ml", "rice_vinegar 20 g", "soy_sauce 50 g; dark", "pineapple 250 g; cubed", "red_onion 75 g; chopped",
    "red_pepper 100 g; red and yellow, chopped", "green_pepper 50 g; chopped", "honey 30 g",
    "light_butter 20 g", "garlic 25 g; chopped", "scallion 110 g; whites and greens separated", "carrot 150 g; chopped", "egg 3 each; beaten",
    "white_rice 250 g ~rice; cooked a day ahead", "soy_sauce 40 g; dark", "kimchi 190 g; chopped, plus its juice",
    "sesame_seeds 0; to garnish", "red_pepper_flakes 0; to garnish"],
  ["Mix the chicken with the pepper, onion powder, garlic, ketchup, pineapple juice, vinegar, soy sauce and honey.",
   "Spread it on a lined pan with the pineapple and peppers and onion in one layer. Roast at 400°F for about 30 minutes (25 to 30 in an air fryer) until golden.",
   "Fried rice: soften the garlic, green onion whites and carrot in butter for 5 to 6 minutes. Push aside and scramble the eggs.",
   "Add the rice, soy sauce, kimchi and kimchi juice and toss until hot, then the green onion tops.",
   "Garnish with sesame seeds and pepper flakes and divide into 5 with the chicken."],
  servings=5, cook=40, cuisine="Korean-inspired")

J(MP, 25, "chipotle-beef-potato-bowls", "Chipotle Beef Potato Bowls", 567, [
    "beef_95 1000 g", "salt 2 tsp", "garlic_powder 2.5 tsp", "onion_powder 2.5 tsp", "paprika 2.5 tsp", "parsley_dried 2 tsp", "cumin 2 tsp",
    "chipotle_adobo 80 g; or chipotle paste", "honey 20 g", "light_butter 20 g",
    "potato 1200 g; small cubes", "garlic_powder 2 tsp", "onion_powder 2 tsp", "red_pepper_flakes 1.5 tsp; chipotle flakes if you have them",
    "parsley_dried 2 tsp", "paprika 2 tsp; smoked", "cumin 2 tsp", "salt 0", "olive_oil 3 tsp",
    "greek_yogurt 250 g", "light_mayo 100 g", "chipotle_adobo 80 g", "honey 25 g", "lime 1 each; juiced, divided",
    "salt 0.5 tsp", "garlic_powder 0.5 tsp", "paprika 0.5 tsp",
    "tomato 300 g; chopped", "red_onion 150 g; chopped", "red_pepper 100 g; chopped", "green_pepper 100 g; chopped",
    "cilantro 1.5 tbsp; chopped", "salt 0.5 tsp", "black_pepper 0.5 tsp"],
  ["Toss the potatoes with the spices and oil and roast or air fry at 400°F for 20 to 23 minutes. Salt them after cooking.",
   "Blend the yogurt, mayo, chipotle, honey, half the lime juice and seasonings into a sauce (makes enough for 8 or more meals).",
   "Brown the beef in butter over high heat for 6 to 8 minutes, then lower the heat and stir in the seasonings, chipotle and honey, with a splash of water if it's dry.",
   "Pico: mix the tomatoes, onion, peppers, cilantro, salt, pepper and the rest of the lime juice.",
   "Divide into 5."],
  servings=5, cook=30, cuisine="Mexican-inspired", tip=SAUCE_TIP)

J(MP, 26, "harissa-chicken-rice-bowls", "Harissa Chicken Rice Bowls", 566, [
    "chicken_thigh 1000 g", "tomato 200 g", "parsley 30 g", "garlic 40 g", "onion 100 g", "red_onion 100 g", "red_pepper 100 g",
    "plain_yogurt 150 g", "harissa 160 g; or red pepper paste", "salt 2 tsp", "paprika 2.5 tsp; smoked", "oregano 3 tsp", "cumin 2 tsp", "olive_oil 3 tsp",
    "white_rice 250 g ~rice; basmati", "light_butter 15 g", "onion 100 g; finely chopped", "salt 1 tsp", "paprika 1.5 tsp", "turmeric 1 tsp",
    "parsley_dried 2 tsp",
    "plain_yogurt 200 g; low-fat", "light_mayo 60 g; optional", "harissa 60 g", "pickles 0; a splash of pickle juice",
    "tomato 300 g; seeded and finely chopped", "cucumber 300 g; seeded and finely chopped", "red_onion 200 g; finely chopped", "parsley 0.25 cup; chopped"],
  ["Blend the tomatoes, parsley, garlic, onions, red pepper, yogurt, harissa, spices and oil. Pour off any liquid that rises, then coat the chicken in the marinade.",
   "Boil the rice 8 to 10 minutes. Soften the onion in butter for 5 minutes, add the spices, then fold in the rice.",
   "Roast or air fry the chicken on a lined pan at 400°F for 20 to 25 minutes, then broil a few minutes to char. Rest and chop.",
   "Blend the yogurt, mayo, harissa and a splash of pickle juice into a sauce. Toss the tomato, cucumber, onion and parsley for the salad.",
   "Divide into 5 with the sauce on top."],
  servings=5, cook=35, cuisine="North African", tip=SALAD_TIP)

J(MP, 27, "honey-butter-chicken-alfredo", "Honey Butter Chicken Tuscan Alfredo", 635, [
    "chicken_breast 1000 g; small cubes", "salt 1.5 tsp", "red_pepper_flakes 1.5 tsp", "parsley_dried 2 tsp", "garlic_powder 2 tsp",
    "onion_powder 2 tsp", "paprika 2 tsp; smoked", "olive_oil 3 tsp", "light_butter 40 g", "honey 20 g", "soy_sauce 15 g", "parsley 3 tbsp; chopped",
    "garlic 30 g; minced", "sundried_tomato 150 g; chopped", "italian_seasoning 1 tbsp", "salt 1 tsp", "milk_1pct 360 g",
    "light_cream_cheese 200 g", "parmesan 60 g; grated, plus a rind if you have one", "pasta 275 g ~pasta; linguine or fettuccine"],
  ["Season the chicken with salt, pepper flakes, parsley, garlic and onion powder, smoked paprika and oil. Cook the pasta about 8 minutes and drain.",
   "Cook the chicken in butter over medium heat, 3 to 4 minutes a side. Lower the heat and glaze with a little more butter, the honey and soy sauce. Set aside.",
   "In the same pan on medium-low, cook the garlic and sun-dried tomatoes 3 minutes. Add the herbs, salt, milk, cream cheese, Parmesan and rind and simmer until creamy. Remove the rind.",
   "Toss in the pasta and parsley and divide into 5 with the chicken."],
  servings=5, cook=30, cuisine="Italian-American")

J(MP, 28, "philly-cheesesteak-rice-bowls", "Philly Cheesesteak Rice Bowls", 643, [
    "lean_steak 1000 g; very thinly sliced", "salt 1.5 tsp", "black_pepper 1.5 tsp", "garlic_powder 2 tsp", "onion_powder 2 tsp",
    "worcestershire 70 g", "olive_oil 3 tsp; optional", "light_butter 50 g; divided",
    "onion 200 g; thinly sliced", "green_pepper 100 g; thinly sliced", "red_pepper 100 g; thinly sliced", "salt 0.5 tsp", "black_pepper 0.5 tsp",
    "light_cheddar 8 slice; reduced-fat cheese slices", "milk_1pct 250 g", "light_cheddar 100 g; grated",
    "garlic 25 g; minced", "white_rice 260 g ~rice; basmati, cooked ahead", "red_pepper_flakes 0.5 tsp; optional", "parsley 1 tbsp; chopped",
    "parmesan 60 g; grated"],
  ["Season the steak strips with salt, pepper, garlic and onion powder, Worcestershire and oil.",
   "Soften the onion and peppers in butter for 5 to 7 minutes with salt and pepper. Set aside.",
   "Melt a little butter, cook the garlic 30 seconds, then toss in the rice, pepper flakes, parsley and Parmesan.",
   "Sear the steak in one layer over medium-high heat for 4 to 6 minutes. Add the vegetables, then the milk, cheese slices and cheddar, stirring on low until it's a smooth sauce.",
   "Divide the rice and cheesesteak into 5."],
  servings=5, cook=30, cuisine="American")

J(MP, 29, "nashville-hot-chicken-mac", "Crispy Nashville Hot Chicken Mac n Cheese", 586, [
    "chicken_thigh 1000 g; cubed", "black_pepper 1.5 tsp", "paprika 3.5 tsp; smoked, divided", "garlic_powder 3 tsp", "onion_powder 3 tsp",
    "chili_powder 2 tsp", "baking_powder 2 tbsp; for crispness", "brown_sugar 2 tbsp; dark", "olive_oil 2 tsp", "light_butter 30 g",
    "parsley 3.5 tbsp; chopped, divided",
    "pasta 270 g ~pasta; macaroni", "milk_1pct 350 g", "light_cream_cheese 200 g", "light_cheddar 100 g; sharp", "mustard 1.5 tbsp"],
  ["Toss the chicken with the pepper, 2½ tsp smoked paprika, 2 tsp each garlic and onion powder, 1½ tsp chili powder, the baking powder, brown sugar and oil.",
   "Boil the macaroni about 8 minutes and drain.",
   "Cook the chicken in butter over medium heat, about 5 minutes a side, without crowding the pan. Dust with the rest of the paprika, garlic and onion powder and some parsley.",
   "In the same pan on low, stir the milk, cream cheese, cheddar, mustard, the remaining seasonings and parsley until smooth, then fold in the macaroni.",
   "Divide into 5 with the chicken."],
  servings=5, cook=30, cuisine="Southern")

J(MP, 30, "cajun-honey-butter-chicken-potatoes", "Cajun Honey Butter Chicken & Creamy Potatoes", 560, [
    "chicken_breast 1000 g; cubed", "salt 1.5 tsp", "black_pepper 1.5 tsp", "garlic_powder 2.5 tsp", "onion_powder 2.5 tsp", "paprika 3 tsp",
    "oregano 2.5 tsp", "red_pepper_flakes 1 tsp", "olive_oil 3 tsp", "light_butter 30 g", "honey 30 g", "parsley 0; to garnish",
    "potato 1100 g; small cubes", "garlic_powder 1 tbsp", "italian_seasoning 1 tbsp", "paprika 1 tbsp", "olive_oil 2 tsp",
    "red_onion 100 g; finely chopped", "tomato_paste 45 g", "light_evap_milk 250 g", "light_cream_cheese 150 g; garlic and herb"],
  ["Season the chicken with the salt, pepper, garlic and onion powder, paprika, oregano, pepper flakes and oil.",
   "Toss the potatoes with the garlic powder, herbs, paprika and oil and roast or air fry at 400°F until crisp.",
   "Cook the chicken in butter over medium heat for 6 to 8 minutes. Lower the heat, add a pinch more of the seasonings, more butter and the honey, and toss. Set aside.",
   "In the same pan soften the onion 5 minutes, stir in the tomato paste for 2, then lower the heat and stir in the evaporated milk and cream cheese until smooth.",
   "Fold in the potatoes and divide into 5 with the chicken."],
  servings=5, cook=35, cuisine="Cajun")

J(MP, 31, "street-corn-chicken-bowls", "Street Corn Chicken Bowls", 544, [
    "chicken_breast 1000 g; cubed", "salt 1.5 tsp", "parsley_dried 2 tsp", "garlic_powder 2 tsp", "onion_powder 2 tsp", "paprika 2 tsp; smoked",
    "cumin 1.5 tsp", "olive_oil 3 tsp", "lime 1.5 each; juiced, divided", "light_butter 25 g", "garlic 2 tsp; minced", "parsley 2 tbsp; chopped",
    "corn 400 g; canned, drained", "light_mayo 60 g", "greek_yogurt 100 g", "hot_sauce 50 g; Cholula or your favorite",
    "jalapeno 50 g; seeded and finely chopped", "cilantro 5 tbsp; chopped, divided", "chili_powder 2 tsp; Tajín", "feta 100 g; crumbled",
    "white_rice 190 g ~rice; basmati"],
  ["Season the chicken with the salt, parsley, garlic and onion powder, smoked paprika, cumin, oil and lime juice.",
   "Simmer the rice in twice its volume of water for 10 to 12 minutes, then stir in 3 tbsp cilantro.",
   "Cook the chicken in butter over medium heat, 4 to 5 minutes a side. Lower the heat and toss with the garlic and parsley.",
   "Mix the corn, mayo, yogurt, jalapeño, the rest of the cilantro, hot sauce, Tajín, lime juice and feta.",
   "Divide the chicken, rice and corn salad into 5."],
  servings=5, cook=25, cuisine="Mexican-inspired")

J(MP, 32, "chili-lime-chicken-potato-bowls", "Chili Lime Chicken Potato Bowls with Mango Salsa", 551, [
    "chicken_thigh 1000 g; trimmed", "salt 1 tsp", "black_pepper 1.5 tsp", "garlic 30 g; minced", "red_pepper_flakes 1.5 tsp",
    "paprika 2 tsp; smoked", "honey 20 g", "lime 1 each; zest and juice", "soy_sauce 20 g",
    "potato 1000 g; small cubes", "black_pepper 1 tsp", "paprika 1.5 tsp; smoked", "cumin 1 tsp", "parsley_dried 1.5 tsp",
    "garlic_powder 2 tsp", "coconut_shredded 28 g", "olive_oil 3 tsp",
    "greek_yogurt 150 g", "light_mayo 50 g", "honey 10 g", "jalapeno 1 each; green chili, seeded", "cilantro 0.5 cup",
    "cucumber 200 g; seeded and chopped", "red_onion 150 g; finely chopped", "mango 200 g; chopped",
    "red_pepper 150 g; red and green, finely chopped", "cilantro 1 tbsp; chopped"],
  ["Coat the chicken with the salt, pepper, garlic, pepper flakes, smoked paprika, honey, lime zest and juice, and soy sauce. Marinate as long as you can.",
   "Toss the potatoes with the spices, coconut and oil on a lined pan and roast or air fry at 400°F until crisp.",
   "Blend the yogurt, mayo, honey, green chili, cilantro, salt and pepper into a green sauce.",
   "Mango salsa: mix the cucumber, onion, mango, peppers and cilantro.",
   "Roast or air fry the chicken in one layer at 400°F for 20 to 22 minutes, rest 5 minutes and slice. Divide into 5."],
  servings=5, cook=30, cuisine="Latin-inspired", tip=SALAD_TIP)

J(MP, 33, "creamy-garlic-butter-steak-bites", "Creamy Garlic Butter Steak Bites with Tuscan Rice", 574, [
    "lean_steak 1000 g; 1 inch cubes", "salt 2 tsp", "black_pepper 2 tsp", "italian_seasoning 5.5 tsp; divided", "garlic_powder 2 tsp",
    "paprika 2.5 tsp; divided", "olive_oil 3 tsp", "light_butter 35 g; divided", "garlic 4 tsp; minced", "parsley 4 tbsp; chopped, divided",
    "sundried_tomato 120 g; chopped", "white_rice 240 g ~rice; basmati, cooked ahead", "parmesan 50 g; grated",
    "milk_1pct 250 g; or light evaporated milk", "light_cream_cheese 150 g", "italian_seasoning 1 tsp"],
  ["Season the steak with the salt, pepper, 2½ tsp herbs, garlic powder, 1½ tsp paprika and oil.",
   "Warm the sun-dried tomatoes and 3 tsp herbs in a little butter on low for 2 minutes, then toss in the rice, Parmesan and half the parsley.",
   "Sear the steak in butter over medium heat, 3 to 4 minutes a side. Lower the heat and toss with the garlic and remaining parsley.",
   "In the same pan on low, stir the milk, cream cheese, the last paprika and herbs until smooth, and coat the steak.",
   "Divide the rice and steak into 5."],
  servings=5, cook=25, cuisine="Italian-American")

J(MP, 34, "korean-bbq-chicken-mac", "Korean BBQ Chicken Mac n Cheese", 571, [
    "chicken_thigh 1000 g; trimmed", "salt 1.5 tsp", "black_pepper 2 tsp", "garlic_powder 3 tsp; divided", "onion_powder 2 tsp",
    "red_pepper_flakes 2.25 tsp; divided", "olive_oil 3 tsp", "light_butter 25 g",
    "garlic 20 g; minced", "gochujang 40 g", "honey 30 g", "rice_vinegar 20 g",
    "pasta 230 g ~pasta; macaroni", "skim_milk 300 g", "light_cream_cheese 180 g", "salt 0.75 tsp", "black_pepper 0.75 tsp", "paprika 1 tsp",
    "nutmeg 0.75 tsp", "light_cheddar 120 g",
    "cucumber 300 g; thinly sliced", "red_onion 150 g; thinly sliced", "scallion 100 g; chopped", "sesame_seeds 0; to taste"],
  ["Season the chicken with salt, pepper, 2 tsp garlic powder, onion powder, 1½ tsp pepper flakes and oil.",
   "Boil the macaroni 8 to 10 minutes and drain.",
   "Cucumber salad: toss the cucumber, onions, the rest of the pepper flakes and garlic powder, sesame seeds and a little soy sauce and rice vinegar if you like.",
   "Cook the chicken in butter over medium-high heat, 4 to 5 minutes a side. Lower the heat, add the garlic, gochujang, honey and vinegar and coat the chicken. Set aside.",
   "In the same pan on medium-low, stir the milk, cream cheese, salt, pepper, paprika and nutmeg until smooth, melt in the cheddar and fold in the macaroni. Slice the chicken and divide into 5."],
  servings=5, cook=30, cuisine="Korean-inspired", tip=SALAD_TIP)

J(MP, 35, "korean-bbq-beef-bowls", "Korean BBQ Beef Bowls", 557, [
    "beef_95 1000 g", "soy_sauce 85 g; light and dark", "garlic 1.5 tbsp; paste", "ginger 1 tbsp; paste", "gochujang 80 g; divided",
    "honey 48 g; divided", "oyster_sauce 50 g", "rice_vinegar 30 g", "sesame_seeds 6 tbsp; divided", "light_butter 20 g",
    "onion 100 g; finely chopped", "scallion 150 g; chopped, divided",
    "ff_yogurt 200 g", "milk_1pct 0; a splash to thin the sauce",
    "white_rice 250 g ~rice; jasmine or basmati",
    "cucumber 400 g; thinly sliced", "carrot 300 g; grated", "red_onion 250 g; thinly sliced", "soy_sauce 25 g", "rice_vinegar 20 g",
    "sriracha 25 g", "garlic_powder 1 tsp"],
  ["Stir together the soy sauces, garlic, ginger, 60 g gochujang, 30 g honey, oyster sauce, 30 g vinegar and 2 tbsp sesame seeds.",
   "Soften the onion in butter for 5 minutes. Turn the heat to high, add the beef and brown it for 8 minutes.",
   "Lower to medium, pour in the sauce and cook 4 to 5 minutes until caramelized. Finish with some green onion.",
   "Mix the yogurt, the rest of the gochujang and honey into a spicy sauce, thinned with milk. Cook the rice and toss with 2 tbsp sesame seeds.",
   "Toss the cucumber, carrot, red onion, remaining green onion, soy sauce, vinegar, sriracha, garlic powder and sesame seeds. Divide everything into 5."],
  servings=5, cook=25, cuisine="Korean-inspired", tip=SALAD_TIP)

J(MP, 36, "honey-chili-crisp-chicken-bowl", "Honey Chili Crisp Chicken Bowls with Pineapple Salsa", 575, [
    "chicken_thigh 1000 g; trimmed", "salt 1.5 tsp", "black_pepper 1.5 tsp", "garlic_powder 2 tsp", "paprika 2 tsp",
    "chili_crisp 35 g; extra oil drained", "honey 35 g",
    "pineapple 300 g; diced", "cucumber 200 g; diced", "red_onion 150 g; diced", "red_pepper 200 g; diced", "avocado 200 g; diced",
    "cilantro 2 tbsp; chopped, plus more for the rice", "lime 1 each; juiced", "white_rice 200 g ~rice; basmati", "oregano 0; for the rice"],
  ["Coat the chicken with the salt, pepper, garlic powder, paprika, chili crisp and honey.",
   "Salsa: mix the pineapple, cucumber, onion, pepper, avocado and cilantro with salt, pepper and the lime juice.",
   "Cook the rice and season with cilantro, oregano and a pinch of garlic salt.",
   "Roast or air fry the chicken on a lined pan at 385°F for 16 to 18 minutes, rest 5 minutes, then cut up and toss in the pan juices.",
   "Divide into 5."],
  servings=5, cook=25, cuisine="Asian-inspired", tip="Keep the salsa cold and separate; the avocado is best within 2 days.")

J(MP, 37, "turkish-garlic-beef-pasta", "Turkish Garlic Beef Pasta (Yalanci Manti)", 547, [
    "beef_95 1000 g", "onion 250 g; chopped", "salt 1.5 tsp", "black_pepper 1.5 tsp", "paprika 2.5 tsp", "cumin 2 tsp", "garlic 20 g; minced",
    "tomato_paste 60 g", "pasta 260 g ~pasta; shells or fusilli",
    "greek_yogurt 450 g; skyr or thick fat-free yogurt", "garlic 1.5 tsp; minced", "mint_dried 1 tsp", "lemon 0.5 each; juiced",
    "light_butter 45 g", "paprika 0.5 tsp", "red_pepper_flakes 0.5 tsp", "tomato_paste 15 g",
    "cherry_tomato 0; chopped, to garnish", "mint 0; to garnish"],
  ["Stir the yogurt with the garlic, mint, a pinch of salt and the lemon juice.",
   "Cook the pasta about 8 minutes, saving some of the water.",
   "Cook the onion in a little oil spray for 8 to 10 minutes until golden, then add the spices, garlic and tomato paste. Turn the heat to high, add the beef and brown it for about 8 minutes.",
   "Melt the butter on low with the paprika, pepper flakes, tomato paste, a pinch of salt and a splash of pasta water.",
   "Divide the pasta and beef into 5, top with the garlic yogurt and chili butter, and garnish with tomatoes and mint."],
  servings=5, cook=30, cuisine="Turkish", tip="Pack the yogurt sauce separately and add it after reheating.")

J(MP, 38, "bang-bang-chicken-rice-bowls", "Bang Bang Chicken Rice Bowls", 595, [
    "chicken_thigh 1000 g; cubed", "salt 1.5 tsp", "black_pepper 2 tsp", "garlic_powder 2.5 tsp", "onion_powder 2.5 tsp", "paprika 2 tsp; smoked",
    "ginger_ground 2 tsp", "olive_oil 3 tsp",
    "light_mayo 100 g", "ff_yogurt 60 g", "sweet_chili_sauce 50 g", "sriracha 50 g", "rice_vinegar 20 g", "parsley 1 tbsp; chopped",
    "white_rice 260 g ~rice", "light_butter 20 g", "garlic 35 g; finely chopped", "onion 170 g; finely chopped",
    "salt 1 tsp", "oregano 1 tsp", "parsley_dried 1 tsp", "red_pepper_flakes 1 tsp", "coconut_shredded 35 g", "lemon 0.5 each; zest and juice"],
  ["Season the chicken with salt, pepper, garlic and onion powder, smoked paprika, ginger and oil.",
   "Bang bang sauce: mix the mayo, yogurt, sweet chili sauce, sriracha, vinegar and parsley. Save a few spoonfuls for brushing.",
   "Spread the chicken on a lined pan, brush with the saved sauce, and roast or air fry at 400°F for about 20 minutes.",
   "Soften the garlic and onion in butter for 5 minutes, add the seasonings and coconut, then the rice, lemon zest and juice.",
   "Divide into 5 and drizzle with the rest of the sauce."],
  servings=5, cook=30, cuisine="Asian-inspired", tip=SAUCE_TIP)

J(MP, 39, "orange-pepper-chicken-rice-bowls", "Orange Pepper Chicken Rice Bowls", 518, [
    "chicken_thigh 1100 g; trimmed", "salt 1 tsp", "black_pepper 2.5 tsp", "garlic_powder 2.5 tsp", "honey 30 g", "sriracha 25 g",
    "orange_juice 0.5 cup; 1 large orange, plus zest", "soy_sauce 25 g",
    "cucumber 250 g; thinly sliced", "red_onion 100 g; thinly sliced", "carrot 120 g; grated", "red_pepper 100 g; chopped",
    "scallion 50 g; chopped", "sesame_seeds 25 g", "honey 15 g", "rice_vinegar 22 g",
    "white_rice 220 g ~rice; basmati", "light_butter 20 g", "garlic 30 g; finely chopped", "parsley 1.5 tbsp; chopped", "red_pepper_flakes 0; a pinch"],
  ["Coat the chicken with salt, pepper, garlic powder, honey, sriracha, the orange juice and zest (a little pulp is good) and soy sauce.",
   "Toss the cucumber, onion, carrot, pepper, green onion and sesame seeds with the honey and vinegar.",
   "Boil the rice 8 to 10 minutes. Melt the butter, cook the garlic until fragrant, and toss in the rice, parsley, salt and pepper flakes.",
   "Roast or air fry the chicken on a lined pan at 400°F for about 20 minutes until caramelized, then slice.",
   "Divide into 5."],
  servings=5, cook=25, cuisine="Chinese-inspired", tip=SALAD_TIP)

J(MP, 40, "middle-eastern-honey-garlic-chicken", "Middle Eastern Honey Garlic Chicken Bowls", 520, [
    "chicken_thigh 1100 g; cubed", "salt 1.5 tsp", "black_pepper 1.5 tsp", "paprika 2 tsp; smoked", "garlic_powder 2 tsp", "onion_powder 2 tsp",
    "cinnamon 1 tsp", "coriander_ground 1.5 tsp", "olive_oil 3 tsp", "plain_yogurt 80 g; or Greek", "honey 30 g",
    "red_onion 400 g; thinly sliced", "parsley 0.5 cup; chopped", "sumac 1.5 tbsp", "lemon 1 each; juiced",
    "white_rice 250 g ~rice; basmati, cooked ahead", "light_butter 20 g", "cinnamon 0; a few sticks", "turmeric 0.75 tsp", "salt 0.5 tsp",
    "paprika 0.5 tsp", "parsley 1 tbsp; chopped"],
  ["Season the chicken with the salt, pepper, spices, oil, yogurt and honey.",
   "Pickled onions: toss the red onion with the parsley, sumac, a pinch of salt and the lemon juice.",
   "Roast or air fry the chicken on a lined pan at 400°F for about 20 minutes until crisp at the edges.",
   "Melt the butter with a few cinnamon sticks for 2 to 3 minutes, then add the rice, turmeric, salt, paprika and parsley.",
   "Divide into 5 with the onions on top."],
  servings=5, cook=25, cuisine="Middle Eastern")

J(MP, 41, "creamy-honey-butter-steak-potatoes", "Creamy Honey Butter Steak & Tuscan Potatoes", 630, [
    "lean_steak 1000 g; 1 inch cubes", "salt 2 tsp", "black_pepper 2.5 tsp", "parsley_dried 2 tsp", "red_pepper_flakes 1.5 tsp", "paprika 2 tsp",
    "garlic_powder 2.5 tsp", "olive_oil 3 tsp", "light_butter 30 g", "honey 30 g", "parsley 4 tbsp; chopped, divided",
    "potato 1000 g; small cubes", "salt 2.5 tsp; divided", "garlic_powder 2 tsp", "paprika 2 tsp", "italian_seasoning 4 tsp; divided",
    "olive_oil 3 tsp; or cooking spray", "sundried_tomato 120 g; chopped", "light_evap_milk 300 ml", "light_cream_cheese 180 g",
    "mustard 1.5 tsp; Dijon"],
  ["Season the steak with salt, pepper, parsley, pepper flakes, paprika, garlic powder and oil.",
   "Toss the potatoes with 1½ tsp salt, the garlic powder, paprika, 3 tsp herbs and oil, and roast or air fry at 400°F until crisp.",
   "Sear the steak in butter over medium heat, 3 to 4 minutes a side. Lower the heat and glaze with more butter, the honey and half the parsley.",
   "In the same pan on low, cook the sun-dried tomatoes with the rest of the salt and herbs for 2 minutes. Stir in the evaporated milk, cream cheese and mustard until smooth, then fold in the potatoes and parsley.",
   "Divide into 5."],
  servings=5, cook=35, cuisine="Italian-American")

J(MP, 42, "creamy-mushroom-steak-mash", "Creamy Mushroom Steak, Mash & Parmesan Broccoli", 607, [
    "lean_steak 1000 g; 1 inch cubes", "salt 2 tsp", "black_pepper 2 tsp", "italian_seasoning 4.5 tsp; divided", "garlic_powder 3 tsp; divided",
    "parsley_dried 2 tsp", "olive_oil 4 tsp",
    "potato 1000 g; peeled, in chunks", "light_butter 25 g", "light_evap_milk 300 g; divided",
    "cremini 200 g; sliced", "thyme 1 tsp; or a few fresh sprigs", "mustard 1.5 tbsp; Dijon", "light_cream_cheese 80 g",
    "broccoli 200 g; florets", "red_onion 100 g; chopped", "parmesan 80 g; grated", "salt 1 tsp", "red_pepper_flakes 1 tsp"],
  ["Season the steak with salt, pepper, 3 tsp herbs, 2 tsp garlic powder, the parsley and oil.",
   "Boil the potatoes about 20 minutes until tender, drain and let them steam dry, then mash with the butter, 50 g warm evaporated milk and salt.",
   "Toss the broccoli and onion with the Parmesan, remaining herbs and garlic powder, salt, pepper flakes and a little oil spray, and roast at 400°F for about 15 minutes.",
   "Sear the steak in a little oil, 3 to 4 minutes a side, in batches. Set aside.",
   "Cook the mushrooms in the same pan 5 minutes, then lower the heat and add the thyme, salt, pepper, mustard, cream cheese and the rest of the evaporated milk. Divide everything into 5 with the sauce on the steak."],
  servings=5, cook=40, cuisine="American")

J(MP, 43, "crispy-tandoori-chicken-chips", "Crispy Tandoori Chicken, Fries & Coleslaw", 572, [
    "chicken_thigh 1100 g; trimmed", "garam_masala 2 tsp; tandoori masala", "black_pepper 1 tsp", "paprika 2 tsp; smoked", "garlic_powder 2 tsp",
    "cumin 1.5 tsp", "coriander_ground 1.5 tsp", "olive_oil 4 tsp", "ff_yogurt 80 g", "lemon 1.5 each; juiced, divided",
    "potato 1100 g; cut into fries", "black_pepper 1.5 tsp", "garlic_powder 1.5 tsp", "olive_oil 1 tsp; spray", "salt 0",
    "cabbage 350 g; thinly sliced", "carrot 250 g; grated", "red_onion 150 g; thinly sliced", "cilantro 1 tbsp; chopped",
    "salt 0.5 tsp", "black_pepper 0.5 tsp", "ff_yogurt 100 g", "light_mayo 80 g", "honey 20 g"],
  ["Coat the chicken with the tandoori masala, spices, oil, yogurt and the juice of ¾ lemon.",
   "Coleslaw: toss the cabbage, carrot, onion and cilantro with salt, pepper, yogurt, mayo, honey and the rest of the lemon juice.",
   "Roast or air fry the chicken on a lined pan with a sprinkle of extra masala at 400°F for about 20 minutes, then rest.",
   "Season the fries with pepper and garlic powder, spray with oil, and roast or air fry at 400°F for 22 to 27 minutes. Salt after cooking.",
   "Cut up the chicken, toss in the pan juices, and divide into 5 with the fries and slaw."],
  servings=5, cook=50, cuisine="Indian", tip=FRIES_TIP,
  notes="Tandoori masala is counted as garam masala (both are just spices).")

J(MP, 44, "chicken-fajita-mac-classic", "Chicken Fajita Mac n Cheese (4 servings)", 568, [
    "chicken_breast 750 g; cubed", mix(FAJITA, 2), "olive_oil 2 tsp", "lime 1.5 each; juiced, divided", "light_butter 20 g",
    "pasta 240 g ~pasta; macaroni", "onion 75 g; finely chopped", "red_onion 75 g; finely chopped", "red_pepper 75 g; finely chopped",
    "green_pepper 75 g; finely chopped", "milk_1pct 280 g", "light_cream_cheese 50 g", "light_cheddar 35 g; grated", "mozz_shredded 35 g"],
  ["Toss the chicken with 1½ servings of fajita spice, the oil and the juice of a lime.",
   "Boil the macaroni 8 minutes and drain. Meanwhile brown the chicken in the butter and set it aside.",
   "In the same pan cook the onions and peppers with the last ½ serving of spice for 5 minutes.",
   "Turn the heat right down and stir in the milk, cream cheese, cheddar and mozzarella until melted.",
   "Fold in the macaroni and chicken with a squeeze of lime and divide into 4."],
  cook=25, cuisine="Tex-Mex", notes="This is the book's smaller, earlier version of recipe 20.")

J(MP, 45, "chicken-shawarma-loaded-fries", "Chicken Shawarma Loaded Fries", 485, [
    "chicken_breast 800 g; thinly sliced", "olive_oil 3 tsp", "garlic 15 g; minced",
    "salt 1.5 tsp", "black_pepper 1.5 tsp", "cumin 1.5 tsp", "turmeric 1.5 tsp", "paprika 1.5 tsp", "cinnamon 0.75 tsp", "lemon 1 each; juiced, divided",
    "sour_cream 100 g; light, or yogurt", "light_mayo 100 g", "garlic 10 g; minced", "black_pepper 1 tsp",
    "potato 900 g; thin fries", "salt 1 tsp", "black_pepper 1 tsp", "paprika 1 tsp", "cumin 1 tsp", "olive_oil 2 tsp; optional",
    "red_onion 0; pickled, to serve", "feta 0; crumbled, to serve"],
  ["Toss the chicken with the oil, garlic, shawarma spices (1½ servings of the book's mix, as listed) and half the lemon juice.",
   "Season the fries and roast or air fry at 400°F until crisp.",
   "Roast or air fry the chicken on a separate lined tray at 400°F for about 15 minutes until charred at the edges.",
   "White sauce: whisk the sour cream, mayo, garlic, pepper and the rest of the lemon juice.",
   "Layer the chicken over the fries and top with pickled onions, feta and the sauce. Divide into 4."],
  cook=30, cuisine="Middle Eastern", tip=FRIES_TIP)

J(MP, 46, "chicken-shawarma-rice-bowls-samurai", "Chicken Shawarma Bowls with Samurai Sauce", 488, [
    "chicken_breast 750 g; butterflied into thin fillets", "garlic 25 g; minced", "onion_powder 2 tsp", "parsley_dried 2 tsp",
    "paprika 2 tsp; smoked", "salt 1.5 tsp", "black_pepper 1.5 tsp", "cumin 2 tsp", "lemon 1 each; juiced, divided", "light_butter 40 g",
    "greek_yogurt 300 g; divided", "cucumber 100 g; chopped", "tomato 120 g; chopped", "parsley 1 tbsp; chopped",
    "light_mayo 100 g", "hot_sauce 30 g; buffalo or any", "salt 0.5 tsp", "black_pepper 0.5 tsp", "garlic_powder 0.5 tsp", "onion_powder 0.5 tsp", "paprika 0.5 tsp",
    "white_rice 200 g ~rice; basmati", "turmeric 1 tsp", "paprika 1 tsp", "salt 1 tsp", "cumin 1 tsp", "light_butter 20 g"],
  ["Season the chicken fillets on both sides with the garlic, spices and ¾ of the lemon juice.",
   "Golden rice: toast the turmeric, paprika, salt and cumin in the butter for a minute or two, add the rice and water, and simmer until tender.",
   "Samurai sauce: whisk 200 g yogurt with the mayo, hot sauce, seasonings and remaining lemon juice. Cucumber salad: mix 100 g yogurt with the cucumber, tomato, parsley and a pinch of salt, garlic powder and cumin.",
   "Cook the chicken in butter over medium heat, 3 to 4 minutes a side, rest, and slice.",
   "Divide into 4 with the salad and sauce."],
  cook=25, cuisine="Middle Eastern", tip=SAUCE_TIP)

J(MP, 47, "honey-buffalo-chicken-rice-bowls", "Honey Buffalo Chicken Rice Bowls", 528, [
    "chicken_breast 800 g; cubed", "garlic 30 g; minced", "black_pepper 2 tsp", "onion_powder 2 tsp", "paprika 2 tsp; smoked", "salt 2 tsp",
    "olive_oil 2 tsp", "butter 20 g", "honey 20 g", "hot_sauce 60 g; buffalo",
    "red_cabbage 200 g; thinly sliced", "carrot 150 g; grated", "scallion 100 g; chopped", "cilantro 2 tbsp; chopped", "light_mayo 50 g",
    "honey 10 g", "salt 1 tsp", "black_pepper 1 tsp",
    "light_mayo 80 g", "hot_sauce 120 g; buffalo", "honey 20 g", "lemon 0.25 each; juiced", "garlic_powder 0.5 tsp", "paprika 0.5 tsp; smoked",
    "black_pepper 0.5 tsp", "white_rice 200 g ~rice; basmati"],
  ["Toss the chicken with the garlic, pepper, onion powder, paprika, salt and oil. Cook the rice.",
   "Blend the mayo, buffalo sauce, honey, lemon juice and seasonings into a sauce.",
   "Slaw: toss the cabbage, carrot, green onion and cilantro with the mayo, honey, salt and pepper.",
   "Cook the chicken in butter over medium-high heat, about 4 minutes a side. Lower the heat and coat with the honey and buffalo sauce.",
   "Divide the rice, chicken and slaw into 4 and drizzle with the sauce."],
  cook=25, cuisine="American", tip=SAUCE_TIP)

J(MP, 48, "creamy-tuscan-chicken", "Creamy Tuscan Chicken", 502, [
    "chicken_breast 800 g; cubed", "garlic 15 g; minced", "basil_dried 3 tsp; divided", "red_pepper_flakes 1 tsp", "salt 2 tsp",
    "paprika 2 tsp; smoked", "olive_oil 3 tsp", "cherry_tomato 100 g", "spinach 1 cup",
    "milk_1pct 350 g", "light_cream_cheese 150 g", "parmesan 40 g; grated", "tomato_paste 70 g", "salt 0",
    "white_rice 210 g ~rice; basmati", "italian_seasoning 0; for the rice"],
  ["Toss the chicken with the garlic, 2 tsp basil, pepper flakes, salt, smoked paprika and oil. Start the rice.",
   "Blend the milk, cream cheese, Parmesan, tomato paste, remaining basil and a pinch of salt until smooth.",
   "Sear the chicken in a little oil over medium-high heat for 4 minutes, flip, then lower the heat and pour in the sauce with the tomatoes and spinach. Cover and simmer, stirring halfway, until thick.",
   "Season the rice with herbs and salt and divide into 4 with the chicken."],
  cook=25, cuisine="Italian-American")

J(MP, 49, "korean-beef-rice-bowls", "Korean Beef Rice Bowls", 484, [
    "beef_95 800 g", "soy_sauce 80 g; light and dark", "honey 30 g", "garlic 30 g; minced", "gochujang 30 g", "sesame_seeds 3 tbsp; divided",
    "scallion 50 g; chopped", "light_butter 20 g",
    "light_mayo 100 g", "sriracha 50 g", "garlic_powder 2 tsp; divided", "lemon 0.75 each; juiced",
    "cucumber 400 g; thinly sliced", "carrot 250 g; grated", "soy_sauce 40 g", "rice_vinegar 40 g", "red_pepper_flakes 1 tsp",
    "white_rice 210 g ~rice; short grain or basmati"],
  ["Whisk the soy sauces, honey, garlic, gochujang and 2 tbsp sesame seeds. Start the rice.",
   "Brown the beef in butter over high heat for 6 to 8 minutes, then pour in the sauce and cook until sticky. Add the green onion.",
   "Quick pickles: toss the cucumber and carrot with the soy sauce, vinegar, 1 tsp garlic powder, pepper flakes and the last sesame seeds.",
   "Spicy mayo: whisk the mayo, sriracha, 1 tsp garlic powder and lemon juice.",
   "Divide into 4 and garnish with more green onion and sesame seeds."],
  cook=20, cuisine="Korean-inspired", tip=SALAD_TIP)

J(MP, 50, "creamy-butter-chicken-pasta", "Creamy Butter Chicken Pasta", 515, [
    "chicken_breast 800 g; cubed", "garlic 30 g; minced", "paprika 1 tbsp; smoked", "turmeric 1 tsp", "garam_masala 1.5 tsp", "chili_powder 1.5 tsp",
    "salt 2 tsp", "black_pepper 2 tsp", "ff_yogurt 260 g; divided", "lemon 1 each; juiced",
    "pasta 270 g ~pasta; penne (or protein pasta)", "light_butter 30 g", "onion 100 g; thinly sliced", "diced_tomatoes 500 g; canned chopped",
    "paprika 0.5 tsp; smoked", "turmeric 0.5 tsp", "garam_masala 0.5 tsp", "chili_powder 0.5 tsp", "salt 0.5 tsp", "black_pepper 0.5 tsp",
    "cashews 30 g", "milk_1pct 15 g", "cilantro 0; to garnish"],
  ["Coat the chicken with the garlic, spices, 120 g yogurt and the lemon juice.",
   "Soften the onion in butter for 5 minutes, add the spice mix, tomatoes and cashews, and cook 5 minutes on medium-low. Off the heat stir in 100 g yogurt and let it cool.",
   "Cook the penne 7 to 8 minutes, saving a cup of the water.",
   "Blend the cooled sauce with ½ cup pasta water until smooth.",
   "Sear the chicken in a little butter, about 4 minutes a side, then add the sauce and pasta. Mix the last 40 g yogurt with the milk and drizzle over with cilantro. Divide into 4."],
  cook=30, cuisine="Indian")

J(MP, 51, "crispy-potatoes-creamy-eggs", "Crispy Potatoes & Creamy Scrambled Eggs", 435, [
    "potato 800 g; small cubes", "oregano 2 tsp", "garlic_powder 2 tsp", "salt 1 tsp", "black_pepper 1 tsp", "paprika 2 tsp",
    "olive_oil 3.5 tsp", "red_onion 80 g; finely chopped", "red_pepper 80 g; chopped", "turkey_bacon 160 g; 8 slices, chopped",
    "egg 4 each", "egg_white 8 each", "light_cream_cheese 100 g", "parsley 0; to garnish",
    "light_mayo 40 g", "sriracha 20 g"],
  ["Toss the potatoes with the oregano, garlic powder, salt and pepper and microwave until just tender.",
   "Crisp them in oil over medium heat for 4 minutes, then add the paprika, onion, pepper and turkey bacon and cook about 5 minutes more until golden.",
   "Whisk the eggs and whites and scramble slowly over low heat for 4 to 5 minutes, folding in the cream cheese just before they set.",
   "Mix the mayo and sriracha and drizzle over. Divide into 4."],
  meals=("breakfast", "lunch"), cook=20, cuisine="American", fridge=3, freezes=False,
  tip="Reheat gently in short bursts so the eggs don't turn rubbery.")

J(MP, 52, "creamy-garlic-beef-pasta", "Creamy Garlic Beef & Red Pepper Pasta", 477, [
    "beef_95 600 g", "italian_seasoning 3 tsp; divided", "paprika 3.5 tsp; divided", "salt 2.5 tsp; divided", "black_pepper 2.5 tsp; divided",
    "olive_oil 4 tsp; divided", "pasta 250 g ~pasta; fusilli", "garlic 15 g; chopped", "tomato 200 g; chopped", "red_pepper 150 g; chopped",
    "light_cream_cheese 150 g", "parsley 0; to garnish", "parmesan 0; to garnish"],
  ["Soften the garlic in oil for 2 minutes, add the tomatoes and pepper with half the seasonings, and cook 5 minutes. Let it cool.",
   "Cook the fusilli about 8 minutes, saving ½ cup of the water.",
   "Blend the vegetables with the cream cheese and pasta water until smooth.",
   "Brown the beef in a little oil with the rest of the seasonings over high heat for 6 to 8 minutes.",
   "Lower the heat, stir in the sauce and pasta and simmer 3 to 4 minutes. Divide into 4 and garnish with parsley and Parmesan."],
  cook=25, cuisine="Italian-American")

J(MP, 53, "chicken-fajita-rice", "Chicken Fajita Rice with Green Sauce", 408, [
    "chicken_breast 700 g; butterflied into cutlets", "oregano 1 tbsp", "garlic_powder 1 tbsp", "cumin 2 tsp", "paprika 1 tbsp; smoked",
    "salt 2 tsp", "black_pepper 2 tsp", "olive_oil 3 tsp",
    "white_rice 230 g ~rice; basmati", "salt 1 tsp", "paprika 1 tsp", "cumin 1 tsp", "garlic_powder 1 tsp", "turmeric 1 tsp",
    "red_onion 75 g; thinly sliced", "onion 75 g; thinly sliced", "red_pepper 75 g; thinly sliced", "green_pepper 75 g; thinly sliced",
    "greek_yogurt 200 g", "light_mayo 60 g", "garlic 4 clove", "cilantro 0.5 cup", "salt 0.5 tsp", "black_pepper 0.5 tsp", "lemon 0.25 each; juiced"],
  ["Season the chicken cutlets on both sides with the spices and oil.",
   "Blend the yogurt, mayo, garlic, cilantro, salt, pepper and lemon juice into a green sauce.",
   "Cook the chicken in a little oil over medium heat, 3 to 4 minutes a side. Set aside.",
   "In the same pan soften the onions and peppers 4 to 5 minutes, stir in the rice and spices and toast 2 minutes, then add about 420 g water or stock. Cover and simmer on low 8 to 10 minutes.",
   "Slice the chicken over the rice and drizzle with the sauce. Divide into 4."],
  cook=30, cuisine="Tex-Mex", tip=SAUCE_TIP)

J(MP, 54, "creamy-spicy-chipotle-chicken-pasta", "Creamy Spicy Chipotle Chicken Pasta", 533, [
    "chicken_breast 700 g; cubed", "chipotle_adobo 130 g; or chipotle paste, divided", "garlic 20 g; minced", "honey 25 g", "lime 1 each; juiced",
    "salt 2.5 tsp; divided", "cumin 1.5 tsp", "paprika 1.5 tsp; smoked", "light_butter 25 g", "pasta 200 g ~pasta; penne",
    "milk_1pct 300 g", "light_cream_cheese 160 g", "parmesan 40 g; grated", "red_pepper_flakes 1 tsp; chipotle flakes, optional",
    "parsley 0; to garnish"],
  ["Coat the chicken with 80 g chipotle, the garlic, honey, lime juice, 1½ tsp salt, cumin and smoked paprika.",
   "Cook the penne 8 to 9 minutes, saving ¼ cup of the water.",
   "Blend the milk, cream cheese, Parmesan, the rest of the chipotle, pepper flakes, salt and pasta water until smooth.",
   "Cook the chicken in butter over medium heat, 4 to 5 minutes a side.",
   "Lower the heat, add the pasta and sauce, and simmer gently until creamy. Garnish with parsley and divide into 4."],
  cook=25, cuisine="Mexican-inspired")

J(MP, 55, "garlic-herb-chicken-rice-bowls", "Garlic Herb Chicken Rice Bowls", 485, [
    "chicken_thigh 900 g", "garlic 20 g; paste or minced", "salt 1.5 tsp", "black_pepper 1.5 tsp", "italian_seasoning 2 tsp",
    "parsley_dried 1.5 tsp", "paprika 1.5 tsp", "red_pepper_flakes 1 tsp; optional", "olive_oil 2 tsp", "light_butter 15 g",
    "garlic 20 g; chopped", "red_onion 100 g; chopped", "red_pepper 75 g; chopped", "green_pepper 75 g; chopped", "salt 1.5 tsp",
    "black_pepper 1 tsp", "italian_seasoning 2 tsp", "parsley_dried 1.5 tsp", "paprika 2 tsp", "white_rice 210 g ~rice; basmati",
    "parsley 1 tbsp; chopped, optional"],
  ["Coat the chicken with the garlic, seasonings and oil. Boil the rice 8 to 10 minutes and drain.",
   "Cook the chicken in butter over medium heat, 5 to 6 minutes a side, until deeply golden. Rest.",
   "In the same pan soften the garlic, onion and peppers 5 to 6 minutes, then stir in the rice seasonings.",
   "Add the rice and toss until it's evenly orange. Sprinkle with parsley.",
   "Slice the chicken and divide into 4 with the rice."],
  cook=25, cuisine="Mediterranean-inspired")

J(MP, 56, "teriyaki-beef-fried-rice", "Teriyaki Beef Fried Rice", 600, [
    "beef_90 800 g; ground beef", "soy_sauce 50 g; light and dark", "honey 30 g; or maple syrup", "rice_vinegar 25 g", "garlic 20 g; minced",
    "scallion 1 cup; greens", "sesame_seeds 2.5 tbsp; divided", "light_butter 30 g; divided",
    "ff_yogurt 50 g", "light_mayo 50 g", "ketchup 25 g", "sriracha 25 g", "garlic_powder 1 tsp",
    "garlic 1 tbsp; chopped", "onion 80 g; chopped", "scallion 80 g; whites", "egg 2 each", "egg_white 2 each",
    "white_rice 200 g ~rice; cooked ahead", "soy_sauce 30 g", "chili_garlic_sauce 60 g", "cilantro 0.5 cup; chopped"],
  ["Cook the rice ahead if you can, and chop the vegetables.",
   "Brown the beef in butter over high heat for 6 to 8 minutes. Lower to medium, add the garlic, soy sauce, honey, vinegar, green onion tops and sesame seeds, and cook 5 minutes more until crisp at the edges. Set aside.",
   "Soften the garlic, onion and green onion whites in a little butter for 5 to 6 minutes, push aside and scramble the eggs and whites.",
   "Add the rice, soy sauce, chili garlic sauce, cilantro and more green onion and sesame seeds and toss well.",
   "Whisk the yogurt, mayo, ketchup, sriracha and garlic powder (thin with milk) and serve over the beef and rice. Divide into 4."],
  cook=30, cuisine="Asian-inspired", tip=SAUCE_TIP,
  notes="The book doesn't give the beef's fat percentage; calories assume 90% lean.")

J(MP, 57, "garlic-parmesan-steak-alfredo", "Garlic Parmesan Steak Alfredo Pasta", 595, [
    "lean_steak 800 g; 1 inch cubes", "salt 2.5 tsp; divided", "black_pepper 2.5 tsp; divided", "italian_seasoning 3 tsp; divided",
    "parsley_dried 2.5 tsp; divided", "garlic_powder 1.5 tsp", "paprika 2.5 tsp; smoked, divided", "olive_oil 2 tsp",
    "light_butter 40 g", "garlic 30 g; minced", "parmesan 70 g; grated, divided",
    "onion 80 g; chopped", "garlic 15 g; chopped", "light_evap_milk 300 ml", "light_cream_cheese 130 g", "pasta 210 g ~pasta; linguine"],
  ["Season the steak with 1½ tsp each salt and pepper, 2 tsp herbs, 1½ tsp parsley, the garlic powder, 1½ tsp paprika and oil.",
   "Cook the linguine 8 to 10 minutes, saving ¼ cup of the water.",
   "Sear the steak in butter over medium-high heat, 2 minutes a side. Lower the heat and toss with more butter, the minced garlic and 30 g Parmesan. Set aside.",
   "In the same pan on low, soften the onion and chopped garlic 5 minutes with the rest of the seasonings, then stir in the evaporated milk, cream cheese, remaining Parmesan and pasta water until smooth.",
   "Toss in the pasta and divide into 4 with the steak."],
  cook=25, cuisine="Italian-American")

J(MP, 58, "honey-bbq-chicken-mac", "Honey BBQ Chicken Mac & Cheese", 511, [
    "chicken_breast 700 g; cubed", "garlic 20 g; minced", "black_pepper 1 tsp", "paprika 2 tsp", "salt 1 tsp", "olive_oil 2 tsp",
    "honey 30 g", "bbq_sauce 40 g; reduced-sugar",
    "pasta 225 g ~pasta; macaroni", "milk_1pct 250 g", "hot_sauce 60 g; buffalo or any", "light_cream_cheese 120 g", "light_cheddar 40 g",
    "parsley 0; to garnish"],
  ["Toss the chicken with the garlic, pepper, paprika, salt and oil. Boil the macaroni 8 minutes and drain.",
   "Sear the chicken in a lightly oiled pan over medium-high heat, 3 to 4 minutes a side, in batches. Off the heat, toss with the honey and BBQ sauce.",
   "In the same pan on low, whisk the milk, hot sauce, cream cheese and cheddar until smooth.",
   "Stir in the macaroni, garnish with parsley and divide into 4 with the chicken."],
  cook=25, cuisine="American")

J(MP, 59, "garlic-parm-chicken-mash", "Garlic Parmesan Chicken & Creamy Mash", 569, [
    "chicken_breast 800 g; butterflied into thin fillets", "garlic_powder 2.5 tsp; divided", "italian_seasoning 3.5 tsp; divided", "salt 2.5 tsp; divided",
    "paprika 2.5 tsp; divided", "olive_oil 3 tsp", "parmesan 60 g; grated, divided",
    "milk_1pct 250 g", "light_cream_cheese 150 g",
    "potato 900 g; 1 inch cubes", "light_butter 15 g", "light_evap_milk 100 g", "garlic_powder 1 tsp", "salt 1 tsp", "black_pepper 1 tsp"],
  ["Rub the chicken with 2 tsp garlic powder, 3 tsp herbs, 2 tsp salt, 2 tsp paprika, the oil and 40 g Parmesan.",
   "Boil the potatoes 12 to 14 minutes, drain, let them steam dry, then mash with the butter, evaporated milk, garlic powder, salt and pepper.",
   "Cook the chicken over medium-low heat, 4 minutes a side, until golden and crusted. Rest.",
   "In the same pan on low, toast the remaining spices, then stir in the milk, cream cheese and last 20 g Parmesan and let it bubble until thick.",
   "Chop the chicken and divide into 4 with the mash and sauce."],
  cook=30, cuisine="American")

J(MP, 60, "chili-peanut-chicken-noodles", "Chili Peanut Chicken Noodles", 597, [
    "chicken_breast 800 g; cubed", "black_pepper 1 tsp", "garlic 20 g; paste", "ginger 20 g; paste", "red_pepper_flakes 2 tsp; divided",
    "onion_powder 1.5 tsp", "sriracha 75 g; divided", "soy_sauce 105 g; light and dark, divided", "light_butter 20 g", "cilantro 0.5 cup; chopped, divided",
    "pb 100 g; natural", "rice_vinegar 30 g", "egg_noodles 250 g ~noodle", "scallion 50 g; chopped", "sesame_seeds 0; a handful"],
  ["Marinate the chicken with the pepper, garlic, ginger, 1 tsp pepper flakes, onion powder, 25 g sriracha and 35 g soy sauce.",
   "Cook the noodles 5 to 6 minutes, save some of the water, then drain and rinse under cold water.",
   "Cook the chicken in butter over medium heat, 3 to 4 minutes a side, then toss with a little more butter and some cilantro.",
   "In the same pan on low, stir the peanut butter, the rest of the soy sauce and sriracha, the vinegar and pepper flakes with a splash of noodle water until smooth.",
   "Toss in the noodles, green onion, cilantro and sesame seeds and divide into 4 with the chicken."],
  cook=20, cuisine="Asian-inspired")

J(MP, 61, "korean-bbq-chicken-rice-bowls", "Korean BBQ Chicken Rice Bowls", 484, [
    "chicken_thigh 900 g; trimmed", "black_pepper 1.5 tsp", "garlic 20 g; paste", "ginger 20 g; paste", "gochujang 40 g", "sriracha 25 g",
    "sesame_seeds 2 tbsp; divided",
    "cucumber 400 g; thinly sliced", "salt 1 tsp", "garlic 10 g; paste", "gochujang 15 g", "honey 15 g", "rice_vinegar 30 g",
    "red_pepper_flakes 1 tsp; optional", "soy_sauce 25 g", "white_rice 200 g ~rice; basmati"],
  ["Marinate the chicken with the pepper, garlic, ginger, gochujang, sriracha and 1 tbsp sesame seeds. Cook the rice.",
   "Cucumber salad: toss the cucumber with the salt, garlic, gochujang, honey, vinegar, sesame seeds, pepper flakes and soy sauce. It keeps all week in the fridge.",
   "Roast or air fry the chicken on a lined pan at 400°F for 16 to 18 minutes until charred at the edges.",
   "Rest 3 to 4 minutes, slice, and divide into 4 with the rice and salad."],
  cook=20, cuisine="Korean-inspired", tip=SALAD_TIP)

J(MP, 63, "nacho-cheese-beef-loaded-fries", "Nacho Cheese Beef Loaded Fries", 597, [
    "beef_95 800 g", mix(TACO, 1), "tomato_paste 30 g", "jalapeno 30 g; pickled, chopped", "light_butter 25 g",
    "potato 900 g; thin fries", mix(TACO, 1), "olive_oil 2 tsp",
    "light_evap_milk 180 g", "american_cheese 5 slice", "light_cheddar 50 g; sharp",
    "tomato 150 g; chopped", "red_onion 100 g; chopped", "red_pepper 150 g; chopped", "green_pepper 150 g; chopped", "avocado 200 g; cubed",
    "cilantro 25 g; chopped", "lime 1 each; juiced", "honey 15 g", "salt 1 tsp", "black_pepper 1 tsp"],
  ["Toss the fries with 1 serving of taco spice and the oil, and roast or air fry at 400°F for 20 to 25 minutes.",
   "Brown the beef in butter over medium-high heat for 5 to 7 minutes, then stir in the other serving of taco spice, the tomato paste, jalapeños and a splash of jalapeño brine for 2 minutes.",
   "In the same pan on low, melt the evaporated milk, American cheese and cheddar (and a little more brine if you like) into a smooth nacho sauce.",
   "Side salad: toss the tomatoes, onion, peppers, avocado and cilantro with the lime juice, honey, salt and pepper.",
   "Top the fries with the beef and nacho cheese and divide into 4 with the salad."],
  cook=30, cuisine="Tex-Mex", tip=FRIES_TIP)

J(MP, 64, "creamy-garlic-herb-cajun-chicken", "Creamy Garlic Herb Cajun Chicken & Mash", 543, [
    "chicken_thigh 800 g", "salt 1.5 tsp", "italian_seasoning 2 tsp", "red_pepper_flakes 1.5 tsp", "parsley_dried 1.5 tsp",
    "garlic_powder 1.5 tsp", "onion_powder 1.5 tsp", "paprika 1.5 tsp", "olive_oil 2 tsp",
    "potato 800 g; peeled, 1 inch chunks", "light_butter 30 g; divided", "skim_milk 375 ml; divided", "salt 2.25 tsp; divided", "garlic_powder 2.25 tsp; divided",
    "italian_seasoning 0.75 tsp", "red_pepper_flakes 0.75 tsp", "onion_powder 0.75 tsp", "parsley_dried 0.75 tsp", "paprika 0.75 tsp",
    "light_cream_cheese 50 g", "parmesan 40 g; grated", "spinach 1 cup; chopped"],
  ["Season the chicken with the salt, herbs, pepper flakes, parsley, garlic and onion powder, paprika and oil.",
   "Boil the potatoes 12 to 14 minutes, drain, cover for a few minutes to steam dry, then mash with 20 g butter, 125 ml warm milk, 1½ tsp salt and 1½ tsp garlic powder.",
   "Roast or air fry the chicken flat on a lined pan at 400°F for 22 to 25 minutes.",
   "Sauce: melt the rest of the butter on low and toast ¾ tsp each of the seasonings for 2 minutes, then stir in the rest of the milk, the cream cheese, Parmesan and spinach until thick.",
   "Chop the chicken and divide into 4 with the mash and sauce."],
  cook=30, cuisine="Cajun",
  notes="The book lists cream cheese in the method but not the ingredients; 50 g is a guess.")

J(MP, 65, "halal-cart-chicken-rice-bowls", "Halal Cart Chicken Rice Bowls", 511, [
    "chicken_breast 800 g; ½ inch cubes", "garlic 20 g; paste", "salt 1.5 tsp", "oregano 1.5 tsp", "paprika 1.5 tsp; smoked",
    "red_pepper_flakes 1 tsp", "cumin 1 tsp", "olive_oil 2 tsp", "lemon 1.5 each; juiced, divided", "light_butter 20 g", "cilantro 0.25 cup; chopped",
    "garlic 20 g; chopped", "harissa 50 g; or tomato paste", "salt 1 tsp", "oregano 1 tsp", "paprika 1 tsp", "red_pepper_flakes 1 tsp", "cumin 1 tsp",
    "white_rice 210 g ~rice; basmati",
    "plain_yogurt 100 g; low-fat", "light_mayo 80 g", "salt 0.5 tsp", "black_pepper 0.5 tsp", "garlic_powder 1 tsp",
    "iceberg 200 g; shredded", "tomato 250 g; chopped", "cucumber 200 g; chopped"],
  ["Marinate the chicken with the garlic, spices, oil and the juice of a lemon. Cook the rice.",
   "White sauce: whisk the yogurt, mayo, salt, pepper, garlic powder and remaining lemon juice.",
   "Cook the chicken in butter over medium-high heat, 3 to 4 minutes a side, then toss with more butter and the cilantro. Set aside.",
   "In the same pan cook the garlic with the harissa for 2 minutes, add the spices and a splash of water, then the rice, and mix until it's red.",
   "Divide the rice, chicken and salad (lettuce, tomato, cucumber) into 4 and drizzle with the white sauce, plus sriracha if you like."],
  cook=25, cuisine="Middle Eastern", tip=SAUCE_TIP)

J(MP, 66, "buffalo-chicken-potato-bowls", "Buffalo Chicken Potato Bowls", 515, [
    "chicken_breast 750 g; ½ inch cubes", "salt 1.5 tsp", "parsley_dried 2 tsp", "garlic_powder 2 tsp", "cumin 1.5 tsp", "paprika 2 tsp; smoked",
    "olive_oil 2 tsp", "hot_sauce 100 g; buffalo", "light_butter 30 g",
    "hot_sauce 150 g; buffalo", "plain_yogurt 100 g; low-fat", "light_mayo 100 g", "honey 20 g",
    "potato 800 g; small cubes", "salt 1.5 tsp", "paprika 1.5 tsp; smoked", "garlic_powder 1.5 tsp", "parsley_dried 1.5 tsp", "cumin 1.5 tsp",
    "olive_oil 2 tsp; or cooking spray",
    "tomato 150 g; chopped", "red_onion 100 g; finely chopped", "cucumber 100 g; seeded and chopped", "scallion 50 g; chopped",
    "parsley 1 tbsp; chopped", "lemon 0.5 each; juiced"],
  ["Season the chicken with the salt, parsley, garlic powder, cumin, smoked paprika and oil.",
   "Season the potatoes and roast or air fry at 400°F for 18 to 20 minutes.",
   "Creamy buffalo sauce: mix 150 g buffalo sauce with the yogurt, mayo and honey. Salad: toss the vegetables and parsley with a pinch of salt, pepper, garlic powder, cumin and the lemon juice.",
   "Cook the chicken in butter over medium-high heat, 3 to 4 minutes a side. Lower the heat and coat with 100 g buffalo sauce.",
   "Divide into 4 and drizzle with the creamy sauce."],
  cook=25, cuisine="American", tip=SAUCE_TIP)

J(MP, 67, "creamy-garlic-cheesy-chicken-potatoes-v2", "Creamy Garlic Cheesy Chicken & Potatoes (big batch)", 543, [
    "chicken_breast 1000 g; cubed", "garlic 30 g; minced", "salt 1.5 tsp", "italian_seasoning 2 tsp", "paprika 2 tsp; smoked", "onion_powder 2 tsp",
    "red_pepper_flakes 1.5 tsp; optional", "olive_oil 3 tsp", "light_butter 20 g", "skim_milk 300 ml", "light_cream_cheese 160 g; garlic and herb",
    "mozz_shredded 80 g",
    "potato 1100 g; small cubes", "salt 1 tsp", "italian_seasoning 1.5 tsp", "garlic_powder 1.5 tsp", "paprika 1.5 tsp", "olive_oil 2 tsp; optional"],
  ["Season the chicken with the garlic, salt, herbs, smoked paprika, onion powder, pepper flakes and oil.",
   "Season the potatoes and roast or air fry for 20 to 22 minutes until crisp.",
   "Cook the chicken in butter over medium heat, 4 to 5 minutes a side, in batches.",
   "Lower the heat, stir in the milk and cream cheese until smooth, bring to a light bubble, and fold in the potatoes.",
   "Cover with the mozzarella for 3 to 4 minutes to melt, then divide into 5."],
  servings=5, cook=35, cuisine="American")

J(MP, 68, "chimichurri-steak-bites-cheesy-mash", "Chimichurri Garlic Steak Bites & Cheesy Mash", 560, [
    "lean_steak 900 g; 1 inch cubes", "salt 2 tsp", "black_pepper 2 tsp", "parsley_dried 1.5 tsp", "oregano 2 tsp", "garlic_powder 2 tsp",
    "paprika 1.5 tsp; smoked", "olive_oil 2 tsp", "light_butter 30 g", "garlic 30 g; minced", "parsley 2 tbsp; chopped",
    "red_pepper_flakes 1 tsp", "lemon 0.5 each; juiced", "salt 0; flaky, to finish",
    "potato 850 g; peeled, 2 inch chunks", "light_evap_milk 150 g", "mozz_shredded 100 g", "garlic_powder 1 tsp", "salt 1 tsp", "black_pepper 1 tsp"],
  ["Season the steak with the salt, pepper, parsley, oregano, garlic powder, smoked paprika and oil.",
   "Boil the potatoes 12 to 14 minutes, drain and cover 5 minutes to steam dry, then mash with the evaporated milk, mozzarella, garlic powder, salt and pepper.",
   "Sear the steak in a little butter over medium-high heat, about 2 minutes a side.",
   "Lower the heat and add the rest of the butter, the garlic, parsley, pepper flakes and lemon juice, and toss to coat.",
   "Divide into 4 with the mash and finish with flaky salt."],
  cook=30, cuisine="Latin-inspired")

J(MP, 69, "butter-chicken-loaded-fries", "Butter Chicken Loaded Fries", 573, [
    "potato 900 g; cut into fries", "salt 2 tsp", "cumin 2 tsp", "garlic_powder 2 tsp", "paprika 2 tsp", "garam_masala 1.5 tsp", "olive_oil 2 tsp",
    "chicken_breast 800 g; cubed", "garlic 30 g; minced", mix(BUTTER_CHICKEN, 3), "ff_yogurt 220 g; divided", "lemon 1 each; juiced",
    "butter 40 g; divided", "onion 150 g; thinly sliced", "cashews 40 g", "tomato 400 g; chopped, or canned",
    "mozz_shredded 0; to top", "cilantro 0; to garnish", "red_pepper_flakes 0; to garnish"],
  ["Coat the chicken with the garlic, 2 servings of the butter chicken spice, 120 g yogurt and the lemon juice.",
   "Season the fries and air fry or roast at 400°F for about 20 minutes until crisp.",
   "Soften the onion in butter over medium-high heat for 5 minutes, add the tomatoes, the last serving of spice and the cashews, and simmer 8 to 10 minutes. Off the heat stir in 100 g yogurt, cool a little, and blend smooth.",
   "Cook the chicken in a clean pan over high heat for 8 minutes, then add the sauce.",
   "Spoon over the fries, add a little cheese if you like and cover 2 minutes to melt, then garnish with cilantro and pepper flakes. Divide into 4."],
  cook=35, cuisine="Indian", tip=FRIES_TIP,
  notes="The book's spice mix (1 serving): 1 tsp each salt, cumin, garlic powder, paprika, garam masala and turmeric, ½ tsp chili powder.")

J(MP, 70, "beef-shawarma-mac", "Beef Shawarma Mac n Cheese", 590, [
    "lean_steak 800 g; very thinly sliced", mix(SHAWARMA, 3), "olive_oil 2 tsp", "lemon 2 each; juiced, divided", "light_butter 20 g",
    "pasta 240 g ~pasta; macaroni", "light_evap_milk 250 g", "light_cream_cheese 150 g", "light_cheddar 40 g",
    "red_onion 200 g; thinly sliced", "parsley 2 tbsp; chopped", "sumac 1 tbsp"],
  ["Toss the beef with 2 servings of shawarma spice, the oil and the juice of a lemon.",
   "Cook the macaroni 8 minutes, save some of the water, and drain.",
   "Mix the red onion with the parsley, sumac and the rest of the lemon juice.",
   "Sear the beef in batches in butter over high heat for 1 to 2 minutes, then lower the heat and toss until golden. Set aside.",
   "Toast the last serving of spice in the pan for 2 minutes, stir in the evaporated milk, cream cheese, cheddar and a splash of pasta water until creamy, and fold in the macaroni. Divide into 4 with the beef and onions."],
  cook=25, cuisine="Middle Eastern")

J(MP, 71, "peri-peri-chicken-spicy-rice", "Peri Peri Chicken & Spicy Rice", 532, [
    "chicken_thigh 800 g; trimmed", mix(PERI, 1.5), "peri_peri_sauce 100 g; Nando's marinade or similar", "lemon 0.75 each; juiced, divided",
    "light_butter 20 g", "light_mayo 100 g", "peri_peri_sauce 80 g; hot sauce", "garlic_powder 0.5 tsp", "paprika 0.5 tsp; smoked",
    "garlic 20 g; chopped", "onion 100 g; chopped", "red_pepper 150 g; chopped", "salt 1 tsp", "cumin 1 tsp", "paprika 1 tsp; smoked",
    "chili_powder 1 tsp", "turmeric 1 tsp", "tomato_paste 50 g", "white_rice 210 g ~rice; basmati, cooked ahead", "parsley 1 tbsp; chopped"],
  ["Coat the chicken with the peri peri spice, marinade and some lemon juice. Marinate at least 30 minutes, or overnight.",
   "Peri-naise: mix the mayo, hot sauce, garlic powder, smoked paprika and a squeeze of lemon.",
   "Cook the chicken in butter over medium-high heat, about 5 minutes a side, in batches.",
   "In the same pan soften the garlic, onion and pepper 3 to 4 minutes, stir in the spices and tomato paste for 3 to 4 minutes, then the rice and parsley.",
   "Divide into 4 with the chicken and peri-naise."],
  cook=25, cuisine="Portuguese-inspired", tip=SAUCE_TIP)

J(MP, 72, "black-pepper-beef-garlic-fried-rice", "Black Pepper Beef & Garlic Fried Rice", 545, [
    "lean_steak 800 g; very thinly sliced", "soy_sauce 40 g; dark and light", "black_pepper 3 tsp; divided", "garlic_powder 2 tsp",
    "baking_soda 1 tsp; tenderizes the beef", "cornstarch 35 g; divided", "olive_oil 3 tsp", "light_butter 40 g; divided",
    "onion 150 g; thinly sliced", "red_pepper 150 g; thinly sliced", "green_pepper 150 g; thinly sliced",
    "beef_broth 200 g", "soy_sauce 70 g; dark and light, divided", "hoisin 25 g", "rice_vinegar 20 g",
    "garlic 50 g; chopped", "white_rice 200 g ~rice; cooked ahead", "red_pepper_flakes 1 tsp"],
  ["Toss the beef with the soy sauces, 2 tsp pepper, garlic powder, baking soda, 25 g cornstarch and oil.",
   "Whisk the broth, 50 g soy sauce, hoisin, vinegar, 1 tsp pepper and 10 g cornstarch.",
   "Sear the beef in batches in butter over high heat, 1 to 2 minutes a side, until crisp. Set aside.",
   "Soften the onion and peppers 5 minutes, return the beef, add the sauce and simmer on low 3 to 5 minutes until glossy.",
   "Fry the garlic in butter until golden, toss in the rice, 20 g soy sauce and pepper flakes, and divide into 4 with the beef."],
  cook=25, cuisine="Chinese-inspired")

J(MP, 73, "crispy-spicy-beef-noodles", "Crispy Spicy Beef Noodles", 521, [
    "beef_95 800 g", "light_butter 20 g", "scallion 100 g; chopped, plus more to garnish", "garlic 30 g; chopped", "ginger 20 g; chopped",
    "red_onion 150 g; thinly sliced", "red_pepper 150 g; thinly sliced", "egg_noodles 220 g ~noodle",
    "soy_sauce 70 g; light and dark", "honey 30 g", "sweet_chili_sauce 35 g", "rice_vinegar 25 g", "chili_garlic_sauce 60 g",
    "red_pepper_flakes 1 tsp", "sesame_seeds 1 tsp", "water 20 g"],
  ["Mix the soy sauces, honey, sweet chili, vinegar, chili garlic sauce, pepper flakes, sesame seeds and water.",
   "Brown the beef in butter over medium-high heat for 6 to 8 minutes until the liquid cooks off. Add half the sauce and some green onion and cook 5 minutes more until crisp. Set aside.",
   "Boil the noodles 5 minutes and drain.",
   "In the same pan cook the garlic, ginger and green onion 3 to 4 minutes, then the red onion and pepper for 5.",
   "Add the beef, the rest of the sauce and the noodles and toss. Divide into 4 and top with green onion and sesame seeds."],
  cook=25, cuisine="Chinese-inspired")

J(MP, 74, "cheesy-beef-bolognese-potato-skillet", "Cheesy Beef Bolognese & Potato Skillet", 556, [
    "beef_95 800 g", "onion 100 g; finely chopped", "celery 100 g; finely chopped", "carrot 150 g; grated", "garlic 30 g; chopped",
    "salt 1 tsp", "black_pepper 1 tsp", "light_butter 25 g", "tomato_paste 150 g", "oregano 1 tsp", "garlic_powder 1 tsp", "paprika 1 tsp",
    "diced_tomatoes 600 g; canned chopped", "parmesan 40 g; grated", "mozz_shredded 40 g", "parsley 0; to garnish",
    "potato 800 g; small cubes", "garlic_powder 1 tsp", "red_pepper_flakes 1 tsp", "paprika 1 tsp", "oregano 1 tsp", "basil_dried 1 tsp", "olive_oil 2 tsp"],
  ["Season the potatoes and air fry or roast at 400°F for 20 minutes.",
   "Soften the onion, celery, garlic and carrot in butter for 5 to 6 minutes with the salt and pepper. Set aside.",
   "Brown the beef in a little more butter over medium-high heat for 5 to 7 minutes, then stir in the tomato paste, spices and chopped tomatoes and simmer 5 minutes.",
   "Return the vegetables, add the Parmesan, cover and simmer 8 to 10 minutes.",
   "Fold in the potatoes, top with mozzarella and parsley, cover until melted, and divide into 4."],
  cook=40, cuisine="Italian-American")

J(MP, 75, "garlic-shrimp-fried-rice", "Garlic Shrimp Fried Rice", 503, [
    "shrimp 800 g; peeled and deveined", "soy_sauce 45 g; light and dark", "black_pepper 1 tsp", "garlic_powder 1.5 tsp", "onion_powder 1.5 tsp",
    "red_pepper_flakes 1 tsp", "light_butter 30 g; divided",
    "light_mayo 80 g", "ketchup 25 g", "sriracha 25 g", "rice_vinegar 25 g", "paprika 0.5 tsp", "ginger_ground 0.5 tsp",
    "garlic 15 g; chopped", "scallion 80 g; chopped, plus more to garnish", "peas_carrots 200 g; frozen", "egg 4 each",
    "white_rice 200 g ~rice; cooked a day ahead", "soy_sauce 30 g; light and dark", "oyster_sauce 30 g"],
  ["Toss the shrimp with the soy sauces, pepper, garlic and onion powder and pepper flakes.",
   "Yum yum sauce: mix the mayo, ketchup, sriracha, vinegar, paprika and ginger.",
   "Cook the shrimp in a little butter over medium heat, 1 to 2 minutes a side. Set aside.",
   "Cook the garlic and green onion 2 minutes, add the peas and carrots for 2, then push aside and scramble the eggs.",
   "Add the rice, soy sauce, oyster sauce and the rest of the butter, toss, then return the shrimp. Divide into 4 and drizzle with the sauce."],
  cook=20, cuisine="Chinese-inspired", fridge=3, tip=SAUCE_TIP)

J(MP, 76, "roasted-creamy-garlic-chicken-broccoli", "Roasted Creamy Garlic Chicken & Broccoli", 464, [
    "chicken_breast 800 g; butterflied", "oregano 2.5 tsp", "garlic_powder 3.5 tsp; divided", "red_pepper_flakes 2.5 tsp; divided", "paprika 2 tsp",
    "salt 2 tsp; divided", "olive_oil 4 tsp; divided",
    "broccoli 600 g; small florets", "black_pepper 1.5 tsp", "parmesan 40 g; grated", "red_onion 100 g; sliced", "garlic 5 clove; whole, for roasting",
    "walnuts 0; a handful, crushed",
    "plain_yogurt 100 g; low-fat", "light_mayo 80 g", "feta 80 g; light", "honey 20 g", "lemon 0.25 each; juiced"],
  ["Season the chicken on both sides with the oregano, 2 tsp garlic powder, 1 tsp pepper flakes, paprika, 1 tsp salt and 2 tsp oil.",
   "Toss the broccoli with the rest of the pepper flakes, garlic powder and salt, the pepper, Parmesan, red onion and oil. Put the garlic cloves in the middle and roast or air fry at 400°F for 15 to 16 minutes.",
   "Cook the chicken over medium heat, 5 to 6 minutes a side, rest, and cube.",
   "Blend the roasted garlic with the yogurt, mayo, feta, honey and lemon juice.",
   "Toss the broccoli and chicken with the sauce, top with walnuts and divide into 4."],
  cook=25, cuisine="Mediterranean-inspired",
  tip="Good cold, or reheat in an air fryer at 370°F for about 5 minutes.")

J(MP, 77, "creamy-lemon-garlic-shrimp-linguine", "Creamy Lemon Garlic Shrimp Linguine", 490, [
    "shrimp 800 g; peeled", "garlic 20 g; minced", "italian_seasoning 4 tsp; divided", "red_pepper_flakes 1.75 tsp; divided",
    "paprika 2.75 tsp; smoked, divided", "salt 1.75 tsp; divided", "lemon 1.25 each; juiced, divided", "olive_oil 2.5 tsp",
    "light_butter 40 g", "parsley 1 tbsp; chopped", "milk_1pct 250 g", "light_cream_cheese 120 g", "parmesan 40 g; grated",
    "garlic_powder 0.75 tsp", "spinach 1 cup", "pasta 230 g ~pasta; linguine"],
  ["Toss the shrimp with the garlic, 2 tsp herbs, 1 tsp pepper flakes, 2 tsp smoked paprika, 1 tsp salt, ¾ of the lemon juice and the oil.",
   "Cook the linguine 7 to 8 minutes, saving some of the water.",
   "Sauté the shrimp in butter over medium heat, about 2 minutes a side. Lower the heat and toss with more butter, parsley and a squeeze of lemon. Set aside.",
   "In the same pan on low, stir the milk, cream cheese, Parmesan, remaining seasonings and a splash of pasta water until thick.",
   "Toss in the pasta, spinach, shrimp and the last of the lemon, and divide into 4."],
  cook=20, cuisine="Italian-American", fridge=3)

J(MP, 78, "chicken-tikka-masala-veggie-rice", "Chicken Tikka Masala & Veggie Garlic Rice", 515, [
    "chicken_breast 800 g; cubed", "plain_yogurt 100 g", mix(TIKKA, 2.5), "garlic 35 g; minced, divided", "ginger 20 g; paste",
    "white_rice 210 g ~rice; basmati", "mixed_veg 150 g; carrots, corn, green beans, peas", "turmeric 1 tsp", "salt 1 tsp", "cumin 1 tbsp; seeds",
    "light_butter 35 g; divided", "onion 80 g; finely chopped", "diced_tomatoes 400 g; blended", "light_cream_cheese 130 g",
    "cilantro 0; to garnish"],
  ["Coat the chicken with the yogurt, 1½ servings of tikka spice, 20 g garlic and the ginger. Air fry or roast on a lined tray at 400°F for 20 minutes.",
   "Rice: sauté the vegetables in butter 3 to 4 minutes, add the rest of the garlic, salt, turmeric and cumin seeds for 5 minutes, then the rice and water. Simmer covered about 8 minutes.",
   "Sauce: soften the onion in butter 2 minutes, add the last serving of spice and the blended tomatoes, and cook 8 minutes until thick.",
   "Off the heat stir in the cream cheese (thin with a splash of water or milk), then fold in the chicken.",
   "Garnish with cilantro and divide into 4 with the rice."],
  cook=30, cuisine="Indian")

J(MP, 79, "cheeseburger-potato-bowls", "Cheeseburger Sweet Potato Bowls", 493, [
    "sweet_potato 800 g; small cubes", "salt 1 tsp", "black_pepper 1 tsp", "garlic_powder 1 tsp", "onion_powder 1 tsp", "paprika 1 tsp; smoked",
    "olive_oil 2 tsp",
    "light_mayo 100 g", "ketchup 80 g; reduced-sugar", "mustard 30 g; yellow", "onion_powder 1 tsp", "black_pepper 0.5 tsp", "paprika 0.5 tsp; smoked",
    "pickles 0; a splash of pickle juice",
    "beef_95 800 g", "salt 2 tsp", "black_pepper 2 tsp", "light_butter 30 g", "light_cheddar 80 g",
    "iceberg 1 head; thinly sliced", "red_onion 200 g; chopped", "tomato 200 g; chopped", "pickles 100 g; chopped"],
  ["Season the sweet potatoes and roast or air fry at 400°F for 25 to 30 minutes.",
   "Special sauce: mix the mayo, ketchup, mustard, onion powder, pepper, smoked paprika and a splash of pickle juice.",
   "Pickle salad: toss the lettuce, onion, tomato and pickles. Keep the lettuce apart until you eat so it stays crisp.",
   "Brown the beef in butter over medium-high heat for 6 to 8 minutes and season with salt and pepper. Sprinkle with cheese.",
   "Divide into 4 with the sauce."],
  cook=30, cuisine="American", tip=SALAD_TIP)

J(MP, 80, "buttery-garlic-steak-eggs", "Buttery Garlic Steak & Eggs", 622, [
    "lean_steak 800 g; 1 inch cubes", "salt 2 tsp", "black_pepper 2 tsp", "garlic_powder 2 tsp", "parsley_dried 2 tsp", "olive_oil 2 tsp",
    "butter 18 g", "garlic 0; minced, to finish", "parsley 0; to finish",
    "plain_yogurt 100 g", "light_mayo 50 g", "chipotle_adobo 50 g; or chipotle paste", "salt 1 tsp", "paprika 1 tsp; smoked", "garlic_powder 1 tsp",
    "potato 700 g; small cubes", "salt 1 tsp", "black_pepper 1 tsp", "cumin 1 tsp", "paprika 1 tsp", "garlic_powder 1 tsp", "olive_oil 2 tsp; optional",
    "egg 8 each"],
  ["Season the steak with the salt, pepper, garlic powder, parsley and oil.",
   "Season the potatoes and roast or air fry at 400°F for 20 to 22 minutes.",
   "Blend the yogurt, mayo, chipotle and seasonings into a sauce.",
   "Sear the steak in butter over high heat, 2 to 3 minutes a side, then toss with fresh garlic and parsley. Set aside.",
   "Scramble the eggs in the same pan over medium-low heat with salt and pepper. Divide into 4 and drizzle with the sauce."],
  meals=("breakfast", "lunch", "dinner"), cook=30, cuisine="American", fridge=3, tip=SAUCE_TIP)

J(MP, 81, "chicken-gyros-bowls", "Chicken Gyros Bowls with Garlic Naan", 525, [
    "potato 700 g; cut into fries", "salt 1 tsp", "black_pepper 1 tsp", "garlic_powder 1 tsp", "paprika 1 tsp", "olive_oil 2 tsp",
    "ff_yogurt 500 g; divided", "cucumber 100 g; grated", "lemon 1.5 each; juiced, divided",
    "chicken_breast 400 g", "chicken_thigh 400 g", "garlic 20 g; minced", mix(GYROS, 1.5), "olive_oil 2 tsp",
    "ap_flour 180 g", "salt 1 tsp", "garlic_powder 1 tsp", "baking_powder 1 tsp",
    "iceberg 0; shredded, for the salad", "tomato 0; chopped, for the salad", "red_onion 0; thinly sliced, for the salad"],
  ["Halve the chicken pieces and marinate with the garlic, gyros spice, oil, 100 g yogurt, the juice of a lemon and a teaspoon of zest.",
   "Thread onto skewers and roast or air fry at 400°F for about 25 minutes. Rest, covered.",
   "Season the fries and roast or air fry at 400°F for 20 to 25 minutes (alongside the chicken if there's room).",
   "Tzatziki: mix 200 g yogurt with the cucumber, salt and the rest of the lemon juice.",
   "Naan: mix the flour, 200 g yogurt, salt, garlic powder and baking powder into a dough, split into 4, roll thin and cook in a dry or lightly buttered pan 2 to 3 minutes a side. Divide everything into 4 with a simple salad."],
  cook=35, cuisine="Greek", tip="Keep the salad separate and reheat the chicken and fries in an air fryer.")

J(MP, 82, "golden-steak-fried-rice", "Golden Steak Fried Rice", 509, [
    "lean_steak 800 g; thinly sliced", "black_pepper 2 tsp", "soy_sauce 50 g; light and dark", "oyster_sauce 30 g", "baking_soda 1 tsp; tenderizes the beef",
    "light_butter 35 g; divided", "scallion 230 g; whites and greens separated", "garlic 25 g; minced", "egg 4 each; yolks and whites separated",
    "white_rice_cooked 560 g; a day old", "soy_sauce 35 g; light and dark", "sriracha 0; to drizzle"],
  ["Marinate the beef with the pepper, soy sauces, oyster sauce and baking soda.",
   "Stir the egg yolks into the cold rice until every grain is golden.",
   "Sear the beef in butter over medium-high heat, 2 to 3 minutes a side, without crowding. Set aside.",
   "Soften the green onion whites and garlic on medium-low 3 to 4 minutes, push aside and scramble the egg whites.",
   "Add the golden rice, soy sauce, green onion tops, a little butter and the beef and toss well. Divide into 4 and drizzle with sriracha."],
  cook=20, cuisine="Chinese-inspired")

J(MP, 83, "mongolian-beef-noodles", "Mongolian Beef Noodles", 471, [
    "lean_steak 700 g; very thin strips", "soy_sauce 45 g; light and dark", "garlic_powder 2 tsp", "black_pepper 2 tsp",
    "baking_soda 0.5 tsp", "olive_oil 2 tsp", "cornstarch 28 g; divided", "egg_noodles 220 g ~noodle",
    "scallion 180 g; whites and greens separated", "garlic 15 g; chopped", "red_onion 100 g; thinly sliced",
    "soy_sauce 40 g; dark and light", "oyster_sauce 50 g", "water 125 g", "red_pepper_flakes 0; to garnish", "sesame_seeds 0; to garnish"],
  ["Marinate the beef 15 minutes with the soy sauces, garlic powder, pepper, baking soda, oil and 20 g cornstarch.",
   "Boil the noodles 4 to 5 minutes, drain and rinse with cold water.",
   "Cook the beef in a lightly oiled pan over medium-high heat, 2 to 3 minutes a side, in batches.",
   "Cook the garlic, green onion whites and red onion 4 to 5 minutes, add the soy sauces, oyster sauce and water, simmer, then stir in the rest of the cornstarch mixed with a little water.",
   "Toss in the beef, green onion tops and noodles, garnish and divide into 4."],
  cook=20, cuisine="Chinese-inspired")

J(MP, 84, "korean-fried-chicken", "Korean Fried Chicken with Rice & Pickled Cucumbers", 0, [
    "chicken_breast 700 g; cubed", "garlic_powder 3 tsp; divided", "black_pepper 1.5 tsp", "paprika 2 tsp", "salt 1 tsp", "cornstarch 30 g",
    "olive_oil 2 tsp", "soy_sauce 60 g; light and dark", "water 50 g", "honey 25 g", "gochujang 40 g",
    "cucumber 400 g; thinly sliced", "soy_sauce 50 g; light and dark", "rice_vinegar 15 g", "red_pepper_flakes 1 tsp; optional",
    "sesame_seeds 1 tbsp", "white_rice 210 g ~rice"],
  ["Toss the chicken with 2 tsp garlic powder, the pepper, paprika, salt and cornstarch. Cook the rice.",
   "Pan-fry the chicken in the oil over medium heat, about 4 minutes a side, until crisp. Set aside.",
   "In the same pan on low, stir the soy sauces, water, honey and gochujang into a glaze and simmer briefly, then toss the chicken in it.",
   "Pickled cucumbers: toss the cucumber with the soy sauces, vinegar, 1 tsp garlic powder, pepper flakes and sesame seeds.",
   "Divide into 4."],
  cook=25, cuisine="Korean-inspired", tip=SALAD_TIP)

J(MP, 85, "chicken-biryani", "Chicken Biryani", 0, [
    "chicken_breast 800 g; cubed", "garlic 30 g; minced", "ginger 20 g; paste", "garam_masala 3 tsp; divided", "salt 2.5 tsp; divided",
    "paprika 2 tsp", "cumin 2 tsp", "turmeric 1 tsp", "lemon 2 each; 1 juiced, 1 thinly sliced", "ff_yogurt 120 g", "olive_oil 4 tsp; divided",
    "light_butter 20 g", "red_onion 250 g; thinly sliced", "tomato 200 g; chopped", "cilantro 2 tbsp; chopped",
    "white_rice 210 g ~rice; basmati", "water 125 g; with a pinch of saffron"],
  ["Marinate the chicken with the garlic, ginger, 2 tsp garam masala, 2 tsp salt, paprika, cumin, turmeric, lemon juice, yogurt and 2 tsp oil. Cook the rice.",
   "Toss the onions with the rest of the oil and air fry or roast at 380°F for 10 to 12 minutes until crisp.",
   "Cook the chicken in butter over medium-high heat, about 4 minutes a side. Lower the heat, add half the onions, the tomatoes, cilantro and the rest of the salt and garam masala, cover and cook 10 minutes into a thick curry.",
   "Layer the rice, lemon slices, the rest of the onions and cilantro over the chicken, twice, and sprinkle with the saffron water.",
   "Cover on low 5 to 10 minutes, then divide into 4."],
  cook=40, cuisine="Indian")

J(MP, 86, "creamy-spicy-salmon-ramen", "Creamy Spicy Salmon Noodles", 0, [
    "salmon 800 g; skinless, 4 fillets", "garlic_powder 1.5 tsp", "paprika 2.5 tsp; smoked, divided", "salt 2.5 tsp; divided",
    "black_pepper 2.5 tsp; divided", "olive_oil 2 tsp", "garlic 15 g; finely chopped", "chili_garlic_sauce 20 g",
    "light_coconut_milk 500 g", "egg_noodles 220 g ~noodle", "scallion 80 g; chopped", "soy_sauce 35 g; light and dark"],
  ["Season the salmon on both sides with garlic powder, 1½ tsp smoked paprika, 1½ tsp salt and 1½ tsp pepper.",
   "Sear in the oil over medium heat, 4 to 5 minutes a side. Set aside.",
   "Boil the noodles about 5 minutes, until slightly underdone, and drain.",
   "In the same pan on medium-low, cook the garlic 2 minutes, then add the chili garlic sauce, coconut milk and the rest of the salt, pepper and paprika.",
   "Add the noodles, green onion and soy sauces, simmer 3 to 4 minutes to thicken, and divide into 4 with the salmon on top."],
  cook=25, cuisine="Asian-inspired", fridge=3)

J(MP, 87, "dynamite-chicken-loaded-fries", "Dynamite Chicken Loaded Fries", 0, [
    "chicken_breast 800 g; cubed", "oregano 4 tsp; divided", "garlic_powder 3.5 tsp; divided", "onion_powder 1.5 tsp", "black_pepper 3 tsp; divided",
    "soy_sauce 40 g; light and dark", "cornstarch 45 g; optional", "olive_oil 4 tsp; divided",
    "light_mayo 80 g", "chili_garlic_sauce 25 g", "sriracha 20 g", "sweet_chili_sauce 30 g", "lemon 0.25 each; juiced",
    "potato 800 g; cut into fries", "salt 1.5 tsp", "paprika 1.5 tsp", "scallion 40 g; chopped", "sesame_seeds 2 tsp"],
  ["Toss the chicken with 2 tsp oregano, 1½ tsp garlic powder, the onion powder, 1½ tsp pepper, soy sauces and cornstarch.",
   "Season the fries with the salt, the rest of the pepper, oregano and garlic powder, the paprika and oil, and roast or air fry at 400°F until crisp.",
   "Dynamite sauce: mix the mayo, chili garlic sauce, sriracha, sweet chili sauce and lemon juice.",
   "Cook the chicken in a little oil over medium-high heat, about 4 minutes a side, until crisp, then toss in the sauce.",
   "Divide the fries and chicken into 4 and top with green onion and sesame seeds."],
  cook=30, cuisine="Asian-inspired", tip=FRIES_TIP)

J(MP, 88, "crispy-orange-chicken-noodles", "Crispy Orange Chicken Noodles", 0, [
    "chicken_breast 800 g; cubed", "salt 1 tsp", "black_pepper 2 tsp", "garlic_powder 2 tsp", "paprika 2 tsp", "cornstarch 50 g; divided",
    "olive_oil 2.5 tsp", "orange_juice 300 g; fresh", "soy_sauce 40 g; dark and light", "honey 35 g", "water 50 g", "red_pepper_flakes 1 tsp",
    "garlic 15 g; finely chopped", "ginger 15 g; finely chopped", "egg_noodles 220 g ~noodle", "scallion 40 g; chopped", "sesame_seeds 2 tsp"],
  ["Toss the chicken with the salt, pepper, garlic powder, paprika and 40 g cornstarch.",
   "Cook the noodles as the package says, rinse with cold water and drain.",
   "Pan-fry the chicken in the oil over medium-high heat, about 4 minutes a side, until crisp. Set aside.",
   "Cook the garlic, ginger and pepper flakes 2 minutes, add the orange juice (and a teaspoon of zest if you like), soy sauces and honey, and simmer 5 minutes. Thicken with the rest of the cornstarch mixed into the water.",
   "Toss in the chicken, noodles and green onion, top with sesame seeds and divide into 4."],
  cook=25, cuisine="Chinese-inspired")

J(MP, 89, "creamy-garlic-cheesy-steak-potatoes", "Creamy Garlic Cheesy Steak & Potatoes", 0, [
    "lean_steak 800 g; cubed", "garlic 15 g; minced", "salt 2 tsp", "black_pepper 2 tsp", "italian_seasoning 4 tsp; divided",
    "paprika 3 tsp; smoked, divided", "olive_oil 4 tsp; divided", "light_butter 20 g",
    "potato 800 g; small cubes", "garlic_powder 2 tsp",
    "onion 100 g; finely chopped", "cremini 100 g; finely chopped", "cherry_tomato 100 g; chopped", "milk_1pct 250 g",
    "light_cream_cheese 140 g", "parmesan 40 g; grated", "lemon 0.5 each; juiced", "light_cheddar 30 g",
    "red_pepper_flakes 0; to garnish", "parsley 0; to garnish"],
  ["Season the steak with the garlic, salt, pepper, 2 tsp herbs, 1 tsp smoked paprika and 2 tsp oil.",
   "Season the potatoes with the garlic powder, remaining herbs and paprika and oil, and roast or air fry at 400°F until crisp.",
   "Sear the steak in butter over medium-high heat, about 3 minutes a side. Set aside.",
   "Cook the onion, mushrooms and tomatoes 5 minutes, lower the heat and stir in the milk, cream cheese and Parmesan.",
   "Add the lemon juice, steak and potatoes, sprinkle with cheddar to melt, garnish and divide into 4."],
  cook=30, cuisine="American")

J(MP, 90, "butter-chicken-shawarma-rice-bowls", "Butter Chicken Shawarma Rice Bowls", 0, [
    "chicken_breast 800 g; thin strips", "garlic 25 g; minced", "tomato_paste 50 g", "salt 1 tsp", "black_pepper 1 tsp", "onion_powder 2 tsp",
    "cinnamon 1 tsp", "paprika 2 tsp", "olive_oil 2 tsp", "lemon 0.75 each; juiced, divided",
    "light_butter 30 g", "onion 100 g; thinly sliced", "tomato 400 g; chopped, or canned", "cashews 40 g", "plain_yogurt 120 g; low-fat",
    "salt 1 tsp", "black_pepper 1 tsp", "paprika 1 tsp", "garlic_powder 1 tsp", "turmeric 0.5 tsp", "cumin 1 tsp", "garam_masala 1 tsp",
    "white_rice 200 g ~rice; basmati", "salt 1 tsp", "paprika 1 tsp", "turmeric 1 tsp",
    "tomato 150 g; chopped", "red_onion 100 g; thinly sliced", "parsley 1 tbsp; chopped", "salt 0.5 tsp", "black_pepper 0.5 tsp", "garlic_powder 0.5 tsp"],
  ["Marinate the chicken with the garlic, tomato paste, salt, pepper, onion powder, cinnamon, paprika, oil and half the lemon juice.",
   "Boil the rice with the salt, turmeric and paprika for 8 to 10 minutes.",
   "Spread the chicken flat on a lined pan and roast or air fry at 375°F for 12 to 15 minutes.",
   "Sauce: soften the onion in butter 5 minutes, add the tomatoes, cashews and butter chicken seasoning and cook 5 to 7 minutes, then stir in the yogurt, cool and blend smooth.",
   "Toss the tomato, onion and parsley with salt, pepper, garlic powder and the rest of the lemon. Divide into 4 with the sauce over the chicken."],
  cook=30, cuisine="Indian", tip=SAUCE_TIP)

J(MP, 91, "creamy-chicken-alfredo", "Creamy Chicken Alfredo", 0, [
    "chicken_breast 700 g; butterflied", "italian_seasoning 3 tsp; divided", "paprika 2 tsp; smoked", "garlic_powder 2 tsp", "salt 2.5 tsp; divided",
    "black_pepper 2.5 tsp; divided", "olive_oil 2 tsp", "pasta 230 g ~pasta; spaghetti",
    "garlic 15 g; finely chopped", "onion 80 g; finely chopped", "milk_1pct 300 g", "light_cream_cheese 150 g", "parmesan 40 g",
    "parsley 0; to garnish"],
  ["Season the chicken on both sides with 2 tsp herbs, the smoked paprika, garlic powder, 1½ tsp each salt and pepper, and the oil.",
   "Cook the spaghetti about 8 minutes, saving ¼ cup of the water.",
   "Blend the milk, cream cheese, Parmesan, remaining herbs, salt, pepper and the pasta water.",
   "Cook the chicken in a little oil over medium heat, 3 to 4 minutes a side. Set aside.",
   "Soften the garlic and onion 2 to 3 minutes, lower the heat, add the sauce and stir until thick. Toss in the spaghetti and divide into 4 with the sliced chicken and parsley."],
  cook=25, cuisine="Italian-American")

J(MP, 92, "chicken-chow-mein", "Chicken Chow Mein Noodles", 0, [
    "chicken_breast 700 g; thin strips", "paprika 1.5 tsp", "black_pepper 1 tsp", "garlic_powder 1.5 tsp", "soy_sauce 40 g; light and dark",
    "egg_noodles 220 g ~noodle", "garlic 1 tbsp; minced", "red_onion 1 each; sliced", "red_pepper 1 each; sliced", "scallion 1 cup; chopped",
    "bean_sprouts 1 cup", "soy_sauce 50 g", "oyster_sauce 55 g", "rice_vinegar 10 g; optional", "sesame_seeds 0; to garnish",
    "red_pepper_flakes 0; to garnish"],
  ["Marinate the chicken with the paprika, pepper, garlic powder and soy sauces.",
   "Boil the noodles 4 to 5 minutes and drain.",
   "Cook the chicken in a little oil over medium heat for 6 to 8 minutes until golden. Set aside.",
   "Stir-fry the onion, pepper and green onion 5 minutes over medium-high heat, then add the garlic, soy sauce, oyster sauce, vinegar and noodles.",
   "Add the chicken and bean sprouts, toss, garnish and divide into 4."],
  cook=20, cuisine="Chinese-inspired")

J(MP, 93, "chipotle-steak-bowls", "Chipotle Steak Bowls", 0, [
    "lean_steak 800 g; 1 inch thick steaks", "garlic_powder 2 tsp", "parsley_dried 2 tsp", "paprika 2 tsp", "cumin 2 tsp", "salt 2 tsp",
    "black_pepper 2 tsp", "olive_oil 3 tsp",
    "avocado 140 g", "ff_yogurt 200 g", "cilantro 0.75 cup; divided", "garlic_powder 0.5 tsp", "salt 0.5 tsp", "black_pepper 0.5 tsp",
    "tomato 200 g; chopped", "red_onion 150 g; chopped", "red_pepper 100 g; chopped", "green_pepper 100 g; chopped",
    "lime 1.5 each; juiced, divided", "white_rice 210 g ~rice; basmati",
    "iceberg 0; shredded, optional", "black_beans 0; optional", "corn 0; optional", "mozz_shredded 0; optional"],
  ["Rub the steaks with the spices and oil.",
   "Blend the avocado, yogurt, a big handful of cilantro, garlic powder, salt and pepper into a sauce.",
   "Cook the rice and stir in chopped cilantro, the juice of half a lime and salt.",
   "Cook the steaks in a little oil or butter over medium heat, about 4 minutes a side depending on thickness. Rest and slice.",
   "Pico: mix the tomato, onion, peppers, cilantro, salt, pepper and lime juice. Divide into 4 with any extras you like."],
  cook=25, cuisine="Mexican-inspired", tip=SAUCE_TIP)

J(MP, 94, "korean-beef-fried-rice", "Korean Beef Fried Rice", 0, [
    "beef_95 800 g", "soy_sauce 100 g", "honey 25 g", "garlic 20 g; minced", "gochujang 30 g",
    "egg 3 each", "white_rice 200 g ~rice; cooked the day before if you can", "onion 100 g; chopped", "carrot 150 g; diced",
    "scallion 0; to garnish", "sesame_seeds 0; to garnish",
    "light_mayo 50 g", "gochujang 20 g", "rice_vinegar 2 tsp"],
  ["Cook the rice ahead and let it cool. Stir together the soy sauce, honey, garlic and gochujang.",
   "Brown the beef over medium-high heat for 7 to 8 minutes, add half the sauce and cook until sticky. Set aside.",
   "Scramble the eggs in the same pan and set aside.",
   "Cook the onion and carrot 4 to 5 minutes, add the rice and the rest of the sauce and fry until hot, then fold in the eggs and beef.",
   "Stir the mayo, gochujang and vinegar into a spicy mayo. Divide into 4 and top with green onion, sesame seeds and the mayo."],
  cook=25, cuisine="Korean-inspired", tip=SAUCE_TIP)

J(MP, 95, "honey-crispy-chicken-mac", "Honey Crispy Chicken Mac n Cheese", 0, [
    "chicken_breast 700 g; cubed", "hot_sauce 55 g", "salt 1 tsp", "garlic_powder 1 tsp", "paprika 1 tsp", "egg 2 each",
    "cornflakes 90 g; crushed", "pasta 200 g ~pasta; macaroni", "milk_1pct 350 g", "light_cream_cheese 120 g",
    "light_cheddar 60 g; grated", "honey 25 g", "lemon 0.5 each; juiced", "parsley 0; to garnish"],
  ["Toss the chicken with half the hot sauce and the spices, dip in beaten egg, then coat in the crushed cornflakes.",
   "Air fry or bake at 400°F for 15 to 18 minutes, turning once, until crisp and cooked through.",
   "Boil the macaroni until just short of done and drain.",
   "Warm the milk and cream cheese over low heat until smooth, melt in the cheddar and fold in the macaroni.",
   "Warm the rest of the hot sauce with the honey and lemon juice, toss the chicken in it, and divide into 4 over the mac."],
  cook=30, cuisine="American", tip="Keep the crispy chicken in its own container so it stays crunchy.")

J(MP, 96, "beef-bulgogi-kimchi-fried-rice", "Beef Bulgogi Kimchi Fried Rice", 0, [
    "lean_steak 900 g; thinly sliced", "soy_sauce 60 g", "honey 25 g", "garlic 15 g; minced", "ginger 10 g; grated", "sesame_oil 2 tsp",
    "gochujang 20 g", "carrot 150 g; diced", "white_rice 210 g ~rice; jasmine, cooked ahead", "kimchi 100 g; chopped",
    "kimchi 30 g; the juice", "scallion 40 g; chopped", "sesame_seeds 0; to garnish"],
  ["Marinate the sliced steak with the soy sauce, honey, garlic, ginger and sesame oil.",
   "Sear the steak in batches over high heat, 1 to 2 minutes a side, and set aside.",
   "Cook the carrot 3 minutes, add the kimchi and gochujang for 2 minutes, then the rice and kimchi juice and fry until hot.",
   "Fold in the steak and green onion, top with sesame seeds and divide into 4."],
  cook=25, cuisine="Korean-inspired")

J(MP, 97, "creamy-garlic-pepper-steak", "Creamy Garlic Pepper Steak & Rice", 0, [
    "lean_steak 800 g; cubed", "salt 1.5 tsp", "black_pepper 3 tsp; coarse", "garlic_powder 2 tsp", "olive_oil 2 tsp",
    "garlic 15 g; minced", "milk_1pct 280 g", "light_cream_cheese 165 g", "parmesan 40 g; grated", "spinach 60 g",
    "white_rice_cooked 540 g"],
  ["Season the steak with the salt, plenty of black pepper, garlic powder and oil.",
   "Sear in batches over medium-high heat, 2 to 3 minutes a side. Set aside.",
   "Soften the garlic 1 minute, lower the heat and stir in the milk, cream cheese and Parmesan until smooth. Wilt in the spinach.",
   "Return the steak to the sauce and divide into 4 over the rice."],
  cook=20, cuisine="American")

J(MP, 98, "mexican-chicken-rice", "One-Pan Mexican Chicken & Rice", 0, [
    "chicken_breast 800 g; cubed", mix(TACO, 1.5), "olive_oil 2 tsp", "onion 100 g; chopped", "garlic 10 g; minced",
    "black_beans 100 g; drained", "diced_tomatoes 400 g", "white_rice 210 g ~rice; uncooked", "water 310 g",
    "corn 0; optional", "cilantro 0; to garnish", "lime 0; to serve"],
  ["Season the chicken with 1 serving of taco spice and the oil and brown it in a deep pan, 5 to 6 minutes. Set aside.",
   "Soften the onion and garlic 3 minutes, stir in the rest of the spice, the tomatoes, rice and water, and bring to a boil.",
   "Cover and simmer on low for 15 to 18 minutes until the rice is tender.",
   "Stir in the beans and chicken, warm through, and divide into 4 with cilantro and lime."],
  cook=30, cuisine="Mexican-inspired")

J(MP, 99, "peri-peri-chicken-mac", "Peri Peri Chicken Mac n Cheese", 0, [
    "chicken_breast 400 g; cubed", "chicken_thigh 400 g; cubed", "peri_peri_sauce 100 g; as a marinade", mix(PERI, 1),
    "pasta 240 g ~pasta; macaroni", "onion 100 g; finely chopped", "tomato_paste 50 g", "milk_1pct 300 g",
    "light_cream_cheese 180 g", "light_cheddar 40 g", "peri_peri_sauce 50 g; hot, to drizzle", "parsley 0; to garnish"],
  ["Marinate the chicken in the peri peri marinade and spice mix.",
   "Boil the macaroni until just short of done and drain.",
   "Cook the chicken over medium-high heat for 8 to 10 minutes until charred and cooked through. Set aside.",
   "Soften the onion 3 minutes, stir in the tomato paste for a minute, then the milk and cream cheese until smooth. Melt in the cheddar and fold in the macaroni.",
   "Divide into 4 with the chicken on top and a drizzle of hot peri peri sauce."],
  cook=30, cuisine="Portuguese-inspired")

J(MP, 100, "chicken-shawarma-fries", "Chicken Shawarma & Fries", 0, [
    "chicken_thigh 900 g; thin slices", "tomato_paste 60 g", mix(SHAWARMA, 1.5), "lemon 1 each; juiced", "olive_oil 2 tsp",
    "potato 800 g; cut into fries", "salt 1 tsp", "paprika 1 tsp", "garlic_powder 1 tsp",
    "greek_yogurt 200 g", "light_mayo 75 g", "garlic 10 g; grated", "lemon 0.5 each; juiced",
    "coleslaw_mix 200 g", "parsley 0; to garnish"],
  ["Marinate the chicken with the tomato paste, shawarma spice, lemon juice and oil.",
   "Layer the chicken tightly in a loaf pan and roast at 400°F for 25 minutes, then rest and slice thin.",
   "Season the fries and bake or air fry until golden, about 20 minutes.",
   "Mix the yogurt, mayo, garlic and lemon into a garlic sauce and toss a little with the slaw.",
   "Divide the fries, chicken and slaw into 4 with the sauce on the side."],
  cook=30, cuisine="Middle Eastern", tip=FRIES_TIP)

J(MP, 101, "crispy-sticky-orange-chicken", "Crispy Sticky Orange Chicken & Rice", 0, [
    "chicken_breast 800 g; cubed", "salt 1 tsp", "black_pepper 1 tsp", "garlic_powder 1.5 tsp", "cornstarch 40 g; divided",
    "olive_oil 2 tsp", "orange_juice 350 g", "soy_sauce 50 g", "honey 30 g", "garlic 10 g; minced", "ginger 10 g; grated",
    "white_rice 200 g ~rice", "scallion 0; to garnish", "sesame_seeds 0; to garnish"],
  ["Toss the chicken with the seasoning and most of the cornstarch. Cook the rice.",
   "Pan-fry the chicken in the oil over medium-high heat until crisp, 4 minutes a side. Set aside.",
   "Simmer the orange juice, soy sauce, honey, garlic and ginger 5 minutes and thicken with the rest of the cornstarch in a splash of water.",
   "Toss the chicken in the sauce and divide into 4 with the rice, green onion and sesame seeds."],
  cook=25, cuisine="Chinese-inspired")

J(MP, 102, "creamy-steak-fajita-pasta", "Creamy Steak Fajita Pasta", 0, [
    "lean_steak 700 g; thin strips", mix(FAJITA, 1.5), "olive_oil 2 tsp", "onion 100 g; sliced", "red_pepper 100 g; sliced",
    "green_pepper 100 g; sliced", "garlic 10 g; minced", "milk_1pct 300 g", "light_cream_cheese 150 g", "parmesan 40 g",
    "pasta 243 g ~pasta; penne", "cilantro 0; to garnish"],
  ["Season the steak with 1 serving of fajita spice and the oil. Boil the penne until just short of done.",
   "Sear the steak over high heat, 1 to 2 minutes a side, and set aside.",
   "Cook the onion and peppers 5 minutes, add the garlic and rest of the spice, then stir in the milk, cream cheese and Parmesan until smooth.",
   "Fold in the penne and steak and divide into 4."],
  cook=25, cuisine="Tex-Mex")

J(MP, 103, "sticky-honey-garlic-chicken", "Sticky Honey Garlic Chicken & Rice", 0, [
    "chicken_thigh 800 g; cubed", "salt 1 tsp", "black_pepper 1 tsp", "paprika 1.5 tsp", "garlic_powder 1.5 tsp", "cornstarch 20 g",
    "garlic 20 g; minced", "sriracha 25 g", "soy_sauce 50 g", "honey 45 g", "sesame_oil 2 tsp", "white_rice 200 g ~rice",
    "scallion 0; to garnish", "sesame_seeds 0; to garnish"],
  ["Toss the chicken with the spices and cornstarch. Cook the rice.",
   "Brown the chicken over medium-high heat, 6 to 8 minutes, until golden.",
   "Add the garlic for a minute, then the sriracha, soy sauce and honey and simmer until sticky. Finish with sesame oil.",
   "Divide into 4 with the rice and top with green onion and sesame seeds."],
  cook=20, cuisine="Asian-inspired")

J(MP, 104, "chicken-pad-thai", "Chicken Pad Thai", 0, [
    "chicken_breast 800 g; thin strips", "salt 0.5 tsp", "garlic_powder 1 tsp", "paprika 1 tsp", "olive_oil 2 tsp",
    "tamarind 40 g", "soy_sauce 40 g", "honey 20 g", "fish_sauce 5 g", "sriracha 10 g", "garlic 10 g; minced",
    "egg 3 each", "rice_noodles 150 g ~noodle", "bean_sprouts 80 g", "scallion 40 g; chopped", "peanuts 30 g; crushed",
    "lime 1 each; wedges", "cilantro 0; to garnish"],
  ["Soak or boil the rice noodles as the package says and drain. Whisk the tamarind, soy sauce, honey, fish sauce and sriracha.",
   "Season the chicken and stir-fry in the oil over high heat, 5 to 6 minutes. Set aside.",
   "Scramble the eggs with the garlic, then add the noodles and sauce and toss until coated.",
   "Fold in the chicken, sprouts and green onion, and divide into 4 with peanuts, lime and cilantro."],
  cook=20, cuisine="Thai-inspired")

J(MP, 105, "cheesy-garlic-steak-sweet-potato", "Cheesy Garlic Steak & Sweet Potato", 0, [
    "lean_steak 800 g; cubed", "salt 1.5 tsp", "black_pepper 1.5 tsp", "garlic_powder 2 tsp", "paprika 2 tsp; smoked", "olive_oil 2 tsp",
    "light_butter 20 g", "garlic 15 g; minced", "parsley 2 tbsp; chopped",
    "sweet_potato 800 g; cubed", "salt 1 tsp", "paprika 1 tsp", "cinnamon 0.5 tsp", "olive_oil 2 tsp", "light_cheddar 40 g; grated"],
  ["Toss the sweet potato with salt, paprika, cinnamon and oil and roast or air fry at 400°F for 20 to 25 minutes.",
   "Season the steak and sear in batches over medium-high heat, 2 to 3 minutes a side.",
   "Lower the heat, add the butter, garlic and parsley and toss to coat.",
   "Divide into 4, sprinkle with cheddar and melt under the broiler or in the microwave."],
  cook=30, cuisine="American", tip=FRIES_TIP)

J(MP, 106, "chicken-teriyaki-fried-rice", "Chicken Teriyaki Fried Rice", 0, [
    "chicken_thigh 800 g; cubed", "teriyaki 60 g", "garlic_powder 1 tsp", "black_pepper 1 tsp", "egg 4 each",
    "carrot 100 g; diced", "frozen_peas 40 g", "bean_sprouts 50 g", "white_rice 200 g ~rice; cooked ahead", "oyster_sauce 30 g",
    "soy_sauce 20 g", "scallion 0; to garnish", "sesame_seeds 0; to garnish"],
  ["Marinate the chicken with half the teriyaki, the garlic powder and pepper. Cook the rice ahead and cool it.",
   "Cook the chicken over medium-high heat for 7 to 8 minutes, then glaze with the rest of the teriyaki. Set aside.",
   "Scramble the eggs and set aside. Stir-fry the carrot and peas 3 minutes.",
   "Add the rice, oyster sauce and soy sauce and fry until hot, then fold in the eggs, sprouts and chicken. Divide into 4."],
  cook=25, cuisine="Japanese-inspired")

J(MP, 107, "cheesy-beef-loaded-fries", "Cheesy Beef Loaded Fries", 0, [
    "potato 900 g; cut into fries", mix(TACO, 1), "olive_oil 2 tsp", "beef_95 800 g", mix(TACO, 1.5), "tomato_paste 30 g",
    "light_cheddar 70 g; grated", "greek_yogurt 100 g", "light_mayo 60 g", "hot_sauce 15 g", "garlic_powder 0.5 tsp",
    "scallion 0; to garnish", "jalapeno 0; optional"],
  ["Season the fries with 1 serving of taco spice and oil and bake or air fry at 400°F for about 20 minutes.",
   "Brown the beef 8 minutes, then stir in the tomato paste and the rest of the spice for 3 minutes.",
   "Stir the yogurt, mayo, hot sauce and garlic powder into a sauce.",
   "Divide the fries into 4, top with beef and cheddar, melt, and add the sauce, green onion and jalapeño."],
  cook=30, cuisine="Tex-Mex", tip=FRIES_TIP)

J(MP, 108, "cheesy-bbq-chicken-potatoes", "Cheesy BBQ Chicken & Potatoes", 0, [
    "chicken_breast 800 g; cubed", "salt 1 tsp", "black_pepper 1 tsp", "paprika 2 tsp; smoked", "garlic_powder 1.5 tsp",
    "onion_powder 1.5 tsp", "olive_oil 2 tsp", "bbq_sauce 100 g", "potato 800 g; small cubes", "italian_seasoning 2 tsp",
    "salt 1 tsp", "olive_oil 2 tsp", "mozz_shredded 60 g", "scallion 0; to garnish"],
  ["Toss the potatoes with the herbs, salt and oil and roast or air fry at 400°F for 20 to 22 minutes.",
   "Season the chicken and cook over medium-high heat for 7 to 8 minutes, then stir in the BBQ sauce to glaze.",
   "Divide the potatoes and chicken into 4, top with mozzarella and melt under the broiler or in the microwave."],
  cook=30, cuisine="American", tip=FRIES_TIP)

J(MP, 109, "one-pan-tomato-chicken", "One-Pan Tomato Chicken & Rice", 0, [
    "chicken_breast 800 g; cubed", "salt 1.5 tsp", "black_pepper 1 tsp", "paprika 2 tsp", "garlic_powder 1.5 tsp",
    "italian_seasoning 2 tsp", "olive_oil 2 tsp", "red_onion 100 g; chopped", "garlic 15 g; minced", "diced_tomatoes 800 g",
    "white_rice 200 g ~rice", "basil 0; to garnish", "parmesan 0; optional"],
  ["Season the chicken and brown it in the oil, 5 to 6 minutes. Cook the rice.",
   "Soften the onion and garlic 3 minutes, add the tomatoes and herbs and simmer 10 minutes until thick.",
   "Return the chicken to the sauce for 5 minutes and divide into 4 with the rice and fresh basil."],
  cook=30, cuisine="Italian-inspired")

J(MP, 110, "meal-prep-beef-chilli", "Meal Prep Beef Chili", 0, [
    "beef_95 1000 g", "onion 150 g; chopped", "garlic 20 g; minced", mix(TACO, 2), "tomato_paste 200 g", "diced_tomatoes 600 g",
    "jalapeno 100 g; chopped", "chipotle_adobo 100 g", "beef_broth 350 g", "kidney_beans 300 g; drained",
    "light_cheddar 50 g", "white_rice 250 g ~rice", "cilantro 0; to garnish"],
  ["Brown the beef in a large pot, 8 to 10 minutes. Add the onion, garlic and jalapeños for 4 minutes.",
   "Stir in the spices and tomato paste for 2 minutes, then the tomatoes, chipotle and broth.",
   "Simmer 30 minutes, add the beans and cook 10 minutes more. Cook the rice.",
   "Divide into 5 with the rice and top with cheddar and cilantro."],
  servings=5, cook=50, cuisine="Tex-Mex", fridge=4)

# ---- "Batch Cooking Your Proteins" section: one big tray of protein (and its sauce) to pair with rice, wraps or salad all week.
BATCH = "Batch-cook protein for the week: pair it with rice, potatoes, wraps or salad."
BATCH_TIP = "Store the meat whole with its pan juices and slice it only when serving, so it stays juicy."


def B(k, id, name, ings, steps, servings=6, **kw):
    J(MP, f"{k} in Batch Cooking Your Proteins", id, name, 0, ings, steps, servings=servings, prep=10,
      desc=BATCH, tip=kw.pop("tip", BATCH_TIP), fridge=4, **kw)


SHEET = "Spread on a lined sheet pan in one layer and bake or air fry at 400°F for {t} minutes, until cooked through and lightly charred."
REST = "Rest 5 minutes and store with the pan juices."

B(1, "batch-korean-bbq-chicken", "Korean BBQ Chicken (Batch Protein)", [
    "chicken_thigh 1200 g; boneless, trimmed", "black_pepper 2 tsp", "garlic 30 g; paste", "ginger 30 g; paste", "gochujang 50 g",
    "sriracha 40 g", "soy_sauce 30 g; light", "sesame_seeds 3 tbsp",
    "light_mayo 80 g", "plain_yogurt 100 g", "gochujang 15 g", "rice_vinegar 2 tsp", "honey 20 g"],
  ["Toss the chicken with the pepper, garlic, ginger, gochujang, sriracha, soy sauce and sesame seeds. Marinate at least an hour.",
   SHEET.format(t="16 to 18"), REST,
   "Stir the mayo, yogurt, gochujang, vinegar and honey into a spicy sauce for serving."],
  cook=18, cuisine="Korean-inspired", servings=7)

B(2, "batch-bang-bang-chicken", "Bang Bang Chicken (Batch Protein)", [
    "chicken_thigh 1000 g; cubed", "salt 1.5 tsp", "black_pepper 2 tsp", "garlic_powder 2.5 tsp", "onion_powder 2.5 tsp",
    "paprika 2 tsp; smoked", "ginger_ground 2 tsp", "olive_oil 3 tsp",
    "light_mayo 100 g", "ff_yogurt 60 g", "sweet_chili_sauce 50 g; reduced sugar", "sriracha 50 g", "rice_vinegar 20 g", "parsley 1 tbsp; chopped"],
  ["Season the chicken with the spices and oil.",
   "Stir the mayo, yogurt, sweet chili sauce, sriracha, vinegar and parsley into the bang bang sauce and brush a little over the chicken.",
   SHEET.format(t="22 to 25"), "Keep the rest of the sauce for serving."],
  cook=25, cuisine="Asian-inspired")

B(3, "batch-garlic-herb-cajun-chicken", "Garlic Herb Cajun Chicken (Batch Protein)", [
    "chicken_thigh 1000 g", "salt 2 tsp", "italian_seasoning 3 tsp", "red_pepper_flakes 1.5 tsp", "parsley_dried 2 tsp",
    "garlic_powder 3 tsp", "onion_powder 3 tsp", "paprika 3 tsp", "olive_oil 3 tsp"],
  ["Toss the chicken with all the seasoning and the oil.", SHEET.format(t="22 to 25"), REST],
  cook=25, cuisine="Cajun-inspired")

B(4, "batch-tandoori-chicken", "Tandoori Chicken (Batch Protein)", [
    "chicken_thigh 1100 g; trimmed", "garam_masala 2 tsp; tandoori masala", "black_pepper 1 tsp", "paprika 2 tsp; smoked",
    "garlic_powder 2 tsp", "cumin 1.5 tsp", "coriander_ground 1.5 tsp", "olive_oil 4 tsp", "ff_yogurt 80 g", "lemon 0.75 each; juiced"],
  ["Mix the chicken with the spices, oil, yogurt and lemon juice and marinate at least an hour.", SHEET.format(t="20 to 25"), REST],
  cook=25, cuisine="Indian", notes="Tandoori masala is counted as garam masala.", servings=7)

B(5, "batch-honey-chipotle-chicken", "Honey Chipotle Pineapple Chicken (Batch Protein)", [
    "chicken_thigh 1000 g", "salt 1.5 tsp", "oregano 1.5 tsp", "garlic_powder 1.5 tsp", "paprika 1.5 tsp; smoked", "cumin 1.5 tsp",
    "chipotle_adobo 70 g", "honey 50 g", "lime 0.75 each; juiced", "pineapple 200 g; chunks",
    "plain_yogurt 100 g; low-fat", "light_mayo 50 g", "chipotle_adobo 25 g", "pineapple 50 g", "salt 0.5 tsp", "garlic_powder 0.5 tsp",
    "onion_powder 0.5 tsp", "lime 0; a squeeze"],
  ["Toss the chicken and pineapple with the spices, chipotle, honey and lime juice.", SHEET.format(t="20 to 23"), REST,
   "Blend the yogurt, mayo, chipotle, pineapple, spices and lime into a sauce."],
  cook=23, cuisine="Mexican-inspired")

B(6, "batch-chicken-shawarma", "Chicken Shawarma (Batch Protein)", [
    "chicken_thigh 1000 g", "garlic 30 g; minced", "salt 2 tsp", "black_pepper 2 tsp", "paprika 2 tsp; smoked", "onion_powder 2 tsp",
    "cumin 1.5 tsp", "cinnamon 1.5 tsp", "sumac 1.5 tsp", "tomato_paste 80 g", "olive_oil 3 tsp", "lemon 0.75 each; juiced",
    "ff_yogurt 150 g", "light_mayo 75 g", "honey 25 g", "salt 0.5 tsp", "black_pepper 0.5 tsp", "garlic_powder 1 tsp", "pickles 25 g; the juice, to thin"],
  ["Mix the chicken with the garlic, spices, tomato paste, oil and lemon juice.", SHEET.format(t="20 to 23"), REST,
   "Whisk the yogurt, mayo, honey, seasoning and pickle juice into a garlic white sauce."],
  cook=23, cuisine="Middle Eastern")

B(7, "batch-orange-chicken", "Orange Chicken (Batch Protein)", [
    "chicken_thigh 1000 g; cubed", "black_pepper 1.5 tsp", "garlic 20 g; minced", "ginger 20 g; paste", "red_pepper_flakes 2 tsp",
    "honey 30 g", "sriracha 30 g", "orange_juice 100 g; fresh", "soy_sauce 25 g; dark"],
  ["Toss the chicken with everything else, including a teaspoon or two of orange zest.", SHEET.format(t="19 to 22"), REST],
  cook=22, cuisine="Chinese-inspired")

B(8, "batch-orange-pepper-chicken", "Orange Pepper Chicken (Batch Protein)", [
    "chicken_thigh 1100 g; trimmed", "salt 1 tsp", "black_pepper 2.5 tsp", "garlic_powder 2.5 tsp", "honey 30 g", "sriracha 25 g",
    "orange_juice 80 g; juice and zest of 1 large orange", "soy_sauce 25 g; light"],
  ["Mix the chicken with the seasoning, honey, sriracha, orange juice and zest, and soy sauce.", SHEET.format(t="25 to 27"), REST],
  cook=27, cuisine="Asian-inspired", servings=7)

B(9, "batch-chipotle-beef", "Juicy Chipotle Beef (Batch Protein)", [
    "beef_95 1000 g", "light_butter 20 g", "salt 2 tsp", "garlic_powder 2.5 tsp", "onion_powder 2.5 tsp", "paprika 2.5 tsp",
    "parsley_dried 2 tsp", "cumin 2 tsp", "chipotle_adobo 80 g", "honey 20 g",
    "greek_yogurt 250 g; low-fat", "light_mayo 100 g", "chipotle_adobo 80 g", "honey 25 g", "lime 0.5 each; juiced",
    "salt 0.5 tsp", "garlic_powder 0.5 tsp", "paprika 0.5 tsp"],
  ["Brown the beef in the butter over medium-high heat for 8 to 10 minutes.",
   "Lower the heat, stir in the spices, chipotle and honey with a splash of water, and cook 3 to 4 minutes until juicy.",
   "Blend the yogurt, mayo, chipotle, honey, lime and seasoning into a creamy chipotle sauce."],
  cook=15, cuisine="Mexican-inspired", tip="Store the sauce separately.")

B(10, "batch-taco-beef", "Cheesy Taco Beef (Batch Protein)", [
    "beef_95 1000 g", "butter 25 g", "tomato_paste 50 g", mix(TACO, 2), "mozz_shredded 60 g",
    "greek_yogurt 125 g; nonfat", "light_mayo 100 g", "chipotle_adobo 62 g", "hot_sauce 25 g; buffalo", "honey 25 g",
    "salt 1 tsp", "paprika 1 tsp", "garlic_powder 1 tsp"],
  ["Brown the beef in the butter for 8 to 10 minutes, then stir in the tomato paste and taco spice for 3 to 4 minutes.",
   "Top with mozzarella and let it melt.",
   "Blend the yogurt, mayo, chipotle, hot sauce, honey and seasoning into a spicy sauce."],
  cook=15, cuisine="Tex-Mex", tip="Store the sauce separately.")

B(11, "batch-chilli-lime-chicken", "Chili Lime Chicken with Green Sauce (Batch Protein)", [
    "chicken_thigh 1000 g; trimmed", "salt 1 tsp", "black_pepper 1.5 tsp", "garlic 30 g; minced", "red_pepper_flakes 1.5 tsp",
    "paprika 2 tsp; smoked", "honey 20 g", "lime 1 each; zest and juice", "soy_sauce 20 g; light",
    "greek_yogurt 150 g", "light_mayo 50 g", "honey 10 g", "jalapeno 15 g; 1 green chile, seeded", "cilantro 20 g; a large handful"],
  ["Mix the chicken with the seasoning, garlic, honey, lime zest and juice, and soy sauce.", SHEET.format(t="20 to 22"), REST,
   "Blend the yogurt, mayo, honey, chile and cilantro with a pinch of salt and pepper into a green sauce."],
  cook=22, cuisine="Mexican-inspired")

B(12, "batch-honey-chilli-crisp-chicken", "Honey Chili Crisp Chicken (Batch Protein)", [
    "chicken_thigh 1000 g; trimmed", "salt 1.5 tsp", "black_pepper 1.5 tsp", "garlic_powder 2 tsp", "paprika 2 tsp",
    "chili_crisp 35 g; drained, mostly the crisp", "honey 35 g"],
  ["Toss the chicken with the seasoning, chili crisp and honey.",
   "Spread on a lined sheet pan and bake or air fry at 385°F for 16 to 18 minutes, until golden and lightly charred.", REST],
  cook=18, cuisine="Chinese-inspired")

B(13, "batch-korean-ground-beef", "Korean Ground Beef (Batch Protein)", [
    "beef_95 1000 g", "sesame_seeds 4 tbsp", "scallion 100 g; chopped",
    "soy_sauce 125 g; light and dark", "honey 35 g", "garlic 25 g; minced", "gochujang 40 g",
    "ff_yogurt 150 g", "light_mayo 80 g", "gochujang 35 g", "garlic_powder 1 tsp", "rice_vinegar 4 tsp"],
  ["Whisk the soy sauces, honey, garlic and gochujang into a marinade.",
   "Brown the beef over medium-high heat for 6 to 8 minutes.",
   "Lower the heat, add half the marinade, the green onion and sesame seeds, and cook 4 to 5 minutes until sticky. Add the rest as you like.",
   "Mix the yogurt, mayo, gochujang, garlic powder and vinegar into a spicy sauce."],
  cook=15, cuisine="Korean-inspired", tip="Store the sauce separately.")

B(14, "batch-garlic-herb-chicken", "Garlic Herb Chicken (Batch Protein)", [
    "chicken_thigh 1100 g", "garlic 40 g; minced", "salt 2.5 tsp", "black_pepper 2.5 tsp", "italian_seasoning 4 tsp",
    "parsley_dried 2.5 tsp", "paprika 3 tsp", "red_pepper_flakes 1.5 tsp", "olive_oil 4 tsp", "light_butter 30 g"],
  ["Toss the chicken with the garlic, seasoning and oil.",
   "Cook in the butter over medium heat, 5 to 6 minutes a side, in batches, until deep golden and cooked through.",
   "Rest and store whole with the buttery pan juices."],
  cook=25, cuisine="Mediterranean-inspired", servings=7)

B(15, "batch-garlic-teriyaki-beef", "Garlic Teriyaki Beef with Yum Yum Sauce (Batch Protein)", [
    "beef_95 1000 g", "light_butter 30 g", "soy_sauce 80 g; light and dark", "honey 40 g; or maple syrup", "rice_vinegar 30 g",
    "garlic 35 g; minced", "scallion 100 g; chopped", "sesame_seeds 2.5 tbsp",
    "ff_yogurt 100 g", "light_mayo 100 g", "ketchup 50 g; reduced sugar", "sriracha 50 g", "garlic_powder 1.5 tsp", "milk_1pct 0; a splash"],
  ["Mix the soy sauces, honey, vinegar and garlic into a teriyaki sauce.",
   "Brown the beef in the butter over medium-high heat for 6 to 8 minutes.",
   "Lower the heat, add the sauce, green onion and sesame seeds and cook 4 to 5 minutes until sticky.",
   "Whisk the yogurt, mayo, ketchup, sriracha and garlic powder into a yum yum sauce, thinning with milk."],
  cook=15, cuisine="Japanese-inspired", tip="Store the sauce separately.")

B(16, "batch-nacho-jalapeno-beef", "Jalapeño Beef with Nacho Cheese Sauce (Batch Protein)", [
    "beef_95 1000 g", "light_butter 30 g", "tomato_paste 40 g", mix(TACO, 2), "jalapeno 50 g; pickled, chopped",
    "light_evap_milk 200 g", "american_cheese 120 g; 6 slices", "light_cheddar 80 g"],
  ["Brown the beef in the butter over medium-high heat for 5 to 7 minutes.",
   "Stir in the taco spice, tomato paste, jalapeños and a splash of their juice for 2 minutes.",
   "In the same pan on low, melt the evaporated milk, American cheese and cheddar into a nacho sauce, thinning with jalapeño juice."],
  cook=15, cuisine="Tex-Mex", notes="The book adds about 90 g of jalapeño juice; it's left out of the calories.", tip="Store the cheese sauce separately and reheat it gently.")

B(17, "batch-beef-shawarma", "Beef Shawarma (Batch Protein)", [
    "sirloin 1000 g; sliced very thin", mix(SHAWARMA, 2.5), "olive_oil 4 tsp", "lemon 1 each; juiced", "light_butter 30 g",
    "red_onion 250 g; thinly sliced", "parsley 2.5 tbsp; chopped", "sumac 1.5 tbsp", "lemon 1 each; juiced"],
  ["Marinate the beef with the shawarma spice, oil and lemon juice.",
   "Mix the onion, parsley, sumac and lemon juice into a topping.",
   "Sear the beef in some butter over high heat 1 to 2 minutes, then lower the heat, add the rest of the butter and cook through.",
   "Store the beef and onion topping separately."],
  cook=12, cuisine="Middle Eastern")

# ---------------------------------------------------------------- Jalal's Cookbook (n = book page)
WRAP_TIP = "Store the chicken and the sauce separately and build the wraps fresh."
GREEN = ["greek_yogurt 200 g; nonfat", "light_mayo 60 g", "garlic 4 clove", "cilantro 0.5 cup", "salt 0.5 tsp", "black_pepper 0.5 tsp", "lemon 0.25 each; juiced"]

J(JC, 6, "jc-spicy-chicken-wraps", "Spicy Chicken Wraps", 347, [
    "chicken_breast 600 g; strips", "garlic 4 clove; minced", "oregano 1 tbsp", "paprika 1 tbsp", "onion_powder 1 tsp", "red_pepper_flakes 1 tsp",
    "salt 1 tsp", "black_pepper 1 tsp", "lemon 1 each; juiced", "low_carb_tortilla 4 each", "iceberg 1 cup; shredded", "red_onion 0.5 each; chopped",
    "tomato 1 each; chopped", "ff_yogurt 100 g", "sriracha 20 g", "garlic 1 clove; minced", "parsley 1 tbsp", "salt 0.5 tsp", "lemon 0; a squeeze"],
  ["Toss the chicken strips with the garlic, spices and lemon juice.",
   "Cook in a lightly oiled pan over medium heat, 3 to 4 minutes a side.",
   "Stir the yogurt, sriracha, garlic, parsley, salt and a squeeze of lemon into a spicy sauce.",
   "Fill each wrap with lettuce, chicken, onion, tomato and sauce, and toast in a dry pan if you like."],
  servings=4, cook=10, cuisine="Mediterranean-inspired", tip=WRAP_TIP)

J(JC, 7, "jc-honey-bbq-chicken-mac", "Honey BBQ Chicken Mac & Cheese", 511, [
    "chicken_breast 700 g; cubed", "garlic 4 clove; minced", "black_pepper 1 tsp", "paprika 2 tsp", "salt 1 tsp", "olive_oil 2 tsp",
    "honey 30 g", "bbq_sauce 40 g; reduced sugar", "pasta 225 g ~pasta; macaroni", "skim_milk 250 ml", "hot_sauce 60 g; buffalo",
    "light_cream_cheese 120 g", "light_cheddar 40 g", "parsley 0; to garnish"],
  ["Toss the chicken with the garlic, pepper, paprika, salt and oil. Boil the macaroni and drain.",
   "Cook the chicken over medium-high heat, 3 to 4 minutes a side, until charred. Turn off the heat, add the honey and BBQ sauce and toss.",
   "In the same pan on low, whisk the milk, hot sauce, cream cheese and cheddar until smooth and thick.",
   "Fold in the macaroni and divide into 4 with the chicken."],
  cook=25, cuisine="American")

J(JC, 8, "jc-peri-peri-chicken-pasta", "Peri Peri Chicken Pasta", 463, [
    "chicken_breast 700 g; thin fillets", "oregano 1 tbsp", "paprika 1 tbsp", "garlic_powder 1 tbsp", "red_pepper_flakes 1 tsp", "salt 1 tsp",
    "black_pepper 1 tsp", "olive_oil 2 tsp", "pasta 225 g ~pasta; penne", "onion 1 each; chopped", "red_pepper 1 each; chopped",
    "tomato_paste 100 g", "skim_milk 200 ml", "light_cream_cheese 100 g", "peri_peri_sauce 65 g", "parsley 0; to garnish"],
  ["Season the chicken fillets on both sides with the spices and oil. Boil the penne, saving 100 ml of the water.",
   "Cook the chicken over medium heat, about 5 minutes a side, and slice.",
   "Soften the onion and pepper 2 minutes, then on low heat whisk in the tomato paste, milk, cream cheese, pasta water and peri peri sauce.",
   "Fold in the penne and divide into 4 with the chicken on top."],
  cook=25, cuisine="Portuguese-inspired")

J(JC, 9, "jc-chicken-fajita-rice", "One-Pan Chicken Fajita Rice", 408, [
    "chicken_breast 600 g; 4 thin fillets", "oregano 1 tbsp", "garlic_powder 1 tbsp", "cumin 2 tsp", "paprika 1 tbsp; smoked", "salt 1 tsp",
    "black_pepper 1 tsp", "olive_oil 2 tsp", "white_rice 230 g ~rice; basmati", "water 420 g",
    "salt 1 tsp", "paprika 1 tsp", "cumin 1 tsp", "garlic_powder 1 tsp", "turmeric 1 tsp",
    "red_onion 0.5 each; sliced", "onion 0.5 each; sliced", "red_pepper 0.5 each; sliced", "green_pepper 0.5 each; sliced", GREEN],
  ["Season the chicken fillets on both sides with the spices and oil. Blend the green sauce ingredients until smooth.",
   "Cook the chicken over medium heat, 3 to 4 minutes a side, and set aside.",
   "Soften the onions and peppers 3 to 4 minutes, add the rinsed rice and spices and toast 2 minutes.",
   "Add the water, bring to a bubble, cover and simmer 8 to 10 minutes. Serve with the sliced chicken and green sauce, in 4 portions."],
  cook=30, cuisine="Tex-Mex", tip=SAUCE_TIP)

J(JC, 10, "jc-korean-fried-chicken-burgers", "Korean Fried Chicken Burgers", 569, [
    "chicken_breast 600 g; 4 flattened pieces", "salt 1 tsp", "paprika 1 tsp", "garlic_powder 1 tsp", "chili_powder 1 tsp",
    "egg 1 each", "cornflakes 120 g; crushed", "bun 4 each", "sesame_seeds 0; to garnish",
    "red_cabbage 1 cup; shredded", "carrot 1 cup; grated", "light_mayo 20 g", "cucumber 0.5 each; thinly sliced", "rice_vinegar 1 tbsp",
    "soy_sauce 2 tbsp", "soy_sauce 35 g; for the glaze", "gochujang 1.5 tbsp", "honey 20 g"],
  ["Pound the chicken to an even thickness, halve it and season both sides.",
   "Dip in beaten egg, coat in the cornflakes, spray with oil and bake at 400°F for 20 minutes.",
   "Toss the cabbage and carrot with the mayo and pepper, and the cucumber with the vinegar, soy sauce, pepper flakes and garlic powder.",
   "Simmer the soy sauce, gochujang and honey 1 to 2 minutes into a glaze and brush it over the chicken.",
   "Build the burgers in toasted buns with slaw, pickled cucumber, chicken and sesame seeds."],
  servings=4, cook=25, cuisine="Korean-inspired", fridge=3, freezes=False, tip="Store the chicken, slaw and buns separately and reheat the chicken in an air fryer.")

J(JC, 11, "jc-chicken-chow-mein", "Chicken Chow Mein (Jalal's Cookbook)", 455, [
    "chicken_breast 700 g; thin strips", "paprika 2 tsp", "black_pepper 1 tsp", "garlic_powder 2 tsp", "soy_sauce 20 ml", "sesame_oil 2 tsp",
    "egg_noodles 220 g ~noodle", "garlic 1 tbsp; minced", "red_onion 1 each; sliced", "red_pepper 1 each; sliced", "scallion 1 cup; chopped",
    "bean_sprouts 1 cup", "soy_sauce 50 ml", "oyster_sauce 55 g", "rice_vinegar 10 g", "sesame_seeds 0; to garnish"],
  ["Marinate the chicken with the paprika, pepper, garlic powder, soy sauce and sesame oil.",
   "Boil the noodles 4 to 5 minutes and drain. Cook the chicken 6 to 8 minutes until golden and set aside.",
   "Stir-fry the onion, pepper and green onion 5 minutes, then add the garlic, soy sauce, oyster sauce, vinegar and noodles.",
   "Toss in the chicken and bean sprouts and divide into 4."],
  cook=20, cuisine="Chinese-inspired")

J(JC, 12, "jc-high-protein-creamy-chicken", "High Protein Creamy Chicken", 507, [
    "chicken_breast 300 g; cubed", "olive_oil 1 tsp", "paprika 1 tbsp", "garlic_powder 1 tsp", "basil_dried 1 tbsp", "red_pepper_flakes 0.5 tsp",
    "salt 1 tsp", "skim_milk 120 ml", "light_cream_cheese 90 g", "parmesan 15 g", "garlic_powder 1 tsp", "basil_dried 1 tsp",
    "spinach 1 cup", "white_rice_cooked 280 g"],
  ["Toss the chicken with the oil and spices.", "Blend the milk, cream cheese, Parmesan, garlic powder and basil until smooth.",
   "Cook the chicken 4 minutes, flip, lower the heat and pour in the sauce. Add the spinach, cover and simmer 8 to 10 minutes.",
   "Serve over the rice."],
  servings=2, cook=15, cuisine="Italian-inspired")

J(JC, 13, "jc-crispy-sticky-orange-chicken", "Crispy & Sticky Orange Chicken (Jalal's Cookbook)", 455, [
    "chicken_breast 300 g; cubed", "salt 1 tsp", "black_pepper 1 tsp", "garlic_powder 1 tsp", "paprika 1 tsp", "cornstarch 25 g", "baking_powder 1 tsp",
    "orange_juice 170 g", "soy_sauce 25 ml", "honey 15 g", "cornstarch 5 g", "water 45 g", "red_pepper_flakes 0.5 tsp", "garlic 3 clove; chopped",
    "ginger 1 tbsp; chopped", "white_rice_cooked 240 g", "sesame_seeds 0; to garnish", "scallion 0; to garnish"],
  ["Season the chicken and coat with the cornstarch and baking powder.",
   "Pan-fry over high heat in a little oil, 3 to 4 minutes a side, until crisp.",
   "Cook the garlic, ginger and pepper flakes 1 minute, add the orange juice, soy sauce and honey and reduce 3 to 4 minutes, then thicken with the cornstarch and water.",
   "Toss the chicken in the sauce and serve over rice with sesame seeds and green onion."],
  servings=2, cook=20, cuisine="Chinese-inspired")

J(JC, 14, "jc-high-protein-alfredo", "High Protein Alfredo Pasta", 542, [
    "chicken_breast 300 g; cutlets", "garlic_powder 1 tbsp", "italian_seasoning 1 tbsp", "paprika 1 tbsp", "onion_powder 1 tsp", "salt 1 tsp",
    "black_pepper 1 tsp", "olive_oil 1.5 tsp", "pasta 120 g ~pasta", "garlic 4 clove; minced", "onion 1 each; chopped", "milk_1pct 200 ml",
    "light_cream_cheese 100 g", "parmesan 20 g", "italian_seasoning 1 tsp", "parsley 0; to garnish"],
  ["Boil the pasta 8 minutes, saving ½ cup of the water. Season the chicken cutlets.",
   "Blend the milk, cream cheese, Parmesan, herbs and pasta water into a sauce.",
   "Cook the chicken 5 minutes a side and slice.",
   "Soften the onion and garlic, add the sauce and bring to a bubble, then add the pasta and chicken and simmer 3 to 5 minutes."],
  servings=2, cook=25, cuisine="Italian-American")

J(JC, 15, "jc-creamy-chicken-mac", "Creamy Spicy Chicken Mac and Cheese", 498, [
    "chicken_breast 500 g; cubed", "olive_oil 2 tsp", "salt 1 tsp", "black_pepper 1 tsp", "paprika 1 tsp", "oregano 1 tsp", "garlic_powder 1 tsp",
    "milk_1pct 200 ml", "light_cream_cheese 120 g", "light_cheddar 40 g", "hot_sauce 3 tbsp", "pasta 170 g ~pasta; macaroni", "parsley 0; to garnish"],
  ["Toss the chicken with the oil and spices. Boil the macaroni 8 to 10 minutes and drain.",
   "Cook the chicken 6 to 8 minutes and set aside.",
   "In the same pan on low, stir the milk, cream cheese, cheddar and hot sauce until smooth and thick.",
   "Fold in the macaroni and chicken and divide into 4."],
  cook=20, cuisine="American")

J(JC, 16, "jc-crispy-orange-chicken-sandwich", "Crispy Orange Chicken Sandwich", 511, [
    "chicken_breast 700 g; 4 flattened fillets", "salt 1 tsp", "paprika 2 tsp", "garlic_powder 2 tsp", "onion_powder 2 tsp", "cornflakes 80 g; crushed",
    "egg 1.5 each", "bun 4 each", "orange_juice 200 g", "soy_sauce 35 ml; light and dark", "honey 25 g", "sriracha 15 g", "cornstarch 5 g",
    "cabbage 1.5 cup; thinly sliced", "red_onion 0.5 each; sliced", "carrot 0.5 cup; grated", "scallion 2 each", "soy_sauce 18 ml", "rice_vinegar 12 ml"],
  ["Pound the chicken even, cut into 4 burger-size fillets and season.",
   "Dip in beaten egg, coat in seasoned crushed cornflakes, spray with oil and bake at 400°F for 20 minutes (or air fry 12 to 14).",
   "Boil the orange juice, soy sauce, honey and sriracha 5 minutes and thicken with the cornstarch in 40 ml water.",
   "Toss the cabbage, onion, carrot and green onion with the soy sauce and vinegar.",
   "Brush the chicken with the glaze and build in buns with the slaw."],
  servings=4, cook=25, cuisine="Asian-inspired", fridge=3, freezes=False, tip="Store the chicken, slaw and buns separately.")

J(JC, 17, "jc-honey-garlic-chicken-noodles", "Honey Garlic Chicken Noodles", 477, [
    "chicken_thigh 800 g", "garlic 4 clove; minced", "paprika 1 tbsp", "black_pepper 1 tbsp", "soy_sauce 20 ml", "honey 15 g", "sriracha 15 g",
    "egg_noodles 250 g ~noodle", "cornstarch 7 g", "soy_sauce 70 ml", "sesame_oil 10 g", "honey 10 g", "sriracha 10 g", "water 20 g",
    "sesame_seeds 0; to garnish", "scallion 0; to garnish"],
  ["Marinate the chicken with the garlic, paprika, pepper, soy sauce, honey and sriracha, ideally overnight.",
   "Simmer the noodles 4 to 6 minutes and drain.",
   "Cook the chicken over medium-low heat, 4 to 5 minutes a side, and rest.",
   "Mix the sauce ingredients, toss with the warm noodles, and divide into 4 with the sliced chicken on top."],
  cook=25, cuisine="Asian-inspired")

J(JC, 18, "jc-butter-chicken-pasta", "Butter Chicken Pasta", 422, [
    "chicken_breast 600 g; cubed", "garlic_powder 1 tsp", "paprika 1 tsp", "chili_powder 1 tsp", "turmeric 1 tsp", "garam_masala 1 tsp",
    "lemon 0.5 each; juiced", "ff_yogurt 90 g", "light_butter 20 g", "onion 1 each; sliced", "diced_tomatoes 400 g", "cashews 20 g",
    mix(BUTTER_CHICKEN, 1), "ff_yogurt 100 g", "pasta 200 g ~pasta; penne", "cilantro 0; to garnish"],
  ["Marinate the chicken with the spices, lemon juice and yogurt for 30 minutes.",
   "Soften the onion in the butter 3 minutes, add the tomatoes, seasoning and cashews and cook 5 minutes, then stir in the yogurt. Cool and blend smooth.",
   "Boil the penne. Cook the chicken 4 minutes a side.",
   "Add the sauce and pasta to the chicken, toss with a splash of pasta water and divide into 4."],
  cook=30, cuisine="Indian-inspired")

J(JC, 19, "jc-halal-cart-chicken-rice", "Halal Cart Chicken & Rice", 430, [
    "chicken_breast 700 g; cubed", "oregano 1 tbsp", "cumin 1 tbsp", "paprika 1 tbsp", "chili_powder 1 tsp", "garlic_powder 1 tbsp", "salt 1 tsp",
    "olive_oil 1 tsp", "lemon 0.5 each; juiced", "iceberg 2 cup; shredded", "tomato 1 each; chopped",
    "greek_yogurt 150 g; nonfat", "light_mayo 50 g", "garlic 2 clove; minced", "cilantro 2 tbsp", "cumin 0.5 tsp", "salt 0.5 tsp", "lemon 0.5 each; juiced",
    "white_rice 207 g ~rice; basmati", "turmeric 1 tsp", "cumin 1 tsp", "paprika 1 tsp", "garlic_powder 1 tsp", "salt 1 tsp"],
  ["Toss the chicken with the spices, oil and lemon juice.",
   "Cook the rinsed rice with the spices and water, covered, 8 to 10 minutes on low.",
   "Sear the chicken over medium-high heat, 3 to 4 minutes a side, without crowding the pan.",
   "Stir the yogurt, mayo, garlic, cilantro, cumin, salt, pepper and lemon into a white sauce. Divide into 4 with the lettuce and tomato."],
  cook=25, cuisine="Middle Eastern", tip="Keep the sauce and lettuce separate and reheat only the rice and chicken.")

J(JC, 20, "jc-burrito-bowl-meal-prep", "Burrito Bowl Meal Prep", 508, [
    "chicken_breast 600 g; cubed", "oregano 1 tsp", "cumin 1 tsp", "paprika 1 tsp", "garlic_powder 1 tsp", "red_pepper_flakes 0.5 tsp", "salt 1 tsp",
    "black_pepper 1 tsp", "lime 1 each; juiced", "avocado 80 g", "greek_yogurt 120 g; nonfat", "cilantro 0.5 cup", "garlic_powder 0.5 tsp", "lime 0.5 each; juiced",
    "white_rice 208 g ~rice; basmati", "salt 1 tsp", "garlic_powder 1 tsp", "cumin 1 tsp", "paprika 1 tsp", "tomato_paste 50 g",
    "iceberg 2 cup; shredded", "corn 160 g", "black_beans 160 g", "red_onion 0.5 each; sliced", "red_pepper 0.5 each; sliced", "green_pepper 0.5 each; sliced"],
  ["Toss the chicken with the spices and lime juice.", "Blend the avocado, yogurt, cilantro, garlic powder, salt, pepper and lime into a green sauce.",
   "Cook the rice with twice its volume of water, the spices and tomato paste until fluffy.",
   "Sear the chicken 3 minutes a side, then soften the onion and peppers 5 minutes.",
   "Divide the rice, chicken, veg, corn, beans and lettuce into 4 with the sauce on the side."],
  cook=30, cuisine="Tex-Mex", tip="Keep the sauce and lettuce separate.")

J(JC, 21, "jc-cheesy-chicken-tacos", "High Protein Cheesy Chicken Tacos", 230, [
    "chicken_breast 600 g; butterflied", "oregano 2 tsp", "garlic_powder 2 tsp", "paprika 2 tsp", "onion_powder 2 tsp", "red_pepper_flakes 1 tsp",
    "salt 1 tsp", "black_pepper 1 tsp", "olive_oil 1.5 tsp", "red_pepper 0.5 each; chopped", "green_pepper 0.5 each; chopped", "red_onion 1 each; chopped",
    "diced_tomatoes 400 g", "water 60 g", "corn_tortilla 8 each", "mozz_shredded 80 g", "cilantro 0; to garnish", "lime 0; to serve"],
  ["Season the chicken generously and cook 3 to 4 minutes a side, then shred with two forks.",
   "Soften the onion and peppers with half as much seasoning for 5 minutes, add the tomatoes, water and chicken and simmer 3 to 4 minutes.",
   "Dip each tortilla in the juices, fill with chicken and mozzarella, fold and toast 1 to 2 minutes a side."],
  meals=("lunch", "dinner"), servings=8, cook=25, cuisine="Mexican-inspired", notes="Each serving is one taco.")

J(JC, 22, "jc-chicken-fajita-wraps", "Chicken Fajita Wraps", 384, [
    "chicken_breast 600 g; strips", "paprika 1 tsp", "parsley_dried 1 tsp", "cumin 1 tsp", "garlic_powder 1 tsp", "chili_powder 1 tsp", "salt 1 tsp",
    "black_pepper 1 tsp", "lime 1 each; juiced", "red_pepper 1 each; sliced", "onion 1 each; sliced", "low_carb_tortilla 4 each",
    "avocado 100 g", "ff_yogurt 175 g", "cilantro 0.5 cup", "lime 0.5 each; juiced"],
  ["Toss the chicken with the spices and lime juice and cook 6 to 8 minutes.",
   "Soften the peppers and onion with the same seasoning for 5 minutes.",
   "Blend the avocado, yogurt, cilantro, salt, pepper, garlic powder and lime into a sauce.",
   "Fill the wraps with the veg, chicken and sauce, and toast if you like."],
  servings=4, cook=15, cuisine="Tex-Mex", tip=WRAP_TIP)

J(JC, 23, "jc-lemon-pepper-chicken-wraps", "Lemon Pepper Chicken Wraps", 409, [
    "chicken_thigh 540 g; bite-size pieces", "garlic 3 clove; minced", "oregano 2 tsp", "paprika 2 tsp", "salt 1 tsp", "black_pepper 1 tsp",
    "lemon 0.5 each; juiced", "pita 3 each; Lebanese flatbread", "iceberg 1.5 cup; shredded", "red_onion 0.5 each; sliced", "tomato 1 each; diced",
    "light_mayo 55 g", "sriracha 18 g", "salt 0.5 tsp", "black_pepper 0.5 tsp", "paprika 0.5 tsp", "lemon 1 each; juiced"],
  ["Marinate the chicken with the garlic, spices and lemon juice.",
   "Thread onto soaked skewers and bake at 400°F for 30 minutes (or air fry 18).",
   "Whisk the mayo, sriracha, salt, pepper, paprika and lemon juice into a lemon pepper sauce.",
   "Fill the flatbreads with lettuce, onion, tomato, chicken and sauce."],
  servings=3, cook=30, cuisine="Middle Eastern", tip=WRAP_TIP)

J(JC, 24, "jc-crispy-chicken-wraps", "Crispy Buffalo Chicken Wraps", 415, [
    "chicken_breast 600 g; 12 strips", "paprika 2 tsp", "oregano 4 tsp", "garlic_powder 2 tsp", "salt 1 tsp", "hot_sauce 40 g; buffalo",
    "cornflakes 80 g; crushed", "low_carb_tortilla 4 each", "iceberg 1.5 cup; shredded", "tomato 1 each; diced",
    "ff_yogurt 100 g", "hot_sauce 40 g; buffalo", "parsley_dried 0.5 tsp", "garlic_powder 0.5 tsp", "salt 0.5 tsp", "black_pepper 0.5 tsp"],
  ["Toss the chicken strips with the spices and buffalo sauce.",
   "Coat in crushed cornflakes seasoned the same way, spray with oil and bake at 400°F for 20 minutes (or air fry 12).",
   "Stir the yogurt, buffalo sauce, parsley, garlic, salt and pepper into a sauce.",
   "Fill the wraps with lettuce, tomato, crispy chicken and sauce."],
  servings=4, cook=20, cuisine="American", tip=WRAP_TIP)

GOLDEN_RICE = ["white_rice 208 g ~rice; basmati", "turmeric 1 tsp", "cumin 1 tsp", "paprika 1 tsp", "salt 1 tsp"]

J(JC, 25, "jc-lemon-garlic-kebabs", "Lemon Garlic Chicken Kebabs & Golden Rice", 478, [
    "chicken_breast 700 g; cubed", "garlic 4 clove; minced", "paprika 1 tbsp", "parsley_dried 1 tbsp", "turmeric 1 tsp", "salt 1 tsp", "black_pepper 1 tsp",
    "lemon 1 each; juiced", "ff_yogurt 65 g", "olive_oil 2 tsp", "red_onion 0.5 each; for the skewers", "red_pepper 0.5 each; for the skewers",
    "ff_yogurt 200 g", "mint 6 g; a good handful", "garlic 4 clove", "lemon 0.25 each; juiced",
    GOLDEN_RICE, "onion 0.5 each; chopped", "green_pepper 0.5 each; chopped"],
  ["Marinate the chicken with the garlic, spices, lemon juice and yogurt for at least 30 minutes, then thread onto 8 skewers with onion and pepper.",
   "Blend the yogurt, mint, garlic, salt, pepper and lemon into a mint sauce.",
   "Cook the skewers in a little oil over medium-high heat, 5 minutes a side.",
   "In the same pan soften the onion and pepper, toast the rice with the spices 2 to 3 minutes, add 416 ml water and simmer covered 8 minutes. Divide into 4."],
  cook=30, cuisine="Middle Eastern", tip=SAUCE_TIP)

J(JC, 26, "jc-peri-peri-chicken-spicy-rice", "Peri Peri Chicken & Spicy Rice", 452, [
    "chicken_thigh 400 g", "peri_peri_sauce 80 g; marinade", "paprika 1.5 tsp; smoked", "salt 1 tsp", "black_pepper 1 tsp", "onion_powder 1 tsp",
    "lemon 0.5 each; juiced", "light_butter 20 g", "white_rice 120 g ~rice; basmati", "onion 1 each; diced", "red_pepper 1 each; diced",
    "cumin 1 tsp", "paprika 1 tsp", "chili_powder 0.5 tsp", "turmeric 0.5 tsp", "salt 1 tsp", "tomato_paste 50 g", "chicken_broth 250 ml",
    "cilantro 0; to garnish"],
  ["Marinate the chicken with the peri peri marinade and seasoning for 20 minutes or overnight.",
   "Cook in the butter over medium-high heat, 4 minutes a side, and set aside.",
   "In the same pan soften the onion and pepper, add the spices and tomato paste for 2 to 3 minutes, then the rice and stock.",
   "Simmer covered 8 to 10 minutes and serve with the sliced chicken on top."],
  servings=2, cook=25, cuisine="Portuguese-inspired")

J(JC, 27, "jc-creamy-mozzarella-pasta", "Creamy Mozzarella Chicken Pasta", 401, [
    "chicken_breast 600 g; cubed", "garlic_powder 1 tbsp", "paprika 1 tbsp", "parsley_dried 1 tbsp", "red_pepper_flakes 1 tsp", "salt 1 tsp", "olive_oil 1 tsp",
    "pasta 198 g ~pasta; penne", "onion 0.5 each; chopped", "garlic 4 clove; chopped", "skim_milk 200 ml", "light_cream_cheese 100 g",
    "mozz_shredded 40 g", "parsley 0; to garnish"],
  ["Season the chicken and cook 3 to 4 minutes a side. Boil the penne, saving 100 ml of the water.",
   "Soften the garlic and onion 2 minutes, then on low heat stir in the milk, cream cheese, pasta water and mozzarella until thick.",
   "Fold in the pasta and chicken and divide into 4."],
  cook=25, cuisine="Italian-American")

J(JC, 28, "jc-honey-lemon-chicken", "Honey Lemon Chicken & Rice", 415, [
    "chicken_breast 700 g; cubed", "soy_sauce 20 ml", "paprika 1 tsp", "garlic_powder 1 tsp", "lemon 1 each; juiced", "olive_oil 2 tsp", "honey 12 g",
    "white_rice_cooked 480 g", "red_onion 1 each; sliced", "red_pepper 1 each; chopped", "soy_sauce 15 ml", "honey 10 g", "lemon 0.5 each; juiced",
    "scallion 0; to garnish"],
  ["Toss the chicken with the soy sauce, paprika, garlic powder and lemon juice.",
   "Cook in the oil 3 to 4 minutes a side, turn off the heat and drizzle with honey.",
   "Soften the onion and pepper 4 minutes, then fry the rice with the soy sauce, honey and lemon.",
   "Return the chicken and divide into 4 with green onion."],
  cook=20, cuisine="Asian-inspired")

J(JC, 29, "jc-fried-rice-burritos", "Chicken Fried Rice Burritos", 470, [
    "chicken_breast 300 g; cubed", "paprika 1 tsp", "garlic_powder 1 tsp", "black_pepper 1 tsp", "soy_sauce 1.5 tbsp", "olive_oil 1 tsp",
    "mixed_veg 130 g", "egg 2 each", "white_rice_cooked 170 g", "soy_sauce 1 tbsp", "oyster_sauce 1 tbsp", "sesame_oil 1 tsp",
    "light_mayo 20 g", "sriracha 10 g", "lemon 0; a squeeze", "low_carb_tortilla 3 each", "red_onion 30 g; pickled", "scallion 0; to garnish"],
  ["Season the chicken and cook 3 to 4 minutes a side.", "Cook the veg 1 to 2 minutes, scramble in the eggs, then add the rice, sauces and chicken.",
   "Mix the mayo, sriracha and lemon.", "Fill the tortillas with the fried rice, pickled onion, sauce and green onion and roll up tightly."],
  servings=3, cook=20, cuisine="Asian-inspired")

J(JC, 30, "jc-peri-peri-burgers", "Peri Peri Chicken Burgers", 441, [
    "chicken_thigh 400 g", "garlic_powder 1 tsp", "paprika 1 tsp; smoked", "cumin 1 tsp", "onion_powder 1 tsp", "salt 1 tsp", "black_pepper 1 tsp",
    "peri_peri_sauce 80 g; marinade", "lemon 0.5 each; juiced", "light_butter 10 g", "light_mayo 40 g", "sriracha 15 g",
    "bun 2 each", "romaine 2 cup; leaves", "tomato 0.5 each; sliced", "light_cheddar 35 g; 2 slices", "red_onion 20 g; pickled"],
  ["Season the chicken with the spices, peri peri marinade and lemon juice.", "Cook in the butter 5 to 7 minutes a side until crusted.",
   "Mix the mayo and sriracha with a pinch of each spice.",
   "Build each toasted bun with sauce, lettuce, tomato, chicken, cheese, more chicken and pickled onion."],
  servings=2, cook=15, cuisine="Portuguese-inspired", fridge=3, freezes=False)

J(JC, 31, "jc-cheesy-chicken-pizza-dilla", "Cheesy Chicken Pizza-Dilla", 594, [
    "chicken_breast 180 g; butterflied", "salt 0.5 tsp", "black_pepper 0.5 tsp", "paprika 0.5 tsp", "oregano 0.5 tsp", "garlic_powder 0.5 tsp",
    "olive_oil 1 tsp", "flour_tortilla 2 each; low-calorie", "tomato_paste 2 tbsp", "red_onion 2 tbsp; finely chopped", "tomato 0.5 each; chopped",
    "mozz_shredded 40 g", "parsley 0; to garnish"],
  ["Season the chicken, cook 4 minutes a side and shred.",
   "In the pan, top a tortilla with tomato paste, chicken, onion, tomato and cheese, then the second tortilla.",
   "Bake at 350°F for 5 to 8 minutes until the cheese melts."],
  meals=("lunch", "dinner"), servings=1, cook=20, cuisine="Italian-inspired", fridge=2, freezes=False)

J(JC, 32, "jc-sweet-sour-chicken-fried-rice", "Sweet n Sour Chicken Fried Rice", 457, [
    "chicken_breast 600 g; cubed", "salt 1 tsp", "black_pepper 1 tsp", "paprika 1 tbsp", "garlic_powder 1 tsp", "cornstarch 30 g", "baking_powder 1 tsp",
    "mixed_veg 100 g", "egg 2.5 each", "white_rice_cooked 440 g", "soy_sauce 15 ml", "oyster_sauce 1 tbsp", "sesame_oil 1 tbsp",
    "garlic 1.5 tsp", "ginger 1.5 tsp", "pineapple_juice 170 ml", "soy_sauce 20 ml", "honey 15 g", "ketchup 30 g", "cornstarch 5 g",
    "onion 0.5 each; chunks", "red_pepper 0.5 each; chunks", "pineapple 80 g", "sesame_seeds 0; to garnish"],
  ["Coat the chicken in the seasoning, cornstarch and baking powder.",
   "Cook the veg, scramble in the eggs, then fry the rice with the soy, oyster sauce and sesame oil. Set aside.",
   "Cook the chicken 4 to 5 minutes a side until crisp.",
   "Soften the garlic and ginger, add the pineapple juice, soy, honey, ketchup and cornstarch slurry and thicken, then toss in the chicken, onion, pepper and pineapple. Divide into 4."],
  cook=30, cuisine="Chinese-inspired")

J(JC, 33, "jc-mac-cheese-burritos", "High Protein Mac & Cheese Burritos", 427, [
    "chicken_breast 400 g; thin fillets", "paprika 1 tsp", "garlic_powder 1 tsp", "salt 1 tsp", "black_pepper 0.5 tsp",
    "light_cream_cheese 300 g", "light_cheddar 40 g", "milk_1pct 55 ml", "garlic_powder 1 tsp", "onion_powder 1 tsp", "paprika 1 tsp",
    "pasta 120 g ~pasta; macaroni", "low_carb_tortilla 4 each"],
  ["Season the chicken, cook 5 minutes a side and shred.", "Blend the cream cheese, cheddar, milk and spices into a cheese sauce.",
   "Boil the macaroni, then mix it on low heat with the sauce and chicken.",
   "Roll the filling up tightly in the tortillas and toast in a pan."],
  servings=4, cook=25, cuisine="American")

J(JC, 34, "jc-mango-habanero-chicken", "Mango Habanero Chicken", 442, [
    "chicken_breast 600 g; cubed", "garlic_powder 2 tsp", "onion_powder 2 tsp", "oregano 2 tsp", "paprika 2 tsp", "cumin 2 tsp", "red_pepper_flakes 1 tsp",
    "salt 1.5 tsp", "lime 1 each; juiced", "light_butter 20 g", "garlic 5 clove; crushed", "mango_juice 300 ml", "honey 20 g",
    "hot_sauce 20 g; habanero", "paprika 1 tsp", "lime 1 each; juiced", "white_rice_cooked 480 g", "mango 0; to garnish", "cilantro 0; to garnish"],
  ["Marinate the chicken with the spices and lime juice.", "Cook 3 to 4 minutes a side and set aside.",
   "Cook the garlic in the butter 1 minute, add the mango juice, honey, hot sauce, paprika and lime, and simmer 3 to 4 minutes until slightly thick.",
   "Toss in the chicken for 2 minutes and divide into 4 with the rice."],
  cook=20, cuisine="Caribbean-inspired")

J(JC, 35, "jc-butter-chicken-garlic-naan", "Creamy Butter Chicken & Garlic Naan", 574, [
    "chicken_breast 300 g; cubed", "garlic 1 tbsp; crushed", "ginger 1 tbsp; crushed", "paprika 1 tbsp", "garam_masala 1 tsp", "turmeric 1 tsp",
    "chili_powder 0.5 tsp", "salt 1 tsp", "lemon 0.5 each; juiced", "greek_yogurt 100 g; nonfat", "light_butter 20 g", "onion 1 each; sliced",
    "pb 30 g; natural", "tomato 2 each; chopped", "greek_yogurt 80 g; nonfat",
    "self_rising_flour 70 g", "greek_yogurt 80 g; nonfat, for the naan", "baking_powder 0.25 tsp", "garlic 1 tsp; minced", "cilantro 0; to garnish"],
  ["Marinate the chicken with the garlic, ginger, spices, lemon and yogurt.",
   "Soften the onion in the butter with a little of the same spices, add the tomatoes, peanut butter and yogurt, cool 5 minutes and blend smooth.",
   "Cook the chicken 4 minutes over high heat, lower the heat, add the sauce and simmer 2 to 3 minutes.",
   "Knead the flour, yogurt, baking powder, garlic and a pinch of salt into a dough, roll thin and cook 2 to 3 minutes a side."],
  servings=2, cook=25, cuisine="Indian-inspired", freezes=True, tip="Freeze the curry; the naan is best fresh.")

J(JC, 36, "jc-high-protein-pesto-pasta", "High Protein Pesto Pasta", 548, [
    "spinach 1 cup", "basil 0.5 cup", "olive_oil 1 tsp", "garlic 4 clove", "salt 1 tsp", "black_pepper 1 tsp", "parmesan 22 g", "light_cream_cheese 80 g",
    "cashews 15 g", "lemon 1 each; juiced", "chicken_breast 300 g; 2 thin fillets", "garlic_powder 1 tsp", "paprika 1 tsp", "basil_dried 1 tsp",
    "pasta 110 g ~pasta; spaghetti", "parmesan 0; to garnish"],
  ["Boil the spaghetti 8 minutes, saving ½ cup of the water.", "Season the chicken on both sides and cook 5 minutes a side.",
   "Blend the spinach, basil, oil, garlic, cream cheese, Parmesan, cashews, salt, pepper, lemon and pasta water into a pesto.",
   "Toss the pesto and spaghetti in the pan on low and top with the chicken."],
  servings=2, cook=20, cuisine="Italian-inspired")

J(JC, 37, "jc-crispy-chicken-burgers", "Crispy Chicken Burgers", 441, [
    "chicken_breast 200 g; 2 thin fillets", "paprika 1 tsp; smoked", "onion_powder 1 tsp", "garlic_powder 1 tsp", "cornflakes 50 g; crushed",
    "paprika 1 tsp; smoked", "garlic_powder 1 tsp", "onion_powder 1 tsp", "egg 1 each", "light_mayo 30 g", "sriracha 15 g", "mustard 0.5 tsp",
    "bun 2 each", "romaine 1 cup; leaves", "tomato 0.5 each; sliced", "light_cheddar 35 g; 2 slices", "pickles 30 g"],
  ["Butterfly the chicken into thin fillets and season both sides.", "Dip in beaten egg, coat in seasoned cornflakes, and bake at 390°F for 18 to 20 minutes or air fry at 360°F for 18.",
   "Mix the mayo, sriracha, mustard and garlic powder into a special sauce.",
   "Build each toasted bun with sauce, lettuce, tomato, chicken, cheese and pickles."],
  servings=2, cook=20, cuisine="American", fridge=3, freezes=False)

J(JC, 38, "jc-buffalo-chicken-mac", "Buffalo Chicken Mac & Cheese", 532, [
    "ff_cottage 150 g", "light_cream_cheese 200 g", "light_cheddar 30 g", "skim_milk 50 ml", "garlic_powder 1 tsp", "hot_sauce 75 g; buffalo",
    "chicken_breast 330 g; 2 thin fillets", "paprika 1 tsp", "garlic_powder 1 tsp", "onion_powder 1 tsp", "salt 1 tsp", "black_pepper 1 tsp",
    "olive_oil 1 tsp", "pasta 110 g ~pasta; macaroni"],
  ["Season the chicken, cook 4 to 5 minutes a side and shred.",
   "Blend the cottage cheese, cream cheese, buffalo sauce, cheddar, milk, garlic and onion powder for 2 minutes until smooth.",
   "Boil the macaroni 8 minutes and drain.", "Mix the pasta, sauce and chicken over low heat."],
  servings=2, cook=20, cuisine="American")

J(JC, 39, "jc-honey-garlic-chicken", "Honey Garlic Chicken & Rice", 434, [
    "chicken_breast 300 g; halved", "paprika 1 tbsp", "garlic_powder 1 tbsp", "black_pepper 1 tsp", "soy_sauce 1 tbsp",
    "soy_sauce 2 tbsp; light, with 3 to 4 tbsp water", "honey 25 g", "rice_vinegar 2 tbsp", "red_pepper_flakes 0.5 tsp", "garlic 2 clove; chopped",
    "red_onion 1 each; diced", "red_pepper 0.5 each; chopped", "white_rice_cooked 280 g", "scallion 0; to garnish", "sesame_seeds 0; to garnish"],
  ["Season the chicken with the paprika, garlic powder, pepper and soy sauce.", "Mix the sauce: soy sauce and water, honey, vinegar and pepper flakes.",
   "Cook the chicken 4 to 5 minutes a side, lower the heat, add the garlic and half the sauce and let it caramelize 2 to 3 minutes.",
   "Soften the onion and pepper 2 minutes, add the rice and the rest of the sauce, and serve the chicken over it."],
  servings=2, cook=20, cuisine="Asian-inspired")

J(JC, 40, "jc-garlic-parmesan-wings", "Crispy Garlic Parmesan Wings", 89, [
    "chicken_wings 275 g; about 500 g raw bone-in wings", "garlic_powder 1 tbsp", "onion_powder 1 tbsp", "oregano 1 tbsp", "paprika 1 tbsp",
    "salt 1 tsp", "black_pepper 1 tsp", "baking_powder 1 tbsp", "garlic 3 clove; finely chopped", "parmesan 20 g; grated", "parsley 2 tbsp; chopped"],
  ["Pat the wings very dry and toss with the spices and baking powder.",
   "Spread on a rack, spray with oil and bake at 400°F for 30 minutes.",
   "Toss the hot wings with the garlic, Parmesan and parsley."],
  meals=("snack", "dinner"), servings=10, cook=30, cuisine="American", notes="Each serving is one wing piece.", fridge=3)

J(JC, 41, "jc-sticky-sesame-wings", "Sticky Sesame Wings", 85, [
    "chicken_wings 440 g; 16 wing pieces", "paprika 1 tbsp", "oregano 1 tbsp", "red_pepper_flakes 1 tsp", "garlic 4 clove; chopped",
    "lime 1 each; juiced", "brown_sugar 15 g", "sesame_seeds 1 tbsp", "soy_sauce 40 ml; light", "parsley 0; to garnish"],
  ["Pat the wings dry and toss with everything else; marinate overnight if you can.",
   "Bake at 400°F for 30 minutes or air fry 15 to 18 minutes.", "Garnish with parsley."],
  meals=("snack", "dinner"), servings=16, cook=30, cuisine="Asian-inspired", notes="Each serving is one wing piece.", fridge=3)

J(JC, 42, "jc-chicken-fajita-bowl", "Chicken Fajita Bowl with Cilantro Lime Rice", 485, [
    "chicken_breast 300 g; cubed", "onion_powder 1 tsp", "garlic_powder 1 tsp", "salt 1 tsp", "paprika 1 tbsp", "cumin 1 tsp", "chili_powder 1 tsp",
    "lime 0.5 each; juiced", "avocado 100 g", "greek_yogurt 100 g; low-fat", "cilantro 0.5 cup", "garlic_powder 1 tsp", "water 25 g",
    "white_rice_cooked 240 g", "lime 0.75 each; juiced", "cilantro 2 tbsp", "red_onion 0.5 each; sliced", "red_pepper 0.5 each; sliced",
    "green_pepper 0.5 each; sliced", "black_beans 80 g", "corn 80 g"],
  ["Toss the chicken with the spices and lime juice.", "Blend the avocado, yogurt, cilantro, garlic, salt and water into a green sauce.",
   "Stir chopped cilantro and lime juice through the cooked rice.",
   "Cook the chicken 4 minutes a side, then the onion and peppers with a little seasoning for 5 minutes.",
   "Serve the rice with the chicken, peppers, beans, corn and green sauce."],
  servings=2, cook=25, cuisine="Tex-Mex", tip=SAUCE_TIP,
  notes="The book cooks 180 g of rice and serves 120 g cooked per bowl, so only the served rice is counted.")

J(JC, 43, "jc-creamy-chicken-pasta", "Creamy Roasted Pepper Chicken Pasta", 488, [
    "chicken_breast 300 g; cubed", "paprika 1 tsp", "garlic_powder 1 tsp", "basil_dried 1 tsp", "red_pepper_flakes 0.75 tsp", "salt 1 tsp",
    "olive_oil 1 tsp", "garlic 4 clove", "red_pepper 1 each", "tomato 1 each", "light_cream_cheese 100 g", "basil 0.25 cup",
    "pasta 130 g ~pasta; penne"],
  ["Season the chicken. Boil the penne, saving ½ cup of the water.",
   "Soften the garlic, pepper and tomato in the oil with seasoning for 5 minutes, then blend with the cream cheese, pasta water and basil.",
   "Cook the chicken 8 minutes, then add the pasta and sauce and toss over low heat."],
  servings=2, cook=25, cuisine="Italian-inspired")

J(JC, 44, "jc-zinger-rice-box", "Crispy Zinger Chicken Rice Box", 506, [
    "chicken_breast 320 g; 2 fillets", "paprika 2 tsp; smoked", "garlic_powder 2 tsp", "onion_powder 2 tsp", "salt 1 tsp", "chili_powder 1 tsp",
    "cornflakes 60 g; crushed", "egg 0.5 each", "ff_yogurt 30 g", "light_mayo 20 g", "lemon 0; a squeeze",
    "white_rice 120 g ~rice; basmati", "olive_oil 1 tsp", "onion 0.5 each; chopped", "red_pepper 0.5 each; chopped", "green_pepper 0.5 each; chopped",
    "tomato_paste 50 g", "paprika 1 tsp", "cumin 1 tsp", "salt 1 tsp", "iceberg 1 cup; shredded", "corn 60 g"],
  ["Season the chicken, dip in egg and coat in seasoned cornflakes. Bake or air fry at 380°F for 19 minutes.",
   "Soften the onion and peppers in the oil, add the tomato paste, rice and spices, then 240 ml water. Simmer covered until cooked.",
   "Mix the yogurt, mayo, garlic and onion powder and lemon into a garlic mayo.",
   "Serve the chicken on the rice with lettuce, corn and garlic mayo."],
  servings=2, cook=25, cuisine="American")

J(JC, 45, "jc-creamy-tuscan-chicken-pasta", "Creamy Tuscan Chicken Pasta", 572, [
    "chicken_breast 640 g; butterflied", "paprika 1 tbsp", "garlic_powder 1 tbsp", "onion_powder 1 tsp", "oregano 1 tbsp", "red_pepper_flakes 0.5 tsp",
    "salt 1 tsp", "black_pepper 1 tsp", "olive_oil 3 tsp", "pasta 130 g ~pasta", "skim_milk 200 ml", "light_cream_cheese 100 g", "parmesan 25 g",
    "italian_seasoning 1 tsp", "garlic 3 clove; chopped", "onion 0.5 each; finely diced", "cherry_tomato 50 g", "sundried_tomato 40 g",
    "tomato_paste 40 g", "spinach 1 cup", "parsley 0; to garnish"],
  ["Season the chicken. Boil the pasta 8 minutes, saving ½ cup of the water.",
   "Blend the milk, cream cheese, Parmesan, herbs and pasta water.", "Cook the chicken 3 to 4 minutes a side and set aside.",
   "Soften the garlic and onion, add the tomato paste and both tomatoes for a minute, turn off the heat and stir in the sauce until thick. Wilt in the spinach.",
   "Add the pasta and chicken and simmer on low 4 to 5 minutes."],
  servings=2, cook=25, cuisine="Italian-American",
  notes="The book uses 2 chicken breasts for 2 servings, which is why the protein is so high.")

J(JC, 46, "jc-crispy-chicken-fried-rice", "Crispy Chicken Fried Rice", 529, [
    "chicken_breast 300 g; cubed", "garlic_powder 1 tsp", "onion_powder 1 tsp", "black_pepper 1 tsp", "paprika 1 tsp", "soy_sauce 1 tbsp",
    "cornstarch 18 g", "mixed_veg 100 g", "egg 2 each", "egg_white 66 g; 2 whites", "white_rice_cooked 240 g", "soy_sauce 1 tbsp",
    "oyster_sauce 1 tbsp", "sesame_oil 1 tsp", "scallion 0; to garnish"],
  ["Toss the chicken with the spices, soy sauce and cornstarch and cook over high heat 2 to 3 minutes a side until crisp.",
   "Cook the veg 2 minutes, scramble in the eggs, then add the rice, soy sauce, oyster sauce and sesame oil.",
   "Toss with the chicken and green onion."],
  servings=2, cook=20, cuisine="Chinese-inspired")

J(JC, 47, "jc-healthy-pad-thai", "Healthy Chicken Pad Thai", 558, [
    "chicken_breast 300 g; cubed", "soy_sauce 1 tbsp", "garlic_powder 1 tsp", "black_pepper 1 tsp", "soy_sauce 1 tbsp", "tamarind 20 g; or ketchup",
    "fish_sauce 1 tsp", "lime 0.5 each; juiced", "brown_sugar 1 tbsp; or sweetener", "water 45 g", "rice_noodles 100 g ~noodle", "olive_oil 1 tsp",
    "garlic 4 clove; chopped", "shallot 2 each; chopped", "scallion 3 each; sliced", "egg 2 each", "peanuts 18 g; crushed", "bean_sprouts 50 g",
    "lime 0; to serve"],
  ["Toss the chicken with the soy sauce, garlic powder and pepper. Mix the sauce ingredients.", "Soak the rice noodles in boiling water 4 to 5 minutes.",
   "Cook the chicken 5 minutes and set aside.", "Cook the garlic, shallots and green onion 30 seconds, scramble in the eggs, then add the noodles and sauce.",
   "Toss in the chicken, peanuts and sprouts and serve with lime."],
  servings=2, cook=20, cuisine="Thai-inspired")

J(JC, 48, "jc-high-protein-butter-chicken", "High Protein Butter Chicken", 475, [
    "chicken_breast 300 g; cubed", "garlic 4 clove; crushed", "paprika 1 tbsp", "turmeric 1 tsp", "garam_masala 0.75 tsp", "salt 1 tsp", "black_pepper 1 tsp",
    "greek_yogurt 120 g; low-fat", "lemon 0.5 each; juiced", "light_butter 20 g", "onion 1 each; sliced", "cashews 20 g", "diced_tomatoes 400 g",
    "greek_yogurt 50 g", "white_rice_cooked 280 g", "cilantro 0; to garnish"],
  ["Marinate the chicken with the garlic, spices, yogurt and lemon.", "Soften the onion in the butter with a little of the same spices, add the cashews, tomatoes and yogurt, and blend smooth.",
   "Cook the chicken 4 minutes, lower the heat, add the sauce and simmer 2 to 3 minutes. Serve with rice."],
  servings=2, cook=20, cuisine="Indian-inspired")

J(JC, 49, "jc-cheesy-chicken-quesadilla", "Cheesy Chicken Egg Quesadilla", 487, [
    "chicken_breast 130 g; 2 thin cutlets", "salt 0.5 tsp", "black_pepper 0.5 tsp", "garlic_powder 1 tsp", "paprika 1 tsp", "oregano 1 tsp",
    "avocado 25 g", "ff_yogurt 50 g", "cilantro 2 tbsp", "lime 0.25 each; juiced", "low_carb_tortilla 1 each", "egg 1 each", "egg_white 66 g; 2 whites",
    "tomato 0.5 each; 3 slices", "light_cheddar 20 g"],
  ["Season the chicken, cook 8 to 10 minutes and shred.", "Blend half the avocado-yogurt green sauce ingredients (the book makes two portions).",
   "Pour the whisked eggs into a pan on low, lay the tortilla on top, cook and flip.",
   "Add tomato, chicken and cheese, fold and toast 1 to 2 minutes a side. Serve with the dip."],
  meals=("breakfast", "lunch"), servings=1, cook=15, cuisine="Tex-Mex", fridge=2, freezes=False)

J(JC, 50, "jc-chicken-biryani", "Low Calorie Chicken Biryani", 476, [
    "chicken_breast 300 g; cubed", "greek_yogurt 120 g; low-fat", "garlic 4 clove; minced", "ginger 1 tbsp; crushed", "chili_powder 0.5 tsp", "garam_masala 1 tsp",
    "turmeric 0.75 tsp", "salt 1 tsp", "black_pepper 1 tsp", "lemon 0.5 each; juiced", "olive_oil 2 tsp", "onion 2 each; thinly sliced",
    "cinnamon 0.5 tsp", "cumin 1 tsp", "tomato 1 each; chopped", "white_rice_cooked 280 g", "cilantro 0; to garnish"],
  ["Marinate the chicken in the yogurt, garlic, ginger, spices and lemon for 30 minutes.",
   "Brown the onions in the oil 8 to 10 minutes, then toast the cinnamon and cumin 30 seconds.",
   "Add the chicken and tomato and cook 8 minutes, crushing the tomato.",
   "Layer the rice over the top, add cilantro (and saffron water if you have it) and fold gently."],
  servings=2, cook=30, cuisine="Indian-inspired")

J(JC, 51, "jc-chicken-tikka-masala", "Healthy Chicken Tikka Masala", 491, [
    "chicken_breast 300 g; cubed", mix(TIKKA, 1), "black_pepper 1 tsp", "garlic 4 clove", "ff_yogurt 100 g", "white_rice 120 g ~rice; basmati",
    "turmeric 0.5 tsp", "cumin 0.5 tsp", "salt 0.5 tsp", "onion 1 each; finely chopped", "tomato_puree 250 g", "light_cream_cheese 90 g",
    "cilantro 0; to garnish"],
  ["Marinate the chicken with the spices, garlic and yogurt, overnight if you can.", "Cook the rice with the turmeric, cumin and salt.",
   "Cook the chicken 4 minutes a side and set aside.",
   "Soften the onion with a little more seasoning, stir in the passata and cream cheese, and simmer the chicken in it 2 to 3 minutes."],
  servings=2, cook=25, cuisine="Indian-inspired")

J(JC, 52, "jc-sweet-sour-chicken", "Sweet and Sour Chicken", 434, [
    "chicken_breast 300 g; bite-size", "garlic_powder 1 tbsp", "salt 1 tsp", "black_pepper 1 tsp", "soy_sauce 2.5 tbsp", "cornstarch 15 g",
    "ketchup 30 g; reduced sugar", "soy_sauce 2 tbsp", "brown_sugar 1 tbsp", "rice_vinegar 1 tbsp", "cornstarch 1 tsp", "water 120 g",
    "onion 1 each; chopped", "green_pepper 0.25 each", "red_pepper 0.5 each; red and yellow", "white_rice_cooked 240 g",
    "scallion 0; to garnish", "sesame_seeds 0; to garnish"],
  ["Coat the chicken in the seasoning, soy sauce and cornstarch.", "Whisk the ketchup, soy sauce, sugar, vinegar, cornstarch and water.",
   "Cook the chicken over high heat 4 minutes a side until crisp.",
   "Soften the onion and peppers 4 minutes, add the sauce and thicken, then toss in the chicken. Serve with rice."],
  servings=2, cook=20, cuisine="Chinese-inspired")

J(JC, 53, "jc-bbq-chicken-tenders", "BBQ Chicken Tenders", 227, [
    "chicken_breast 400 g; strips", "bbq_sauce 60 ml; sugar-free", "black_pepper 2 tsp", "paprika 1 tsp", "garlic_powder 1 tsp",
    "cornflakes 80 g; crushed", "paprika 1.5 tsp", "garlic_powder 1 tsp", "salt 1 tsp", "bbq_sauce 30 ml", "lime 0.5 each; juiced"],
  ["Toss the strips in the BBQ sauce and spices.", "Coat in the seasoned cornflakes and set on a rack.",
   "Bake at 400°F for 18 minutes and brush with the BBQ sauce and lime glaze."],
  meals=("lunch", "dinner", "snack"), servings=3, cook=18, cuisine="American", notes="A serving is about 5 strips.", fridge=3)

J(JC, 54, "jc-chow-mein-noodles", "Chicken Chow Mein Noodles (quick version)", 461, [
    "chicken_breast 300 g; strips", "garlic_powder 1 tbsp", "paprika 1 tsp", "black_pepper 1 tsp", "soy_sauce 2 tbsp",
    "soy_sauce 30 ml", "oyster_sauce 20 ml", "garlic_powder 1 tsp", "sesame_oil 2 tsp", "water 80 g",
    "red_onion 0.5 each; sliced", "onion 0.5 each; sliced", "red_pepper 0.5 each; red and yellow, sliced", "egg_noodles 90 g ~noodle; 240 g cooked",
    "scallion 3 each", "bean_sprouts 0.5 cup"],
  ["Marinate the chicken with the garlic powder, paprika, pepper and soy sauce, then cook over high heat 6 to 8 minutes.",
   "Mix the soy sauce, oyster sauce, garlic powder, sesame oil and water.", "Stir-fry the onions and peppers 5 minutes, then add the noodles and sauce.",
   "Toss in the chicken, green onion and sprouts."],
  servings=2, cook=20, cuisine="Chinese-inspired")

J(JC, 55, "jc-high-protein-fried-rice", "High Protein Chicken Fried Rice", 519, [
    "chicken_breast 300 g; cubed", "olive_oil 1 tsp", "garlic_powder 1 tsp", "onion_powder 1 tsp", "black_pepper 1 tsp", "soy_sauce 1.5 tbsp",
    "mixed_veg 120 g", "scallion 0.5 cup; chopped", "egg 1 each", "egg_white 66 g; 2 whites", "white_rice_cooked 280 g", "soy_sauce 1 tbsp", "sesame_oil 1 tsp"],
  ["Toss the chicken with the oil, spices and soy sauce and cook over high heat 3 to 4 minutes a side.",
   "Cook the veg and green onion 2 to 3 minutes, scramble in the eggs, then add the rice, chicken, soy sauce and sesame oil."],
  servings=2, cook=15, cuisine="Chinese-inspired")

J(JC, 56, "jc-shawarma-bowl", "Delicious Shawarma Bowl", 479, [
    "chicken_breast 300 g; cubed", "paprika 1.5 tsp", "garlic_powder 1 tsp", "oregano 1 tsp", "turmeric 1 tsp", "cumin 1 tsp", "cinnamon 1 tsp",
    "salt 1 tsp", "black_pepper 1 tsp", "lemon 0.5 each; juiced", "plain_yogurt 100 g; low-fat", "garlic 1 tsp; minced", "lemon 0.25 each; juiced",
    "white_rice 110 g ~rice; basmati", "turmeric 0.5 tsp", "cumin 0.5 tsp", "paprika 0.5 tsp", "salt 1 tsp",
    "cucumber 0.25 each; chopped", "tomato 1 each; chopped", "iceberg 1 cup; shredded", "red_onion 0.25 each; with sumac", "pickles 30 g"],
  ["Toss the chicken with the spices and lemon.", "Blend the yogurt, garlic, salt, pepper and lemon into a garlic sauce; mix a little with the cucumber and tomato.",
   "Simmer the rice with the turmeric, cumin, paprika and salt 10 to 12 minutes.", "Cook the chicken 4 minutes a side.",
   "Serve over the rice with lettuce, onion, pickles, salad and garlic sauce."],
  servings=2, cook=25, cuisine="Middle Eastern", tip=SAUCE_TIP)

J(JC, 57, "jc-low-calorie-burrito-bowl", "Low Calorie Burrito Bowl", 519, [
    "chicken_breast 300 g; cubed", "garlic_powder 1 tsp", "paprika 1.5 tsp", "oregano 1 tsp", "cumin 1 tsp", "red_pepper_flakes 0.75 tsp", "salt 1 tsp",
    "lime 0.75 each; juiced", "avocado 50 g", "greek_yogurt 100 g; nonfat", "cilantro 0.5 cup", "garlic_powder 1 tsp", "lime 0.5 each; juiced",
    "olive_oil 2 tsp", "red_pepper 0.5 each", "green_pepper 0.5 each", "red_onion 0.5 each", "white_rice_cooked 280 g", "tomato_paste 1.5 tbsp",
    "iceberg 1 cup; shredded", "corn 80 g", "black_beans 80 g", "sour_cream 40 g; low-fat"],
  ["Toss the chicken with the spices and lime.", "Blend the avocado, yogurt, cilantro, garlic powder, salt and lime into a green sauce.",
   "Cook the rice with a teaspoon of the same spices and the tomato paste.",
   "Cook the chicken 3 to 4 minutes a side, then the peppers and onion 5 minutes.",
   "Serve with lettuce, corn, beans, sour cream and green sauce."],
  servings=2, cook=25, cuisine="Tex-Mex", tip=SAUCE_TIP,
  notes="The book cooks a whole cup of rice but serves 140 g a bowl, so only the served rice is counted.")

J(JC, 58, "jc-high-protein-shawarma-wraps", "High Protein Shawarma Wraps", 390, [
    "chicken_breast 250 g; strips", "garlic_powder 1 tsp", "paprika 1 tsp", "turmeric 1 tsp", "cumin 1 tsp", "salt 1 tsp", "black_pepper 1 tsp",
    "tomato_paste 2 tbsp", "lemon 0.5 each; juiced", "potato 100 g; fries, of a 400 g batch", "cornstarch 0.25 tsp", "paprika 0.25 tsp",
    "greek_yogurt 3 tbsp; nonfat", "light_mayo 2 tbsp", "garlic_powder 0.5 tsp", "lemon 0.5 each; juiced", "pita 2 each; whole wheat", "pickles 40 g"],
  ["Toss the chicken with the spices, tomato paste and lemon.",
   "Toss the fries with cornstarch, paprika, pepper and a spray of oil and bake at 430°F for 20 minutes.",
   "Cook the chicken 3 to 4 minutes a side.", "Mix the yogurt, mayo, garlic powder, salt and lemon into a garlic sauce.",
   "Fill each flatbread with sauce, chicken, about 50 g fries and pickles."],
  servings=2, cook=25, cuisine="Middle Eastern", fridge=3, freezes=False,
  notes="The book bakes 400 g of potato but uses only 50 g cooked fries a wrap; only those are counted.")

J(JC, 59, "jc-bbq-chicken-pizza", "BBQ Chicken Flatbread Pizza", 418, [
    "pita 1 each; Lebanese flatbread", "bbq_sauce 30 g; sugar-free", "hot_sauce 20 g", "mozz_shredded 30 g", "red_onion 2 tbsp; sliced",
    "chicken_breast 140 g", "salt 0.25 tsp", "black_pepper 0.25 tsp", "paprika 0.5 tsp", "garlic_powder 0.5 tsp", "scallion 0; to garnish"],
  ["Mix the BBQ and hot sauce and spread a thin layer on the flatbread.", "Season and cook the chicken 5 minutes a side, shred, and toss with the rest of the sauce.",
   "Top with mozzarella, chicken and onion and bake at 350°F for 7 minutes."],
  servings=1, cook=20, cuisine="American", fridge=2, freezes=False)

J(JC, 60, "jc-chicken-stir-fry", "Delicious Chicken Stir Fry", 418, [
    "chicken_breast 300 g; cubed", "paprika 1.5 tsp", "garlic_powder 1 tsp", "black_pepper 1 tsp", "soy_sauce 1.5 tbsp", "olive_oil 2 tsp",
    "onion 1 each; chopped", "red_pepper 1 each; chopped", "soy_sauce 1 tbsp", "broccoli 1 cup", "white_rice_cooked 200 g", "sesame_seeds 0; optional"],
  ["Season the chicken and cook 6 minutes.", "Cook the onion and pepper with a little more seasoning and the soy sauce, then add the broccoli and rice and toss with the chicken."],
  servings=2, cook=15, cuisine="Asian-inspired")

J(JC, 61, "jc-mexican-one-pan-chicken", "Mexican One-Pan Chicken & Rice", 482, [
    "chicken_breast 300 g; cubed", "garlic_powder 1 tbsp", "paprika 1 tbsp", "oregano 1 tbsp", "cumin 1 tsp", "chili_powder 0.5 tsp", "salt 1 tsp",
    "lime 0.5 each; juiced", "onion 1 each; chopped", "red_pepper 0.5 each", "black_beans 60 g", "white_rice 110 g ~rice; basmati",
    "salt 1 tsp", "oregano 1 tsp", "cumin 1 tsp", "garlic_powder 1 tsp", "chili_powder 0.5 tsp", "diced_tomatoes 400 g", "water 180 g",
    "cilantro 0; to garnish"],
  ["Season the chicken and cook over high heat 3 minutes, then add the onion, pepper and beans for a minute.",
   "Toast the rice with the second round of seasoning, then add the tomatoes and water.",
   "Simmer 12 minutes, stirring halfway, until the rice is cooked."],
  servings=2, cook=25, cuisine="Mexican-inspired")

J(JC, 62, "jc-tomato-chicken", "Delicious Tomato Chicken", 390, [
    "chicken_breast 250 g; butterflied", "olive_oil 2 tsp", "paprika 1 tbsp", "garlic_powder 1 tsp", "italian_seasoning 1 tbsp", "salt 1 tsp",
    "diced_tomatoes 400 g", "garlic_powder 1 tsp", "italian_seasoning 1 tsp", "spinach 1 cup", "white_rice_cooked 240 g"],
  ["Season the chicken.", "Cook 3 to 4 minutes, flip, lower the heat and add the tomatoes, seasoning and spinach around it.",
   "Cover and simmer 8 minutes. Serve with rice."],
  servings=2, cook=15, cuisine="Italian-inspired")

J(JC, 63, "jc-healthy-pad-thai-2", "Healthy Pad Thai (second version)", 538, [
    "chicken_breast 300 g; cubed", "soy_sauce 1 tbsp", "garlic_powder 1 tbsp", "black_pepper 1 tsp", "soy_sauce 1 tbsp", "tamarind 30 g",
    "fish_sauce 1 tbsp", "lime 0.5 each; juiced", "water 40 g", "brown_sugar 10 g", "olive_oil 2 tsp", "garlic 4 clove; chopped", "shallot 2 each",
    "scallion 3 each", "rice_noodles 100 g ~noodle", "egg 2 each", "peanuts 10 g; crushed", "bean_sprouts 0.5 cup"],
  ["Marinate the chicken with the soy sauce, garlic powder and pepper. Mix the sauce ingredients.",
   "Cook the chicken 5 minutes over high heat. Soak the noodles in boiling water 4 to 5 minutes.",
   "Cook the garlic, shallots and green onion in the oil 30 seconds, add the noodles and sauce, then scramble in the eggs.",
   "Toss in the peanuts, sprouts and chicken."],
  servings=2, cook=20, cuisine="Thai-inspired")

J(JC, 64, "jc-thai-green-curry", "Healthy Thai Green Curry", 546, [
    "garlic 5 clove", "ginger 30 g", "shallot 2 each", "jalapeno 3 each; green chiles", "cilantro 1 cup", "salt 1 tsp", "cumin 1.5 tsp",
    "lime 0.5 each; juiced", "fish_sauce 1 tsp", "chicken_breast 300 g; cubed", "olive_oil 1 tsp", "light_coconut_milk 300 ml",
    "scallion 0; to garnish", "white_rice_cooked 280 g; jasmine"],
  ["Blend the garlic, ginger, shallots, chiles, cilantro, salt, cumin, lime and fish sauce into a paste.",
   "Coat the chicken in 2 tablespoons of paste and cook in the oil 5 minutes. Set aside.",
   "Toast the rest of the paste 1 minute, add the coconut milk and stir 5 minutes until thick.",
   "Return the chicken with green onion, simmer 5 minutes, and serve with rice."],
  servings=2, cook=25, cuisine="Thai-inspired")

J(JC, 65, "jc-honey-sriracha-tenders", "Honey Sriracha Crispy Tenders", 335, [
    "chicken_breast 290 g; 12 strips", "garlic_powder 1 tsp", "onion_powder 1 tsp", "salt 1 tsp", "black_pepper 1 tsp", "sriracha 1 tbsp",
    "milk_1pct 225 ml; with lemon, as buttermilk", "cornflakes 65 g; crushed", "garlic_powder 1 tsp", "onion_powder 1 tsp", "paprika 1 tbsp",
    "sriracha 1.5 tbsp", "honey 1 tbsp", "lemon 0.5 each; juiced"],
  ["Marinate the strips in the milk soured with lemon, sriracha and spices.", "Coat in the seasoned cornflakes and set on a rack.",
   "Bake at 390°F for 18 minutes, then toss in the honey sriracha glaze."],
  meals=("lunch", "dinner", "snack"), servings=2, cook=18, cuisine="American", fridge=3,
  notes="Most of the milk marinade is thrown away, so the calories here run high.")

J(JC, 66, "jc-creamy-rasta-pasta", "Creamy Jerk Rasta Pasta", 551, [
    "chicken_breast 300 g; thin fillets", "olive_oil 1 tsp", "garlic_powder 1 tsp", "onion_powder 1 tsp", "allspice 0.5 tsp", "paprika 0.5 tsp",
    "thyme 0.5 tsp", "cinnamon 0.5 tsp", "cayenne 0.5 tsp", "salt 1 tsp", "black_pepper 1 tsp", "skim_milk 120 ml", "light_cream_cheese 100 g",
    "mozz_shredded 30 g", "garlic_powder 1 tsp", "garlic 4 clove; chopped", "red_onion 0.5 each", "red_pepper 0.5 each; mixed colors",
    "green_pepper 0.5 each", "pasta 110 g ~pasta; penne"],
  ["Season the chicken with the oil and jerk spices. Blend the milk, cream cheese, mozzarella, garlic powder and a splash of pasta water.",
   "Boil the penne. Cook the chicken 3 to 4 minutes a side, rest and cube.",
   "Soften the garlic and onion 3 to 4 minutes, add the peppers for 4 more, then the sauce and more jerk seasoning.",
   "Toss in the pasta and chicken."],
  servings=2, cook=25, cuisine="Caribbean-inspired")

J(JC, 67, "jc-sesame-chicken", "Sesame Chicken", 460, [
    "chicken_breast 300 g; cubed", "garlic 4 clove; crushed", "soy_sauce 2 tbsp", "five_spice 1.5 tsp", "paprika 1 tsp; smoked", "black_pepper 0.5 tsp",
    "soy_sauce 1 tbsp", "hoisin 1 tbsp", "sesame_oil 1 tsp", "cornstarch 1 tbsp", "water 120 g", "olive_oil 1 tsp", "onion 1 each; chopped",
    "red_pepper 1 each; chopped", "carrot 2 each; chopped", "corn 0.5 cup", "sesame_seeds 0; to garnish", "white_rice_cooked 260 g"],
  ["Marinate the chicken with the garlic, soy sauce and spices and cook 5 minutes a side.",
   "Brown the onion, add the carrots, pepper, corn and the sauce, and cook on low until thick.",
   "Return the chicken, simmer 4 to 5 minutes and serve with rice."],
  servings=2, cook=25, cuisine="Chinese-inspired")

J(JC, 68, "jc-chicken-kebabs-yellow-rice", "Chicken Kebabs with Yellow Rice", 427, [
    "chicken_breast 300 g; large cubes", "olive_oil 1 tsp", "garlic 1 tbsp; crushed", "onion 1 tbsp; grated", "paprika 1 tbsp", "salt 1 tsp",
    "turmeric 1 tsp", "ff_yogurt 75 g", "lemon 0.5 each; juiced", "olive_oil 1 tsp", "onion 0.5 each; chopped", "carrot 1 each; small",
    "red_pepper 0.5 each", "white_rice 110 g ~rice", "paprika 0.5 tsp", "turmeric 0.5 tsp", "plain_yogurt 100 g", "mint 2 g; a few leaves",
    "garlic_powder 1 tsp", "lemon 0.5 each; juiced"],
  ["Marinate the chicken and thread onto 4 skewers.", "Soften the veg in the oil, toast the rice with the seasoning, add 300 ml water and simmer 8 to 10 minutes.",
   "Blend the mint sauce.", "Cook the skewers over high heat 4 to 5 minutes a side and serve on the rice."],
  servings=2, cook=25, cuisine="Middle Eastern")

J(JC, 69, "jc-power-burrito", "Power Burrito", 540, [
    "chicken_breast 270 g", "olive_oil 1 tsp", "garlic_powder 1 tbsp", "onion_powder 1 tbsp", "cumin 1 tsp", "oregano 1 tbsp", "paprika 1 tbsp", "salt 1 tsp",
    "white_rice_cooked 90 g; seasoned, with beans", "black_beans 40 g", "low_carb_tortilla 2 each; high-protein", "mozz_shredded 20 g",
    "red_pepper 0.5 each; cooked", "avocado 30 g; mashed", "jalapeno 0; a few slices"],
  ["Season the chicken with the oil and spices.",
   "Simmer the rice and black beans with the same seasoning in twice as much water, 8 to 10 minutes (this makes extra rice).",
   "Cook the chicken 5 minutes a side, rest and chop; cook the pepper after it.",
   "Fill each wrap with rice and beans, chicken, cheese, pepper, avocado and jalapeños, roll up and toast."],
  servings=2, cook=20, cuisine="Tex-Mex", notes="Only the rice that goes in the burritos is counted.")

J(JC, 70, "jc-one-pot-chicken-parm", "One-Pot Chicken Parm", 531, [
    "chicken_breast 540 g; halved", "parmesan 15 g; grated", "paprika 1 tsp; smoked", "oregano 2 tsp", "garlic_powder 2 tsp", "salt 1 tsp",
    "diced_tomatoes 400 g", "mozz_shredded 30 g", "olive_oil 1 tsp", "white_rice_cooked 280 g"],
  ["Coat the chicken in the Parmesan and spices.",
   "Sear 4 minutes, flip, lower the heat and pour the tomatoes around it with more oregano, garlic and salt.",
   "Top the chicken with mozzarella, cover 2 to 3 minutes to melt, and serve over rice."],
  servings=2, cook=15, cuisine="Italian-American")

J(JC, 71, "jc-juicy-chicken-burger", "Juicy Chicken Burger", 493, [
    "chicken_breast 270 g; 2 thin cuts", "light_mayo 30 g", "sriracha 1 tsp", "garlic_powder 1 tsp", "onion_powder 1 tsp", "cumin 1 tsp", "salt 1 tsp",
    "bun 2 each", "hot_sauce 2 tsp", "light_mayo 2 tbsp", "tomato 0.5 each; sliced", "red_onion 20 g; pickled", "romaine 1 cup",
    "mozzarella 40 g; 2 light slices"],
  ["Marinate the chicken in the mayo, sriracha and spices.", "Cook 3 to 4 minutes a side and rest 5 minutes.",
   "Build in toasted buns with spicy mayo, chicken, tomato, pickled onion, lettuce and cheese."],
  servings=2, cook=10, cuisine="American", fridge=3, freezes=False)

J(JC, 72, "jc-loaded-nachos", "Loaded Chicken Nachos", 347, [
    "low_carb_tortilla 2 each; cut into triangles", "salt 0.25 tsp", "garlic_powder 0.5 tsp", "parsley_dried 0.5 tsp", "red_pepper_flakes 0.25 tsp",
    "chicken_breast 280 g; halved", "olive_oil 1 tsp", "chili_powder 0.5 tsp", "paprika 1 tsp", "cumin 1 tsp", "garlic_powder 1 tsp",
    "tomato 1 each", "red_onion 1 each", "avocado 75 g", "cilantro 2 tbsp", "lime 0.5 each; juiced", "mozz_shredded 30 g", "sour_cream 40 g; fat-free"],
  ["Spray the tortilla triangles, season and bake at 350°F for 5 minutes.", "Season the chicken, cook 4 minutes a side and shred.",
   "Mix the tomato, onion, avocado, cilantro, salt, pepper and lime into a salsa.",
   "Top the chips with chicken and cheese, bake 3 to 4 minutes, and finish with salsa and sour cream."],
  meals=("lunch", "dinner", "snack"), servings=2, cook=15, cuisine="Tex-Mex", fridge=1, freezes=False)

J(JC, 73, "jc-whole-chicken-tray", "Juicy & Tender Tray-Baked Chicken", 525, [
    "chicken_breast 500 g; 2 breasts", "chicken_thigh 300 g; 2 thighs", "olive_oil 1 tbsp", "garlic 1 tbsp; crushed", "ginger 1 tbsp; crushed",
    "sriracha 1.5 tbsp", "soy_sauce 1 tbsp", "honey 1 tbsp", "lemon 1 each; juiced", "paprika 1 tbsp", "red_pepper 1 each", "green_pepper 1 each",
    "red_onion 1 each", "red_pepper_flakes 0; to taste", "parsley 0; to garnish"],
  ["Marinate the chicken pieces, as long as you can.", "Lay the peppers and onion in a tray, set the chicken on top and season.",
   "Cover with foil and bake at 430°F for 20 minutes, then uncover and broil 5 to 7 minutes.", "Baste with the juices and serve with potatoes or rice."],
  servings=2, cook=30, cuisine="Asian-inspired", notes="The book uses a whole chicken, or 4 boneless breasts.")

J(JC, 74, "jc-honey-chicken-rice", "Honey Chicken & Rice", 510, [
    "chicken_breast 540 g; bite-size", "soy_sauce 1 tbsp", "paprika 1 tbsp", "garlic_powder 1 tbsp", "lemon 1 each; juiced", "honey 1 tbsp",
    "red_pepper 1 each; diced", "spinach 1 cup", "white_rice_cooked 240 g"],
  ["Toss the chicken with the soy sauce, garlic powder, paprika and half the lemon.", "Cook 2 minutes a side, turn off the heat and toss in honey.",
   "Soften the pepper and spinach, covered, then add the chicken, rice, and more honey, soy sauce and lemon to taste."],
  servings=2, cook=15, cuisine="Asian-inspired")

J(JC, 75, "jc-thin-crust-pizza", "Thin Crust Chicken Pizza", 570, [
    "pita 1 each; thin Lebanese flatbread", "tomato_paste 2.5 tbsp", "mozz_shredded 50 g", "chicken_breast 200 g; bite-size", "salt 0.25 tsp",
    "black_pepper 0.25 tsp", "garlic_powder 0.5 tsp", "paprika 0.5 tsp", "red_onion 0.5 each; diced", "red_pepper 0.5 each", "cherry_tomato 60 g",
    "italian_seasoning 1 tsp"],
  ["Season the chicken and cook over high heat 5 minutes.", "Top the flatbread with tomato paste, mozzarella, chicken, onion, pepper, tomatoes and herbs.",
   "Bake at 350°F for 10 minutes."],
  servings=1, cook=15, cuisine="Italian-inspired", fridge=2, freezes=False)

J(JC, 76, "jc-lean-stuffed-peppers", "Lean Chicken Stuffed Peppers", 210, [
    "chicken_breast 540 g; small pieces", "red_pepper 4 each; halved", "salt 1 tsp", "black_pepper 1 tsp", "olive_oil 1 tsp", "garlic_powder 1 tbsp",
    "paprika 1 tbsp; smoked", "onion 1 each; finely chopped", "zucchini 0.5 each; chopped", "jalapeno 1 each", "light_cheddar 40 g"],
  ["Season the chicken.", "Cook the onion and zucchini with the same spices 5 minutes and set aside, then brown the chicken 5 minutes and mix back in.",
   "Fill the pepper halves and bake at 350°F for 15 minutes, then top with jalapeño and cheese and bake 5 more."],
  servings=3, cook=25, cuisine="Mexican-inspired", notes="A serving is 3 pepper halves (the book counts 8 halves, about 2⅔ servings).")

J(JC, 77, "jc-one-pot-cajun-chicken-rice", "One Pot Cajun Chicken & Rice", 560, [
    "chicken_breast 540 g; butterflied", "creole_seasoning 1 tbsp; Cajun", "olive_oil 1 tbsp", "onion 1 each; diced", "red_pepper 1 each; diced",
    "jalapeno 1 each; chile pepper", "white_rice 185 g ~rice; 1 cup", "water 420 g", "creole_seasoning 1 tsp"],
  ["Rub the chicken with the Cajun seasoning and oil.", "Sear 5 minutes, flip, lower the heat, and add the onion, pepper, chile, rice, water and more seasoning.",
   "Cover and simmer 10 to 12 minutes, stirring once at 6 minutes."],
  servings=2, cook=20, cuisine="Cajun-inspired", notes="The book's 1 cup of rice for 2 servings is generous; we kept it.")

J(JC, 78, "jc-pizza-bites", "High Protein Rice Cake Pizza Bites", 93, [
    "rice_cakes 6 each", "chicken_breast 225 g; cooked weight 150 g", "olive_oil 1 tsp", "salt 1 tsp", "garlic_powder 1 tsp", "paprika 1 tsp",
    "italian_seasoning 2 tsp", "tomato_paste 60 g", "mozz_shredded 55 g", "red_onion 0.5 each; finely chopped", "red_pepper 0.5 each; finely chopped",
    "tomato 0.5 each; chopped"],
  ["Season and cook the chicken 4 minutes a side, then shred.", "Spread tomato paste on the rice cakes and top with cheese, chicken and veg.",
   "Bake at 350°F for 8 minutes and eat hot."],
  meals=("snack", "lunch"), servings=6, cook=15, cuisine="Italian-inspired", fridge=2, freezes=False, notes="A serving is one rice cake.")

J(JC, 79, "jc-cheesy-beef-bolognese-tacos", "Cheesy Beef Bolognese Tacos", 249, [
    "beef_95 400 g", "onion 1 each; diced", "carrot 3 each; grated", "olive_oil 2 tsp", "salt 1 tsp", "black_pepper 1 tsp", "tomato_paste 50 g",
    "oregano 1 tsp", "garlic_powder 1 tsp", "paprika 1.5 tsp; smoked", "diced_tomatoes 400 g", "flour_tortilla 6 each; mini", "mozz_shredded 50 g",
    "parmesan 0; optional"],
  ["Cook the onion and carrot with the salt, pepper and tomato paste 5 minutes.", "Add the beef and spices and brown 5 to 8 minutes, then the tomatoes for 4 to 5.",
   "Dip each tortilla in the sauce, fill with beef and mozzarella and toast both sides in a second pan."],
  servings=6, cook=25, cuisine="Italian-Mexican", notes="A serving is one taco.")

J(JC, 80, "jc-double-double-cheeseburgers", "Double-Double Style Smash Cheeseburgers", 502, [
    "beef_95 400 g; 4 balls", "bun 2 each", "tomato 0.5 each; 2 slices", "american_cheese 60 g; 4 light slices", "onion 0.25 each; thin",
    "romaine 1 cup", "pickles 20 g", "light_butter 20 g", "light_mayo 30 g", "ketchup 20 g; reduced sugar", "pickles 7 g; the juice",
    "paprika 0.5 tsp; smoked", "onion_powder 0.5 tsp", "black_pepper 0.5 tsp"],
  ["Roll the beef into 4 balls, season and chill. Mix the special sauce.",
   "Smash the balls thin in a hot buttered pan, cook 2 to 3 minutes, flip and top with cheese, then cover with a splash of water to melt.",
   "Build: sauce, lettuce, tomato, patty, onion, patty, bun."],
  servings=2, cook=10, cuisine="American", fridge=2, freezes=False)

J(JC, 81, "jc-chinese-beef-stir-fry", "Chinese Beef Stir Fry", 487, [
    "lean_steak 400 g; thin strips", "soy_sauce 18 g", "black_pepper 1 tsp", "garlic_powder 1 tsp", "baking_soda 1 tsp; optional",
    "soy_sauce 35 g", "oyster_sauce 40 g", "sesame_oil 10 g", "water 25 g", "garlic_powder 0.5 tsp", "sesame_seeds 1 tsp",
    "red_pepper 0.5 each; sliced", "scallion 3 each", "white_rice_cooked 240 g"],
  ["Marinate the beef with the soy sauce, pepper, garlic powder and baking soda. Mix the sticky sauce.",
   "Sear the beef 3 minutes a side and set aside.", "Soften the pepper 5 minutes, add the sauce and bubble to thicken, then toss in the beef and green onion. Serve with rice."],
  servings=2, cook=15, cuisine="Chinese-inspired")

J(JC, 82, "jc-creamy-beef-pasta", "High Protein Creamy Beef Pasta", 478, [
    "olive_oil 2 tsp", "garlic 4 clove", "red_pepper 1 each", "tomato 1 each", "salt 1 tsp", "black_pepper 1 tsp", "italian_seasoning 2 tsp", "paprika 2 tsp",
    "light_cream_cheese 100 g", "beef_95 300 g", "pasta 120 g ~pasta; fusilli", "parmesan 10 g"],
  ["Boil the pasta, saving ½ cup of the water.", "Soften the garlic, pepper and tomato with seasoning 5 minutes, then blend with the pasta water and cream cheese.",
   "Brown the beef 5 minutes with the same seasoning, then add the pasta and sauce and top with Parmesan."],
  servings=2, cook=25, cuisine="Italian-inspired")

J(JC, 83, "jc-high-protein-lasagna", "High Protein Lasagna", 465, [
    "ff_cottage 200 g", "light_cream_cheese 200 g", "parmesan 30 g", "milk_1pct 65 ml", "italian_seasoning 1 tsp", "garlic_powder 1 tsp",
    "olive_oil 1.5 tsp", "onion 1 each; finely chopped", "carrot 2 each; grated", "salt 1 tsp", "black_pepper 1 tsp", "tomato_paste 50 g",
    "beef_95 500 g", "paprika 1 tbsp; smoked", "beef_broth 140 ml", "diced_tomatoes 400 g", "garlic_powder 1 tsp", "italian_seasoning 1 tsp",
    "pasta 210 g; lasagna sheets", "mozz_shredded 75 g", "basil 0; a few leaves"],
  ["Blend the cottage cheese, cream cheese, Parmesan, milk, herbs and garlic into a white sauce.",
   "Cook the onion, carrot, salt, pepper and tomato paste 5 minutes, add the beef and paprika for 5, then the stock, tomatoes and seasoning. Simmer 10 to 15 minutes.",
   "Boil the lasagna sheets 6 minutes.", "Layer meat, sheets and white sauce three times in a 9-inch dish, top with mozzarella and bake at 350°F for 25 to 30 minutes."],
  servings=5, cook=60, cuisine="Italian-American", notes="The book doesn't give a serving count; 5 servings matches its calories.")

J(JC, 84, "jc-spaghetti-bolognese", "Healthy Spaghetti Bolognese", 526, [
    "pasta 120 g ~pasta; spaghetti", "olive_oil 2 tsp", "garlic 4 clove; minced", "onion 1 each; chopped", "celery 20 g; half a stalk, chopped", "carrot 1 each; chopped",
    "beef_95 400 g", "tomato_paste 2 tbsp", "diced_tomatoes 400 g", "salt 1.5 tsp", "black_pepper 1 tsp", "basil_dried 1 tbsp", "parmesan 20 g"],
  ["Soften the garlic 2 minutes, then the onion, celery and carrot 5.", "Brown the beef 5 minutes, add the tomato paste, tomatoes and seasoning.",
   "Boil the spaghetti 8 minutes, add ½ cup of its water to the sauce, and simmer covered 10 minutes.", "Serve topped with Parmesan and basil."],
  servings=2, cook=30, cuisine="Italian-American")

J(JC, 85, "jc-one-pan-tomato-beef-pasta", "One-Pan Tomato Beef Pasta", 480, [
    "olive_oil 1 tsp", "beef_95 300 g", "onion 1 each; chopped", "garlic_powder 1 tsp", "italian_seasoning 1 tbsp", "salt 1 tsp", "black_pepper 1 tsp",
    "worcestershire 1 tbsp", "marinara 1 cup", "red_pepper 1 cup; chopped", "water 475 g", "ww_pasta 135 g ~pasta", "mozz_shredded 0; optional"],
  ["Brown the beef with the onion, seasoning and Worcestershire 8 minutes.", "Add the pasta sauce, peppers, water and dry pasta.",
   "Cover and simmer 15 to 18 minutes, stirring now and then, until the pasta is tender."],
  servings=2, cook=30, cuisine="Italian-American")

J(JC, 86, "jc-beefy-pasta", "Beefy Roasted Pepper Pasta", 550, [
    "beef_95 200 g", "ww_pasta 150 g ~pasta; about 1¾ cups", "olive_oil 1 tbsp", "garlic 4 clove", "red_pepper 1 each", "tomato 1 each", "salt 1.5 tsp",
    "black_pepper 1 tsp", "italian_seasoning 1 tbsp", "red_pepper_flakes 1 tsp", "light_cream_cheese 22 g", "paprika 1 tsp", "parmesan 10 g"],
  ["Boil the pasta, saving ½ cup of the water.", "Fry the garlic golden, add the pepper, tomato and seasoning until soft, then blend with the pasta water and cream cheese.",
   "Brown the beef 5 minutes with the same seasoning and paprika, then add the pasta and sauce and top with Parmesan."],
  servings=2, cook=25, cuisine="Italian-inspired")

J(JC, 87, "jc-mongolian-beef", "Mongolian Beef", 573, [
    "lean_steak 400 g; thin strips", "olive_oil 1 tsp", "soy_sauce 1 tbsp", "rice_vinegar 1 tbsp", "baking_soda 0.5 tsp", "cornstarch 12 g",
    "white_pepper 1 tsp", "soy_sauce 2 tbsp", "oyster_sauce 1 tbsp", "rice_vinegar 1 tsp", "water 120 g", "cornstarch 1 tbsp", "olive_oil 1 tsp",
    "garlic 4 clove; chopped", "ginger 1 tbsp; chopped", "jalapeno 1 each; red chile", "scallion 4 each", "white_rice_cooked 260 g; jasmine"],
  ["Marinate the beef in the oil, soy sauce, vinegar, baking soda, cornstarch and pepper.", "Mix the sauce.",
   "Sear the beef over high heat 1 to 2 minutes a side, then cook the garlic, ginger, chile and green onion 2 to 3 minutes.",
   "Add the sauce until thick, return the beef and serve with rice."],
  servings=2, cook=15, cuisine="Chinese-inspired")

J(JC, 88, "jc-steak-stir-fry", "Steak & Cashew Stir Fry", 290, [
    "lean_steak 200 g; thin strips", "carrot 1 each; diced", "broccoli 100 g", "red_pepper 1 each", "cashews 15 g", "soy_sauce 2 tbsp",
    "worcestershire 2 tbsp", "black_pepper 1 tsp", "garlic 1 tbsp; chopped", "ginger 1 tbsp; chopped", "olive_oil 1 tsp"],
  ["Marinate the steak with half the soy and Worcestershire, the pepper, garlic and ginger.",
   "Cook the veg and cashews with the rest of the sauces 5 minutes and set aside.",
   "Sear the beef over high heat about 5 minutes, then toss the veg back in. Serve with rice."],
  servings=2, cook=15, cuisine="Asian-inspired", notes="Rice isn't included in the calories.")

J(JC, 89, "jc-double-smash-burger", "Double Smash Burger", 550, [
    "beef_95 200 g", "salt 0.5 tsp", "black_pepper 0.5 tsp", "red_onion 20 g; 2 slices", "light_cheddar 20 g; 1 slice", "bun 1 each", "romaine 0.5 cup",
    "tomato 0.25 each", "pickles 15 g", "mustard 1 tsp", "sriracha 1 tsp", "light_mayo 1 tsp", "butter 3 g"],
  ["Roll the beef into 2 balls and season.", "Smash in a hot buttered pan with onion slices alongside, cook 2 minutes and flip.",
   "Top one patty with cheese, stack, and toast the bun.", "Spread the mustard-sriracha-mayo sauce and build with lettuce, patties, tomato, onion and pickles."],
  servings=1, cook=10, cuisine="American", fridge=2, freezes=False)

J(JC, 90, "jc-high-protein-kebab", "High Protein Beef Kebab Wraps", 405, [
    "beef_95 300 g", "garlic 3 clove; minced", "salt 1 tsp", "black_pepper 1 tsp", "cumin 2 tsp", "paprika 2 tsp; smoked", "cilantro 1 tbsp",
    "greek_yogurt 100 g; low-fat", "garlic_powder 1 tsp", "lemon 0.75 each; juiced", "mint 1 g", "pita 2 each; whole wheat",
    "iceberg 1 cup; shredded", "red_onion 0.25 each", "tomato 1 each; sliced", "sriracha 0; to taste"],
  ["Mix the beef with the garlic, spices and cilantro and chill 10 minutes.", "Shape onto 6 skewers and bake at 450°F for 10 minutes.",
   "Stir the yogurt, salt, pepper, garlic, lemon and herbs into a white sauce.",
   "Fill each flatbread with sauce, lettuce, tomato, onion and 3 kebabs."],
  servings=2, cook=10, cuisine="Middle Eastern", fridge=3, freezes=True, tip="Freeze the cooked kebabs; build the wraps fresh.")

J(JC, 91, "jc-loaded-fries", "Loaded Beef Fries", 520, [
    "potato 200 g; fries", "olive_oil 1 tsp", "salt 1 tsp", "paprika 1 tsp", "beef_95 200 g", "onion 0.5 each", "red_pepper 0.5 each",
    "salt 1 tsp", "cumin 1 tsp", "garlic_powder 1 tsp", "paprika 1 tsp", "oregano 1 tsp", "worcestershire 1 tbsp", "mozz_shredded 25 g",
    "light_mayo 20 g", "sriracha 10 g", "lemon 0.33 each; juiced", "jalapeno 0; optional"],
  ["Toss the fries with oil, salt and paprika and bake at 430°F for 15 to 20 minutes.",
   "Brown the beef with the onion, pepper, spices and Worcestershire, then melt the cheese on top.",
   "Pile the beef on the fries with jalapeños and the sriracha mayo."],
  servings=1, cook=25, cuisine="Tex-Mex", fridge=2, tip=FRIES_TIP)

J(JC, 92, "jc-crispy-salmon-fried-rice", "Crispy Salmon Fried Rice", 531, [
    "salmon 700 g; skinless, cubed", "garlic_powder 1 tsp", "onion_powder 1 tsp", "paprika 1 tsp", "black_pepper 1 tsp", "soy_sauce 18 ml",
    "cornstarch 20 g", "olive_oil 1 tsp", "mixed_veg 150 g", "egg 2 each", "white_rice_cooked 480 g", "soy_sauce 20 ml", "oyster_sauce 20 g",
    "light_mayo 30 g", "sriracha 15 g", "lemon 0; a squeeze", "scallion 0; to garnish", "sesame_seeds 0; to garnish"],
  ["Toss the salmon with the spices, soy sauce and cornstarch and pan-fry in batches 2 to 3 minutes until crisp.",
   "Cook the veg 2 minutes, scramble in the eggs, then add the rice, soy sauce and oyster sauce.",
   "Top with the salmon and a drizzle of spicy lemon mayo, and divide into 4."],
  cook=25, cuisine="Asian-inspired", fridge=3, freezes=False)

MANGO_SALSA = ["red_onion 0.5 each; finely chopped", "red_pepper 0.5 each; finely chopped", "green_pepper 0.5 each; finely chopped", "lime 0.5 each; juiced"]

J(JC, 93, "jc-shrimp-tacos-mango", "Shrimp Tacos with Mango Sauce", 214, [
    "shrimp 500 g; raw", "paprika 1.5 tsp", "garlic_powder 1 tsp", "cumin 1 tsp", "salt 1 tsp", "black_pepper 1 tsp", "lime 0.5 each; juiced", "olive_oil 1 tsp",
    "mango 140 g", "plain_yogurt 100 g; low-fat", "lime 0.5 each; juiced", MANGO_SALSA, "corn_tortilla 5 each; street-size", "avocado 75 g; thin slices",
    "cilantro 0; to garnish"],
  ["Toss the shrimp with the spices, lime and oil.", "Blend the mango, yogurt, a pinch of salt, pepper, garlic and pepper flakes, and lime into a sauce.",
   "Sear the shrimp 2 to 3 minutes a side. Mix the onion, peppers, seasoning and lime into a salsa.",
   "Toast the tortillas and fill with shrimp, salsa, avocado and mango sauce."],
  servings=5, cook=10, cuisine="Mexican-inspired", fridge=2, freezes=False, notes="A serving is one taco; the mango sauce makes extra.")

J(JC, 94, "jc-salmon-power-bowl", "Salmon Power Bowl", 594, [
    "salmon 375 g; skinless, cubed", "garlic 1 tbsp", "red_pepper_flakes 0.5 tsp", "paprika 1 tsp", "soy_sauce 1 tbsp", "honey 18 g", "lemon 0.5 each; juiced",
    "cucumber 0.5 each; sliced", "soy_sauce 1.5 tbsp", "garlic_powder 0.5 tsp", "rice_vinegar 1 tsp", "white_rice_cooked 200 g; jasmine",
    "carrot 1 each; sliced", "red_onion 0.25 each; sliced", "avocado 100 g", "light_mayo 20 g", "sriracha 10 g", "sesame_seeds 0; to garnish"],
  ["Toss the salmon with the seasoning.", "Mix the cucumber with the soy sauce, garlic, pepper flakes and vinegar.",
   "Pan-fry the salmon 2 to 3 minutes a side.", "Serve on rice with the cucumber salad, carrot, onion, avocado and spicy mayo."],
  servings=2, cook=15, cuisine="Japanese-inspired", fridge=2, freezes=False)

J(JC, 95, "jc-honey-garlic-shrimp-stir-fry", "Honey Garlic Shrimp Stir Fry", 436, [
    "shrimp 475 g", "garlic 4 clove; minced", "paprika 1 tsp; smoked", "black_pepper 1 tsp", "red_pepper_flakes 0.75 tsp", "honey 1 tbsp",
    "lemon 0.5 each; juiced", "soy_sauce 1 tbsp", "olive_oil 1.5 tsp", "red_onion 1 each", "red_pepper 0.5 each; red and yellow", "broccoli 100 g",
    "garlic 2 clove", "soy_sauce 1 tbsp", "honey 1 tbsp", "white_rice_cooked 240 g", "sesame_seeds 0; optional"],
  ["Toss the shrimp with the garlic, spices, honey, lemon and soy sauce.", "Cook 2 minutes a side and set aside.",
   "Stir-fry the veg 3 to 4 minutes, caramelize the garlic, soy and honey in the middle, then add the rice and shrimp."],
  servings=2, cook=15, cuisine="Asian-inspired", fridge=3, freezes=False)

J(JC, 96, "jc-creamy-shrimp-pasta", "Creamy Shrimp Pasta", 490, [
    "shrimp 400 g", "garlic 4 clove; minced", "italian_seasoning 1 tbsp", "paprika 1 tsp", "salt 1 tsp", "black_pepper 1 tsp", "red_pepper_flakes 0.5 tsp",
    "lemon 0.5 each; juiced", "olive_oil 1.5 tsp", "pasta 125 g ~pasta; linguine", "milk_1pct 165 ml", "light_cream_cheese 95 g", "parmesan 20 g",
    "italian_seasoning 0.5 tsp", "garlic_powder 0.5 tsp", "spinach 1 cup"],
  ["Marinate the shrimp. Boil the pasta 8 minutes, saving some water.", "Cook the shrimp 3 to 4 minutes and set aside.",
   "On low heat stir the milk, cream cheese, Parmesan, herbs, garlic and a splash of pasta water until thick.", "Add the spinach, shrimp and pasta."],
  servings=2, cook=20, cuisine="Italian-American", fridge=3, freezes=False)

J(JC, 97, "jc-shrimp-tacos-2", "Shrimp Tacos with Mango Cilantro Sauce", 233, [
    "shrimp 500 g; raw", "paprika 1.5 tsp", "garlic_powder 1 tsp", "cumin 1 tsp", "salt 1 tsp", "black_pepper 1 tsp", "lime 0.5 each; juiced", "olive_oil 1 tsp",
    "mango 100 g", "plain_yogurt 25 g; low-fat", "lime 0.5 each; juiced", "cilantro 2 tbsp", MANGO_SALSA, "corn_tortilla 5 each; street-size",
    "avocado 50 g; thin slices"],
  ["Toss the shrimp with the spices, lime and oil.", "Blend the mango, yogurt, seasoning and lime, then stir in chopped cilantro.",
   "Sear the shrimp 3 minutes a side and mix the salsa.", "Toast the tortillas and fill with shrimp, salsa, avocado and mango sauce."],
  servings=5, cook=10, cuisine="Mexican-inspired", fridge=2, freezes=False, notes="A serving is one taco.")

J(JC, 98, "jc-creamy-salmon-pasta", "Creamy Sun-Dried Tomato Salmon Pasta", 640, [
    "salmon 480 g", "ww_pasta 160 g ~pasta; about 1¾ cups", "garlic 4 clove", "sundried_tomato 30 g", "onion 1 each; chopped", "salt 1.5 tsp",
    "black_pepper 1 tsp", "italian_seasoning 1 tbsp", "light_cream_cheese 30 g", "skim_milk 120 ml"],
  ["Boil the pasta, saving ½ cup of the water.", "Soften the garlic, sun-dried tomatoes and onion with seasoning about 5 minutes, then blend with the pasta water, cream cheese and milk.",
   "Season the salmon and cook 6 minutes a side.", "Toss the pasta with the sauce on low heat and top with the salmon."],
  servings=3, cook=25, cuisine="Italian-inspired", fridge=2, freezes=False,
  notes="The book doesn't say how many servings; 3 matches its calories.")

J(JC, 99, "jc-honey-salmon-rice", "Honey Mustard Salmon & Rice", 615, [
    "salmon 500 g; 2 fillets", "mustard 1 tbsp; Dijon", "garlic 4 clove; crushed", "lemon 0.5 each; juiced", "paprika 1 tsp", "parsley_dried 1 tsp",
    "red_pepper_flakes 0.5 tsp", "salt 0.5 tsp", "honey 1 tsp", "broccoli 1 cup", "asparagus 100 g", "garlic_powder 0.5 tsp",
    "white_rice_cooked 220 g; jasmine"],
  ["Mix the mustard, garlic, lemon, spices and honey and spread over the salmon on a lined tray.",
   "Broil 6 to 10 minutes without overcooking.", "Stir-fry or roast the broccoli and asparagus with salt, pepper, garlic and lemon. Serve with rice."],
  servings=2, cook=15, cuisine="American", fridge=2, freezes=False)

J(JC, 100, "jc-tuna-stir-fry", "Tuna Stir Fry", 325, [
    "olive_oil 1 tsp", "red_onion 1 each; thin", "red_pepper 1 each; red and yellow", "broccoli 1 cup", "red_pepper_flakes 0.5 tsp",
    "parsley_dried 1 tsp", "garlic_powder 1 tsp", "paprika 1 tsp", "tuna 220 g; 2 cans, drained", "white_rice_cooked 160 g",
    "soy_sauce 1 tbsp", "oyster_sauce 1 tbsp", "sesame_seeds 0; optional"],
  ["Cook the veg and spices in the oil 2 minutes, add the tuna for 2 more.", "Add the rice, soy and oyster sauce and cook 2 minutes."],
  servings=2, cook=10, cuisine="Asian-inspired", fridge=3, freezes=False)

J(JC, 101, "jc-fresh-salmon-bowl", "Fresh Salmon Bowl", 800, [
    "salmon 240 g; 2 fillets, cubed", "white_rice_cooked 160 g; jasmine", "carrot 1 each; peeled", "red_pepper 0.5 each", "edamame 50 g",
    "apple 0.5 each; thinly sliced", "avocado 75 g", "scallion 0; to garnish", "sesame_seeds 0; to garnish",
    "soy_sauce 1 tbsp", "sriracha 1 tbsp", "lime 1 each; juiced"],
  ["Cube the salmon and coat with the soy-sriracha-lime dressing.", "Sear 2 minutes a side.",
   "Build on rice with the vegetables, apple and avocado, and drizzle with more dressing."],
  servings=1, cook=10, cuisine="Japanese-inspired", fridge=1, freezes=False,
  notes="The book counts this as one big bowl (800 kcal).")

J(JC, 102, "jc-tuna-pasta-bake", "Tuna Pasta Bake", 340, [
    "pasta 100 g ~pasta", "tuna 165 g; 1 to 2 cans", "red_pepper 1 each", "onion 1 each", "garlic 4 clove", "diced_tomatoes 400 g", "mozz_shredded 30 g",
    "italian_seasoning 1 tsp", "red_pepper_flakes 0.5 tsp", "salt 1 tsp", "black_pepper 1 tsp", "olive_oil 1 tsp"],
  ["Boil the pasta.", "Cook the onion, garlic, pepper and tomatoes with the seasoning 5 minutes.",
   "Stir in the tuna and pasta, top with mozzarella and bake at 350°F for 10 minutes."],
  servings=2, cook=25, cuisine="Italian-inspired", fridge=3)

J(JC, 103, "jc-fresh-shrimp-salad", "Fresh Shrimp Salad", 425, [
    "shrimp 250 g", "salt 1 tsp", "garlic_powder 1.5 tsp", "paprika 1 tsp", "red_pepper_flakes 0.1 tsp", "lemon 0.5 each; juiced",
    "spinach 2 cup; mixed greens", "cherry_tomato 100 g", "red_onion 0.5 each", "blueberries 0.25 cup", "avocado 75 g",
    "mustard 1 tbsp", "honey 1 tsp", "black_pepper 0.5 tsp"],
  ["Season the shrimp. Slice the tomatoes, onion and avocado.", "Arrange the greens, tomatoes, onion, blueberries and avocado in a bowl.",
   "Whisk the honey mustard with salt, pepper, garlic and lemon.", "Sear the shrimp until golden, add to the salad and dress."],
  servings=1, cook=10, cuisine="American", fridge=1, freezes=False)

J(JC, 104, "jc-garlic-parmesan-fries", "Garlic Parmesan Fries", 356, [
    "potato 250 g; thin fries", "garlic_powder 1 tbsp", "oregano 1 tbsp", "black_pepper 1.5 tsp", "parmesan 20 g; divided", "cornstarch 1 tsp",
    "salt 0.5 tsp", "parsley 0; to garnish", "light_mayo 1 tbsp", "greek_yogurt 1.5 tbsp; nonfat", "garlic_powder 1 tsp", "paprika 0.5 tsp; smoked"],
  ["Toss the fries with the garlic, oregano, pepper, half the Parmesan, cornstarch and a spray of oil.",
   "Bake at 425°F for 25 to 30 minutes (or air fry 12 to 14).", "Finish with salt, the rest of the Parmesan and parsley, with the garlic dip."],
  meals=("side", "snack"), servings=1, cook=30, cuisine="American", fridge=1, freezes=False,
  notes="The book's protein figure for this one looks like a misprint.")

J(JC, 105, "jc-crispy-fries", "Low Calorie Crispy Fries", 351, [
    "potato 300 g; fries", "paprika 1 tbsp; smoked", "black_pepper 1 tbsp", "garlic_powder 1 tbsp", "cornstarch 1 tbsp",
    "ff_yogurt 80 g", "light_mayo 20 g", "garlic_powder 1 tsp", "paprika 1 tsp", "salt 0.25 tsp"],
  ["Toss the fries with the spices and cornstarch on a lined tray.", "Bake at 430°F for 20 to 23 minutes.", "Salt and serve with the garlic dip."],
  meals=("side", "snack"), servings=1, cook=25, cuisine="American", fridge=1, freezes=False,
  notes="The book's protein figure for this one looks like a misprint.")

J(JC, 106, "jc-golden-yellow-rice", "Golden Yellow Rice", 213, [
    "olive_oil 1 tsp", "onion 0.5 each; chopped", "carrot 0.5 each; chopped", "red_pepper 0.5 each; chopped", "white_rice 200 g ~rice; basmati",
    "salt 1 tsp", "black_pepper 0.5 tsp", "paprika 0.5 tsp", "garlic_powder 0.5 tsp", "turmeric 0.5 tsp", "chicken_broth 420 ml; or water",
    "parsley 0; to garnish"],
  ["Soften the onion, carrot and pepper in the oil 3 to 4 minutes.", "Toast the rice with the seasoning 2 to 3 minutes.",
   "Add the broth, bring to a light boil, cover and simmer 8 to 10 minutes."],
  meals=("side",), servings=4, cook=20, cuisine="Middle Eastern")

# ---- Jalal's Cookbook: breakfast
BF = dict(meals=("breakfast",), fridge=1, freezes=False)
SPICY_MAYO = ["light_mayo 1 tbsp", "sriracha 1 tsp"]

J(JC, 108, "jc-spicy-creamy-breakfast-wraps", "Spicy Creamy Egg Breakfast Wraps", 311, [
    "egg 3 each; boiled, whole", "egg_white 99 g; whites of 3 more boiled eggs", "light_cream_cheese 80 g", "sriracha 1.5 tbsp", "red_onion 2 tbsp; chopped",
    "parsley 1 tbsp", "sundried_tomato 15 g; optional", "salt 0.5 tsp", "black_pepper 0.5 tsp", "red_pepper_flakes 0.25 tsp",
    "low_carb_tortilla 3 each", "iceberg 1 cup; shredded", "mozz_shredded 45 g"],
  ["Boil 6 eggs for 8 minutes and peel. Keep 3 yolks and all the whites.",
   "Mash the 3 yolks with the cream cheese, sriracha, onion, parsley, sun-dried tomato and seasoning, then fold in the chopped whites.",
   "Fill the wraps with lettuce, egg mix and cheese, fold and toast in a pan."],
  servings=3, cook=15, cuisine="American", **{**BF, "fridge": 2})

J(JC, 109, "jc-crispy-potatoes-scrambled-eggs", "Crispy Potatoes & Scrambled Eggs", 451, [
    "potato 250 g; small cubes", "salt 1 tsp", "black_pepper 0.5 tsp", "garlic_powder 1 tsp", "oregano 1 tsp", "paprika 1 tsp", "egg 2 each",
    "egg_white 99 g; 3 whites", "olive_oil 1.5 tsp", SPICY_MAYO, "parsley 0; to garnish"],
  ["Season the potato cubes and microwave 4 to 5 minutes until soft.", "Pan-fry in the oil 4 minutes, add paprika and cook 4 more until golden.",
   "Scramble the eggs gently on low heat and serve with spicy mayo."],
  servings=1, cook=15, cuisine="American", **BF)

J(JC, 110, "jc-cheesecake-french-toast", "Strawberry Cheesecake French Toast", 446, [
    "egg 2 each", "egg_white 66 g; 2 whites", "almond_milk 0.25 cup", "vanilla 1 tsp", "cinnamon 1 tsp", "ww_bread 2 slice",
    "light_cream_cheese 80 g", "strawberries 0.5 cup; chopped", "jam 1 tsp; low sugar"],
  ["Whisk the eggs, whites, milk, vanilla and cinnamon and soak the bread.", "Mix the cream cheese, strawberries and jam.",
   "Cook the bread 2 minutes a side and layer with the strawberry cream."],
  servings=1, cook=10, cuisine="American", **BF)

J(JC, 111, "jc-high-protein-egg-sandwich", "High Protein Egg Salad Sandwich", 324, [
    "egg 2 each; boiled", "egg_white 132 g; whites of 4 more boiled eggs", "light_cream_cheese 2 tbsp", "salt 0.5 tsp", "black_pepper 0.5 tsp",
    "onion_powder 0.5 tsp", "paprika 0.5 tsp", "scallion 2 each", "ww_bread 4 slice", "romaine 1 cup", "red_pepper_flakes 0; to taste"],
  ["Boil 6 eggs 8 minutes; keep 2 yolks and all the whites.", "Mash the yolks with the cream cheese, seasoning and green onion, then fold in the chopped whites.",
   "Pile onto toasted bread with lettuce."],
  servings=2, cook=10, cuisine="American", **{**BF, "meals": ("breakfast", "lunch"), "fridge": 2})

J(JC, 112, "jc-breakfast-wrap", "Turkey Bacon Breakfast Wrap", 446, [
    "turkey_bacon 4 slice", "egg 1 each", "egg_white 99 g; 3 whites", "flour_tortilla 1 each; whole wheat", "spinach 1 cup", "tomato 0.5 each; 3 slices",
    "avocado 50 g", SPICY_MAYO],
  ["Crisp the turkey bacon, then pour the eggs over it.", "Lower the heat and lay the wrap on top; cook through and flip.",
   "Add spinach, tomato, seasoning, avocado and spicy mayo, and fold."],
  servings=1, cook=10, cuisine="American", **BF)

J(JC, 113, "jc-breakfast-pizza", "Tortilla Breakfast Pizza", 376, [
    "low_carb_tortilla 1 each", "egg 2 each", "egg_white 66 g; 2 whites", "cherry_tomato 4 each; halved", "red_pepper 0.25 each", "red_onion 2 tbsp",
    "salt 0.25 tsp", "oregano 0.5 tsp", "red_pepper_flakes 0; to taste", "mozz_shredded 25 g"],
  ["Line a round pan with parchment and press in the tortilla.", "Pour in the eggs and top with the veg, seasoning and cheese.",
   "Bake or air fry at 350°F for 10 minutes."],
  servings=1, cook=10, cuisine="Italian-inspired", **BF)

J(JC, 114, "jc-pancake-tacos", "Pancake Breakfast Tacos", 186, [
    "oats 50 g", "greek_yogurt 125 g; nonfat", "egg 1 each", "egg_white 33 g", "baking_powder 1 tsp", "salt 0.1 tsp",
    "egg 1 each; for the filling", "egg_white 99 g; 3 whites", "turkey_bacon 3 slice", "mozz_shredded 10 g", "sriracha 0; to taste"],
  ["Blend the oats, yogurt, eggs, baking powder and salt into a batter.", "Cook small pancakes 1½ to 2 minutes a side.",
   "Scramble the filling eggs, crisp the turkey bacon, and fill the pancakes with them, cheese and sriracha."],
  servings=4, cook=15, cuisine="American", **BF, notes="A serving is one taco.")

J(JC, 115, "jc-blt-egg-sandwich", "BLT Egg Sandwich", 490, [
    "egg 1 each", "egg_white 82 g; 2 to 3 whites", "ww_bread 2 slice", "spinach 0.5 cup", "tomato 0.25 each; 2 slices", "turkey_bacon 4 slice",
    "avocado 50 g", SPICY_MAYO, "red_pepper_flakes 0; to taste"],
  ["Pour the eggs into a sprayed pan and lay both slices of bread on top; cook and flip.",
   "Fold the egg edges in and add spinach, tomato, seasoning, turkey bacon, avocado and spicy mayo.", "Close the sandwich and toast both sides."],
  servings=1, cook=10, cuisine="American", **BF)

J(JC, 116, "jc-cream-stuffed-french-toast", "Cream Stuffed French Toast", 570, [
    "ww_bread 3 slice", "egg 2 each", "egg_white 0.5 cup", "almond_milk 0.25 cup", "vanilla 1 tsp", "cinnamon 1 tsp",
    "light_cream_cheese 1 tbsp", "greek_yogurt 1 tbsp; vanilla", "jam 1 tsp; low sugar", "strawberries 0.5 cup; sliced"],
  ["Whisk the eggs, whites, milk, vanilla and cinnamon and soak the bread.", "Cook 2 minutes a side.",
   "Mix the cream cheese, yogurt and jam and layer with the toast and strawberries."],
  servings=1, cook=10, cuisine="American", **BF)

J(JC, 117, "jc-loaded-breakfast-eggs", "Loaded Breakfast Eggs & Potatoes", 600, [
    "egg 4 each", "potato 1 each; thin fries", "red_pepper 0.75 each", "onion 0.75 each", "jalapeno 1 each; red chile", "salt 1 tsp",
    "black_pepper 1 tsp", "italian_seasoning 1 tsp", "paprika 1 tsp", "olive_oil 1 tbsp"],
  ["Fry the potato strips in the oil 5 to 6 minutes, covered, until crisp.", "Add the onion, pepper and chile with the herbs and paprika for 2 to 3 minutes.",
   "Crack in the eggs, season and cover until set."],
  servings=1, cook=15, cuisine="American", **BF, notes="The calories assume 4 whole eggs; egg whites cut it a lot.")

J(JC, 118, "jc-creamy-scrambled-eggs-toast", "Creamy Scrambled Eggs on Toast", 425, [
    "egg 2 each", "egg_white 66 g; 2 whites", "light_cream_cheese 1 tbsp", "salt 0.25 tsp", "black_pepper 0.25 tsp", "ww_bread 2 slice",
    "chives 0; to garnish", "honey 1 tsp; spicy or plain"],
  ["Scramble the eggs on low heat until 80% done.", "Stir in the cream cheese until creamy and season.",
   "Serve on toast with pepper flakes, chives and a drizzle of honey."],
  servings=1, cook=5, cuisine="American", **BF)

J(JC, 119, "jc-tiramisu-pancakes", "Tiramisu Protein Pancakes", 459, [
    "oats 55 g", "whey_protein 1 scoop; vanilla", "baking_powder 0.5 tsp", "baking_soda 0.1 tsp", "maple 10 g", "instant_coffee 2 tsp; divided",
    "almond_milk 120 ml", "greek_yogurt 135 g; nonfat vanilla", "cocoa 1 tsp"],
  ["Blend the oats, protein, baking powder and soda, maple, a coffee shot (1 tsp instant coffee in a splash of milk) and the milk until smooth.",
   "Cook 4 pancakes on medium-low, 2 minutes then 1.",
   "Stack with a drizzle of coffee and the yogurt between layers, and dust with cocoa."],
  servings=1, cook=10, cuisine="Italian-inspired", **BF)

J(JC, 120, "jc-fluffy-pancakes", "Fluffy Thick Oat Pancakes", 431, [
    "oats 60 g", "egg 1 each", "egg_white 66 g; 2 whites", "greek_yogurt 125 g; vanilla", "vanilla 1 tsp", "baking_powder 1 tsp",
    "blueberries 0.25 cup", "strawberries 0.25 cup"],
  ["Blend everything but the berries and rest the batter a couple of minutes.", "Cook ¼-cup pancakes on low, 1 to 1½ minutes a side.",
   "Stack with berries and sugar-free syrup."],
  servings=1, cook=10, cuisine="American", **BF)

J(JC, 121, "jc-high-protein-quesadilla", "High Protein Breakfast Quesadilla", 450, [
    "egg 1 each", "egg_white 99 g; 3 whites", "low_carb_tortilla 1 each", "spinach 0.5 cup", "tomato 0.25 each; 3 slices", "turkey_bacon 4 slice",
    "mozz_shredded 30 g", "sriracha 0; to taste", "italian_seasoning 0.5 tsp"],
  ["Pour the eggs into a sprayed pan on low; after a minute lay the tortilla on top.", "Cook about 4 minutes, loosen and flip.",
   "Layer spinach, tomato, turkey bacon, cheese, sriracha and herbs on one half, fold, and toast both sides."],
  servings=1, cook=10, cuisine="American", **BF)

J(JC, 122, "jc-loaded-omelette", "Loaded Low Carb Omelette", 380, [
    "egg 2 each", "egg_white 82 g; 2 to 3 whites", "almond_milk 0.25 cup", "turkey_bacon 4 slice", "cherry_tomato 6 each", "salt 0.25 tsp",
    "paprika 0.25 tsp", "garlic_powder 0.25 tsp", "spinach 0.5 cup", "light_cream_cheese 20 g"],
  ["Whisk the eggs with the milk.", "Crisp the turkey bacon, then cook the tomatoes with seasoning 2 minutes and wilt in the spinach, covered.",
   "Stir the bacon and veg into the eggs, pour into the pan on low, dot with cream cheese and cook through (or finish under the broiler 2 minutes)."],
  servings=1, cook=10, cuisine="American", **BF)

J(JC, 123, "jc-breakfast-pizza-2", "Spinach & Chile Breakfast Pizza", 500, [
    "flour_tortilla 1 each; whole wheat", "egg 4 each", "jalapeno 1 each; chile", "tomato 0.5 each; chopped", "spinach 0.5 cup", "salt 0.25 tsp",
    "paprika 0.25 tsp", "mozz_shredded 15 g"],
  ["Press the tortilla into a baking dish with the edges up.", "Add the eggs, chile, tomato, spinach, cheese and seasoning.", "Bake at 350°F for 10 minutes."],
  servings=1, cook=10, cuisine="Italian-inspired", **BF)

J(JC, 124, "jc-cheesecake-overnight-oats", "Strawberry Cheesecake Overnight Oats", 395, [
    "oats 35 g", "whey_protein 1 scoop; vanilla", "light_cream_cheese 65 g; divided", "ff_yogurt 60 g; divided", "jam 30 g; low sugar, divided",
    "almond_milk 25 ml", "granola 12 g", "strawberries 0.25 cup"],
  ["Mix the oats, protein, half the cream cheese and yogurt, half the jam and the milk.",
   "Layer in a jar with granola, the rest of the cream cheese and yogurt mixed together, and jam.",
   "Top with strawberries and granola, and chill 4 hours or overnight."],
  servings=1, prep=5, cook=0, cuisine="American", **{**BF, "fridge": 3})

J(JC, 125, "jc-original-overnight-oats", "Original Protein Overnight Oats", 400, [
    "oats 0.5 cup", "almond_milk 0.33 cup", "greek_yogurt 0.5 cup; low-fat", "strawberries 0.25 cup", "whey_protein 1 scoop", "chia 1 tsp",
    "kiwi 0.5 each; on top"],
  ["Mix the oats, milk, yogurt, strawberries, protein and chia in a jar.", "Chill 3 hours or overnight and top with kiwi and more berries."],
  servings=1, prep=5, cook=0, cuisine="American", **{**BF, "fridge": 3})

J(JC, 126, "jc-breakfast-fried-rice", "Breakfast Fried Rice", 450, [
    "egg 2 each", "egg_white 82 g; 2 to 3 whites", "turkey_bacon 3 slice", "white_rice_cooked 135 g", "onion 0.5 each; thin", "red_pepper 0.5 each",
    "salt 1 tsp", "red_pepper_flakes 0.5 tsp", "parsley_dried 1 tsp", "scallion 0; to garnish"],
  ["Cook the onion, pepper and turkey bacon in a sprayed pan, covered, until the bacon is crisp. Chop the bacon.",
   "Scramble the eggs beside the veg on low heat.", "Add the rice, bacon and seasoning and cook 2 to 3 minutes."],
  servings=1, cook=15, cuisine="Asian-inspired", **{**BF, "fridge": 2})

J(JC, 127, "jc-banana-bread-overnight-oats", "Banana Bread Overnight Oats", 383, [
    "oats 35 g", "banana 50 g; mashed", "ff_yogurt 30 g", "cinnamon 1 tsp", "walnuts 10 g", "whey_protein 1 scoop; vanilla", "almond_milk 60 ml"],
  ["Stir everything together in a jar until creamy.", "Chill at least 4 hours and top with more walnuts and cinnamon."],
  servings=1, prep=5, cook=0, cuisine="American", **{**BF, "fridge": 3})

J(JC, 128, "jc-eggs-on-toast-my-way", "Eggs on Toast My Way", 450, [
    "olive_oil 1 tsp", "egg 2 each", "egg_white 66 g; 2 whites", "salt 0.5 tsp", "red_pepper_flakes 0.5 tsp", "paprika 0.5 tsp", "ww_bread 2 slice",
    "light_cream_cheese 30 g", "spinach 0.5 cup", "avocado 75 g", "sriracha 0; to taste"],
  ["Cook the eggs with the seasoning.", "Spread the toast with cream cheese, add spinach, avocado and sriracha, and top with the eggs."],
  servings=1, cook=5, cuisine="American", **BF)

J(JC, 129, "jc-hi-pro-pancakes", "Hi-Pro Oat Pancakes", 100, [
    "oats 1 cup", "greek_yogurt 1 cup; nonfat", "coconut_flour 0.25 cup", "whey_protein 1 scoop; vanilla", "egg 2 each", "baking_powder 1 tsp",
    "baking_soda 1 tsp", "almond_milk 0.25 cup", "vanilla 1 tsp", "blueberries 0; to serve"],
  ["Blend everything until completely smooth.", "Cook ¼-cup pancakes on medium about 2 minutes a side until golden.", "Serve with berries and low-sugar syrup."],
  servings=9, cook=20, cuisine="American", **{**BF, "fridge": 3, "freezes": True}, notes="A serving is one pancake.")

J(JC, 130, "jc-french-toast-muffins", "French Toast Muffins", 103, [
    "white_bread 8 slice; low-calorie", "egg_white 1 cup", "almond_milk 1 cup", "whey_protein 1 scoop", "vanilla 1 tsp", "cinnamon 1 tsp",
    "applesauce 40 g; a teaspoon per muffin"],
  ["Whisk the egg whites, milk, protein, vanilla and cinnamon.", "Cube the bread and soak it in the mix.",
   "Divide into 8 sprayed muffin cups, top each with a spoon of applesauce, and bake at 350°F for 20 to 25 minutes."],
  servings=8, cook=25, cuisine="American", **{**BF, "fridge": 4, "freezes": True}, notes="A serving is one muffin.")

J(JC, 131, "jc-breakfast-eggs-potato", "Breakfast Eggs & Potato Hash", 430, [
    "potato 1 each; diced", "salt 0.5 tsp", "black_pepper 0.25 tsp", "paprika 0.5 tsp", "onion 0.5 each", "red_pepper 0.5 each", "tomato 1 each",
    "egg 3 each", "egg_white 33 g", "spinach 0.5 cup", "sriracha 0; to taste"],
  ["Fry the potato in a sprayed pan with salt, pepper and paprika about 10 minutes, covered.", "Add the onion and pepper for 2 minutes, then the tomato.",
   "Scramble the eggs in the middle, mix it all together with the spinach, and serve with sriracha."],
  servings=1, cook=15, cuisine="American", **BF)

J(JC, 132, "jc-breakfast-scrambled-wrap", "Breakfast Scrambled Egg Wrap", 475, [
    "egg 2.5 each", "low_carb_tortilla 1 each", "olive_oil 1 tsp", "onion 0.5 each", "red_pepper 0.5 each", "spinach 0.5 cup", "salt 0.5 tsp",
    "garlic_powder 0.5 tsp", "paprika 0.5 tsp", "mozz_shredded 15 g", "avocado 75 g", "sriracha 0; to taste"],
  ["Cook the onion and pepper in the oil with the seasoning 2 minutes, then add the spinach.", "Scramble the eggs beside the veg and mix together.",
   "Fill the tortilla with the eggs, cheese, sriracha and avocado, and roll up."],
  servings=1, cook=10, cuisine="American", **BF)

J(JC, 133, "jc-loaded-egg-sandwich", "Loaded Turkey Egg Sandwich", 500, [
    "egg 2.5 each", "ww_bread 2 slice", "salt 0.25 tsp", "paprika 0.25 tsp", "deli_turkey 3 slice", "red_pepper 0.25 each", "spinach 0.5 cup",
    "sriracha 0; to taste", "light_cheddar 20 g"],
  ["Pour the eggs into a sprayed pan on low and lay both slices of bread on top.", "When nearly set, flip, fold the edges in and season.",
   "Add turkey, pepper, greens, sriracha and cheese, fold over, and toast both sides until crisp."],
  servings=1, cook=10, cuisine="American", **BF)

J(JC, 134, "jc-sweet-potato-pancakes", "Sweet Potato Protein Pancakes", 520, [
    "sweet_potato 400 g; 2 medium", "egg_white 1 cup", "vanilla 1 tsp", "salt 0.5 tsp", "cinnamon 1 tsp", "whey_protein 1 scoop; optional"],
  ["Prick the sweet potatoes and microwave about 8 minutes, then peel and mash.", "Mix in the egg whites, vanilla, salt, cinnamon and protein until smooth.",
   "Cook ¼-cup pancakes 2 minutes a side (about 7) and top with low-sugar syrup."],
  servings=1, cook=20, cuisine="American", **{**BF, "fridge": 3, "freezes": True}, notes="The book counts all 7 pancakes as one serving.")

# ---- Jalal's Cookbook: smoothies, shakes and sweet recipes
SN_ = dict(meals=("snack",), fridge=1, freezes=False, prep=5, cook=0)

J(JC, 136, "jc-red-smoothie", "Red Smoothie", 0, [
    "watermelon 1 cup", "strawberries 1 cup", "raspberries 1 cup", "mint 2 g; 8 to 10 leaves", "lime 0.5 each; juiced", "water 120 g; plus ice"],
  ["Blend everything with a handful of ice until smooth."],
  servings=1, cuisine="American", **SN_, notes="The book gives no calories for this one.")

J(JC, 141, "jc-bangin-protein-smoothie", "Strawberry Banana Protein Smoothie", 500, [
    "banana 1 each; frozen", "strawberries 0.5 cup; frozen", "dates 2 each", "almond_milk 60 ml", "greek_yogurt 1 tbsp", "pb 1 tbsp; or any nut butter",
    "whey_protein 1 scoop; vanilla"],
  ["Blend until thick and smooth, keeping a couple of strawberries back to top it."],
  servings=1, cuisine="American", **{**SN_, "meals": ("breakfast", "snack")})

J(JC, 142, "jc-grenadine-refresher", "Grenadine Summer Refresher", 0, [
    "grenadine 1 tbsp", "strawberries 0.25 cup; diced", "lime 1 each; juice and slices", "water 300 g; sparkling or still, plus ice"],
  ["Fill a big glass with ice, add the grenadine, strawberries and lime, and top up with sparkling water."],
  servings=1, cuisine="American", **SN_, notes="The book gives no calories for this one.")

J(JC, 143, "jc-snickers-shake", "Chocolate Peanut Butter Protein Shake", 500, [
    "banana 100 g; frozen", "dates 2 each", "whey_protein 1 scoop; chocolate", "pb 2 tbsp; crunchy", "cocoa 0.5 tbsp", "almond_milk 1 cup",
    "peanuts 0; crushed, to top"],
  ["Blend everything with a handful of ice for at least 30 seconds.", "Pour and top with crushed peanuts and a drizzle of sugar-free chocolate syrup."],
  servings=1, cuisine="American", **SN_)

J(JC, 145, "jc-fudgy-choc-cookies", "Soft & Fudgy Chocolate Oat Cookies", 108, [
    "oats 80 g; blended", "whey_protein 1 scoop; optional", "baking_powder 1 tsp", "salt 0.5 tsp", "cocoa 1 tbsp", "applesauce 125 g", "honey 30 g",
    "choc_chips 15 g; dark"],
  ["Mix the blended oats, protein, cocoa, baking powder, salt, applesauce and honey, then fold in the chocolate chips.",
   "Spoon 6 cookies onto a lined tray and bake at 350°F for 7 minutes. Cool 5 minutes on a rack."],
  servings=6, cuisine="American", **{**SN_, "cook": 7, "fridge": 4, "freezes": True}, notes="A serving is one cookie.")

J(JC, 146, "jc-protein-ice-cream", "Mango Strawberry Protein Ice Cream", 450, [
    "mango 1 cup; frozen", "strawberries 1 cup; frozen", "greek_yogurt 1 cup; low-fat", "whey_protein 1.5 scoop; vanilla"],
  ["Blend at least 5 minutes until thick and smooth.", "Spread in a container and freeze 3 to 4 hours."],
  servings=1, cuisine="American", **{**SN_, "freezes": True}, notes="The book counts the whole batch as one serving.")

J(JC, 147, "jc-chewy-pb-cookies", "Chewy Peanut Butter Protein Cookies", 104, [
    "pb 0.5 cup; natural", "egg 1 each", "egg_white 33 g", "brown_sugar 0.25 cup; coconut sugar", "whey_protein 2 scoop", "baking_soda 0.25 tsp",
    "coconut_flour 2 tbsp", "choc_chips 0.25 cup; dark, optional"],
  ["Mix the peanut butter, eggs and sugar, then the protein, baking soda and coconut flour into a dough. Add chocolate chips if you like.",
   "Spoon 12 cookies onto a lined tray, flatten slightly and bake at 340°F for just 5 minutes."],
  servings=12, cuisine="American", **{**SN_, "cook": 5, "fridge": 5, "freezes": True}, notes="A serving is one cookie. Coconut sugar is counted as brown sugar.")

J(JC, 148, "jc-protein-rice-krispies-bars", "Protein Crispy Rice Bars", 113, [
    "rice_krispies 2 cup", "pb 0.5 cup; melted", "honey 0.33 cup", "whey_protein 2 scoop"],
  ["Mix everything together and press firmly into a dish.", "Drizzle with melted dark chocolate if you like, chill 1 hour, and cut into bars."],
  servings=14, cuisine="American", **{**SN_, "fridge": 7, "freezes": True}, notes="The book doesn't say how many bars; 14 matches its calories.")

J(JC, 149, "jc-cottage-cheese-pancakes", "Fluffy Cottage Cheese Pancakes", 385, [
    "cottage_cheese 200 g; low-fat", "coconut_flour 40 g", "baking_powder 1 tsp", "vanilla 1 tbsp", "egg 1 each", "egg_white 33 g", "blueberries 0.25 cup"],
  ["Blend the cottage cheese, coconut flour, eggs, baking powder and vanilla 2 to 4 minutes and rest 10 minutes.",
   "Cook ¼-cup pancakes on medium about 2 minutes a side (about 6).", "Top with blueberries and low-sugar syrup."],
  servings=1, cuisine="American", **{**SN_, "meals": ("breakfast",), "cook": 15})

J(JC, 150, "jc-golden-smoothie-bowl", "Golden Mango Smoothie Bowl", 500, [
    "mango 150 g; frozen", "banana 150 g; frozen", "almond_milk 125 ml", "greek_yogurt 120 g; low-fat", "whey_protein 1 scoop; optional",
    "turmeric 1 tsp", "chia 1 tsp", "granola 5 g", "blueberries 0.5 cup"],
  ["Blend everything except the toppings 2 to 4 minutes until thick.", "Pour into a bowl and top with chia, granola and blueberries."],
  servings=1, cuisine="American", **{**SN_, "meals": ("breakfast", "snack")})

J(JC, 151, "jc-fudgy-brownie-bowl", "Fudgy Protein Brownie Bowl", 192, [
    "oats 6 g; 1 tbsp oat flour", "cocoa 1.5 tbsp", "whey_protein 0.5 scoop; 2 tbsp vanilla", "applesauce 2 tbsp", "almond_milk 3 tbsp", "vanilla 0.5 tsp"],
  ["Mix everything in a bowl until smooth.", "Microwave 40 to 50 seconds so it stays soft."],
  servings=1, cuisine="American", **{**SN_, "cook": 1})

J(JC, 152, "jc-5-ingredient-cookies", "5-Ingredient Banana Oat Cookies", 85, [
    "banana 1.5 each; ripe", "oats 80 g", "whey_protein 1 scoop; vanilla", "egg 1 each", "choc_chips 15 g; dark"],
  ["Mash the bananas, then mix in the egg, oats and protein, and fold in the chocolate chips.", "Spoon 8 cookies onto a lined tray and bake at 350°F for 8 to 10 minutes."],
  servings=8, cuisine="American", **{**SN_, "cook": 10, "fridge": 4, "freezes": True}, notes="A serving is one cookie.")

J(JC, 153, "jc-rice-pancakes", "Leftover Rice Protein Pancakes", 500, [
    "white_rice_cooked 1 cup", "egg 2 each", "egg_white 66 g; 2 whites", "whey_protein 1 scoop", "baking_powder 1 tsp", "cinnamon 1 tsp", "vanilla 1 tsp",
    "banana 0.5 each; to top"],
  ["Blend everything but the banana a few minutes, adjusting with more whites or rice.", "Cook ¼-cup pancakes on low-medium 1 minute a side (about 5).",
   "Top with banana and low-sugar syrup."],
  servings=1, cuisine="American", **{**SN_, "meals": ("breakfast",), "cook": 10})
