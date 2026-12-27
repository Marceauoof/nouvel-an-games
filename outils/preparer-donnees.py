"""Prépare les données du jeu « Au plus proche » à partir de Natural Earth (domaine public).

Usage : pip install numpy scipy
        python3 outils/preparer-donnees.py DOSSIER
DOSSIER contient ne_10m_populated_places.geojson, ne_50m_admin_0_countries.geojson et
ne_110m_admin_0_countries.geojson (https://github.com/nvkelso/natural-earth-vector/tree/master/geojson).
Écrit jeux/pays.json (serveur : pays, capitales, distances) et public/monde.json (carte des réponses).
"""
import json, sys
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

SRC, ROOT, R = Path(sys.argv[1]), Path(__file__).resolve().parent.parent, 6371.0
load = lambda n: json.load(open(SRC / f"{n}.geojson", encoding="utf-8"))["features"]

# Territoires qui ne sont pas des pays du jeu. Le jeu garde les membres de l'ONU, le Vatican, la Palestine et le Kosovo.
SKIP = set("MNP VIR GUM ASM PRI SGS IOT SHN PCN AIA FLK CYM BMU VGB TCA MSR JEY GGY IMN TWN SOL NIU COK ABW CUW SAH SPM WLF MAF BLM PYF NCL ATF ALD GRL FRO CYN MAC HKG IOA HMD NFK ATC KAS ATA SXM".split())
MERGE = {"SOL": "SOM", "CYN": "CYP", "ALD": "FIN", "HKG": "CHN", "MAC": "CHN"}
CODE = {"SSD": "SDS"}  # le fichier des villes et celui des pays n'emploient pas le même code
NAMES = {"FSM": "Micronésie", "CHN": "Chine", "COG": "Congo-Brazzaville", "COD": "RD Congo", "VAT": "Vatican", "VNM": "Vietnam"}
# Capitales absentes : statut contesté, partagé ou en cours de changement.
NO_CAPITAL = {"ISR", "PSX", "BOL", "GNQ"}
PICK = {"BEN": "Porto-Novo", "CIV": "Yamoussoukro", "LKA": "Sri Jayawardenapura", "MMR": "Naypyidaw", "TZA": "Dodoma", "ZAF": "Pretoria"}
CAP_NAMES = {"KAZ": "Astana", "LKA": "Sri Jayawardenepura Kotte", "UKR": "Kyiv", "PLW": "Ngerulmud"}
CAP_FIX = {"BDI": ("Gitega", -3.43, 29.93)}
# Pays peu connus : gardés pour la fin de partie.
RARE = set("KIR TUV NRU FSM MHL PLW WSM TON VUT SLB STP COM KNA VCT LCA GRD ATG DMA BRB SYC SMR LIE TLS BRN SWZ LSO GNB GMB GNQ BTN GUY SUR BLZ DJI ERI BDI TJK KGZ TKM MWI".split())
# Option « Europe » : le continent, avec Chypre (membre de l'Union) et la Russie (capitale en Europe), sans la Turquie ni le Caucase.
EUROPE = set("ALB AND AUT BEL BGR BIH BLR CHE CYP CZE DEU DNK ESP EST FIN FRA GBR GRC HRV HUN IRL ISL ITA KOS LIE LTU LUX LVA MCO MDA MKD MLT MNE NLD NOR POL PRT ROU RUS SMR SRB SVK SVN SWE UKR VAT".split())
# Îles et territoires lointains ignorés dans les distances : (lon min, lon max, lat min, lat max) à garder.
KEEP = {"FRA": (-6, 10, 41, 52), "NLD": (3, 8, 50, 54), "PRT": (-10, -6, 36, 43), "ESP": (-10, 5, 35, 44), "NOR": (4, 32, 57, 72),
        "USA": (-180, 180, 24, 72), "CHL": (-76, -66, -57, -17), "ECU": (-82, -75, -6, 2), "COL": (-79.2, -66, -5, 13), "ZAF": (16, 33, -36, -22)}

def polys(f):
    g = f["geometry"]
    return g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]

def shapes(features):
    """Code du pays -> polygones ; la Crimée, dessinée côté russe par Natural Earth, est rendue à l'Ukraine."""
    out = {}
    for f in features:
        a3 = f["properties"]["ADM0_A3"]
        for p in polys(f):
            x, y = np.array(p[0])[:, :2].T
            crimea = a3 == "RUS" and x.min() > 32 and x.max() < 37 and y.max() < 46.5
            out.setdefault("UKR" if crimea else a3, []).append(p)
    return out

def xyz(lonlat):
    lo, la = np.radians(np.asarray(lonlat, float)[:, :2]).T
    return np.c_[np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)]

def outline(ps, box):
    pts = []
    for p in ps:
        x, y = np.array(p[0])[:, :2].T
        if box and not (box[0] <= x.min() and x.max() <= box[1] and box[2] <= y.min() and y.max() <= box[3]): continue
        for ring in p:
            v = xyz(ring); pts.append(v)
            gap = np.linalg.norm(np.diff(v, axis=0), axis=1) * R
            for i in np.nonzero(gap > 5)[0]:  # un point tous les 5 km sur les longues lignes droites
                t = np.linspace(0, 1, int(gap[i] // 5) + 2)[1:-1, None]
                q = v[i] * (1 - t) + v[i + 1] * t
                pts.append(q / np.linalg.norm(q, axis=1)[:, None])
    return np.concatenate(pts)

mid = load("ne_50m_admin_0_countries")
props = {f["properties"]["ADM0_A3"]: f["properties"] for f in mid}
geo = shapes(mid)
for a, b in MERGE.items(): geo[b] = geo[b] + geo[a]

caps = {}
for f in load("ne_10m_populated_places"):
    p = f["properties"]
    if "Admin-0 capital" not in p["FEATURECLA"]: continue
    a3 = CODE.get(p["ADM0_A3"], p["ADM0_A3"])
    if a3 in PICK and p["NAME_FR"] != PICK[a3]: continue
    if a3 not in PICK and p["FEATURECLA"].endswith("alt"): continue
    assert a3 not in caps or a3 in NO_CAPITAL, a3
    caps[a3] = (CAP_NAMES.get(a3, p["NAME_FR"]), round(p["LATITUDE"], 2), round(p["LONGITUDE"], 2))
caps.update(CAP_FIX)

codes = sorted(set(props) - SKIP)
places = []
for c in codes:
    p, cap = props[c], None if c in NO_CAPITAL else caps.get(c)
    name = NAMES.get(c, p["NAME_FR"])
    places.append({"id": c, "pays": name[0].upper() + name[1:], "centre": [round(p["LABEL_Y"], 1), round(p["LABEL_X"], 1)],
                   **({"capitale": cap[0], "lieu": cap[1:]} if cap else {}), **({"rare": 1} if c in RARE else {}), **({"europe": 1} if c in EUROPE else {})})
assert RARE | EUROPE <= set(codes)

pts = [outline(geo[c], KEEP.get(c)) for c in codes]
trees = [cKDTree(p) for p in pts]
rows = []
for i in range(len(codes)):
    row = []
    for j in range(i):
        a, b = (i, j) if len(pts[i]) < len(pts[j]) else (j, i)
        chord = trees[b].query(pts[a])[0].min()
        row.append(0 if chord * R < 1 else max(1, round(2 * R * np.arcsin(chord / 2))))
    rows.append(row)
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
(ROOT / "jeux/pays.json").write_text('{"pays":[\n' + ",\n".join(map(dump, places)) + '\n],\n"frontieres":[\n' + ",\n".join(map(dump, rows)) + "\n]}\n", encoding="utf-8")

# Carte : contours simplifiés, toujours dans le sens horaire (nord en haut). Le Lesotho passe en dernier,
# car il se dessine par-dessus l'Afrique du Sud.
world = []
for c, ps in sorted(shapes(load("ne_110m_admin_0_countries")).items(), key=lambda e: e[0] == "LSO"):
    rings = []
    for p in ps:
        r = np.round(np.array(p[0])[:, :2], 1)
        r = r[np.r_[True, (np.diff(r, axis=0) != 0).any(axis=1)]]
        if len(r) < 4: continue
        x, y = r.T
        if (x[:-1] * y[1:] - x[1:] * y[:-1]).sum() > 0: r = r[::-1]
        rings.append([float(n) if n % 1 else int(n) for n in r.ravel()])
    world.append([c if c in codes else "", rings])
(ROOT / "public/monde.json").write_text(dump(world), encoding="utf-8")
print(len(codes), "pays,", sum("capitale" in p for p in places), "capitales")
