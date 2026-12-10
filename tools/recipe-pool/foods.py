# Writes src/data/foods.json: the food list the app uses to work out calories for recipes
# imported from websites. Run after fetch-usda.sh:  python3 tools/recipe-pool/foods.py
#
# Two parts:
#  - "catalog": every ingredient in catalog.py (hand-picked names, aisles, diet flags and
#    unit weights). The app tries these first when it matches an ingredient line.
#  - "usda": the rest of USDA SR28 (long names, food group, per-100 g values and the two
#    household weights USDA lists), for anything the catalog doesn't cover.
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sr import ROWS, info, num, _PATH
from catalog import CAT, CUSTOM

OUT = os.path.join(HERE, '..', '..', 'src', 'data', 'foods.json')
r1 = lambda x: round(x or 0, 1)

def per100(ndb):
    if ndb is None:
        return [0, 0, 0, 0, 0]
    f = CUSTOM[ndb] if ndb in CUSTOM else info(ndb)
    return [round(f['kcal'] or 0), r1(f['protein']), r1(f['carb']), r1(f['fat']), r1(f['fiber'])]

catalog = []
for key, (ndb, name, aisle, flags, units) in CAT.items():
    catalog.append([key, name, aisle, sorted(flags), per100(ndb), units])

# Food groups left out: baby foods, fast food, Native American foods and restaurant meals.
SKIP = {'0300', '2100', '3500', '3600'}
des_path = os.path.join(os.path.dirname(_PATH), 'FOOD_DES.txt')
long = {}
for line in open(des_path, encoding='latin-1'):
    f = [x.strip('~') for x in line.rstrip('\r\n').split('^')]
    long[f[0]] = (f[1], f[2])

usda = []
for ndb, row in ROWS.items():
    grp, desc = long.get(ndb, ('', row[1]))
    if grp in SKIP:
        continue
    i = info(ndb)
    weights = []
    for gm, gd in ((i['gm1'], i['gd1']), (i['gm2'], i['gd2'])):
        if gm and gd:
            weights += [gd, round(gm, 1)]
    usda.append([ndb, desc, grp[:2], round(i['kcal'] or 0), r1(i['protein']), r1(i['carb']), r1(i['fat']), r1(i['fiber']), weights])

with open(OUT, 'w') as fh:
    json.dump({'source': 'USDA SR28 (public domain) and tools/recipe-pool/catalog.py', 'catalog': catalog, 'usda': usda},
              fh, ensure_ascii=False, separators=(',', ':'))
print('wrote', os.path.normpath(OUT), len(catalog), 'catalog foods,', len(usda), 'USDA foods,', os.path.getsize(OUT) // 1024, 'KB')
