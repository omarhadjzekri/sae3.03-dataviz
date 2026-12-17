"""Thèse 2 — arrêts de Limoges et nombre de bus, pour la carte du site.

Sources :
- S2 : archive GTFS du réseau TCL, réseau du mardi 18/11/2025 (le plus récent de la période, T2-001) ;
- S6 : contour officiel de la commune de Limoges (87085).

Pour chaque arrêt desservi (un poteau, un côté de la rue, comme en thèse 3) situé dans Limoges :
nom, position et nombre de bus qui s'y arrêtent entre 7 h et 19 h.

Sortie : data/processed/these-2-arrets-carte.csv

Usage : python scripts/these-2/02_arrets_carte.py (après 01_ventes_et_bus.py)
"""

import csv
import importlib.util
from pathlib import Path

ICI = Path(__file__).resolve().parent


def charger(chemin, nom):
    spec = importlib.util.spec_from_file_location(nom, chemin)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


ventes_et_bus = charger(ICI / "01_ventes_et_bus.py", "ventes_et_bus")
offre_t3 = charger(ICI.parent / "these-3" / "01_offre_par_arret.py", "offre_t3")

JOUR = "2025-11-18"
SORTIE = ventes_et_bus.RACINE / "data" / "processed" / "these-2-arrets-carte.csv"


def main():
    publication, arrets = ventes_et_bus.arrets_du_jour(JOUR)
    anneau = offre_t3.charger_polygone_limoges()
    dans_limoges = [a for a in arrets if offre_t3.dans_polygone(a["lon"], a["lat"], anneau)]
    with open(SORTIE, "w", encoding="utf-8", newline="") as f:
        ecrivain = csv.writer(f)
        ecrivain.writerow(["arret_id", "nom", "lat", "lon", "bus_7h_19h"])
        for a in sorted(dans_limoges, key=lambda a: a["stop_id"]):
            ecrivain.writerow([a["stop_id"], a["nom"], f"{a['lat']:.6f}", f"{a['lon']:.6f}", a["bus"]])
    print(f"Réseau du {JOUR} (GTFS du {publication}) : {len(dans_limoges)} arrêts dans Limoges sur {len(arrets)}")
    print(f"Écrit : {SORTIE.relative_to(ventes_et_bus.RACINE)}")


if __name__ == "__main__":
    main()
