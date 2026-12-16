"""Thèse 2 — rattache chaque vente de logement à son arrêt de bus le plus proche.

Sources :
- S1 : ventes DVF géolocalisées (livraison d'octobre 2026), nettoyage D-006 de la thèse 1 ;
- S2 : archives GTFS du réseau TCL, réseau en service à la date de chaque vente (T2-001) ;
- S5 : indice des prix de l'INSEE, pour exprimer les prix en euros de juin 2026.

Pour chaque vente d'un seul logement du 01/10/2024 au 30/06/2026 :
- prix au m² en euros de juin 2026 ;
- arrêt le plus proche à vol d'oiseau (un poteau, un côté de la rue, comme en thèse 3),
  cherché dans tout le réseau, et sa distance ;
- nombre de bus qui s'arrêtent à cet arrêt entre 7 h et 19 h, toutes lignes confondues ;
- distance à l'Hôtel de Ville (arrêt Mairie).

Le script n'affiche aucun prix médian : les résultats sont calculés après la revue (pronostic d'abord).

Sortie : data/processed/these-2-ventes-bus.csv

Usage : python scripts/these-2/01_ventes_et_bus.py
"""

import collections
import csv
import datetime
import glob
import io
import math
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from commun import DOSSIER_S1, DOSSIER_S5, RACINE, charger_historique, version_pour_jour  # noqa: E402

LOCAL_COMMERCIAL = "Local industriel. commercial ou assimilé"
LOGEMENTS = ("Maison", "Appartement")
DEBUT = "2024-10-01"
FIN = "2026-06-30"
SORTIE = RACINE / "data" / "processed" / "these-2-ventes-bus.csv"
INFLATION = DOSSIER_S5 / "ipc_insee_011814056.csv"
MOIS_REFERENCE = "2026-06"
MAIRIE = (1.260131, 45.827202)  # arrêt Mairie (MOBIITI:StopPlace:59053), comme en thèse 3
DEBUT_MINUTES = 7 * 60
FIN_MINUTES = 19 * 60

# Réseau en service selon la date de la vente (T2-001) : (première date de vente, mardi de référence)
RESEAUX = [
    ("2024-10-01", "2024-10-15"),  # réseau d'octobre 2024
    ("2025-09-01", "2025-11-18"),  # réseau après la restructuration de septembre 2025
]


def ventes_retenues():
    """Nettoyage D-006 (comme scripts/these-1/05_courbe_mensuelle.py), période de T2, avec coordonnées."""
    actes = collections.defaultdict(list)
    for chemin in sorted(glob.glob(str(DOSSIER_S1 / "dvf_87085_*.csv"))):
        with open(chemin, encoding="utf-8", newline="") as f:
            for l in csv.DictReader(f):
                actes[l["id_mutation"]].append(l)
    retenues, sans_coordonnees = [], 0
    for lignes in actes.values():
        date = lignes[0]["date_mutation"]
        if not DEBUT <= date <= FIN or lignes[0]["nature_mutation"] != "Vente":
            continue
        if any(l["type_local"] == LOCAL_COMMERCIAL for l in lignes):
            continue
        logements = [l for l in lignes if l["type_local"] in LOGEMENTS]
        if len(logements) != 1:
            continue
        l = logements[0]
        if not (l["valeur_fonciere"] and l["surface_reelle_bati"]) or float(l["surface_reelle_bati"]) == 0:
            continue
        if not (l["longitude"] and l["latitude"]):
            sans_coordonnees += 1
            continue
        retenues.append({
            "id_mutation": l["id_mutation"],
            "date": date,
            "type": l["type_local"],
            "surface": float(l["surface_reelle_bati"]),
            "prix": float(l["valeur_fonciere"]),
            "lon": float(l["longitude"]),
            "lat": float(l["latitude"]),
        })
    return retenues, sans_coordonnees


def distance_metres(lon1, lat1, lon2, lat2):
    """Distance à vol d'oiseau en mètres (formule de Haversine)."""
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = math.radians(lat2 - lat1), math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6_371_000 * math.asin(math.sqrt(a))


def lire_csv_zip(archive, nom):
    if nom not in archive.namelist():
        return []
    with archive.open(nom) as f:
        return list(csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig", newline="")))


def arrets_du_jour(jour):
    """Arrêts (poteaux) desservis le jour donné et nombre de bus entre 7 h et 19 h (méthode de la thèse 3)."""
    version = version_pour_jour(charger_historique(), jour)
    if not version["fichier"].exists():
        raise FileNotFoundError(
            f"Archive GTFS manquante : {version['fichier']}. Lancez scripts/autres-theses/02_telecharger_gtfs.py."
        )
    date = datetime.date.fromisoformat(jour)
    code = date.strftime("%Y%m%d")
    nom_jour = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"][date.weekday()]
    with zipfile.ZipFile(version["fichier"]) as z:
        calendar = lire_csv_zip(z, "calendar.txt")
        calendar_dates = lire_csv_zip(z, "calendar_dates.txt")
        stops = lire_csv_zip(z, "stops.txt")
        trips = lire_csv_zip(z, "trips.txt")
        stop_times = lire_csv_zip(z, "stop_times.txt")

    actifs = {c["service_id"] for c in calendar if c["start_date"] <= code <= c["end_date"] and c[nom_jour] == "1"}
    for cd in calendar_dates:
        if cd["date"] == code:
            if cd["exception_type"] == "1":
                actifs.add(cd["service_id"])
            else:
                actifs.discard(cd["service_id"])
    courses = {t["trip_id"] for t in trips if t["service_id"] in actifs}

    passages, bus = collections.Counter(), collections.Counter()
    for st in stop_times:
        if st["trip_id"] not in courses:
            continue
        passages[st["stop_id"]] += 1
        heure = (st["departure_time"] or st["arrival_time"]).split(":")
        if DEBUT_MINUTES <= int(heure[0]) * 60 + int(heure[1]) < FIN_MINUTES:
            bus[st["stop_id"]] += 1

    arrets = [
        {
            "stop_id": a["stop_id"],
            "nom": a["stop_name"],
            "lon": float(a["stop_lon"]),
            "lat": float(a["stop_lat"]),
            "bus": bus[a["stop_id"]],
        }
        for a in stops
        if a.get("location_type") != "1" and passages[a["stop_id"]] > 0
    ]
    return version["publication"], arrets


def plus_proche(vente, arrets):
    meilleur, d_min = None, math.inf
    for a in arrets:
        d = distance_metres(vente["lon"], vente["lat"], a["lon"], a["lat"])
        if d < d_min:
            meilleur, d_min = a, d
    return meilleur, d_min


def main():
    ventes, sans_coordonnees = ventes_retenues()
    print(f"{len(ventes)} ventes du {DEBUT} au {FIN} avec coordonnées ({sans_coordonnees} sans coordonnées, écartées)")

    with open(INFLATION, encoding="utf-8", newline="") as f:
        indices = {l["mois"]: float(l["indice"]) for l in csv.DictReader(f)}
    reference = indices[MOIS_REFERENCE]

    reseaux = []
    for debut, jour in RESEAUX:
        publication, arrets = arrets_du_jour(jour)
        reseaux.append((debut, jour, publication, arrets))
        print(f"Réseau du {jour} (GTFS du {publication}) : {len(arrets)} arrêts desservis")

    lignes = []
    for v in sorted(ventes, key=lambda v: (v["date"], v["id_mutation"])):
        debut, jour, publication, arrets = [r for r in reseaux if r[0] <= v["date"]][-1]
        arret, distance = plus_proche(v, arrets)
        prix_m2 = v["prix"] / v["surface"] * reference / indices[v["date"][:7]]
        lignes.append([
            v["id_mutation"],
            v["date"],
            v["type"],
            round(v["surface"]),
            round(prix_m2),
            f"{v['lat']:.6f}",
            f"{v['lon']:.6f}",
            jour,
            arret["stop_id"],
            arret["nom"],
            round(distance),
            arret["bus"],
            round(distance_metres(v["lon"], v["lat"], *MAIRIE)),
        ])

    SORTIE.parent.mkdir(parents=True, exist_ok=True)
    with open(SORTIE, "w", encoding="utf-8", newline="") as f:
        ecrivain = csv.writer(f)
        ecrivain.writerow([
            "id_mutation", "date", "type", "surface_m2", "prix_m2_juin_2026", "lat", "lon",
            "reseau_du", "arret_id", "arret_nom", "distance_arret_m", "bus_7h_19h", "distance_mairie_m",
        ])
        ecrivain.writerows(lignes)

    par_type = collections.Counter(l[2] for l in lignes)
    par_reseau = collections.Counter(l[7] for l in lignes)
    print(f"Écrit : {SORTIE.relative_to(RACINE)} ({len(lignes)} ventes : "
          f"{par_type['Appartement']} appartements, {par_type['Maison']} maisons)")
    for jour, n in sorted(par_reseau.items()):
        print(f"  {n} ventes rattachées au réseau du {jour}")


if __name__ == "__main__":
    main()
