"""Thèse 2 — applique le critère de T2-003 aux ventes rattachées à leur arrêt.

Entrée : data/processed/these-2-ventes-bus.csv (01_ventes_et_bus.py)

Pour les appartements et les maisons séparément :
- trois zones de même nombre de ventes selon la distance à l'Hôtel de Ville ;
- dans chaque zone, deux moitiés selon le nombre de bus à l'arrêt le plus proche
  (ventes ex aequo à la coupure départagées par leur identifiant, sans lien avec le prix) ;
- prix médian au m² de chaque moitié et marge d'incertitude à 95 % (1 000 rééchantillonnages,
  graine 2026, comme en thèse 1).

Sortie : data/processed/these-2-verdict.csv

Usage : python scripts/these-2/03_verdict.py
"""

import csv
import random
import statistics
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from commun import RACINE  # noqa: E402

ENTREE = RACINE / "data" / "processed" / "these-2-ventes-bus.csv"
SORTIE = RACINE / "data" / "processed" / "these-2-verdict.csv"
TIRAGES = 1000
ZONES = ["Près du centre", "Entre les deux", "Loin du centre"]


def marge(prix, hasard):
    medianes = sorted(statistics.median(hasard.choices(prix, k=len(prix))) for _ in range(TIRAGES))
    return medianes[int(0.025 * TIRAGES)], medianes[int(0.975 * TIRAGES) - 1]


def main():
    with open(ENTREE, encoding="utf-8", newline="") as f:
        ventes = list(csv.DictReader(f))
    hasard = random.Random(2026)
    lignes = []
    for type_local in ("Appartement", "Maison"):
        v = sorted((x for x in ventes if x["type"] == type_local),
                   key=lambda x: (int(x["distance_mairie_m"]), x["id_mutation"]))
        n = len(v)
        for i, zone in enumerate(ZONES):
            groupe = v[i * n // 3:(i + 1) * n // 3]
            par_bus = sorted(groupe, key=lambda x: (int(x["bus_7h_19h"]), x["id_mutation"]))
            moities = {"moins desservie": par_bus[:len(par_bus) // 2], "mieux desservie": par_bus[len(par_bus) // 2:]}
            for moitie, g in moities.items():
                prix = [int(x["prix_m2_juin_2026"]) for x in g]
                basse, haute = marge(prix, hasard)
                lignes.append([
                    type_local, i + 1, zone,
                    int(groupe[0]["distance_mairie_m"]), int(groupe[-1]["distance_mairie_m"]),
                    moitie, len(g), int(g[0]["bus_7h_19h"]), int(g[-1]["bus_7h_19h"]),
                    round(statistics.median(prix)), round(basse), round(haute),
                ])
    with open(SORTIE, "w", encoding="utf-8", newline="") as f:
        ecrivain = csv.writer(f)
        ecrivain.writerow(["type", "zone", "nom_zone", "distance_min_m", "distance_max_m", "moitie", "ventes",
                           "bus_min", "bus_max", "prix_m2_median", "marge_basse", "marge_haute"])
        ecrivain.writerows(lignes)
    for l in lignes:
        print(f"{l[0]:<11} {l[2]:<15} {l[5]:<16} {l[6]:>4} ventes  {l[9]:>5} €/m² ({l[10]}–{l[11]})")
    print(f"Écrit : {SORTIE.relative_to(RACINE)}")


if __name__ == "__main__":
    main()
