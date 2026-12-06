# USDA SR28 lookup. Data comes from the npm package fda-nutrient-database (public-domain USDA SR28 ABBREV.txt).
# Fetch it once with ./fetch-usda.sh, or point SR28_ABBREV at a copy of ABBREV.txt.
import os,sys,re
_HERE=os.path.dirname(os.path.abspath(__file__))
_PATH=os.environ.get('SR28_ABBREV') or os.path.join(_HERE,'.cache','package','data','ABBREV.txt')
if not os.path.exists(_PATH):
    sys.exit(f"USDA data not found at {_PATH}. Run tools/recipe-pool/fetch-usda.sh first.")
ROWS={}
for line in open(_PATH,encoding='latin-1'):
    f=line.rstrip('\r\n').split('^')
    f=[x.strip('~') for x in f]
    ROWS[f[0]]=f
def num(x):
    try: return float(x)
    except: return None
def info(ndb):
    f=ROWS[ndb]
    return dict(ndb=ndb,desc=f[1],kcal=num(f[3]),protein=num(f[4]),fat=num(f[5]),carb=num(f[7]),fiber=num(f[8]) or 0.0,sugar=num(f[9]),
                gm1=num(f[48]),gd1=f[49],gm2=num(f[50]),gd2=f[51])
if __name__=='__main__':
    for q in sys.argv[1:]:
        print('##',q)
        pats=[p for p in q.split('&')]
        n=0
        for k,f in ROWS.items():
            if all(re.search(p,f[1],re.I) for p in pats):
                i=info(k); print(f"  {k} {i['desc'][:70]:70} {i['kcal']} | {i['gm1']} {i['gd1']} | {i['gm2']} {i['gd2']}"); n+=1
                if n>=12: break
