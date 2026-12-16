"""Thèse 3 — Calcule l'offre de bus par zone d'arrêt dans Limoges (réseau actuel).

Sources :
- S2 : archive GTFS du réseau TCL (version du 20/11/2026, jour type : mardi 24/11/2026)
- S6 : contour officiel de la commune de Limoges (87085)

Pour chaque zone d'arrêt active située à l'intérieur du contour de Limoges (S6) :
- regroupe les quais par `parent_station` ;
- compte les passages de bus prévus et le nombre de lignes distinctes le 24/11/2026 ;
- calcule l'intervalle typique entre deux bus en journée (7 h - 19 h) : pour chaque quai,
  12 h divisées par le nombre de passages de la plage ; pour la zone, médiane des quais ;
- calcule la distance à vol d'oiseau jusqu'à l'Hôtel de Ville (arrêt Mairie).

Sortie : data/processed/these-3-arrets-limoges.csv

Usage : python scripts/these-3/01_offre_par_arret.py
"""

import collections
import csv
import datetime
import io
import json
import math
import statistics
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from commun import (  # noqa: E402
    DOSSIER_S6,
    RACINE,
    charger_historique,
    version_pour_jour,
)

CONTOUR_LIMOGES = DOSSIER_S6 / "limoges_87085.geojson"
SORTIE = RACINE / "data" / "processed" / "these-3-arrets-limoges.csv"
JOUR_TYPE = "2026-11-24"
ID_MAIRIE = "MOBIITI:StopPlace:59053"
JOURNEE_DEBUT_MIN = 7 * 60
JOURNEE_FIN_MIN = 19 * 60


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


def distance_metres(lon1, lat1, lon2, lat2):
    """Distance à vol d'oiseau en mètres (formule de Haversine)."""
    rayon = 6_371_000
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * rayon * math.asin(math.sqrt(a))


def surface_km2(anneau):
    """Surface du polygone en km² (formule de Gauss en projection locale)."""
    lat_ref = 45.8336
    m_lat = 111_132.92
    m_lon = 111_412.84 * math.cos(math.radians(lat_ref))
    pts = [(lon * m_lon, lat * m_lat) for lon, lat in anneau]
    aire_m2 = abs(
        sum(
            pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1]
            for i in range(len(pts))
        )
    ) / 2
    return aire_m2 / 1_000_000


def lire_csv_zip(archive, nom):
    if nom not in archive.namelist():
        return []
    with archive.open(nom) as f:
        return list(csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig", newline="")))


def main():
    anneau = charger_polygone_limoges()
    version = version_pour_jour(charger_historique(), JOUR_TYPE)
    chemin_zip = version["fichier"]
    if not chemin_zip.exists():
        raise FileNotFoundError(
            f"Archive GTFS manquante : {chemin_zip}. Lancez scripts/autres-theses/02_telecharger_gtfs.py."
        )

    date = datetime.date.fromisoformat(JOUR_TYPE)
    code = date.strftime("%Y%m%d")
    nom_jour = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"][
        date.weekday()
    ]

    with zipfile.ZipFile(chemin_zip) as z:
        calendar = lire_csv_zip(z, "calendar.txt")
        calendar_dates = lire_csv_zip(z, "calendar_dates.txt")
        stops = lire_csv_zip(z, "stops.txt")
        trips = lire_csv_zip(z, "trips.txt")
        stop_times = lire_csv_zip(z, "stop_times.txt")

    actifs = {
        c["service_id"]
        for c in calendar
        if c["start_date"] <= code <= c["end_date"] and c[nom_jour] == "1"
    }
    for cd in calendar_dates:
        if cd["date"] == code:
            if cd["exception_type"] == "1":
                actifs.add(cd["service_id"])
            else:
                actifs.discard(cd["service_id"])

    courses_actives = {t["trip_id"]: t["route_id"] for t in trips if t["service_id"] in actifs}

    passages_quai = collections.Counter()
    passages_jour_quai = collections.Counter()
    lignes_quai = collections.defaultdict(set)
    for st in stop_times:
        tid = st["trip_id"]
        if tid in courses_actives:
            sid = st["stop_id"]
            passages_quai[sid] += 1
            heure = (st["departure_time"] or st["arrival_time"]).split(":")
            minutes = int(heure[0]) * 60 + int(heure[1])
            if JOURNEE_DEBUT_MIN <= minutes < JOURNEE_FIN_MIN:
                passages_jour_quai[sid] += 1
            lignes_quai[sid].add(courses_actives[tid])

    zones = {}
    for a in stops:
        est_zone = a.get("location_type") == "1" or not a.get("parent_station")
        if not est_zone:
            continue
        lon, lat = float(a["stop_lon"]), float(a["stop_lat"])
        if dans_polygone(lon, lat, anneau):
            zones[a["stop_id"]] = {
                "stop_id": a["stop_id"],
                "nom": a["stop_name"],
                "lat": lat,
                "lon": lon,
                "passages": 0,
                "lignes": set(),
                "intervalles_quais": [],
            }

    for a in stops:
        pid = a.get("parent_station") or a["stop_id"]
        if pid in zones:
            zones[pid]["passages"] += passages_quai[a["stop_id"]]
            zones[pid]["lignes"] |= lignes_quai[a["stop_id"]]
            if passages_jour_quai[a["stop_id"]] > 0:
                duree = JOURNEE_FIN_MIN - JOURNEE_DEBUT_MIN
                zones[pid]["intervalles_quais"].append(duree / passages_jour_quai[a["stop_id"]])

    ref = zones[ID_MAIRIE]
    actives = [z for z in zones.values() if z["passages"] > 0]
    for z in actives:
        z["distance_m"] = round(distance_metres(ref["lon"], ref["lat"], z["lon"], z["lat"]))
        z["intervalle_min"] = statistics.median(z["intervalles_quais"]) if z["intervalles_quais"] else None

    actives.sort(key=lambda z: (-z["passages"], z["distance_m"], z["nom"]))

    SORTIE.parent.mkdir(parents=True, exist_ok=True)
    with open(SORTIE, "w", encoding="utf-8", newline="") as f:
        ecrivain = csv.writer(f)
        ecrivain.writerow(["stop_id", "nom", "lat", "lon", "distance_m", "passages", "lignes", "intervalle_min"])
        for z in actives:
            ecrivain.writerow([
                z["stop_id"],
                z["nom"],
                f"{z['lat']:.6f}",
                f"{z['lon']:.6f}",
                z["distance_m"],
                z["passages"],
                len(z["lignes"]),
                "" if z["intervalle_min"] is None else f"{z['intervalle_min']:.1f}",
            ])

    tot_passages = sum(z["passages"] for z in actives)
    aire = surface_km2(anneau)
    dans_1km = [z for z in actives if z["distance_m"] <= 1000]
    p_1km = sum(z["passages"] for z in dans_1km)
    print(f"Écrit : {SORTIE.relative_to(RACINE)} ({len(actives)} zones d'arrêt, {tot_passages} passages)")
    print(f"Surface Limoges : {aire:.2f} km²")
    print(
        f"Dans 1 000 m de {ref['nom']} : {len(dans_1km)}/{len(actives)} arrêts "
        f"({len(dans_1km)/len(actives)*100:.1f} %), {p_1km}/{tot_passages} passages ({p_1km/tot_passages*100:.1f} %)"
    )


if __name__ == "__main__":
    main()
