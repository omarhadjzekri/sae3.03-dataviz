"""S6 — Télécharge le contour officiel de la commune de Limoges (87085).

Contour IGN (Admin Express) via l'API Découpage administratif d'Etalab.
Résultat : data/raw/s6_contour/limoges_87085.geojson

Usage : python scripts/autres-theses/06_telecharger_contour.py [--ecraser]
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from commun import DOSSIER_S6, telecharger  # noqa: E402

URL = "https://geo.api.gouv.fr/communes/87085?fields=nom,code,contour&geometry=contour&format=geojson"


def main():
    print("S6 — Contour de la commune de Limoges (87085)")
    telecharger(URL, DOSSIER_S6 / "limoges_87085.geojson", ecraser="--ecraser" in sys.argv)


if __name__ == "__main__":
    main()
