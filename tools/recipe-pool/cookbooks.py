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


def J(book, n, id, name, kcal, ings, steps, *, meals=("lunch", "dinner"), servings=4, prep=15, cook=25,
      cuisine="Fusion", desc="", notes="", fridge=4, freezes=True, tip="", **kw):
    flat = []
    for x in ings:
        flat.extend(x if isinstance(x, list) else [x])
    book_note = f"From {book}, recipe {n}." if book == MP else f"From {book}."
    if kcal:
        book_note += f" The book lists {kcal} kcal a serving."
    COOKBOOK.append(R(id, name, list(meals), servings, [ing(x) for x in flat], steps, source=f"{book}, recipe {n}" if book == MP else book,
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
