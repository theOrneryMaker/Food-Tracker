# Recipe definitions. Ingredient line: (key, qty, unit, prep note[, opts])
# opts: {"calc": [(key, grams), ...]} -> nutrition counted from these instead of the shopping amount
#       {"absorb": f} -> food is boiled in water not listed; cooked weight gains grams*f
#       {"garnish": True} -> optional / to taste, 0 g
PASTA_ABSORB = 1.25   # dry pasta roughly 2.25x its weight once cooked
RICE_ABSORB = 2.0     # long-grain rice roughly 3x
BROWN_RICE_ABSORB = 1.7
QUINOA_ABSORB = 1.7

def R(id, name, meals, servings, ingredients, steps, *, source, cuisine="American", prep=10, cook=20,
      desc="", notes="", cooked_factor=1.0, extra_tags=(), serving_note=""):
    return dict(id=id, name=name, mealTypes=list(meals), servings=servings, ingredients=ingredients, steps=steps,
                source=source, cuisine=cuisine, prepMinutes=prep, cookMinutes=cook, description=desc, notes=notes,
                cookedFactor=cooked_factor, extraTags=list(extra_tags), servingNote=serving_note)

G = {"garnish": True}
DRIVE = "Josh's Google Drive (Recipes folder): "

RECIPES = [
# ---------------- Josh's existing recipes (from Drive screenshots) ----------------
R("green-bean-bacon-salad", "Green Bean & Bacon Salad", ["side"], 8, [
    ("bacon", 1, "lb", "cooked crisp and chopped, grease saved", {"calc": [("bacon_cooked", 160), ("bacon_fat", 26)]}),
    ("green_beans_can", 4, "can", "14.5 oz cans, drained"),
    ("red_onion", 1, "each", "thinly sliced"),
    ("cider_vinegar", 0.5, "cup", ""),
    ("salt", 0, "", "to taste", G), ("black_pepper", 0, "", "to taste", G)],
  ["Cook the bacon until crisp, then chop it. Save the grease.",
   "Drain the green beans and slice the onion thin.",
   "Toss the beans, onion and bacon with the vinegar and about 2 tablespoons of the warm bacon grease.",
   "Season with salt and pepper. Serve warm or chilled."],
  source=DRIVE + "Green Bean & Bacon Salad.png", prep=10, cook=15,
  notes="Your card had no serving count; 8 is an estimate. Calories assume 1 lb raw bacon cooks down to about 160 g and 2 tbsp of the grease goes into the dressing."),

R("ground-beef-noodle-bowls", "Ground Beef Noodle Bowls", ["dinner", "lunch"], 4, [
    ("beef_85", 1, "lb", ""),
    ("scallion", 3, "each", "sliced, whites and greens separated"),
    ("water", 2.5, "cup", ""),
    ("ramen", 2, "pkg", "3 oz packages, flavor packets discarded"),
    ("stirfry_veg", 1, "pkg", "12 oz frozen"),
    ("hoisin", 3, "tbsp", ""), ("soy_sauce", 2, "tbsp", ""), ("sriracha", 1, "tbsp", ""),
    ("brown_sugar", 1, "tbsp", "packed"), ("cilantro", 1, "tbsp", "chopped, plus more to garnish"),
    ("five_spice", 0.5, "tsp", ""), ("ginger_ground", 0.25, "tsp", ""),
    ("sesame_seeds", 2, "tsp", "toasted"), ("red_pepper_flakes", 0, "", "for garnish", G)],
  ["Brown the beef with the white parts of the green onions over medium-high heat, about 5 minutes. Move to a plate and drain the fat.",
   "Bring the water to a boil in the skillet. Add the ramen and frozen vegetables and cook until the noodles are tender, 3 to 5 minutes.",
   "Stir together hoisin, soy sauce, sriracha, brown sugar, cilantro, five-spice and ginger.",
   "Return the beef to the skillet with the sauce and heat through, about 2 minutes.",
   "Top with sesame seeds, green onion tops, cilantro and red pepper flakes."],
  source=DRIVE + "magazine page (armagazine.com/ground-beef-noodle-bowls)", cuisine="Asian-inspired", prep=10, cook=15,
  notes="The magazine lists 463 kcal per 1½-cup serving; our figure counts the beef fat you drain, so it runs a bit higher."),

R("mushroom-barley-soup", "Grandma's Mushroom-Barley Soup", ["lunch", "dinner"], 8, [
    ("dried_mushrooms", 1, "oz", ""), ("water", 3, "cup", "boiling"),
    ("carrot", 4, "each", "chopped"), ("onion", 2, "large", "chopped"), ("celery", 2, "rib", "chopped"),
    ("cremini", 12, "oz", "sliced"), ("oregano", 1.5, "tsp", ""), ("chicken_broth", 5, "cup", ""),
    ("barley", 1, "cup", ""), ("salt", 0.25, "tsp", "")],
  ["Soak the dried mushrooms in the boiling water for 15 minutes.",
   "In a large pot coated with cooking spray, cook carrots, onions and celery over medium heat for 3 minutes.",
   "Add the sliced mushrooms and oregano and cook 6 minutes until soft.",
   "Add broth, barley and salt and cook 10 minutes.",
   "Strain the mushroom soaking water into the pot, rinse and chop the soaked mushrooms, and add them.",
   "Simmer 20 minutes more, until the barley is tender."],
  source=DRIVE + "Noom app screenshots", prep=15, cook=40,
  notes="Serving count not shown in the screenshot; 8 is an estimate. Use vegetable broth to make it vegetarian."),

R("beef-veggie-skillet", "Lean Beef & Veggie Skillet", ["dinner", "lunch"], 4, [
    ("canola_oil", 1, "tsp", ""), ("celery", 1, "rib", "sliced"), ("onion", 0.75, "cup", "finely chopped"),
    ("carrot", 0.75, "cup", "sliced"), ("green_beans", 0.75, "cup", "trimmed"), ("mushrooms", 0.75, "cup", ""),
    ("zucchini", 1, "small", "halved and sliced"), ("oregano", 1, "tsp", ""), ("beef_93", 8, "oz", "extra-lean"),
    ("diced_tomatoes", 1, "can", "15 oz"), ("worcestershire", 1, "tbsp", "")],
  ["Heat the oil in a large skillet over medium heat.",
   "Add celery, onion, carrots, green beans, mushrooms and zucchini and sauté 2 to 3 minutes. Stir in the oregano.",
   "Crumble in the beef and cook until no longer pink, 5 to 7 minutes. Drain any fat.",
   "Add the tomatoes and Worcestershire and simmer 20 minutes."],
  source=DRIVE + "Spruce Eats screenshots", prep=15, cook=30,
  notes="The recipe name and serving count weren't in the screenshots; both are my guesses."),

R("thai-yellow-curry", "Thai Yellow Curry with Chicken", ["dinner"], 2, [
    ("canola_oil", 2, "tbsp", ""), ("yellow_curry_paste", 1.5, "tbsp", ""),
    ("chicken_breast", 8, "oz", "bite-size pieces"), ("bamboo", 0.33, "cup", ""),
    ("zucchini", 0.5, "small", "cut into rounds"), ("red_pepper", 0.5, "small", "cut into pieces"),
    ("coconut_milk", 0.33, "cup", ""), ("water", 0.75, "cup", ""), ("fish_sauce", 1, "tsp", ""), ("sugar", 2, "tsp", "")],
  ["Heat the oil in a small pot over medium heat and fry the curry paste until fragrant.",
   "Add chicken, bamboo shoots, zucchini and bell pepper and stir to coat.",
   "Add coconut milk and water, cover, and cook about 3 minutes until the chicken is done.",
   "Stir in fish sauce and sugar. Serve with steamed jasmine rice (not included in calories)."],
  source=DRIVE + "screenshot of Rasa Malaysia recipe", cuisine="Thai", prep=10, cook=10,
  notes="Rasa Malaysia lists 376 kcal per serving."),

R("ham-mushroom-fried-rice", "Ham, Mushroom & Ginger Fried Rice", ["dinner", "lunch"], 6, [
    ("canola_oil", 1, "tbsp", "divided"), ("ginger", 1, "tsp", "chopped"), ("garlic", 2, "clove", "finely chopped"),
    ("shiitake", 0.5, "lb", "stems removed, sliced"), ("red_pepper", 1, "each", "diced"), ("broccoli", 1, "cup", "small florets"),
    ("egg", 2, "each", "beaten"), ("brown_rice_cooked", 2, "cup", "cold"), ("ham", 0.25, "lb", "diced"),
    ("bean_sprouts", 1, "cup", ""), ("edamame", 1, "cup", "frozen, shelled"), ("scallion", 4, "each", "sliced"),
    ("salt", 0.5, "tsp", ""), ("black_pepper", 0.25, "tsp", "")],
  ["Heat 2 tsp oil in a large nonstick skillet or wok over medium-high heat. Stir-fry ginger and garlic 30 seconds.",
   "Add mushrooms, bell pepper and broccoli and cook until crisp-tender, about 5 minutes. Move to a bowl.",
   "Add 1 tsp oil, scramble the eggs until just set, break them up and add to the vegetables.",
   "Heat the last 1 tsp oil. Add rice, ham, sprouts, edamame and scallions and cook about 3 minutes.",
   "Return the vegetables and eggs, season with salt and pepper, and toss until hot."],
  source=DRIVE + "Noom app screenshots", cuisine="Asian-inspired", prep=15, cook=15,
  notes="Noom lists 223 kcal per serving."),

R("mississippi-pot-roast", "Mississippi Pot Roast", ["dinner"], 8, [
    ("chuck", 3.5, "lb", ""), ("ranch_mix", 1, "packet", ""), ("au_jus_mix", 1, "packet", ""),
    ("butter", 0.25, "cup", ""), ("pepperoncini", 5, "each", "")],
  ["Put the roast in a slow cooker and sprinkle the ranch and au jus mixes over the top.",
   "Add the pepperoncini and butter. Don't add any liquid.",
   "Cook on low for 8 hours. Shred and serve with noodles, rice or mashed potatoes."],
  source=DRIVE + "screenshot of Belle of the Kitchen recipe", prep=5, cook=480, cooked_factor=0.8,
  notes="Belle of the Kitchen lists 470 kcal per serving. Optional: add quartered potatoes and baby carrots for the last 1 to 2 hours."),

R("chicken-riggies", "Chicken Riggies (Spicy Rigatoni)", ["dinner"], 4, [
    ("pasta", 0.5, "lb", "rigatoni", {"absorb": PASTA_ABSORB}), ("olive_oil", 2, "tbsp", ""),
    ("chicken_breast", 1, "lb", "bite-size pieces"), ("green_pepper", 1, "each", "chopped"),
    ("onion", 1, "each", "chopped"), ("garlic", 2, "clove", "minced"), ("cherry_peppers", 5, "each", "hot pickled, chopped"),
    ("salt", 1, "tsp", ""), ("crushed_tomatoes", 14, "oz", ""), ("chicken_broth", 1, "cup", ""),
    ("heavy_cream", 0.5, "cup", ""), ("butter", 4, "tbsp", ""), ("parmesan", 0.5, "cup", "plus more to garnish")],
  ["Brown the seasoned chicken in the oil for 5 minutes and set it aside.",
   "Start a pot of water boiling for the pasta.",
   "Cook the bell pepper and onion in the skillet for 5 minutes, then return the chicken with the garlic for 1 minute.",
   "Add cherry peppers, salt, broth and crushed tomatoes. Boil, then simmer 10 minutes.",
   "Cook the rigatoni per the package.",
   "Turn the sauce to low and stir in cream, butter and Parmesan for 3 to 5 minutes until slightly thick.",
   "Stir in the drained rigatoni and serve with extra Parmesan, basil or parsley."],
  source=DRIVE + "Brave browser screenshots (blog unknown)", cuisine="Italian-American", prep=15, cook=30,
  notes="Serving count wasn't in the screenshots; 4 is an estimate."),

R("smoked-chuck-burnt-ends", "Smoked Chuck Roast Burnt Ends", ["dinner"], 6, [
    ("chuck", 3, "lb", ""), ("bbq_sauce", 0.5, "cup", "your favorite"),
    ("brown_sugar", 0.375, "cup", "¼ cup + 2 tbsp, divided"),
    ("kosher_salt", 1, "tbsp", "coarse"), ("black_pepper", 1, "tbsp", "coarse"), ("garlic_powder", 1, "tbsp", "")],
  ["Heat the smoker to 275°F with hickory or oak.",
   "Mix salt, pepper and garlic powder and season the roast all over.",
   "Smoke to 165°F internal (about 5 hours), then wrap and cook to 195°F (about 1 hour more).",
   "Rest 15 to 20 minutes, cube into ¾-inch pieces, and toss in a foil pan with ¼ cup brown sugar and most of the sauce.",
   "Return to the smoker 1½ to 2 hours until bubbly and tender.",
   "Finish with the remaining 2 tbsp brown sugar and sauce for a few minutes. Serve as a main or on buns."],
  source=DRIVE + "screenshots of Hey Grill Hey recipe", prep=15, cook=480, cooked_factor=0.65,
  notes="Hey Grill Hey lists 506 kcal per serving. Serving count is an estimate."),

R("dinosaur-cornbread", "Dinosaur Bar-B-Que Cornbread", ["side"], 9, [
    ("cornmeal", 1.25, "cup", "yellow"), ("sugar", 0.25, "cup", ""), ("ap_flour", 0.75, "cup", ""),
    ("baking_powder", 1.5, "tsp", ""), ("baking_soda", 0.5, "tsp", ""), ("kosher_salt", 1, "tsp", ""),
    ("buttermilk", 1, "cup", ""), ("egg", 2, "each", "slightly beaten"), ("vanilla", 0.5, "tsp", ""),
    ("butter", 0.25, "cup", "melted"), ("honey", 2, "tbsp", "for brushing")],
  ["Heat the oven to 350°F. Grease an 8x8 pan and warm it in the oven.",
   "Mix cornmeal, sugar, flour, baking powder, baking soda and salt.",
   "Whisk buttermilk, eggs, vanilla and melted butter, then stir into the dry ingredients until just moistened.",
   "Pour into the hot pan and bake 25 to 30 minutes.",
   "Brush the top with honey and cool 10 minutes before cutting into 9 squares."],
  source=DRIVE + "Facebook screenshots of Dinosaur Bar-B-Que recipe", prep=10, cook=30, cooked_factor=0.9),

R("quick-pickled-cherry-tomatoes", "Quick-Pickled Cherry Tomatoes", ["snack", "side"], 8, [
    ("cherry_tomato", 1, "lb", "red and yellow"), ("garlic", 3, "clove", "halved"), ("rosemary", 2, "sprig", ""),
    ("white_vinegar", 1.33, "cup", "", {"calc": []}), ("water", 1, "cup", "", {"calc": []}),
    ("sugar", 0.33, "cup", "", {"calc": [("sugar", 13)]}), ("kosher_salt", 2, "tbsp", "", {"calc": []}),
    ("peppercorns", 1, "tsp", ""), ("red_pepper_flakes", 0.5, "tsp", "")],
  ["Prick each tomato once with a toothpick and pack into jars with the garlic and rosemary.",
   "Bring vinegar, water, sugar, salt, peppercorns and pepper flakes to a boil, stirring to dissolve.",
   "Pour the hot brine over the tomatoes, cool, then refrigerate at least 24 hours. Keeps about 2 weeks."],
  source=DRIVE + "Brave browser screenshot (ingredients only; steps written for this pool)", prep=10, cook=5,
  notes="Calories count the tomatoes plus about 10% of the brine sugar, since most of the brine isn't eaten. Weight shown is tomatoes only."),

R("cabbage-sausage-soup", "Cabbage & Sausage Soup", ["dinner", "lunch"], 8, [
    ("smoked_sausage", 16, "oz", "sliced"), ("garlic", 1, "tbsp", "minced"), ("onion", 0.5, "cup", "chopped"),
    ("celery", 1, "cup", "chopped"), ("green_pepper", 1, "cup", "chopped"), ("carrot", 0.75, "cup", "chopped"),
    ("cabbage", 3.5, "cup", "chopped"), ("chicken_broth", 4, "cup", "32 oz carton"),
    ("onion_powder", 2, "tsp", ""), ("garlic_powder", 2, "tsp", ""), ("paprika", 1, "tsp", ""), ("oregano", 1, "tsp", ""),
    ("salt", 0, "", "to taste", G), ("black_pepper", 0, "", "to taste", G)],
  ["Brown the sausage in a Dutch oven over medium heat. Blot off extra fat if you like.",
   "Add garlic, onion, celery, bell pepper and carrots and sauté 4 to 5 minutes.",
   "Stir in broth, cabbage and spices and simmer (don't boil) 10 to 15 minutes.",
   "Season with salt and pepper and serve."],
  source=DRIVE + "Facebook screenshots of The Best Keto Recipes", prep=10, cook=25),

R("western-nc-bbq-sauce", "Western NC Barbecue Sauce", ["condiment"], 32, [
    ("cider_vinegar", 1.5, "cup", ""), ("ketchup", 1.5, "cup", ""), ("citrus_soda", 0.5, "cup", "Mountain Dew"),
    ("brown_sugar", 0.67, "cup", "dark"), ("honey", 2, "tbsp", ""), ("creole_seasoning", 2, "tbsp", ""),
    ("garlic_powder", 1, "tbsp", ""), ("black_pepper", 2, "tsp", ""), ("onion_powder", 2, "tsp", ""),
    ("cayenne", 1, "tsp", "or 1 tsp ground mustard"), ("sage", 1, "tsp", "")],
  ["Mix everything together in a saucepan.", "Simmer for about an hour, stirring now and then."],
  source=DRIVE + "Facebook screenshot (Andy's Little Homestead)", prep=5, cook=60, cooked_factor=0.8,
  serving_note="2 tbsp", notes="Makes about 4 cups. Marked as a condiment so the planner won't pick it as a meal."),

# ---------------- Breakfast ----------------
R("veggie-egg-scramble", "Veggie Egg Scramble", ["breakfast"], 2, [
    ("olive_oil", 1, "tsp", ""), ("onion", 0.25, "cup", "diced"), ("red_pepper", 0.5, "each", "diced"),
    ("spinach", 2, "cup", ""), ("egg", 5, "each", "beaten"), ("cheddar", 0.25, "cup", "shredded"),
    ("salt", 0.125, "tsp", ""), ("black_pepper", 0, "", "to taste", G)],
  ["Soften onion and pepper in the oil over medium heat, 3 to 4 minutes.",
   "Add spinach and cook until wilted.",
   "Pour in the eggs and stir gently until just set. Fold in cheese, season and serve."],
  source="Claude starter pool", prep=5, cook=8),

R("berry-overnight-oats", "Berry Overnight Oats", ["breakfast"], 2, [
    ("oats", 1, "cup", ""), ("milk", 1, "cup", ""), ("greek_yogurt", 0.5, "cup", ""),
    ("chia", 1, "tbsp", ""), ("honey", 1, "tbsp", ""), ("blueberries", 1, "cup", "")],
  ["Stir oats, milk, yogurt, chia and honey together in two jars.",
   "Top with berries, cover, and refrigerate overnight (at least 4 hours). Eat cold or warmed."],
  source="Claude starter pool", prep=5, cook=0),

R("greek-yogurt-parfait", "Greek Yogurt Berry Parfait", ["breakfast", "snack"], 1, [
    ("greek_yogurt", 1, "cup", ""), ("strawberries", 0.5, "cup", "sliced"), ("blueberries", 0.25, "cup", ""),
    ("granola", 0.25, "cup", ""), ("honey", 1, "tsp", "")],
  ["Layer yogurt, berries and granola in a glass or bowl.", "Drizzle with honey."],
  source="Claude starter pool", prep=5, cook=0),

R("pb-banana-oatmeal", "Peanut Butter Banana Oatmeal", ["breakfast"], 1, [
    ("oats", 0.5, "cup", ""), ("water", 1, "cup", ""), ("banana", 1, "each", "sliced"),
    ("pb", 1, "tbsp", ""), ("cinnamon", 0.25, "tsp", ""), ("salt", 0, "", "pinch", G)],
  ["Simmer oats in the water with a pinch of salt for about 5 minutes, stirring.",
   "Stir in half the banana and the cinnamon.",
   "Top with the rest of the banana and the peanut butter."],
  source="Claude starter pool", prep=2, cook=6),

R("tofu-scramble", "Tofu Veggie Scramble", ["breakfast", "lunch"], 3, [
    ("tofu", 1, "pkg", "14 oz, drained and crumbled"), ("olive_oil", 1, "tbsp", ""), ("onion", 0.5, "each", "diced"),
    ("red_pepper", 1, "each", "diced"), ("spinach", 2, "cup", ""), ("turmeric", 0.5, "tsp", ""),
    ("garlic_powder", 0.5, "tsp", ""), ("salt", 0.5, "tsp", ""), ("black_pepper", 0.25, "tsp", "")],
  ["Cook onion and pepper in the oil over medium heat for 4 minutes.",
   "Add crumbled tofu, turmeric, garlic powder, salt and pepper and cook 5 minutes, stirring.",
   "Stir in spinach until wilted and serve."],
  source="Claude starter pool", prep=5, cook=12),

R("sausage-egg-muffins", "Turkey Sausage Egg Muffins", ["breakfast", "snack"], 6, [
    ("turkey_sausage", 8, "oz", "browned and crumbled"), ("egg", 10, "each", ""), ("milk", 0.25, "cup", ""),
    ("spinach", 1, "cup", "chopped"), ("red_pepper", 1, "each", "diced"), ("cheddar", 0.5, "cup", "shredded"),
    ("salt", 0.25, "tsp", ""), ("black_pepper", 0.25, "tsp", "")],
  ["Heat the oven to 350°F and grease a 12-cup muffin tin.",
   "Brown the sausage, then divide it, the spinach and the pepper among the cups.",
   "Whisk eggs, milk, salt and pepper and pour over. Top with cheese.",
   "Bake 20 to 22 minutes until set. Two muffins per serving; they keep 4 days refrigerated."],
  source="Claude starter pool", prep=10, cook=25, serving_note="2 muffins"),

R("ww-banana-pancakes", "Whole Wheat Banana Pancakes", ["breakfast"], 4, [
    ("ww_flour", 1, "cup", ""), ("baking_powder", 2, "tsp", ""), ("cinnamon", 0.5, "tsp", ""), ("salt", 0.25, "tsp", ""),
    ("milk", 1, "cup", ""), ("egg", 1, "each", ""), ("banana", 1, "each", "mashed"), ("butter", 1, "tbsp", "melted, plus more for the pan"),
    ("maple", 4, "tbsp", "for serving")],
  ["Whisk flour, baking powder, cinnamon and salt.",
   "Whisk milk, egg, mashed banana and melted butter, then stir into the dry ingredients.",
   "Cook ¼-cup portions on a greased griddle over medium heat until bubbles form, then flip.",
   "Serve with 1 tbsp maple syrup each."],
  source="Claude starter pool", prep=10, cook=15, serving_note="3 pancakes + 1 tbsp syrup"),

R("avocado-egg-toast", "Avocado Toast with Egg", ["breakfast", "lunch"], 2, [
    ("ww_bread", 2, "slice", "toasted"), ("avocado", 1, "each", ""), ("lemon", 1, "tsp", "juice", {"calc": [("lemon", 5)]}),
    ("egg", 2, "each", "fried or poached"), ("red_pepper_flakes", 0.25, "tsp", ""), ("salt", 0, "", "pinch", G)],
  ["Mash the avocado with lemon juice and a pinch of salt.",
   "Spread on the toast and top each slice with an egg and red pepper flakes."],
  source="Claude starter pool", prep=5, cook=5),

R("bean-egg-burritos", "Black Bean & Egg Breakfast Burritos", ["breakfast"], 4, [
    ("flour_tortilla", 4, "large", "10-inch"), ("egg", 6, "each", "beaten"), ("black_beans", 1, "can", "drained and rinsed"),
    ("cheddar", 0.5, "cup", "shredded"), ("salsa", 0.5, "cup", ""), ("canola_oil", 1, "tsp", ""),
    ("cumin", 0.5, "tsp", ""), ("salt", 0.25, "tsp", "")],
  ["Warm the beans with the cumin.",
   "Scramble the eggs in the oil with the salt until just set.",
   "Fill each tortilla with eggs, beans, cheese and salsa and roll up.",
   "To freeze: wrap in foil, freeze, and reheat 2 minutes in the microwave (out of the foil)."],
  source="Claude starter pool", cuisine="Tex-Mex", prep=10, cook=10),

R("pb-protein-smoothie", "Peanut Butter Protein Smoothie", ["breakfast", "snack"], 1, [
    ("banana", 1, "each", "frozen"), ("pb", 1, "tbsp", ""), ("milk", 1, "cup", ""),
    ("greek_yogurt", 0.5, "cup", ""), ("oats", 0.25, "cup", "")],
  ["Blend everything until smooth. Add a few ice cubes for a thicker shake."],
  source="Claude starter pool", prep=5, cook=0),

R("bacon-potato-hash", "Bacon, Potato & Egg Hash", ["breakfast"], 4, [
    ("bacon", 4, "slice", "chopped", {"calc": [("bacon_cooked", 46), ("bacon_fat", 13)]}),
    ("potato", 2, "each", "diced"), ("onion", 1, "each", "diced"), ("green_pepper", 1, "each", "diced"),
    ("egg", 4, "each", ""), ("paprika", 0.5, "tsp", ""), ("salt", 0.5, "tsp", ""), ("black_pepper", 0.25, "tsp", "")],
  ["Cook bacon in a large skillet until crisp; remove and pour off all but 1 tbsp of the grease.",
   "Add potatoes, cover, and cook 10 minutes over medium, stirring a few times.",
   "Add onion, pepper, paprika, salt and pepper and cook uncovered until browned, about 8 minutes.",
   "Make 4 wells, crack in the eggs, cover and cook until set. Top with the bacon."],
  source="Claude starter pool", prep=10, cook=25,
  notes="Calories assume 1 tbsp of the bacon grease stays in the pan."),

# ---------------- Lunch ----------------
R("greek-chicken-salad", "Greek Chicken Salad", ["lunch", "dinner"], 4, [
    ("chicken_breast", 1, "lb", "grilled and sliced"), ("romaine", 6, "cup", "chopped"),
    ("cucumber", 1, "each", "chopped"), ("cherry_tomato", 1, "pint", "halved"), ("red_onion", 0.5, "each", "thinly sliced"),
    ("feta", 0.5, "cup", "crumbled"), ("olives", 16, "each", ""), ("olive_oil", 3, "tbsp", ""),
    ("lemon", 2, "tbsp", "juice"), ("oregano", 1, "tsp", ""), ("salt", 0.5, "tsp", ""), ("black_pepper", 0.25, "tsp", "")],
  ["Season chicken with salt, pepper and half the oregano and grill or pan-sear until 165°F. Slice.",
   "Whisk olive oil, lemon juice and the rest of the oregano.",
   "Toss romaine, cucumber, tomatoes, onion and olives with the dressing. Top with chicken and feta."],
  source="Claude starter pool", cuisine="Mediterranean", prep=15, cook=15),

R("turkey-hummus-wrap", "Turkey Hummus Wrap", ["lunch"], 2, [
    ("ww_tortilla", 2, "each", ""), ("hummus", 4, "tbsp", ""), ("deli_turkey", 6, "oz", ""),
    ("spinach", 1, "cup", ""), ("tomato", 1, "each", "sliced"), ("cucumber", 0.5, "cup", "sliced")],
  ["Spread each tortilla with hummus.", "Layer turkey, spinach, tomato and cucumber, roll tightly and cut in half."],
  source="Claude starter pool", prep=5, cook=0),

R("black-bean-quinoa-salad", "Black Bean & Corn Quinoa Salad", ["lunch"], 4, [
    ("quinoa", 1, "cup", "rinsed", {"absorb": QUINOA_ABSORB}), ("black_beans", 1, "can", "drained and rinsed"),
    ("corn", 1, "cup", "thawed"), ("red_pepper", 1, "each", "diced"), ("red_onion", 0.25, "cup", "diced"),
    ("cilantro", 0.25, "cup", "chopped"), ("lime", 2, "each", "juiced"), ("olive_oil", 2, "tbsp", ""),
    ("cumin", 1, "tsp", ""), ("salt", 0.5, "tsp", "")],
  ["Cook the quinoa in 2 cups water, covered, about 15 minutes. Cool.",
   "Whisk lime juice, oil, cumin and salt.",
   "Toss quinoa with beans, corn, pepper, onion, cilantro and dressing. Keeps 4 days."],
  source="Claude starter pool", cuisine="Tex-Mex", prep=15, cook=15),

R("tuna-lettuce-wraps", "Tuna Salad Lettuce Wraps", ["lunch"], 2, [
    ("tuna", 2, "can", "5 oz cans, drained"), ("mayo", 2, "tbsp", ""), ("mustard", 1, "tsp", ""),
    ("celery", 1, "rib", "diced"), ("red_onion", 2, "tbsp", "minced", {"calc": [("red_onion", 20)]}),
    ("lemon", 1, "tsp", "juice", {"calc": [("lemon", 5)]}), ("butter_lettuce", 8, "leaf", ""), ("black_pepper", 0, "", "to taste", G)],
  ["Mix tuna, mayo, mustard, celery, onion, lemon and pepper.", "Spoon into lettuce leaves and wrap."],
  source="Claude starter pool", prep=10, cook=0),

R("lentil-soup", "Hearty Lentil Soup", ["lunch", "dinner"], 6, [
    ("olive_oil", 2, "tbsp", ""), ("onion", 1, "each", "diced"), ("carrot", 2, "each", "diced"), ("celery", 2, "rib", "diced"),
    ("garlic", 3, "clove", "minced"), ("cumin", 1, "tsp", ""), ("thyme", 1, "tsp", ""), ("lentils", 1.5, "cup", "rinsed"),
    ("diced_tomatoes", 1, "can", ""), ("veg_broth", 6, "cup", ""), ("spinach", 2, "cup", ""),
    ("lemon", 1, "tbsp", "juice"), ("salt", 1, "tsp", ""), ("black_pepper", 0.5, "tsp", "")],
  ["Soften onion, carrot and celery in the oil, about 6 minutes. Add garlic, cumin and thyme for 1 minute.",
   "Add lentils, tomatoes and broth. Simmer 30 to 35 minutes until the lentils are tender.",
   "Stir in spinach and lemon juice, season, and serve. Freezes well."],
  source="Claude starter pool", cuisine="Mediterranean", prep=10, cook=40),

R("chickpea-salad-sandwich", "Smashed Chickpea Salad Sandwich", ["lunch"], 4, [
    ("chickpeas", 1, "can", "drained and rinsed"), ("tahini", 2, "tbsp", ""), ("lemon", 1, "tbsp", "juice"),
    ("mustard", 1, "tsp", "Dijon"), ("celery", 1, "rib", "diced"), ("red_onion", 2, "tbsp", "minced", {"calc": [("red_onion", 20)]}),
    ("salt", 0.25, "tsp", ""), ("ww_bread", 8, "slice", ""), ("romaine", 1, "cup", "leaves")],
  ["Mash the chickpeas with a fork, leaving some chunks.",
   "Stir in tahini, lemon, mustard, celery, onion and salt.",
   "Spread on bread with lettuce."],
  source="Claude starter pool", prep=10, cook=0),

R("chicken-burrito-bowl", "Chicken Burrito Bowls", ["lunch", "dinner"], 4, [
    ("chicken_breast", 1, "lb", ""), ("chili_powder", 2, "tsp", ""), ("cumin", 1, "tsp", ""), ("canola_oil", 1, "tbsp", ""),
    ("brown_rice", 1, "cup", "", {"absorb": BROWN_RICE_ABSORB}), ("black_beans", 1, "can", "drained and rinsed"),
    ("corn", 1, "cup", ""), ("salsa", 0.5, "cup", ""), ("romaine", 2, "cup", "shredded"),
    ("cheddar", 0.5, "cup", "shredded"), ("lime", 1, "each", "juiced"), ("salt", 0.5, "tsp", "")],
  ["Cook the rice per the package.",
   "Season chicken with chili powder, cumin and salt and cook in the oil until 165°F. Slice.",
   "Warm beans and corn.",
   "Build bowls with rice, beans, corn, chicken, lettuce, salsa and cheese. Squeeze lime over."],
  source="Claude starter pool", cuisine="Tex-Mex", prep=10, cook=40),

R("caprese-pasta-salad", "Caprese Pasta Salad", ["lunch", "side"], 6, [
    ("pasta", 12, "oz", "rotini or penne", {"absorb": PASTA_ABSORB}), ("cherry_tomato", 1, "pint", "halved"),
    ("mozzarella", 8, "oz", "pearls or cubed"), ("basil", 0.5, "cup", "torn"), ("olive_oil", 3, "tbsp", ""),
    ("balsamic", 2, "tbsp", ""), ("salt", 0.5, "tsp", ""), ("black_pepper", 0.25, "tsp", "")],
  ["Cook the pasta, rinse under cold water and drain.",
   "Toss with tomatoes, mozzarella, basil, oil, vinegar, salt and pepper. Chill or serve right away."],
  source="Claude starter pool", cuisine="Italian", prep=10, cook=12),

R("egg-salad-sandwich", "Classic Egg Salad Sandwich", ["lunch"], 3, [
    ("egg", 6, "each", "hard-boiled"), ("mayo", 3, "tbsp", ""), ("mustard", 1, "tsp", ""),
    ("celery", 1, "rib", "diced"), ("paprika", 0.25, "tsp", ""), ("salt", 0.25, "tsp", ""),
    ("ww_bread", 6, "slice", ""), ("romaine", 1, "cup", "leaves")],
  ["Chop the eggs and mix with mayo, mustard, celery, paprika and salt.",
   "Serve on bread with lettuce."],
  source="Claude starter pool", prep=10, cook=12),

R("minestrone", "Minestrone Soup", ["lunch", "dinner"], 6, [
    ("olive_oil", 2, "tbsp", ""), ("onion", 1, "each", "diced"), ("carrot", 2, "each", "diced"), ("celery", 2, "rib", "diced"),
    ("garlic", 3, "clove", "minced"), ("zucchini", 1, "each", "diced"), ("green_beans", 1, "cup", "cut"),
    ("diced_tomatoes", 1, "can", ""), ("veg_broth", 6, "cup", ""), ("kidney_beans", 1, "can", "drained"),
    ("pasta", 0.75, "cup", "small shells or ditalini", {"calc": [("pasta", 80)]}), ("italian_seasoning", 2, "tsp", ""),
    ("spinach", 2, "cup", ""), ("salt", 1, "tsp", ""), ("black_pepper", 0.5, "tsp", "")],
  ["Soften onion, carrot and celery in the oil, 6 minutes. Add garlic for 1 minute.",
   "Add zucchini, green beans, tomatoes, broth, beans and seasoning. Simmer 15 minutes.",
   "Add the pasta and cook until tender, about 10 minutes. Stir in spinach and season."],
  source="Claude starter pool", cuisine="Italian", prep=15, cook=30),

R("asian-chicken-cabbage-salad", "Crunchy Asian Chicken Salad", ["lunch", "dinner"], 4, [
    ("chicken_breast", 1, "lb", "cooked and shredded"), ("coleslaw_mix", 1, "bag", "14 oz"), ("carrot", 1, "cup", "shredded"),
    ("edamame", 1, "cup", "thawed"), ("scallion", 3, "each", "sliced"), ("cilantro", 0.25, "cup", ""),
    ("peanuts", 0.25, "cup", "chopped"), ("soy_sauce", 2, "tbsp", ""), ("rice_vinegar", 2, "tbsp", ""),
    ("sesame_oil", 1, "tbsp", ""), ("honey", 1, "tbsp", ""), ("ginger", 1, "tsp", "grated")],
  ["Poach or grill the chicken and shred it.",
   "Whisk soy sauce, vinegar, sesame oil, honey and ginger.",
   "Toss cabbage, carrots, edamame, scallions, cilantro and chicken with the dressing. Top with peanuts."],
  source="Claude starter pool", cuisine="Asian-inspired", prep=15, cook=15),

# ---------------- Dinner ----------------
R("sheet-pan-lemon-chicken", "Sheet-Pan Lemon Chicken, Potatoes & Green Beans", ["dinner"], 4, [
    ("chicken_breast", 1.5, "lb", "cut in 4 pieces"), ("red_potato", 1.5, "lb", "quartered"), ("green_beans", 12, "oz", "trimmed"),
    ("olive_oil", 3, "tbsp", ""), ("lemon", 1, "each", "juiced"), ("garlic", 3, "clove", "minced"),
    ("oregano", 1, "tsp", ""), ("salt", 1, "tsp", ""), ("black_pepper", 0.5, "tsp", "")],
  ["Heat the oven to 425°F. Toss potatoes with 1 tbsp oil and salt and roast 15 minutes.",
   "Mix the rest of the oil with lemon juice, garlic, oregano, salt and pepper; coat chicken and green beans.",
   "Add them to the pan and roast 20 minutes more, until the chicken reaches 165°F."],
  source="Claude starter pool", prep=10, cook=35, cooked_factor=0.85),

R("turkey-chili", "Turkey & Bean Chili", ["dinner", "lunch"], 6, [
    ("canola_oil", 1, "tbsp", ""), ("ground_turkey", 1.25, "lb", ""), ("onion", 1, "each", "diced"),
    ("green_pepper", 1, "each", "diced"), ("garlic", 3, "clove", "minced"), ("chili_powder", 2, "tbsp", ""),
    ("cumin", 2, "tsp", ""), ("oregano", 1, "tsp", ""), ("diced_tomatoes", 2, "can", ""), ("tomato_paste", 2, "tbsp", ""),
    ("kidney_beans", 1, "can", "drained"), ("black_beans", 1, "can", "drained"), ("chicken_broth", 1, "cup", ""),
    ("salt", 1, "tsp", "")],
  ["Brown the turkey in the oil and break it up. Add onion, pepper and garlic and cook 5 minutes.",
   "Stir in spices and tomato paste for 1 minute.",
   "Add tomatoes, beans and broth. Simmer 30 minutes. Freezes well."],
  source="Claude starter pool", cuisine="Tex-Mex", prep=10, cook=40),

R("salmon-roasted-broccoli", "Honey-Garlic Salmon with Roasted Broccoli", ["dinner"], 4, [
    ("salmon", 1.5, "lb", "4 fillets"), ("broccoli", 5, "cup", "florets"), ("olive_oil", 2, "tbsp", ""),
    ("honey", 1, "tbsp", ""), ("soy_sauce", 1, "tbsp", ""), ("garlic", 2, "clove", "minced"),
    ("lemon", 0.5, "each", "juiced"), ("salt", 0.5, "tsp", ""), ("black_pepper", 0.25, "tsp", "")],
  ["Heat the oven to 425°F. Toss broccoli with 1 tbsp oil and salt and roast 10 minutes.",
   "Mix honey, soy sauce, garlic, lemon and the rest of the oil. Brush over the salmon.",
   "Add salmon to the pan and roast 10 to 12 minutes, until it flakes."],
  source="Claude starter pool", prep=10, cook=22, cooked_factor=0.9),

R("beef-broccoli-stir-fry", "Beef & Broccoli Stir-Fry", ["dinner"], 4, [
    ("flank", 1, "lb", "thinly sliced against the grain"), ("cornstarch", 1, "tbsp", ""), ("soy_sauce", 4, "tbsp", ""),
    ("brown_sugar", 1, "tbsp", ""), ("garlic", 3, "clove", "minced"), ("ginger", 1, "tbsp", "grated"),
    ("canola_oil", 1, "tbsp", ""), ("sesame_oil", 1, "tsp", ""), ("broccoli", 5, "cup", "florets"),
    ("water", 0.33, "cup", ""), ("white_rice", 1, "cup", "", {"absorb": RICE_ABSORB})],
  ["Cook the rice.",
   "Toss the beef with the cornstarch and 1 tbsp soy sauce.",
   "Sear the beef in hot oil in batches, 2 minutes. Remove.",
   "Add broccoli and water, cover, and steam 3 minutes.",
   "Add garlic, ginger, the rest of the soy sauce, brown sugar and sesame oil, return the beef and toss until glossy. Serve over rice."],
  source="Claude starter pool", cuisine="Chinese-American", prep=15, cook=20),

R("spaghetti-meat-sauce", "Spaghetti with Meat Sauce", ["dinner"], 6, [
    ("pasta", 1, "lb", "spaghetti", {"absorb": PASTA_ABSORB}), ("beef_90", 1, "lb", ""), ("onion", 1, "each", "diced"),
    ("garlic", 3, "clove", "minced"), ("marinara", 1, "jar", "24 oz"), ("italian_seasoning", 1, "tsp", ""),
    ("parmesan", 0.33, "cup", "for serving")],
  ["Cook the spaghetti.",
   "Brown the beef with the onion; drain. Add garlic for 1 minute.",
   "Add marinara and seasoning and simmer 15 minutes. Serve over pasta with Parmesan."],
  source="Claude starter pool", cuisine="Italian-American", prep=10, cook=25),

R("black-bean-tacos", "Crispy Black Bean Tacos", ["dinner", "lunch"], 4, [
    ("black_beans", 2, "can", "drained and rinsed"), ("canola_oil", 1, "tbsp", ""), ("onion", 0.5, "each", "diced"),
    ("cumin", 1, "tsp", ""), ("chili_powder", 1, "tsp", ""), ("corn_tortilla", 12, "each", ""),
    ("avocado", 1, "each", "sliced"), ("cabbage", 2, "cup", "shredded"), ("salsa", 0.5, "cup", ""),
    ("lime", 1, "each", "wedges"), ("cilantro", 0.25, "cup", ""), ("salt", 0.5, "tsp", "")],
  ["Cook onion in the oil 4 minutes. Add beans, spices and a splash of water; mash lightly and cook 5 minutes.",
   "Warm and lightly crisp the tortillas in a dry skillet.",
   "Fill with beans, cabbage, avocado, salsa and cilantro; squeeze lime over."],
  source="Claude starter pool", cuisine="Mexican", prep=10, cook=15, serving_note="3 tacos"),

R("garlic-shrimp-zoodles", "Garlic Shrimp with Zucchini Noodles", ["dinner"], 4, [
    ("shrimp", 1.25, "lb", "peeled"), ("zucchini", 4, "each", "spiralized"), ("olive_oil", 1, "tbsp", ""),
    ("butter", 2, "tbsp", ""), ("garlic", 4, "clove", "minced"), ("red_pepper_flakes", 0.25, "tsp", ""),
    ("lemon", 1, "each", "juiced"), ("parmesan", 0.25, "cup", ""), ("parsley", 2, "tbsp", ""), ("salt", 0.5, "tsp", "")],
  ["Cook shrimp in the oil and 1 tbsp butter until pink, 2 minutes a side. Remove.",
   "Add the rest of the butter, garlic and pepper flakes for 30 seconds.",
   "Add zucchini noodles and toss 2 to 3 minutes until just tender.",
   "Return the shrimp with lemon juice, Parmesan, parsley and salt."],
  source="Claude starter pool", cuisine="Italian-inspired", prep=15, cook=10),

R("chickpea-spinach-curry", "Chickpea & Spinach Coconut Curry", ["dinner"], 4, [
    ("coconut_oil", 1, "tbsp", ""), ("onion", 1, "each", "diced"), ("garlic", 3, "clove", "minced"),
    ("ginger", 1, "tbsp", "grated"), ("curry_powder", 2, "tbsp", ""), ("chickpeas", 2, "can", "drained"),
    ("diced_tomatoes", 1, "can", ""), ("coconut_milk", 1, "cup", ""), ("spinach", 4, "cup", ""), ("salt", 1, "tsp", ""),
    ("white_rice", 1, "cup", "", {"absorb": RICE_ABSORB})],
  ["Cook the rice.",
   "Soften onion in the oil 5 minutes, then add garlic, ginger and curry powder for 1 minute.",
   "Add chickpeas, tomatoes and coconut milk and simmer 15 minutes.",
   "Stir in spinach until wilted, season, and serve over rice."],
  source="Claude starter pool", cuisine="Indian-inspired", prep=10, cook=25),

R("pork-tenderloin-sweet-potatoes", "Roast Pork Tenderloin with Sweet Potatoes & Apples", ["dinner"], 4, [
    ("pork_tenderloin", 1.25, "lb", ""), ("sweet_potato", 2, "each", "cubed"), ("apple", 2, "each", "cut in wedges"),
    ("red_onion", 1, "each", "cut in wedges"), ("olive_oil", 2, "tbsp", ""), ("thyme", 1, "tsp", ""),
    ("garlic_powder", 1, "tsp", ""), ("salt", 1, "tsp", ""), ("black_pepper", 0.5, "tsp", "")],
  ["Heat the oven to 425°F. Toss sweet potatoes and onion with 1 tbsp oil and half the salt; roast 10 minutes.",
   "Rub pork with the rest of the oil, thyme, garlic powder, salt and pepper; sear 2 minutes a side.",
   "Add pork and apples to the pan and roast 18 to 22 minutes, until the pork reaches 145°F. Rest 5 minutes and slice."],
  source="Claude starter pool", prep=10, cook=35, cooked_factor=0.85),

R("chicken-fajitas", "Chicken Fajitas", ["dinner"], 4, [
    ("chicken_breast", 1.25, "lb", "sliced"), ("red_pepper", 1, "each", "sliced"), ("green_pepper", 1, "each", "sliced"),
    ("onion", 1, "each", "sliced"), ("canola_oil", 2, "tbsp", ""), ("chili_powder", 2, "tsp", ""), ("cumin", 1, "tsp", ""),
    ("paprika", 1, "tsp", ""), ("garlic_powder", 0.5, "tsp", ""), ("lime", 1, "each", "juiced"), ("salt", 0.75, "tsp", ""),
    ("flour_tortilla", 8, "each", "8-inch"), ("salsa", 0.5, "cup", "")],
  ["Toss chicken with half the oil, spices, lime and salt.",
   "Sear chicken in a hot skillet until cooked, 6 to 7 minutes. Remove.",
   "Cook peppers and onion in the rest of the oil until charred and tender. Return the chicken.",
   "Serve in warm tortillas with salsa."],
  source="Claude starter pool", cuisine="Tex-Mex", prep=15, cook=15, serving_note="2 fajitas"),

R("tofu-veggie-stir-fry", "Tofu & Vegetable Stir-Fry", ["dinner"], 4, [
    ("tofu", 1, "pkg", "extra-firm, pressed and cubed"), ("cornstarch", 1, "tbsp", ""), ("canola_oil", 2, "tbsp", ""),
    ("broccoli", 3, "cup", "florets"), ("red_pepper", 1, "each", "sliced"), ("snap_peas", 2, "cup", ""), ("carrot", 2, "each", "sliced"),
    ("garlic", 3, "clove", "minced"), ("ginger", 1, "tbsp", "grated"), ("soy_sauce", 3, "tbsp", ""), ("maple", 1, "tbsp", ""),
    ("sesame_oil", 1, "tsp", ""), ("brown_rice", 1, "cup", "", {"absorb": BROWN_RICE_ABSORB})],
  ["Cook the rice.",
   "Toss tofu with cornstarch and fry in 1 tbsp oil until golden on all sides. Remove.",
   "Stir-fry broccoli, pepper, peas and carrots in the rest of the oil 4 to 5 minutes. Add garlic and ginger.",
   "Add soy sauce, maple and sesame oil, return the tofu, and toss. Serve over rice."],
  source="Claude starter pool", cuisine="Asian-inspired", prep=15, cook=30),

R("stuffed-peppers", "Beef & Rice Stuffed Peppers", ["dinner"], 4, [
    ("red_pepper", 4, "each", "tops cut off, seeded"), ("beef_90", 1, "lb", ""), ("onion", 1, "each", "diced"),
    ("garlic", 2, "clove", "minced"), ("white_rice", 0.5, "cup", "", {"absorb": RICE_ABSORB}),
    ("diced_tomatoes", 1, "can", ""), ("italian_seasoning", 1, "tsp", ""), ("cheddar", 0.75, "cup", "shredded"),
    ("salt", 0.75, "tsp", "")],
  ["Cook the rice. Heat the oven to 375°F.",
   "Brown the beef with onion and garlic; drain. Stir in rice, half the tomatoes, seasoning and salt.",
   "Stand peppers in a baking dish, fill, and spoon the rest of the tomatoes around them.",
   "Cover and bake 35 minutes, top with cheese, and bake 10 minutes more."],
  source="Claude starter pool", prep=20, cook=50),

R("lemon-herb-cod-asparagus", "Lemon-Herb Cod with Asparagus", ["dinner"], 4, [
    ("cod", 1.5, "lb", "4 fillets"), ("asparagus", 1, "bunch", "trimmed"), ("olive_oil", 2, "tbsp", ""),
    ("butter", 2, "tbsp", "melted"), ("lemon", 1, "each", "juiced"), ("garlic", 2, "clove", "minced"),
    ("parsley", 2, "tbsp", ""), ("paprika", 0.5, "tsp", ""), ("salt", 0.75, "tsp", ""), ("black_pepper", 0.25, "tsp", "")],
  ["Heat the oven to 400°F. Toss asparagus with the oil and half the salt on a sheet pan.",
   "Nestle in the cod. Mix butter, lemon, garlic and parsley and spoon over the fish; sprinkle paprika, salt and pepper.",
   "Bake 12 to 15 minutes until the cod flakes."],
  source="Claude starter pool", prep=10, cook=15, cooked_factor=0.9),

R("chicken-thighs-root-veg", "Garlic-Herb Chicken Thighs with Roasted Vegetables", ["dinner"], 4, [
    ("chicken_thigh", 1.5, "lb", "boneless skinless"), ("red_potato", 1, "lb", "cubed"), ("carrot", 4, "each", "chunked"),
    ("onion", 1, "each", "wedges"), ("olive_oil", 2, "tbsp", ""), ("garlic", 4, "clove", "minced"),
    ("rosemary", 2, "sprig", "chopped"), ("thyme", 1, "tsp", ""), ("salt", 1, "tsp", ""), ("black_pepper", 0.5, "tsp", "")],
  ["Heat the oven to 425°F. Toss everything with the oil, garlic, herbs, salt and pepper on a sheet pan.",
   "Roast 30 to 35 minutes, until the chicken reaches 175°F and the vegetables are browned."],
  source="Claude starter pool", prep=15, cook=35, cooked_factor=0.85),

R("mushroom-spinach-pasta", "Creamy Mushroom & Spinach Pasta", ["dinner"], 4, [
    ("ww_pasta", 12, "oz", "penne", {"absorb": PASTA_ABSORB}), ("olive_oil", 1, "tbsp", ""), ("cremini", 1, "lb", "sliced"),
    ("garlic", 4, "clove", "minced"), ("spinach", 4, "cup", ""), ("ricotta", 0.75, "cup", ""), ("parmesan", 0.5, "cup", ""),
    ("lemon", 1, "tbsp", "juice"), ("salt", 0.75, "tsp", ""), ("black_pepper", 0.5, "tsp", "")],
  ["Cook the pasta; save 1 cup of the water.",
   "Brown the mushrooms in the oil, 8 minutes. Add garlic for 1 minute, then the spinach until wilted.",
   "Stir in pasta, ricotta, Parmesan, lemon and enough pasta water to make it creamy. Season."],
  source="Claude starter pool", cuisine="Italian", prep=10, cook=20),

R("turkey-meatballs-marinara", "Turkey Meatballs in Marinara", ["dinner"], 4, [
    ("ground_turkey", 1.25, "lb", ""), ("bread_crumbs", 0.5, "cup", ""), ("egg", 1, "each", ""),
    ("parmesan", 0.33, "cup", ""), ("garlic", 2, "clove", "minced"), ("italian_seasoning", 1.5, "tsp", ""),
    ("salt", 0.5, "tsp", ""), ("marinara", 1, "jar", "24 oz"), ("basil", 0.25, "cup", "to serve")],
  ["Heat the oven to 400°F. Mix turkey, crumbs, egg, Parmesan, garlic, seasoning and salt; roll into 16 balls.",
   "Bake on a lined pan 15 minutes.",
   "Simmer the meatballs in marinara 10 minutes. Serve with basil, on their own or over pasta (not included)."],
  source="Claude starter pool", cuisine="Italian-American", prep=15, cook=25, serving_note="4 meatballs + sauce"),

# ---------------- Snacks ----------------
R("hummus-veggie-plate", "Hummus & Veggie Snack Plate", ["snack"], 2, [
    ("hummus", 6, "tbsp", ""), ("baby_carrot", 1, "cup", ""), ("cucumber", 1, "cup", "sliced"),
    ("red_pepper", 1, "each", "strips")],
  ["Arrange the vegetables around the hummus."],
  source="Claude starter pool", prep=5, cook=0),

R("apple-peanut-butter", "Apple Slices with Peanut Butter", ["snack"], 1, [
    ("apple", 1, "each", "sliced"), ("pb", 1.5, "tbsp", ""), ("cinnamon", 0, "", "sprinkle", G)],
  ["Slice the apple and serve with peanut butter for dipping."],
  source="Claude starter pool", prep=3, cook=0),

R("hard-boiled-eggs", "Hard-Boiled Eggs", ["snack", "breakfast"], 3, [
    ("egg", 6, "each", ""), ("salt", 0, "", "pinch", G), ("black_pepper", 0, "", "pinch", G)],
  ["Cover eggs with cold water, bring to a boil, turn off the heat and cover for 11 minutes.",
   "Move to ice water, then peel. Keeps 1 week refrigerated in the shell."],
  source="Claude starter pool", prep=2, cook=15, serving_note="2 eggs"),

R("trail-mix", "Homemade Trail Mix", ["snack"], 8, [
    ("almonds", 0.75, "cup", ""), ("peanuts", 0.5, "cup", ""), ("raisins", 0.5, "cup", ""), ("choc_chips", 0.25, "cup", "")],
  ["Mix and portion into 8 snack bags (about ¼ cup each)."],
  source="Claude starter pool", prep=5, cook=0, serving_note="about ¼ cup"),

R("pb-energy-bites", "Peanut Butter Oat Energy Bites", ["snack"], 10, [
    ("oats", 1, "cup", ""), ("pb", 0.5, "cup", "", {"calc": [("pb", 128)]}), ("honey", 0.33, "cup", "", {"calc": [("honey", 112)]}),
    ("flaxseed", 2, "tbsp", ""), ("choc_chips", 0.25, "cup", ""), ("vanilla", 0.5, "tsp", "")],
  ["Stir everything together and chill 30 minutes.", "Roll into 20 balls. Keeps a week in the fridge."],
  source="Claude starter pool", prep=10, cook=0, serving_note="2 bites"),

R("cottage-cheese-pineapple", "Cottage Cheese with Pineapple", ["snack", "breakfast"], 1, [
    ("cottage", 0.75, "cup", ""), ("pineapple", 0.5, "cup", "")],
  ["Top the cottage cheese with pineapple."],
  source="Claude starter pool", prep=2, cook=0),

R("roasted-chickpeas", "Crispy Roasted Chickpeas", ["snack"], 4, [
    ("chickpeas", 2, "can", "drained, rinsed and dried"), ("olive_oil", 1, "tbsp", ""), ("paprika", 1, "tsp", ""),
    ("garlic_powder", 0.5, "tsp", ""), ("salt", 0.5, "tsp", "")],
  ["Heat the oven to 400°F. Pat the chickpeas very dry.",
   "Toss with oil and seasonings and roast 30 to 35 minutes, shaking the pan halfway, until crunchy."],
  source="Claude starter pool", prep=5, cook=35, cooked_factor=0.7),

R("turkey-cheese-rollups", "Turkey & Cheese Roll-Ups", ["snack", "lunch"], 2, [
    ("deli_turkey", 8, "slice", "about 7.5 oz", {"calc": [("deli_turkey", 212)]}), ("provolone", 4, "slice", "halved"),
    ("cucumber", 0.5, "each", "cut in spears"), ("mustard", 2, "tsp", "")],
  ["Spread turkey slices with a little mustard.", "Top each with a half slice of cheese and a cucumber spear and roll up."],
  source="Claude starter pool", prep=5, cook=0, serving_note="4 roll-ups"),

R("edamame-sea-salt", "Steamed Edamame with Sea Salt", ["snack"], 2, [
    ("edamame", 1.5, "cup", "shelled, frozen"), ("salt", 0.25, "tsp", "flaky"), ("red_pepper_flakes", 0, "", "optional", G)],
  ["Steam or microwave the edamame until hot, 4 to 5 minutes.", "Sprinkle with salt and pepper flakes."],
  source="Claude starter pool", prep=1, cook=5),
]
