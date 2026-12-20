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
INBOX = "Josh's Google Drive (Recipe Inbox): "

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

# ---------------- Recipe Inbox batch, 2026-12-06 (Josh's Drive) ----------------
R("tuscan-pork-chops", "Tuscan Pork Chops over Spinach", ["dinner"], 4, [
    ("olive_oil", 1, "tbsp", ""),
    ("pork_chop_bone_in", 24, "oz", "4 bone-in rib chops, about 6 oz each", {"calc": [("pork_chop_bone_in", 450)]}),
    ("garlic", 5, "clove", "minced"), ("onion", 1, "large", "diced"),
    ("oregano", 2, "tsp", ""), ("sage", 1, "tsp", ""), ("basil_dried", 1, "tsp", ""), ("black_pepper", 0, "", "to taste", G),
    ("tomato", 1.5, "cup", "diced Roma tomatoes with their juice"), ("spinach", 16, "oz", "about 10 cups")],
  ["Heat the oil in a large nonstick skillet over medium-high. Brown the chops 4 to 5 minutes a side.",
   "Turn the heat to medium. Add the garlic, onion, herbs and pepper around the chops and stir for a few minutes until the onion softens.",
   "Add the tomatoes and their juice, cover, and simmer 5 to 8 minutes until the sauce thickens and the chops reach 145°F.",
   "Serve each chop on a bed of spinach with the tomato sauce spooned over so the spinach wilts."],
  source=INBOX + "TuscanPorkChops.jpg (Vida)", cuisine="Italian", prep=15, cook=20,
  notes="Calories count the meat only (about 450 g after the bones). Swap in zucchini noodles or other greens for the spinach, or 24 oz tofu for the pork."),

R("pickled-eggs-sausage-onions", "Pickled Eggs, Sausage & Onions", ["snack"], 6, [
    ("egg", 6, "each", "hard-boiled and peeled"), ("kielbasa", 1, "lb", "sliced"), ("onion", 1, "each", "thinly sliced"),
    ("white_vinegar", 1, "cup", ""), ("water", 1, "cup", ""), ("sugar", 0.25, "cup", "", {"calc": [("sugar", 15)]}),
    ("salt", 1, "tbsp", "", {"calc": [("salt", 4)]}), ("peppercorns", 1, "tsp", ""), ("mustard_seed", 1, "tsp", ""),
    ("red_pepper_flakes", 1, "tsp", "optional", G)],
  ["Simmer the vinegar, water, sugar, salt, peppercorns, mustard seed and pepper flakes for 5 minutes.",
   "Pack the eggs, sausage and onion into a clean jar.",
   "Pour the hot brine over so everything is covered. Cool to room temperature, then close and refrigerate.",
   "Let it pickle at least 2 days before eating."],
  source=INBOX + "Facebook screenshot (Mar 2025)", prep=20, cook=15,
  notes="The screenshot was cut off after cooling; 2 days in the fridge is the usual wait. Calories assume about a quarter of the brine's sugar and salt soaks in."),

R("turkey-taco-bowl", "Turkey Taco Bowl", ["lunch", "dinner"], 4, [
    ("ground_turkey", 24, "oz", "93% lean"), ("taco_seasoning", 4, "tsp", "low-sodium"),
    ("romaine", 800, "g", "lettuce or shredded cabbage, about 17 cups"),
    ("tomato", 2, "each", "diced"), ("red_onion", 1, "each", "diced, or pickled red onions"),
    ("salsa", 0.5, "cup", ""), ("cheddar", 1, "cup", "shredded, or 1¾ cups nonfat Greek yogurt", {"calc": [("cheddar", 120)]}),
    ("black_beans", 2, "cup", "drained and rinsed")],
  ["Brown the turkey in a skillet, breaking it up, then stir in the taco seasoning with a splash of water.",
   "Fill bowls with lettuce or cabbage and top with turkey, beans, tomatoes, onion, salsa and cheese or yogurt."],
  source=INBOX + "Grok meal ideas screenshot", cuisine="Mexican-American", prep=10, cook=10,
  notes="Written for 1 in the screenshot (about 520 kcal); scaled to 4. Pack the turkey and the cold toppings separately for lunches."),

R("garlic-aioli", "Easy Garlic Aioli", ["condiment"], 12, [
    ("garlic", 5, "clove", "finely grated"), ("lemon", 1.5, "tbsp", "juice, plus more to taste"),
    ("mustard", 0.5, "tsp", "Dijon"), ("mayo", 0.75, "cup", ""), ("kosher_salt", 0, "", "to taste", G)],
  ["Stir the garlic, 1 tbsp lemon juice and mustard together and let it sit 15 minutes.",
   "Whisk in the mayonnaise. Season with salt and more lemon juice to taste."],
  source=INBOX + "Brave screenshot (Mar 2025)", prep=8, cook=0, serving_note="about 1 tbsp"),

R("sheet-pan-lemon-garlic-chicken", "Sheet-Pan Lemon Garlic Chicken & Veggies", ["dinner", "lunch"], 4, [
    ("chicken_breast", 24, "oz", "cut in chunks"),
    ("broccoli", 3, "cup", "florets"), ("zucchini", 2, "each", "sliced"), ("red_pepper", 1, "each", "in strips"),
    ("olive_oil", 4, "tsp", ""), ("lemon", 4, "tbsp", "juice"), ("garlic_powder", 1, "tsp", ""),
    ("italian_seasoning", 1, "tsp", ""), ("salt", 0.5, "tsp", ""), ("black_pepper", 0.25, "tsp", ""),
    ("cauliflower", 400, "g", "riced, or 400 g sweet potato")],
  ["Heat the oven to 425°F.",
   "Toss the chicken and vegetables with the oil, lemon juice and seasonings and spread on a sheet pan.",
   "Roast 20 to 25 minutes, flipping halfway, until the chicken is cooked through.",
   "Serve over cauliflower rice (steam or microwave it 4 to 5 minutes)."],
  source=INBOX + "Grok meal ideas screenshot", prep=10, cook=25,
  notes="Written for 1 in the screenshot (about 480 kcal); scaled to 4."),

R("chicken-shawarma-bowl", "Greek Yogurt Chicken Shawarma Bowl", ["lunch", "dinner"], 4, [
    ("chicken_breast", 24, "oz", ""), ("greek_yogurt", 400, "g", "nonfat, half for the marinade and half for sauce"),
    ("cumin", 2, "tsp", ""), ("paprika", 2, "tsp", ""), ("garlic", 3, "clove", "minced"), ("lemon", 1, "each", "juiced"),
    ("salt", 0.75, "tsp", ""),
    ("cucumber", 1, "each", "diced"), ("tomato", 2, "each", "diced"), ("red_onion", 0.5, "each", "sliced, or pickled red onions"),
    ("low_carb_tortilla", 4, "each", "small, or lettuce leaves"), ("feta", 0.25, "cup", "crumbled, about 120 g", {"calc": [("feta", 120)]})],
  ["Mix half the yogurt with the spices, garlic, half the lemon juice and the salt. Coat the chicken and marinate at least 30 minutes or overnight.",
   "Grill or bake at 425°F until cooked through, about 20 minutes. Rest, then slice.",
   "Toss the cucumber, tomato and onion with the rest of the lemon juice.",
   "Serve the chicken in bowls with the salad, a tortilla, feta and the rest of the yogurt as sauce."],
  source=INBOX + "Grok meal ideas screenshot", cuisine="Middle Eastern", prep=15, cook=20,
  notes="Written for 1 in the screenshot (about 490 kcal); scaled to 4. Marinating time isn't counted in the prep time."),

R("poor-mans-steak", "1970s Poor Man's Steak with Mushroom Gravy", ["dinner"], 8, [
    ("beef_85", 2, "lb", ""), ("saltines", 1.5, "cup", "crushed"), ("whole_milk", 1, "cup", ""),
    ("italian_seasoning", 0.5, "tsp", ""), ("garlic_powder", 0.5, "tsp", ""), ("onion_powder", 0.5, "tsp", ""),
    ("paprika", 0.5, "tsp", ""), ("cayenne", 0.25, "tsp", ""), ("salt", 0.5, "tsp", ""), ("black_pepper", 0.5, "tsp", ""),
    ("ap_flour", 1, "cup", "for dredging", {"calc": [("ap_flour", 40)]}), ("butter", 2, "tbsp", ""), ("olive_oil", 1, "tbsp", ""),
    ("cream_mushroom_soup", 2, "can", "10.5 oz cans"), ("whole_milk", 1.5, "cup", "for the gravy"), ("parsley", 1.5, "tbsp", "chopped")],
  ["Mix the beef, crushed crackers, 1 cup milk and the seasonings. Press into a sheet pan about ½ inch thick and chill at least 2 hours (or overnight) so it holds together.",
   "Heat the oven to 350°F. Cut the meat into 8 squares and coat each in flour.",
   "Brown the squares on both sides in the butter and oil, then set them in a baking dish.",
   "Whisk the soup with 1½ cups milk, pour it over, and bake about 45 minutes until bubbling. Top with parsley."],
  source=INBOX + "Facebook image (recipe card had ingredients only)", prep=20, cook=55,
  notes="The image listed ingredients only; the steps are the usual way it's made. Calories count about 40 g of the flour sticking to the meat."),

R("classic-meatloaf", "Classic Meatloaf with Sweet Tangy Glaze", ["dinner"], 8, [
    ("onion", 0.5, "each", "diced"), ("butter", 0.333, "tbsp", "1 tsp"),
    ("egg", 2, "each", ""), ("milk", 0.75, "cup", ""), ("bread_crumbs", 0.75, "cup", "Italian seasoned"),
    ("beef_90", 2, "lb", "lean"), ("ketchup", 1, "tbsp", ""), ("italian_seasoning", 1, "tsp", ""),
    ("parsley", 2, "tbsp", "chopped"), ("kosher_salt", 1, "tsp", ""), ("black_pepper", 0.5, "tsp", ""),
    ("chili_sauce", 0.5, "cup", "for the glaze"), ("ketchup", 0.5, "cup", "for the glaze"),
    ("brown_sugar", 2, "tbsp", "optional, for the glaze")],
  ["Heat the oven to 350°F and line a rimmed pan with greased foil.",
   "Soften the onion in the butter over medium-low, then let it cool.",
   "Stir the eggs, milk and breadcrumbs together and let them soak 5 minutes.",
   "Add the beef, onion, 1 tbsp ketchup, seasonings and parsley. Mix just until combined and shape an 8 by 4 inch loaf on the pan.",
   "Bake 40 minutes. Stir the chili sauce, ketchup and brown sugar together, spread it over the loaf, and bake 15 to 30 minutes more until it reaches 160°F.",
   "Rest 10 minutes before slicing."],
  source=INBOX + "Spend With Pennies (Firefox screenshot)", prep=10, cook=70, cooked_factor=0.85,
  notes="The site lists 403 kcal a serving. A free-form loaf on a sheet pan browns better than a loaf pan."),

R("takeout-chicken-fried-rice", "Takeout-Style Chicken Fried Rice", ["dinner", "lunch"], 4, [
    ("chicken_breast", 12, "oz", "cut into thin slivers"), ("baking_soda", 0.5, "tsp", "for the marinade", {"calc": []}),
    ("soy_sauce", 0.5, "tsp", "for the marinade"), ("sugar", 0.5, "tsp", "for the marinade"), ("cornstarch", 0.5, "tsp", "for the marinade"),
    ("canola_oil", 3, "tbsp", "plus 1 tsp for the marinade"), ("egg", 2, "each", "beaten"),
    ("white_rice_cooked", 4, "cup", "day-old"), ("onion", 1, "cup", "diced"), ("carrot", 0.25, "cup", "diced"),
    ("garlic", 2, "clove", "chopped"), ("bean_sprouts", 1, "cup", ""), ("frozen_peas", 0.25, "cup", ""),
    ("scallion", 0.25, "cup", "sliced"), ("soy_sauce", 4, "tsp", "light soy"), ("sugar", 1, "tsp", ""),
    ("msg", 1, "tsp", "optional"), ("kosher_salt", 1, "tsp", ""), ("white_pepper", 0.25, "tsp", ""),
    ("shaoxing", 4, "tsp", ""), ("sesame_oil", 2, "tsp", "")],
  ["Rinse the chicken slivers, squeeze dry, and mix with the baking soda. Then mix in the marinade soy, sugar, cornstarch and 1 tsp oil and let it sit 15 minutes.",
   "Heat a wok until it just smokes. Add 1 tbsp oil, then the eggs on low; let them puff, scramble lightly, and move to a bowl.",
   "Add 1 tbsp oil and cook the chicken over medium-high until almost done, 2 to 3 minutes. Add to the eggs.",
   "Add the last 1 tbsp oil and cook the onion and carrot 1 to 2 minutes, then the garlic for a few seconds.",
   "Add the rice, press it flat and let it toast 2 to 4 minutes, breaking up clumps.",
   "Return the chicken and egg. Pour the soy and sugar around the edge of the wok and stir in, then the MSG, salt and white pepper.",
   "Stir in the peas and sprouts, then splash the wine around the edge and toss. Off the heat, add the scallions and sesame oil."],
  source=INBOX + "TakeOutStyleChickenFriedRice.jpg (Google Doc of a YouTube recipe)", cuisine="Chinese-American", prep=25, cook=15,
  notes="The original makes 3 to 4 servings with only 2 oz of the marinated chicken; this uses the whole breast for a heartier 4 servings. Dark soy left out (it's mostly for color)."),

R("cold-crab-dip", "Cold Crab Dip", ["snack"], 8, [
    ("cream_cheese", 4, "oz", "softened"), ("sour_cream", 3, "tbsp", ""), ("lemon", 1, "tsp", "juice"),
    ("old_bay", 0.25, "tsp", ""), ("salt", 0.25, "tsp", ""), ("crab", 8, "oz", "lump, squeezed dry"),
    ("chives", 2, "tbsp", "chopped")],
  ["Whisk the cream cheese, sour cream, lemon juice, Old Bay and salt until smooth.",
   "Gently fold in the crab and chives, keeping some lumps.",
   "Serve right away, or chill an hour first for more flavor. Good with crackers or vegetables."],
  source=INBOX + "Wholesome Yum (Brave screenshot)", cuisine="American", prep=5, cook=0, serving_note="¼ cup"),

R("one-pot-chicken-chow-mein", "One-Pot Chicken Chow Mein", ["dinner", "lunch"], 6, [
    ("canola_oil", 1, "tbsp", ""), ("chicken_breast", 1.5, "lb", "3 breasts, cubed"),
    ("cabbage", 3, "cup", "shredded, or coleslaw mix"), ("red_pepper", 1, "each", "thinly sliced"),
    ("carrot", 1, "cup", "matchsticks"), ("snap_peas", 1, "cup", ""), ("garlic", 2, "tsp", "minced"),
    ("ginger", 1, "tsp", "minced"), ("red_pepper_flakes", 0.25, "tsp", "up to ½ tsp"),
    ("chicken_broth", 4, "cup", "low-sodium"), ("soy_sauce", 8, "tbsp", ""), ("hoisin", 8, "tbsp", ""),
    ("ww_pasta", 340, "g", "whole-grain spaghettini, broken in half"),
    ("cornstarch", 1, "tbsp", "optional, with 2 tbsp water"), ("honey", 0, "", "optional, to taste", G)],
  ["Brown the chicken in the oil in a large pot over medium-high until mostly white.",
   "Add the cabbage, pepper, carrots and snap peas and cook 2 to 3 minutes.",
   "Stir in the garlic, ginger and pepper flakes for a minute.",
   "Add the broth, soy sauce and hoisin and bring to a boil. Add the pasta, cover, and simmer over medium, stirring every couple of minutes, until tender.",
   "If you like it thicker, stir in the cornstarch mixed with water. Add a little honey if it tastes too salty."],
  source=INBOX + "The Recipe Rebel (Brave screenshot)", cuisine="Chinese-American", prep=10, cook=20,
  notes="The site lists 372 kcal a serving. With fresh chow mein noodles, cut the broth to 2 cups. The pasta cooks in the broth, so nothing is drained."),

R("steak-bites-parmesan-shells", "Garlic Butter Steak Bites with Creamy Parmesan Shells", ["dinner"], 4, [
    ("sirloin", 1, "lb", "cut in bite-size pieces"), ("butter", 3, "tbsp", "for the steak"),
    ("garlic", 3, "clove", "minced"), ("thyme", 1, "tsp", "optional"), ("salt", 0.5, "tsp", ""), ("black_pepper", 0.5, "tsp", ""),
    ("pasta", 8, "oz", "shells", {"absorb": PASTA_ABSORB}), ("butter", 1, "tbsp", "for the sauce"),
    ("heavy_cream", 1, "cup", ""), ("parmesan", 1, "cup", "grated"), ("garlic_powder", 0.5, "tsp", ""),
    ("parsley", 2, "tbsp", "chopped, to garnish", G)],
  ["Cook the shells in salted water and drain.",
   "Melt 3 tbsp butter in a skillet over medium-high. Add the steak, season, and sear 4 to 5 minutes until browned. Stir in the garlic and thyme for 30 seconds, then set aside.",
   "In the same skillet melt 1 tbsp butter, add the cream, garlic powder and Parmesan, and stir 3 to 4 minutes until thick.",
   "Toss the shells in the sauce, add the steak back, and top with parsley."],
  source=INBOX + "Brave screenshot (Mar 2025)", prep=10, cook=20),

R("slow-cooker-cauliflower-chicken-chili", "Slow Cooker Cauliflower Chicken Chili", ["dinner", "lunch"], 4, [
    ("chicken_thigh", 1, "lb", "cut in 1 to 2 inch pieces"), ("red_pepper", 1, "each", "chopped"), ("green_pepper", 1, "each", "chopped"),
    ("onion", 1, "each", "chopped"), ("cauliflower", 4, "cup", "about ½ head, chopped"), ("garlic", 2, "clove", "minced"),
    ("tomato_puree", 1, "can", "28 oz, no salt added"), ("chicken_broth", 0.5, "cup", "low-sodium"),
    ("chili_powder", 2, "tbsp", ""), ("cumin", 1, "tsp", ""), ("black_pepper", 0.5, "tsp", ""), ("kosher_salt", 0.25, "tsp", ""),
    ("red_pepper_flakes", 0, "", "to taste", G),
    ("avocado", 1, "each", "optional topping", G), ("lime", 1, "each", "wedges, optional", G), ("cilantro", 0.25, "cup", "optional", G)],
  ["Put everything except the toppings in the slow cooker and stir.",
   "Cook on low 8 hours, until the chicken is tender.",
   "Top with avocado, lime and cilantro if you like."],
  source=INBOX + "CauliflowerChickenChili.jpg (Vida)", cuisine="Tex-Mex", prep=25, cook=480,
  notes="Lower-carb chili: cauliflower stands in for beans. Vida lists 290 kcal a serving. Frozen cauliflower works too."),

R("slow-cooker-lower-carb-beef-stew", "Slow Cooker Lower-Carb Beef Stew", ["dinner", "lunch"], 4, [
    ("olive_oil", 2, "tbsp", ""), ("chuck", 1, "lb", "1 inch pieces"), ("balsamic", 2, "tbsp", ""),
    ("garlic", 3, "clove", "chopped"), ("onion", 1, "each", "1 inch pieces"), ("kosher_salt", 0.25, "tsp", ""),
    ("red_potato", 3, "each", "small, unpeeled, cubed (about 2 cups)", {"calc": [("red_potato", 300)]}),
    ("carrot", 3, "each", "1 inch pieces"), ("celery", 3, "rib", "1 inch pieces"),
    ("beef_broth", 4, "cup", "low-sodium, plus water to cover"),
    ("paprika", 2, "tsp", "smoked"), ("oregano", 0.25, "tsp", ""), ("rosemary", 1, "sprig", "or 1 tsp dried"),
    ("thyme", 1, "tsp", ""), ("cayenne", 0.25, "tsp", "")],
  ["Brown the beef in the oil in batches (in a skillet, or the slow cooker's sauté setting), 2 to 3 minutes a side.",
   "Pour in the balsamic and scrape up the browned bits. Add the garlic, onion and salt and cook 2 to 3 minutes.",
   "Add the rest of the vegetables and spices and cook 5 minutes more.",
   "Move everything to the slow cooker, add broth and water to cover by 2 inches, and cook on low 8 to 10 hours (or medium 4 to 7) until the beef is tender."],
  source=INBOX + "BeefStewCrockpot.jpg (Vida)", prep=30, cook=480,
  notes="Vida lists 350 kcal a serving."),

R("creamy-chicken-marsala-pasta", "Creamy Chicken Marsala Pasta", ["dinner"], 6, [
    ("pasta", 1, "lb", "shells or your favorite shape", {"absorb": PASTA_ABSORB}),
    ("chicken_breast", 1, "lb", "bite-size pieces"), ("olive_oil", 2, "tbsp", ""), ("butter", 2, "tbsp", ""),
    ("cremini", 8, "oz", "sliced"), ("shallot", 2, "each", "finely chopped"), ("garlic", 3, "clove", "minced"),
    ("grape_juice", 1, "cup", "red, with a splash of cider vinegar (or more broth)"), ("chicken_broth", 1, "cup", ""),
    ("heavy_cream", 1, "cup", ""), ("parmesan", 0.5, "cup", "grated"),
    ("salt", 0, "", "to taste", G), ("black_pepper", 0, "", "to taste", G)],
  ["Cook the pasta in salted water and drain.",
   "Brown the seasoned chicken in the oil and butter over medium-high, 5 to 7 minutes. Set aside.",
   "In the same pan cook the shallots 2 minutes, the garlic 1 minute, then the mushrooms about 5 minutes until browned.",
   "Pour in the grape juice and scrape the pan. Simmer until reduced by half, 2 to 3 minutes.",
   "Add the broth and simmer 5 minutes, then stir in the cream and Parmesan and cook 3 minutes until slightly thick.",
   "Toss in the chicken and pasta and season to taste."],
  source=INBOX + "Easy Crock pot Recipe (Facebook screenshot)", cuisine="Italian-American", prep=10, cook=30,
  notes="Made on the stovetop, despite the post's name. Uses a non-alcoholic Marsala stand-in; real Marsala wine works too. The post says about 550 kcal."),

R("steak-tacos-chipotle-crema", "Steak Tacos with Creamy Chipotle Sauce", ["dinner"], 4, [
    ("skirt", 1.5, "lb", "skirt or flank steak"),
    ("chili_powder", 1, "tbsp", ""), ("paprika", 1, "tsp", "smoked"), ("cumin", 1, "tsp", ""),
    ("garlic_powder", 1, "tsp", ""), ("onion_powder", 1, "tsp", ""), ("cayenne", 0.5, "tsp", "optional"),
    ("kosher_salt", 1, "tsp", ""), ("black_pepper", 0.5, "tsp", ""), ("olive_oil", 1, "tbsp", ""),
    ("sour_cream", 0.5, "cup", "or Mexican crema"), ("chipotle_adobo", 2, "each", "minced"), ("chipotle_adobo", 1, "tbsp", "adobo sauce"),
    ("lime", 1, "tbsp", "juice"), ("honey", 1, "tsp", ""),
    ("corn_tortilla", 12, "each", "small"), ("oaxaca", 1, "cup", "shredded, or mozzarella"),
    ("onion", 0.5, "cup", "white, finely diced"), ("cilantro", 0.5, "cup", "chopped"), ("lime", 1, "each", "wedges", G)],
  ["Mix the spices, salt and pepper. Rub the steak with the oil, then the spice mix, and let it sit 15 to 20 minutes.",
   "Whisk the sour cream, chipotles, adobo, lime juice, honey and a pinch of salt. Chill until serving.",
   "Heat a grill or cast iron skillet on high for 10 minutes. Sear the steak 3 to 4 minutes a side for medium-rare without moving it.",
   "Rest the steak 5 to 10 minutes, then slice thin against the grain.",
   "Char the tortillas 30 to 45 seconds each and keep them wrapped in a towel.",
   "Build tacos on doubled tortillas with steak, cheese, onion and cilantro. Drizzle with the chipotle sauce and serve with lime."],
  source=INBOX + "Facebook screenshot (Oct 2026)", cuisine="Mexican", prep=15, cook=15, serving_note="3 tortillas' worth",
  notes="The post lists 776 kcal a serving. The sauce tastes even better made a day ahead."),

R("kielbasa-tortellini-skillet", "Griddle Kielbasa & Tortellini", ["dinner"], 8, [
    ("tortellini", 2, "bag", "12 oz frozen cheese tortellini"), ("kielbasa", 28, "oz", "two 14 oz packages, sliced thin"),
    ("cremini", 8, "oz", "sliced"), ("spinach", 8, "oz", ""), ("olive_oil", 2, "tbsp", ""),
    ("cherry_tomato", 1, "cup", "halved, optional"), ("mozzarella", 4, "oz", "fresh mozzarella balls, optional", G)],
  ["Take the tortellini out of the freezer while you slice the kielbasa and mushrooms.",
   "Heat a griddle or large skillet to medium. Brown the kielbasa first.",
   "Add the partly thawed tortellini with a drizzle of oil, then the mushrooms with a little more oil after a few minutes.",
   "Toss everything together as it cooks, then add the spinach and let it wilt.",
   "Add the tomatoes and mozzarella at the end, and take it off the heat when the kielbasa and tortellini start to brown."],
  source=INBOX + "Blackstone Griddle group (Facebook screenshot)", prep=10, cook=20,
  notes="Made on a Blackstone in the original; a big skillet works in batches. Serving count is an estimate."),

R("slow-cooker-lemon-pepper-chicken", "Slow Cooker Lemon Pepper Chicken & Asparagus", ["dinner"], 4, [
    ("chicken_thigh", 1.5, "lb", "boneless skinless"), ("olive_oil", 4, "tsp", "divided"),
    ("lemon", 1, "each", "sliced", {"calc": [("lemon", 20)]}), ("asparagus", 1, "lb", "trimmed"),
    ("lemon_pepper", 0.5, "tsp", ""), ("salt", 0.25, "tsp", "divided"), ("thyme", 0.25, "tsp", "")],
  ["Put the chicken in the slow cooker, drizzle with 1 tbsp oil, and sprinkle with thyme and half the salt.",
   "Lay the lemon slices on top, then the asparagus.",
   "Drizzle with the last 1 tsp oil and season with the rest of the salt and the lemon pepper.",
   "Cook on low 6 hours."],
  source=INBOX + "LemonPepperChicken.jpg", prep=10, cook=360,
  notes="If you like asparagus with some bite, add it for the last hour instead."),

R("stuffed-hot-cherry-peppers", "Stuffed Hot Cherry Peppers (freezer)", ["snack", "side"], 10, [
    ("cherry_peppers", 30, "each", "about 1 quart jar, drained"), ("cream_cheese", 8, "oz", "softened"),
    ("italian_blend", 1, "cup", "shredded Italian 5-cheese blend"), ("garlic_powder", 1.5, "tsp", "granulated"),
    ("bacon_cooked", 4, "oz", "cooked bacon (¼ lb)", {"calc": [("bacon_cooked", 113)]}),
    ("olive_oil", 3, "tbsp", "for baking"), ("basil_dried", 1, "tsp", "for topping"), ("parmesan", 2, "tbsp", "for topping"),
    ("red_pepper_flakes", 0, "", "to taste", G)],
  ["Pulse the shredded cheese and bacon in a food processor, then mix with the cream cheese and garlic.",
   "Halve the peppers, scoop out the seeds, and stuff with the filling.",
   "Freeze on a greased sheet pan, then move to a freezer bag.",
   "To cook: heat the oven to 375°F. Oil a shallow pan, set the frozen peppers in stuffed side up, drizzle with oil and sprinkle with basil, Parmesan, pepper flakes and garlic.",
   "Bake 25 to 35 minutes until bubbling and soft. Serve with Italian bread for the oil."],
  source=INBOX + "RestaurantFriedRice.jpeg (the photo is a stuffed cherry pepper recipe)", cuisine="Italian-American", prep=40, cook=30,
  serving_note="about 6 halves", notes="Serving count is an estimate. Calories count all the baking oil; you'll leave some in the pan."),

R("slow-cooker-chicken-burrito-bowls", "Slow Cooker Chicken Burrito Bowls", ["dinner", "lunch"], 6, [
    ("chicken_breast", 1.25, "lb", "breasts, thighs or a mix"), ("diced_tomatoes", 1, "can", "14.5 oz, with juice"),
    ("chicken_broth", 1, "cup", "low-sodium, plus more as needed"), ("chili_powder", 2, "tsp", ""),
    ("salt", 2, "tsp", ""), ("cumin", 1, "tsp", ""), ("black_beans", 1, "can", "drained and rinsed"),
    ("brown_rice", 1, "cup", "uncooked", {"absorb": BROWN_RICE_ABSORB}), ("corn", 1, "cup", "frozen"),
    ("cheddar", 0, "", "shredded, optional topping", G), ("cilantro", 0, "", "optional topping", G),
    ("salsa", 0, "", "optional topping", G)],
  ["Put the chicken, tomatoes, broth, chili powder, salt and cumin in the slow cooker, with the chicken covered by liquid. Cook on low 3 to 4 hours.",
   "Stir in the beans, rice and corn. Cook on low 3 to 4 hours more, stirring once or twice near the end and adding broth if it looks dry.",
   "When the rice is tender, shred the chicken with two forks and stir it back in. Season to taste.",
   "Serve with cheese, cilantro, sour cream, avocado, salsa or lettuce."],
  source=INBOX + "The Kitchn (Brave screenshot)", cuisine="Tex-Mex", prep=10, cook=480, serving_note="about 1 cup",
  notes="Makes about 7 cups. Toppings aren't counted in the calories."),

R("pierogi-casserole", "Pierogi Kielbasa Casserole", ["dinner"], 4, [
    ("pierogies", 1, "pkg", "16 oz frozen potato and onion"), ("water", 1, "tbsp", ""),
    ("kielbasa", 7, "oz", "half a 14 oz package, sliced"), ("cream_cheese", 4, "oz", "very soft"),
    ("sour_cream", 0.5, "cup", ""), ("chicken_broth", 0.5, "cup", ""), ("black_pepper", 0.125, "tsp", "coarse"),
    ("cheddar", 1, "cup", "shredded, divided"), ("scallion", 0.5, "cup", "sliced, divided")],
  ["Heat the oven to 375°F and grease a 2-quart (12 by 8 inch) baking dish.",
   "Microwave the frozen pierogies with the water, covered, about 4 minutes, stirring halfway, until thawed. Spread them in the dish and top with the kielbasa.",
   "Whisk the cream cheese, sour cream, broth and pepper. Stir in half the cheddar and most of the green onions and pour over.",
   "Cover with foil and bake 22 to 27 minutes until hot in the center (165°F).",
   "Uncover, add the rest of the cheese, and bake 3 to 5 minutes to melt. Top with the rest of the green onions."],
  source=INBOX + "Pillsbury (PierogiCasseroleRecipe.pdf)", cuisine="Polish-American", prep=15, cook=35),

R("easy-coleslaw", "Easy Creamy Coleslaw", ["side"], 6, [
    ("mayo", 0.667, "cup", ""), ("sugar", 1.5, "tbsp", ""), ("cider_vinegar", 1.5, "tbsp", ""),
    ("salt", 0.25, "tsp", ""), ("black_pepper", 0.25, "tsp", ""),
    ("cabbage", 3, "cup", "green, shredded"), ("red_cabbage", 1, "cup", "shredded"), ("carrot", 1, "cup", "shredded")],
  ["Whisk the mayo, sugar, vinegar, salt and pepper.",
   "Toss the cabbages and carrots together, add the dressing, and mix well. Season to taste.",
   "Cover and chill at least an hour before serving."],
  source=INBOX + "Sugar Spun Run (PDF)", prep=5, cook=0, serving_note="about ½ cup",
  notes="A 14 oz bag of coleslaw mix can replace the cabbage and carrots."),

R("ham-swiss-baked-penne", "Ham & Swiss Baked Penne", ["dinner"], 6, [
    ("pasta", 2.333, "cup", "penne", {"absorb": PASTA_ABSORB}), ("butter", 3, "tbsp", ""), ("ap_flour", 3, "tbsp", ""),
    ("milk", 2, "cup", "2%"), ("half_half", 1, "cup", ""), ("swiss", 1.5, "cup", "shredded"), ("colby", 0.5, "cup", "shredded"),
    ("ham", 2, "cup", "cubed, about 10 oz", {"calc": [("ham", 280)]}),
    ("bread_crumbs", 0.25, "cup", "seasoned"), ("parmesan", 0.25, "cup", "grated"), ("butter", 2, "tbsp", "melted, for the topping")],
  ["Heat the oven to 375°F. Cook the penne until just al dente and drain.",
   "Melt 3 tbsp butter in a large saucepan over medium, stir in the flour, then slowly whisk in the milk and half-and-half.",
   "Bring to a boil, stirring, and cook 1 to 2 minutes until thick. Stir in the Swiss and Colby until melted, then the ham and pasta.",
   "Spread in a greased 11 by 7 inch dish. Mix the crumbs, Parmesan and melted butter and sprinkle on top.",
   "Bake uncovered 15 to 20 minutes until bubbly."],
  source=INBOX + "Taste of Home (PDF)", prep=10, cook=20, serving_note="about 1 cup",
  notes="Taste of Home lists 559 kcal a cup."),

R("cauliflower-mac-and-cheese", "Baked Cauliflower \"Mac\" and Cheese", ["side", "dinner"], 6, [
    ("cauliflower", 7, "cup", "1-inch pieces, about 1½ heads"), ("butter", 2, "tbsp", ""), ("ap_flour", 3, "tbsp", ""),
    ("whole_milk", 2, "cup", ""), ("salt", 1.5, "tsp", ""), ("black_pepper", 0.25, "tsp", ""), ("garlic_powder", 0.5, "tsp", ""),
    ("cheddar", 2, "cup", "sharp, shredded from a block (8 oz)")],
  ["Heat the oven to 375°F.",
   "Microwave the cauliflower in a bowl with an inch of water for 8 minutes, then drain well.",
   "Melt the butter over medium, stir in the flour for about 3 minutes, then whisk in the milk a little at a time until thick and smooth.",
   "Off the heat, stir in the salt, pepper, garlic powder and cheese until smooth. Fold in the cauliflower and pour into a 9 by 13 inch dish.",
   "Bake 25 minutes until bubbly, then broil 2 to 4 minutes to brown the top. Let it cool a few minutes."],
  source=INBOX + "Le Creme de la Crumb (PDF)", prep=15, cook=35,
  notes="Shred the cheese yourself: bagged shredded cheese can make the sauce grainy. Half white cheddar and half pepper jack is a good swap."),

R("sausage-vegetable-skillet", "Sausage & Vegetable Skillet", ["dinner", "lunch"], 4, [
    ("canola_oil", 1, "tbsp", ""), ("italian_sausage", 1, "lb", "casings removed"),
    ("cauliflower_frozen", 0.5, "lb", ""), ("pepper_onion_frozen", 0.5, "lb", ""), ("kale_frozen", 0.25, "lb", ""),
    ("salt", 0.5, "tsp", "seasoning salt or your favorite blend")],
  ["Brown the sausage in the oil over medium until crispy, breaking it up.",
   "Add the frozen cauliflower, peppers and onions, and kale and cook, stirring, until hot.",
   "Season with seasoning salt to taste."],
  source=INBOX + "Budget Bytes (PDF)", prep=2, cook=15, serving_note="about 1¼ cups",
  notes="Budget Bytes calls this a good meal-prep recipe and lists 484 kcal a serving."),

R("quick-pickled-red-onions", "Quick Pickled Red Onions", ["condiment"], 16, [
    ("red_onion", 1, "each", "large, very thinly sliced", {"calc": [("red_onion", 150)]}),
    ("cider_vinegar", 0.75, "cup", "", {"calc": [("cider_vinegar", 45)]}), ("water", 0.25, "cup", ""),
    ("salt", 1, "tsp", "fine sea salt", {"calc": [("salt", 2)]}), ("honey", 1.5, "tbsp", "or sugar or maple", {"calc": [("honey", 10)]})],
  ["Bring the vinegar, water, salt and sweetener to a simmer (or heat in the microwave).",
   "Pack the onion into a jar, pour the hot liquid over, close, and shake to coat.",
   "Let sit 30 minutes, pressing the onions under the liquid. Refrigerate up to 2 weeks."],
  source=INBOX + "PickledRedOnions.PDF", prep=5, cook=30, serving_note="2 tbsp",
  notes="Makes about 2 cups. Calories count only the brine that clings to the onions."),

R("pork-belly-burnt-ends", "Smoked Pork Belly Burnt Ends", ["dinner", "snack"], 10, [
    ("pork_belly", 5, "lb", "partly frozen so it cubes cleanly", {"calc": [("pork_belly", 2268 * 0.6)]}),
    ("brown_sugar", 0.75, "cup", "rub", {"calc": [("brown_sugar", 83)]}), ("kosher_salt", 0.25, "cup", "rub", {"calc": [("kosher_salt", 18)]}), ("paprika", 0.333, "cup", "smoked, rub", {"calc": [("paprika", 18)]}),
    ("black_pepper", 2, "tbsp", "coarse, rub"), ("dry_mustard", 2, "tsp", "rub"), ("onion_powder", 2, "tsp", "rub"),
    ("cumin", 2, "tsp", "rub"), ("garlic_powder", 2, "tsp", "rub"), ("cayenne", 1, "tsp", "rub"),
    ("ketchup", 1, "cup", "sauce"), ("brown_sugar", 0.75, "cup", "sauce"), ("butter", 8, "tbsp", "unsalted, sauce"),
    ("red_wine_vinegar", 2, "tbsp", "sauce"), ("cider_vinegar", 2, "tbsp", "sauce"), ("cane_syrup", 3, "tbsp", "sauce"),
    ("sriracha", 4, "tbsp", "sauce"), ("garlic_powder", 2, "tsp", "sauce")],
  ["Cube the partly frozen pork belly into 1-inch pieces and let it thaw.",
   "Mix the rub. Toss the cubes with about half of it (save 1 tbsp for the sauce).",
   "Smoke at 250°F with the cubes an inch apart for about 3 hours, until probe tender (195°F).",
   "Near the end, make the sauce: warm the ketchup and brown sugar, melt in the butter, add the vinegars, syrup, garlic powder and 1 tbsp rub and simmer 3 minutes. Add the sriracha and simmer 2 minutes more.",
   "Toss the cubes with the sauce in a foil pan, cover, and smoke 1 hour more at 250°F. Rest 30 minutes."],
  source=INBOX + "Grill Nation (PDF)", prep=20, cook=270, cooked_factor=0.7,
  notes="The original uses a whole belly; this is written for 5 lb. Calories assume about 40% of the fat renders out and half the rub stays on."),

R("italian-skillet-chicken", "Italian Skillet Chicken with Tomatoes & Spinach", ["dinner"], 5, [
    ("chicken_breast", 1.5, "lb", "tenders or thin-sliced breast"), ("oregano", 1, "tbsp", ""), ("thyme", 2.5, "tsp", ""),
    ("kosher_salt", 1.5, "tsp", ""), ("basil_dried", 1, "tsp", ""), ("black_pepper", 1, "tsp", ""),
    ("lemon", 1, "each", "zest and 3 tbsp juice"), ("garlic", 3, "clove", "minced"), ("olive_oil", 2, "tbsp", "plus 2 tsp to cook"),
    ("cherry_tomato", 1, "pint", ""), ("red_onion", 1, "each", "cut in wedges"), ("spinach", 2, "cup", "packed"),
    ("capers", 1, "tsp", ""), ("butter", 1, "tbsp", "")],
  ["In a gallon zip bag, mix the chicken with the herbs, salt, pepper, lemon zest and juice, garlic and 2 tbsp oil. Cook now, or freeze flat up to 6 months and thaw in the fridge.",
   "Heat 2 tsp oil in a large skillet over medium. Add the chicken and its marinade flat in the pan, cook 2 minutes, then flip.",
   "Add the onion wedges, tomatoes and capers, cover, and simmer 12 to 15 minutes until the chicken is cooked through. Move the chicken to a plate.",
   "Turn the heat to medium-high, stir in the butter, and reduce the sauce 2 minutes. Stir in the spinach until wilted.",
   "Return the chicken and serve with crusty bread for the sauce."],
  source=INBOX + "Simply Recipes freezer meal (PDF)", cuisine="Italian", prep=12, cook=25,
  notes="Serves 4 to 6. A good make-ahead freezer bag meal."),

R("honey-garlic-pork-chops", "Honey Garlic Pork Chops", ["dinner"], 4, [
    ("pork_chop", 4, "each", "bone-in or boneless"), ("salt", 0, "", "to taste", G), ("black_pepper", 0, "", "to taste", G),
    ("garlic_powder", 1, "tsp", ""), ("olive_oil", 2, "tbsp", ""), ("butter", 1, "tbsp", ""),
    ("garlic", 6, "clove", "minced"), ("honey", 0.25, "cup", ""), ("water", 0.25, "cup", "or chicken broth"),
    ("rice_vinegar", 2, "tbsp", "or any light vinegar")],
  ["Heat the broiler. Season the chops with salt, pepper and garlic powder.",
   "Sear in the oil over medium-high until golden and cooked through, 4 to 5 minutes a side. Set aside.",
   "Lower the heat to medium, melt the butter, and cook the garlic 30 seconds. Add the honey, water and vinegar and simmer 3 to 4 minutes until slightly thick.",
   "Return the chops, spoon the sauce over, and broil 1 to 2 minutes until the edges char a little."],
  source=INBOX + "Cafe Delites (PDF)", prep=10, cook=12,
  notes="Cafe Delites lists 370 kcal a serving. To bake instead: sear 2 minutes a side, sauce, then 10 to 15 minutes at 390°F."),

R("utica-chicken-riggies", "Utica Chicken Riggies with Mushrooms & Olives", ["dinner"], 8, [
    ("butter", 4, "tbsp", ""), ("chicken_breast", 2.5, "lb", "bite-size pieces"), ("cremini", 8, "oz", "baby bella, sliced"),
    ("green_pepper", 1, "each", "chopped"), ("cherry_peppers", 2, "each", "hot, jarred, chopped"), ("onion", 1, "each", "chopped"),
    ("water", 2, "cup", ""), ("bouillon", 2, "tbsp", "chicken"), ("marinara", 1, "cup", "tomato sauce"),
    ("heavy_cream", 1, "cup", ""), ("paprika", 1, "tsp", ""), ("parsley", 1, "tbsp", ""),
    ("red_pepper_flakes", 0, "", "to taste", G), ("olives", 0.5, "cup", "black, sliced"),
    ("cornstarch", 1, "tbsp", "with 2 tbsp cold water"), ("pasta", 1, "lb", "rigatoni", {"absorb": PASTA_ABSORB}),
    ("parmesan", 0.5, "cup", "to serve")],
  ["Melt the butter in a large pot and cook the chicken over medium until it turns white.",
   "Add the mushrooms for 5 minutes, then the peppers and onion for 5 to 7 minutes. Season with salt and pepper.",
   "Add the water, bouillon, tomato sauce, cream, paprika, parsley and pepper flakes. Boil, then cover and simmer 20 minutes, stirring now and then.",
   "Add the olives for 5 minutes, then stir in the cornstarch slurry until the sauce thickens.",
   "Toss with the cooked rigatoni and top each bowl with Parmesan."],
  source=INBOX + "Food.com (ChickenRiggies.PDF)", cuisine="Italian-American", prep=15, cook=35,
  notes="This is the Food.com version with mushrooms and olives; your other Chicken Riggies recipe stays in the list too."),

R("kapusniak", "Kapusniak (Polish Kielbasa & Cabbage Soup)", ["dinner", "lunch"], 7, [
    ("canola_oil", 1, "tbsp", ""), ("bacon", 6, "oz", "slab, in small pieces", {"calc": [("bacon_cooked", 70), ("bacon_fat", 15)]}),
    ("kielbasa", 12, "oz", "halved lengthwise, ½ inch pieces"), ("onion", 1, "each", "thinly sliced"),
    ("carrot", 1, "each", "diced"), ("cabbage", 12, "oz", "about half a small head, shredded"),
    ("sauerkraut", 1, "cup", "with juice"), ("chicken_broth", 8, "cup", "low-sodium"), ("bay_leaf", 2, "each", ""),
    ("dill", 0.25, "cup", "chopped, stems saved"), ("potato", 10, "oz", "russet, ½ inch pieces"),
    ("kosher_salt", 0, "", "to taste", G), ("cornstarch", 1, "tbsp", ""), ("paprika", 2, "tsp", ""), ("white_pepper", 0.5, "tsp", "")],
  ["Heat the oil in a soup pot over medium. Brown the bacon and kielbasa about 5 minutes.",
   "Add the onion and carrot for 4 minutes, then the cabbage for 3 minutes.",
   "Add the sauerkraut and juice, broth, bay leaves, dill stems and potato. Season with salt.",
   "Boil, then simmer gently until the potato is tender, about 10 minutes.",
   "Mix the cornstarch, paprika and white pepper with 1 tbsp cold water, stir it in, and return to a boil. Season, then stir in the chopped dill. Serve with crusty bread."],
  source=INBOX + "Serious Eats (Kapusniak PDF)", cuisine="Polish", prep=15, cook=35,
  notes="Serves 6 to 8."),

R("pastalaya", "Pastalaya", ["dinner", "lunch"], 6, [
    ("canola_oil", 1, "tbsp", ""), ("smoked_sausage", 0.5, "lb", "andouille if you can, sliced"),
    ("garlic", 2, "clove", "minced"), ("seasoning_blend", 1, "bag", "10 oz frozen onion, celery and pepper mix"),
    ("diced_tomatoes", 1, "can", "15 oz, with juice"), ("creole_seasoning", 0.5, "tbsp", ""),
    ("oregano", 0.5, "tsp", ""), ("paprika", 0.5, "tsp", "smoked"), ("thyme", 0.25, "tsp", ""),
    ("black_pepper", 0, "", "to taste", G), ("pasta", 1, "lb", "penne", {"absorb": 0.9}),
    ("chicken_broth", 2, "cup", ""), ("water", 1, "cup", ""), ("half_half", 2, "tbsp", "or cream"),
    ("parsley", 0.5, "cup", "chopped"), ("scallion", 0.5, "cup", "sliced")],
  ["Brown the sausage in the oil over medium, about 5 minutes. Add the garlic for a minute.",
   "Add the frozen seasoning blend and cook until hot, 3 to 5 minutes.",
   "Add the tomatoes, spices, pasta, broth and water and stir.",
   "Cover and bring to a boil over medium-high, then stir, cover, and simmer on low 10 to 12 minutes until the pasta is tender, stirring every few minutes.",
   "Off the heat, stir in the half-and-half and most of the parsley and green onions. Top bowls with the rest."],
  source=INBOX + "Budget Bytes (Pastalaya PDF)", cuisine="Cajun", prep=10, cook=35, serving_note="about 1½ cups",
  notes="Your PDF was scaled to 8 servings; this is the original 6-serving size. Budget Bytes lists 472 kcal a serving."),

R("microwave-baked-potato", "Microwave Baked Potato", ["side"], 1, [
    ("potato", 8, "oz", "one russet"), ("olive_oil", 0.25, "tsp", ""),
    ("butter", 0, "", "to serve", G), ("salt", 0, "", "to taste", G), ("black_pepper", 0, "", "to taste", G)],
  ["Scrub the potato and prick it all over with a fork. Rub with the oil.",
   "Microwave on high 4 minutes, turn it over, and microwave 3 minutes more. Add a minute a side for each extra potato.",
   "If a fork doesn't slide in easily, keep going a minute at a time. Split and add toppings."],
  source=INBOX + "Southern Living (PDF)", prep=3, cook=7,
  notes="Toppings aren't counted."),

R("linguine-clam-sauce", "Linguine with Clam Sauce", ["dinner"], 4, [
    ("pasta", 1, "lb", "linguine", {"absorb": PASTA_ABSORB}),
    ("clams_can", 2, "can", "6.5 oz cans minced clams, with juice", {"calc": [("clams_can", 170)]}),
    ("canola_oil", 0.5, "cup", "", {"calc": [("canola_oil", 109)]}), ("butter", 4, "tbsp", ""),
    ("parsley", 1, "tbsp", "dried, or 3 tbsp fresh"), ("basil_dried", 0.75, "tsp", ""), ("garlic", 0.5, "tsp", "minced"),
    ("black_pepper", 0, "", "to taste", G)],
  ["Cook the linguine in lightly salted water until al dente, about 11 minutes, and drain.",
   "Meanwhile, heat the clams with their juice, the oil, butter, herbs, garlic and pepper in a saucepan until boiling.",
   "Pour the sauce over the pasta and serve."],
  source=INBOX + "Allrecipes (PDF)", cuisine="Italian-American", prep=5, cook=15,
  notes="Add ½ cup chicken broth to stretch the sauce. Lemon-pepper linguine is good with it."),
]

# Recipes from Josh's Jalal Sameja cookbooks live in cookbooks.py
from cookbooks import COOKBOOK  # noqa: E402
RECIPES += COOKBOOK
