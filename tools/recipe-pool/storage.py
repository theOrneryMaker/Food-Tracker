"""How long each recipe keeps once made, for meal prep.

fridge: days it keeps in the fridge after the day it's cooked, following
FoodSafety.gov's leftovers chart (cooked dishes 3-4 days; hard-boiled eggs
in the shell 7 days; egg, tuna and chicken salad 3-5 days). Where a dish
goes soggy or stale before it goes unsafe, the shorter "holds up" number
is used instead.

freezes: whether portions can be frozen and thawed without ruining them.

tip: one short packing note shown with the recipe (optional).

Every recipe in recipes.py needs an entry; build.py stops if one is missing.
"""

STORAGE = {
    # id: (fridge days, freezes, tip)
    "green-bean-bacon-salad": (3, False, "Add the bacon just before eating so it stays crisp."),
    "ground-beef-noodle-bowls": (4, True, "Freeze in single portions; add a splash of water when reheating."),
    "mushroom-barley-soup": (4, True, "Barley soaks up broth: add a little water when reheating."),
    "beef-veggie-skillet": (4, True, ""),
    "thai-yellow-curry": (4, True, "Freeze the curry without rice for best texture."),
    "ham-mushroom-fried-rice": (4, True, "Cool the rice quickly and get it in the fridge within 2 hours."),
    "mississippi-pot-roast": (4, True, "Freeze with some of the cooking juices so it stays moist."),
    "chicken-riggies": (4, True, "Cream sauce can split after freezing; stir well when reheating."),
    "smoked-chuck-burnt-ends": (4, True, ""),
    "dinosaur-cornbread": (3, True, "Wrap pieces tightly before freezing."),
    "quick-pickled-cherry-tomatoes": (7, False, "Keep in the brine, in a closed jar."),
    "cabbage-sausage-soup": (4, True, ""),
    "western-nc-bbq-sauce": (30, True, "Keep in a closed jar."),
    "veggie-egg-scramble": (3, False, "Best eaten fresh; reheats a little rubbery."),
    "berry-overnight-oats": (4, False, "Add fresh berries the morning you eat it."),
    "greek-yogurt-parfait": (2, False, "Pack the granola separately so it stays crunchy."),
    "pb-banana-oatmeal": (4, True, "Add a splash of milk when reheating."),
    "tofu-scramble": (4, False, ""),
    "sausage-egg-muffins": (4, True, "Freeze on a tray, then bag; microwave from frozen about 1 minute."),
    "ww-banana-pancakes": (3, True, "Freeze with paper between them; toast from frozen."),
    "avocado-egg-toast": (0, False, "Make it fresh: avocado browns and toast goes soggy."),
    "bean-egg-burritos": (4, True, "Wrap each in foil or plastic before freezing."),
    "pb-protein-smoothie": (1, True, "Freeze portions in jars; thaw overnight and shake."),
    "bacon-potato-hash": (3, True, "Freeze without the eggs; cook eggs fresh."),
    "greek-chicken-salad": (4, False, "Pack dressing and cucumbers separately so greens stay crisp."),
    "turkey-hummus-wrap": (2, False, "Wrap tightly; keep wet fillings in the middle so the tortilla stays dry."),
    "black-bean-quinoa-salad": (5, False, "Holds up well; add avocado the day you eat it."),
    "tuna-lettuce-wraps": (3, False, "Pack the tuna salad and lettuce separately."),
    "lentil-soup": (4, True, ""),
    "chickpea-salad-sandwich": (4, False, "Pack the filling and bread separately and assemble at lunch."),
    "chicken-burrito-bowl": (4, True, "Freeze without lettuce, salsa or sour cream; add those fresh."),
    "caprese-pasta-salad": (4, False, "Add fresh basil the day you eat it."),
    "egg-salad-sandwich": (3, False, "Pack the filling and bread separately and assemble at lunch."),
    "minestrone": (4, True, "Pasta goes soft: freeze without it or cook it fresh."),
    "asian-chicken-cabbage-salad": (4, False, "Pack dressing and crunchy toppings separately."),
    "sheet-pan-lemon-chicken": (4, True, "Potatoes soften a little after freezing."),
    "turkey-chili": (4, True, ""),
    "salmon-roasted-broccoli": (3, False, "Eat cold or reheat gently; reheated salmon dries out."),
    "beef-broccoli-stir-fry": (4, True, "Freeze without rice for best texture."),
    "spaghetti-meat-sauce": (4, True, "Freeze the sauce and pasta separately if you can."),
    "black-bean-tacos": (4, True, "Freeze the filling only; build tacos fresh."),
    "garlic-shrimp-zoodles": (2, False, "Zucchini noodles go watery; best eaten within 2 days."),
    "chickpea-spinach-curry": (4, True, ""),
    "pork-tenderloin-sweet-potatoes": (4, True, ""),
    "chicken-fajitas": (4, True, "Freeze the filling only; warm tortillas fresh."),
    "tofu-veggie-stir-fry": (4, False, "Tofu turns spongy after freezing."),
    "stuffed-peppers": (4, True, "Freeze each pepper wrapped; reheat covered."),
    "lemon-herb-cod-asparagus": (2, False, "Cod dries out when reheated; best within 2 days."),
    "chicken-thighs-root-veg": (4, True, ""),
    "mushroom-spinach-pasta": (3, False, "Cream sauce splits after freezing."),
    "turkey-meatballs-marinara": (4, True, ""),
    "hummus-veggie-plate": (4, False, "Pack the hummus in its own small container."),
    "apple-peanut-butter": (1, False, "A squeeze of lemon on the apple slows browning."),
    "hard-boiled-eggs": (7, False, "Keep them in the shell until you eat them."),
    "trail-mix": (30, True, "Keep in a sealed container at room temperature."),
    "pb-energy-bites": (7, True, ""),
    "cottage-cheese-pineapple": (3, False, "Pack the pineapple separately."),
    "roasted-chickpeas": (4, False, "Keep at room temperature in a loosely closed container; they soften in the fridge."),
    "turkey-cheese-rollups": (3, False, ""),
    "edamame-sea-salt": (4, True, ""),
}
