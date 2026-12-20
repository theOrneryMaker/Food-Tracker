import hashlib
import json, os, sys, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
OUT = os.path.join(HERE, '..', '..', 'src', 'data', 'recipes.json')
from sr import info
from catalog import CAT, CUSTOM, NOTES
from recipes import RECIPES
from storage import STORAGE

# Recipes for the family database instead of the app's built-in list (e.g. Josh's cookbooks, which
# stay private and are not in this repo): RECIPE_EXTRA=/path/to/file.py (defining COOKBOOK and
# STORAGE) RECIPE_OUT=/path/to/out.json python3 build.py. The output is a plain list of recipes
# that the app's "Load a recipe file" button adds to the family recipes.
EXTRA = os.environ.get("RECIPE_EXTRA")
if EXTRA:
    import importlib.util
    _spec = importlib.util.spec_from_file_location("extra_recipes", EXTRA)
    _mod = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_mod)
    _pool = {r["id"] for r in RECIPES}
    _clash = [r["id"] for r in _mod.COOKBOOK if r["id"] in _pool]
    if _clash: sys.exit(f"these ids are already in the built-in list: {_clash}")
    RECIPES = _mod.COOKBOOK
    STORAGE = {**STORAGE, **_mod.STORAGE}
    OUT = os.environ["RECIPE_OUT"]

UNIVERSAL = {"g": 1, "oz": 28.3495, "lb": 453.592}
NUT_KEYS = ["kcal", "protein", "carb", "fat", "fiber"]

def food(key):
    ndb = CAT[key][0]
    if ndb is None:
        return dict(desc="water", kcal=0, protein=0, fat=0, carb=0, fiber=0, sugar=0)
    if ndb in CUSTOM:
        return CUSTOM[ndb]
    return info(ndb)

def grams(key, qty, unit):
    if qty == 0:
        return 0.0
    if unit in UNIVERSAL:
        return qty * UNIVERSAL[unit]
    u = CAT[key][4]
    if unit not in u:
        raise KeyError(f"{key}: no weight for unit '{unit}'")
    return qty * u[unit]

def nut(key, g):
    f = food(key)
    return {k: (f[k] or 0) * g / 100 for k in NUT_KEYS}

FR = {0.125: "⅛", 0.25: "¼", 0.33: "⅓", 0.375: "⅜", 0.5: "½", 0.67: "⅔", 0.75: "¾"}
def fmt_qty(q):
    if q == 0: return ""
    w = int(q); r = round(q - w, 3)
    if r == 0: return str(w)
    s = FR.get(r) or FR.get(round(r, 2))
    if s is None: return f"{q:g}"
    return (str(w) if w else "") + s

MEALS = ["breakfast", "lunch", "dinner", "snack", "side", "condiment"]
PROFILES = [
 ("vegetarian", "Vegetarian", "No meat, poultry, fish or shellfish (Worcestershire, fish sauce and curry paste count as fish)."),
 ("vegan", "Vegan", "Vegetarian with no dairy, eggs or honey."),
 ("high-protein", "High protein", "At least 20 g protein per serving and at least 25% of calories from protein."),
 ("low-carb", "Low carb", "15 g or less net carbs (carbs minus fiber) per serving."),
 ("gluten-free", "Gluten free", "No wheat, barley or regular soy sauce. Oats count as gluten free only if you buy certified gluten-free oats."),
 ("dairy-free", "Dairy free", "No milk, butter, cheese, yogurt or cream."),
 ("quick", "Quick", "Ready in 30 minutes or less (prep + cook)."),
 ("kid-friendly", "Kid friendly", "Hand-picked: mild, familiar flavors with no strong heat. Still check allergens; whole nuts and hard pieces aren't safe for under-4s."),
]
KID = {"mississippi-pot-roast", "smoked-chuck-burnt-ends", "dinosaur-cornbread", "veggie-egg-scramble", "berry-overnight-oats",
 "greek-yogurt-parfait", "pb-banana-oatmeal", "sausage-egg-muffins", "ww-banana-pancakes", "bean-egg-burritos", "pb-protein-smoothie",
 "bacon-potato-hash", "turkey-hummus-wrap", "caprese-pasta-salad", "egg-salad-sandwich", "minestrone", "chicken-burrito-bowl",
 "sheet-pan-lemon-chicken", "spaghetti-meat-sauce", "turkey-meatballs-marinara", "chicken-fajitas", "stuffed-peppers",
 "chicken-thighs-root-veg", "beef-broccoli-stir-fry", "salmon-roasted-broccoli", "black-bean-tacos", "turkey-chili",
 "hummus-veggie-plate", "apple-peanut-butter", "hard-boiled-eggs", "pb-energy-bites", "cottage-cheese-pineapple",
 "turkey-cheese-rollups", "edamame-sea-salt", "ham-mushroom-fried-rice",
 "classic-meatloaf", "ham-swiss-baked-penne", "slow-cooker-chicken-burrito-bowls", "pierogi-casserole",
 "microwave-baked-potato", "cauliflower-mac-and-cheese", "honey-garlic-pork-chops", "takeout-chicken-fried-rice", "poor-mans-steak"}
ALLERGEN_FLAGS = ["dairy", "egg", "gluten", "soy", "peanut", "tree_nut", "fish", "shellfish", "sesame"]
ANIMAL = {"meat", "poultry", "fish", "shellfish", "pork"}

out_recipes, used = [], set()
problems = []
missing = [r['id'] for r in RECIPES if r['id'] not in STORAGE]
if missing: sys.exit(f'add these to STORAGE in storage.py: {missing}')
for r in RECIPES:
    lines, tot, flags, raw_w, absorb_w = [], {k: 0.0 for k in NUT_KEYS}, set(), 0.0, 0.0
    for ln in r["ingredients"]:
        key, qty, unit, note = ln[:4]
        opts = ln[4] if len(ln) > 4 else {}
        if key not in CAT: problems.append(f"{r['id']}: unknown ingredient {key}"); continue
        used.add(key)
        g = grams(key, qty, unit)
        flags |= CAT[key][3]
        if "calc" in opts:
            n = {k: 0.0 for k in NUT_KEYS}
            for ck, cg in opts["calc"]:
                used.add(ck)
                for k, v in nut(ck, cg).items(): n[k] += v
        else:
            n = nut(key, g)
        for k in NUT_KEYS: tot[k] += n[k]
        if r["id"] == "quick-pickled-cherry-tomatoes" and key != "cherry_tomato":
            pass  # brine/aromatics not counted in eaten weight
        else:
            raw_w += g
        absorb_w += g * opts.get("absorb", 0)
        lines.append(dict(ingredientId=key, name=CAT[key][1], quantity=qty, unit=unit, displayQuantity=fmt_qty(qty),
                          note=note, grams=round(g, 1), optional=bool(opts.get("garnish")),
                          kcal=round(n["kcal"]), aisle=CAT[key][2]))
    total_w = (raw_w + absorb_w) * r["cookedFactor"]
    s = r["servings"]
    per = {k: tot[k] / s for k in NUT_KEYS}
    net = per["carb"] - per["fiber"]
    profiles = []
    veg = not (flags & ANIMAL)
    if veg: profiles.append("vegetarian")
    if veg and not (flags & {"dairy", "egg", "honey"}): profiles.append("vegan")
    if per["protein"] >= 20 and per["protein"] * 4 >= 0.25 * per["kcal"]: profiles.append("high-protein")
    if net <= 15 and r["mealTypes"] != ["condiment"]: profiles.append("low-carb")
    if "gluten" not in flags: profiles.append("gluten-free")
    if "dairy" not in flags: profiles.append("dairy-free")
    if r["prepMinutes"] + r["cookMinutes"] <= 30: profiles.append("quick")
    if r["id"] in KID: profiles.append("kid-friendly")
    for t in r["extraTags"]:
        if t not in profiles: profiles.append(t)
    allergens = [a for a in ALLERGEN_FLAGS if a in flags]
    rd = lambda d, n=0: {("carbs" if k == "carb" else k): round(v, n) for k, v in d.items()}
    out_recipes.append(dict(
        id=r["id"], name=r["name"], description=r["description"],
        origin="family" if EXTRA else "josh-drive" if r["source"].startswith("Josh") else "starter-pool",
        source=r["source"], mealTypes=r["mealTypes"], profiles=profiles, allergens=allergens,
        containsOats="oats" in flags, cuisine=r["cuisine"],
        prepMinutes=r["prepMinutes"], cookMinutes=r["cookMinutes"],
        servings=s, servingNote=r["servingNote"],
        totalWeightG=round(total_w), servingWeightG=round(total_w / s), weightIsEstimate=True,
        nutrition=dict(total=rd(tot), perServing=rd(per, 1), per100g=rd({k: v * 100 / total_w for k, v in tot.items()}, 1)),
        storage=dict(fridgeDays=STORAGE[r["id"]][0], freezes=STORAGE[r["id"]][1], tip=STORAGE[r["id"]][2]),
        ingredients=lines, steps=r["steps"], notes=r["notes"]))

ingredients = []
for key in sorted(used):
    ndb, name, aisle, fl, units = CAT[key]
    f = food(key)
    ingredients.append(dict(id=key, name=name, aisle=aisle, usdaNdb=ndb, usdaDescription=f["desc"],
                            per100g={("carbs" if k == "carb" else k): f[k] or 0 for k in NUT_KEYS},
                            unitGrams=units, flags=sorted(fl), note=NOTES.get(key, "")))

# The app checks the website for a newer recipes.json each time it opens.
# "version" changes whenever the recipes change; "updated" says which copy is newer.
content_version = hashlib.sha256(json.dumps([ingredients, out_recipes], sort_keys=True).encode()).hexdigest()[:12]
data = dict(
    schemaVersion=1, generated=datetime.date.today().isoformat(),
    updated=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), version=content_version,
    nutritionSource=dict(name="USDA National Nutrient Database for Standard Reference, Release 28 (SR28)",
        publisher="U.S. Department of Agriculture, Agricultural Research Service", license="Public domain (U.S. government work)",
        method="Calories and macros are summed from each ingredient's raw weight x its USDA per-100 g values. "
               "Recipe weight is an estimate: raw ingredient weight, plus water absorbed by pasta/rice/quinoa, times a cooking-loss factor for roasted or smoked meats. "
               "Weigh the finished dish and enter the real weight for accurate per-gram numbers."),
    mealTypes=MEALS, profiles=[dict(id=a, label=b, rule=c) for a, b, c in PROFILES],
    ingredients=ingredients, recipes=out_recipes)
with open(OUT, 'w') as fh:
    if EXTRA:
        json.dump(out_recipes, fh, ensure_ascii=False, separators=(",", ":"))
    else:
        json.dump(data, fh, ensure_ascii=False, indent=2)
print('wrote', os.path.normpath(OUT))
print("problems:", problems)
for r in out_recipes:
    p = r["nutrition"]["perServing"]
    print(f"{r['name'][:38]:38} {','.join(r['mealTypes']):16} s={r['servings']:2} {p['kcal']:6.0f}kcal P{p['protein']:5.1f} C{p['carbs']:5.1f} F{p['fat']:5.1f} sw={r['servingWeightG']:4}g  {' '.join(r['profiles'])}")
