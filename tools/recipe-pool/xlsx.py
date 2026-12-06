import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter
d = json.load(open(os.path.join(HERE, '..', '..', 'src', 'data', 'recipes.json')))
wb = Workbook()
hdr_fill = PatternFill("solid", fgColor="2F5D50"); hdr_font = Font(bold=True, color="FFFFFF")
def sheet(ws, headers, rows, widths):
    ws.append(headers)
    for c in ws[1]: c.fill = hdr_fill; c.font = hdr_font; c.alignment = Alignment(wrap_text=True, vertical="top")
    for r in rows: ws.append(r)
    for i, w in enumerate(widths, 1): ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "B2"
    for row in ws.iter_rows(min_row=2):
        for c in row: c.alignment = Alignment(wrap_text=True, vertical="top")
def ing_text(r):
    out = []
    for i in r["ingredients"]:
        q = " ".join(x for x in [i["displayQuantity"], i["unit"] if i["quantity"] else ""] if x)
        s = f"{q} {i['name']}".strip()
        if i["note"]: s += f", {i['note']}"
        out.append("• " + s)
    return "\n".join(out)
R = d["recipes"]
ws = wb.active; ws.title = "Recipes"
sheet(ws, ["Recipe", "Meals", "Profiles", "kcal / serving", "Protein g", "Carbs g", "Fat g", "Fiber g", "Servings", "Serving size",
           "Serving weight g (est.)", "Total weight g (est.)", "kcal whole recipe", "kcal / 100 g", "Prep min", "Cook min", "Cuisine",
           "Allergens", "Ingredients", "Steps", "Notes", "Source", "From", "ID"],
      [[r["name"], ", ".join(r["mealTypes"]), ", ".join(r["profiles"]), r["nutrition"]["perServing"]["kcal"],
        r["nutrition"]["perServing"]["protein"], r["nutrition"]["perServing"]["carbs"], r["nutrition"]["perServing"]["fat"],
        r["nutrition"]["perServing"]["fiber"], r["servings"], r["servingNote"] or f"1/{r['servings']} of recipe",
        r["servingWeightG"], r["totalWeightG"], r["nutrition"]["total"]["kcal"], r["nutrition"]["per100g"]["kcal"],
        r["prepMinutes"], r["cookMinutes"], r["cuisine"], ", ".join(r["allergens"]) + (" (oats: buy certified GF if needed)" if r["containsOats"] else ""),
        ing_text(r), "\n".join(f"{n}. {s}" for n, s in enumerate(r["steps"], 1)), r["notes"], r["source"],
        "Josh's Drive" if r["origin"] == "josh-drive" else "Starter pool", r["id"]] for r in R],
      [32, 16, 30, 10, 9, 9, 8, 8, 9, 16, 11, 11, 10, 9, 8, 8, 14, 18, 50, 70, 40, 40, 12, 28])
ws2 = wb.create_sheet("Ingredients")
sheet(ws2, ["Recipe", "Qty", "Unit", "Ingredient", "Note", "Grams", "kcal", "Grocery aisle", "Optional", "Ingredient ID", "Recipe ID"],
      [[r["name"], i["quantity"] or None, i["unit"], i["name"], i["note"], i["grams"], i["kcal"], i["aisle"] or "",
        "yes" if i["optional"] else "", i["ingredientId"], r["id"]] for r in R for i in r["ingredients"]],
      [30, 7, 8, 30, 30, 8, 7, 24, 8, 18, 26])
ws3 = wb.create_sheet("Ingredient Data")
sheet(ws3, ["Ingredient", "kcal / 100 g", "Protein / 100 g", "Carbs / 100 g", "Fat / 100 g", "Fiber / 100 g", "USDA SR28 #",
            "USDA description", "Grocery aisle", "Unit weights (g)", "Flags", "Note", "Ingredient ID"],
      [[i["name"], i["per100g"]["kcal"], i["per100g"]["protein"], i["per100g"]["carbs"], i["per100g"]["fat"], i["per100g"]["fiber"],
        i["usdaNdb"] or "", i["usdaDescription"], i["aisle"] or "", ", ".join(f"{k}={v}" for k, v in i["unitGrams"].items()),
        ", ".join(i["flags"]), i["note"], i["id"]] for i in d["ingredients"]],
      [30, 9, 9, 9, 9, 9, 10, 50, 24, 30, 18, 50, 18])
ws4 = wb.create_sheet("About")
ns = d["nutritionSource"]
counts = {m: sum(m in r["mealTypes"] for r in R) for m in d["mealTypes"]}
pc = {p["id"]: sum(p["id"] in r["profiles"] for r in R) for p in d["profiles"]}
rows = [["Starter recipe pool", f"{len(R)} recipes, generated {d['generated']}"],
        ["Recipes from your Drive", sum(r["origin"] == "josh-drive" for r in R)],
        ["Starter recipes", sum(r["origin"] != "josh-drive" for r in R)], [""],
        ["Nutrition source", ns["name"] + " (" + ns["publisher"] + "). " + ns["license"]],
        ["How calories are worked out", ns["method"]], [""], ["Meal types", "Recipes"]]
rows += [[m, counts[m]] for m in d["mealTypes"]]
rows += [[""], ["Food profile", "Rule (recipes tagged)"]]
rows += [[p["label"], f"{p['rule']} ({pc[p['id']]})"] for p in d["profiles"]]
rows += [[""], ["Tabs", "Recipes: one row per recipe. Ingredients: one row per ingredient line (feeds the grocery list). Ingredient Data: USDA values and unit weights behind every number."],
         ["App copy", "The same data is in recipes.json, in the format the app will read."]]
for r in rows: ws4.append(r)
ws4.column_dimensions["A"].width = 28; ws4.column_dimensions["B"].width = 110
for row in ws4.iter_rows():
    for c in row: c.alignment = Alignment(wrap_text=True, vertical="top")
for r in (1, 5, 6, 8, len(d["mealTypes"]) + 10): ws4.cell(r, 1).font = Font(bold=True)
wb.move_sheet("About", offset=-3)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wb.save(os.path.join(HERE, 'out', 'Food Tracker - Recipe Pool.xlsx'))
print('wrote tools/recipe-pool/out/Food Tracker - Recipe Pool.xlsx')
print(counts, pc)
