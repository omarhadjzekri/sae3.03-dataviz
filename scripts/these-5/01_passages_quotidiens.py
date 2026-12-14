"""Thèse 5 — Calcule le nombre quotidien de passages de bus dans Limoges (2025-2026).

Sources :
- S2 : archives GTFS du réseau TCL (13 versions du 27/08/2025 au 17/08/2026)
- S3 : calendrier scolaire de Limoges (zone A, 2025-2026)
- S6 : contour officiel de la commune de Limoges (87085)

Pour chacun des 365 jours du 01/09/2025 au 31/08/2026 :
- sélectionne la dernière version GTFS publiée avant ce jour ;
- filtre les zones d'arrêt situées à l'intérieur du contour de Limoges (S6) ;
- compte les passages de bus prévus à ces arrêts et les courses totales du réseau ;
- classe le jour en période scolaire, grande vacance ou jour exclu (week-end,
  jour férié en semaine, pont de l'Ascension du 15/05/2026, pré-rentrée du 31/08/2026).

Sortie : data/processed/these-5-passages-quotidiens.csv

Usage : python scripts/these-5/01_passages_quotidiens.py
"""

import collections
import csv
import datetime
import io
import json
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from commun import (  # noqa: E402
    DEBUT_T5,
    DOSSIER_S3,
    DOSSIER_S6,
    FIN_T5,
    RACINE,
    charger_historique,
    jours_entre,
    version_pour_jour,
)

CONTOUR_LIMOGES = DOSSIER_S6 / "limoges_87085.geojson"
CALENDRIER_S3 = DOSSIER_S3 / "calendrier_scolaire_limoges.csv"
SORTIE = RACINE / "data" / "processed" / "these-5-passages-quotidiens.csv"
SORTIE_SITE = RACINE / "site" / "data" / "these-5-passages-quotidiens.csv"

GRANDES_VACANCES = {
    "Vacances de la Toussaint": "Toussaint",
    "Vacances de Noël": "Noël",
    "Vacances d'Hiver": "Hiver",
    "Vacances de Printemps": "Printemps",
    "Vacances d'Été": "Été",
}

SEUIL_FERIE_COURSES = 400  # offre de type dimanche (<= 267 courses vs >= 1 478 en semaine)


def charger_polygone_limoges():
    with open(CONTOUR_LIMOGES, encoding="utf-8") as f:
        geo = json.load(f)
    return geo["geometry"]["coordinates"][0]


def dans_polygone(lon, lat, anneau):
    """Test point-dans-polygone (ray casting)."""
    dedans = False
    j = len(anneau) - 1
    for i in range(len(anneau)):
        xi, yi = anneau[i]
        xj, yj = anneau[j]
        if ((yi > lat) != (yj > lat)) and (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi):
            dedans = not dedans
        j = i
    return dedans


def date_paris_iso(valeur_utc):
    instant = datetime.datetime.fromisoformat(valeur_utc) + datetime.timedelta(hours=3)
    return instant.date().isoformat()


def charger_vacances_2025_2026():
    """Renvoie la liste (debut_inclus, fin_exclue, libelle) pour 2025-2026."""
    periodes = []
    with open(CALENDRIER_S3, encoding="utf-8-sig", newline="") as f:
        for l in csv.DictReader(f, delimiter=";"):
            if l["annee_scolaire"] != "2025-2026" or l["population"] not in ("-", "Élèves"):
                continue
            nom = l["description"]
            if nom in GRANDES_VACANCES:
                periodes.append((
                    date_paris_iso(l["start_date"]),
                    date_paris_iso(l["end_date"]),
                    GRANDES_VACANCES[nom],
                ))
    return periodes


class IndexGTFS:
    """Pré-indexe une archive GTFS pour compter vite les courses et passages dans Limoges."""

    def __init__(self, chemin_zip, anneau_limoges):
        with zipfile.ZipFile(chemin_zip) as z:
            self.calendar = self._lire_csv(z, "calendar.txt")
            self.calendar_dates = self._lire_csv(z, "calendar_dates.txt")
            stops = self._lire_csv(z, "stops.txt")
            trips = self._lire_csv(z, "trips.txt")
            stop_times = self._lire_csv(z, "stop_times.txt")

        # Zones d'arrêt situées dans Limoges (ou arrêt autonome sans parent_station)
        arrets = {a["stop_id"]: a for a in stops}
        zones_limoges = set()
        for a in stops:
            est_zone = a.get("location_type") == "1" or not a.get("parent_station")
            if est_zone and dans_polygone(float(a["stop_lon"]), float(a["stop_lat"]), anneau_limoges):
                zones_limoges.add(a["stop_id"])

        arrets_limoges = {
            a["stop_id"]
            for a in stops
            if (a.get("parent_station") or a["stop_id"]) in zones_limoges
        }

        passages_par_course = collections.Counter()
        for st in stop_times:
            if st["stop_id"] in arrets_limoges:
                passages_par_course[st["trip_id"]] += 1

        self.courses_par_service = collections.Counter()
        self.passages_par_service = collections.Counter()
        for t in trips:
            sid = t["service_id"]
            self.courses_par_service[sid] += 1
            self.passages_par_service[sid] += passages_par_course[t["trip_id"]]

        self.exceptions = collections.defaultdict(list)
        for cd in self.calendar_dates:
            self.exceptions[cd["date"]].append((cd["service_id"], cd["exception_type"]))

        del arrets

    @staticmethod
    def _lire_csv(z, nom):
        if nom not in z.namelist():
            return []
        with z.open(nom) as f:
            return list(csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig", newline="")))

    def compter(self, jour_iso):
        date = datetime.date.fromisoformat(jour_iso)
        code = date.strftime("%Y%m%d")
        nom_jour = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"][date.weekday()]
        actifs = {
            c["service_id"]
            for c in self.calendar
            if c["start_date"] <= code <= c["end_date"] and c[nom_jour] == "1"
        }
        for sid, exc in self.exceptions.get(code, ()):
            if exc == "1":
                actifs.add(sid)
            else:
                actifs.discard(sid)
        courses = sum(self.courses_par_service[s] for s in actifs)
        passages = sum(self.passages_par_service[s] for s in actifs)
        return courses, passages


def classer_jour(jour_iso, courses_reseau, vacances):
    date = datetime.date.fromisoformat(jour_iso)
    if date.weekday() >= 5:
        return "jour_exclu", "Week-end"
    if courses_reseau <= SEUIL_FERIE_COURSES:
        return "jour_exclu", "Jour férié"
    if jour_iso == "2026-05-15":
        return "jour_exclu", "Pont de l'Ascension"
    if jour_iso == "2026-08-31":
        return "jour_exclu", "Pré-rentrée"
    for debut, fin, libelle in vacances:
        if debut <= jour_iso < fin:
            return "grande_vacance", libelle
    return "periode_scolaire", "Période scolaire"


def main():
    anneau = charger_polygone_limoges()
    vacances = charger_vacances_2025_2026()
    versions = charger_historique()
    jours = jours_entre(DEBUT_T5, FIN_T5)

    index_cache = {}
    lignes_sortie = []
    totaux = collections.defaultdict(list)

    for jour in jours:
        v = version_pour_jour(versions, jour)
        pub = v["publication"]
        if pub not in index_cache:
            index_cache[pub] = IndexGTFS(v["fichier"], anneau)
        courses, passages = index_cache[pub].compter(jour)
        categorie, periode = classer_jour(jour, courses, vacances)
        lignes_sortie.append([jour, categorie, periode, passages, courses, pub])
        if categorie != "jour_exclu":
            totaux[periode].append(passages)

    for chemin in (SORTIE, SORTIE_SITE):
        chemin.parent.mkdir(parents=True, exist_ok=True)
        with open(chemin, "w", encoding="utf-8", newline="") as f:
            w = csv.writer(f, lineterminator="\n")
            w.writerow(["date", "categorie", "periode", "passages_limoges", "courses_reseau", "version_gtfs"])
            w.writerows(lignes_sortie)

    print(f"Écrit : {SORTIE.relative_to(RACINE)} ({len(lignes_sortie)} jours)")
    scolaire = totaux["Période scolaire"]
    moy_scolaire = sum(scolaire) / len(scolaire)
    print(f"  Période scolaire ({len(scolaire)} j) : {moy_scolaire:.0f} passages/j en moyenne")
    for nom in ("Toussaint", "Noël", "Hiver", "Printemps", "Été"):
        vals = totaux[nom]
        moy = sum(vals) / len(vals)
        ecart = 100 * (moy - moy_scolaire) / moy_scolaire
        print(f"  {nom:<10} ({len(vals):2d} j) : {moy:.0f} passages/j ({ecart:+.1f} %)")


if __name__ == "__main__":
    main()
