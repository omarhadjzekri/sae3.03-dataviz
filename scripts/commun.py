"""Chemins et fonctions communes aux scripts de téléchargement et de vérification.

Seulement la bibliothèque standard de Python (3.10 ou plus récent).
"""

import shutil
import sys
import time
import urllib.request
from pathlib import Path

# Affichage en UTF-8 : la console Windows ne sait pas écrire « → » ou « — » sans cela.
sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

# Racine du dépôt (le dossier qui contient scripts/)
RACINE = Path(__file__).resolve().parent.parent
RAW = RACINE / "data" / "raw"

DOSSIER_S1 = RAW / "s1_dvf"
DOSSIER_S2 = RAW / "s2_gtfs"
DOSSIER_S2_VERSIONS = DOSSIER_S2 / "versions"
DOSSIER_S3 = RAW / "s3_calendrier"
DOSSIER_S4 = RAW / "s4_rapports"
DOSSIER_S5 = RAW / "s5_inflation"
DOSSIER_S6 = RAW / "s6_contour"

# Nom générique, sans information personnelle
USER_AGENT = "sae303-dataviz-scripts/1.0"


# S2 — GTFS du réseau TCL : liste des versions archivées par transport.data.gouv.fr
URL_HISTORIQUE_GTFS = "https://transport.data.gouv.fr/datasets/211/resources_history_csv"
FICHIER_HISTORIQUE_GTFS = DOSSIER_S2 / "historique_versions.csv"
# Le format (GTFS ou NeTEx) est lu dans la colonne payload : avant le 03/10/2024,
# la colonne resource_id est vide, alors que les versions GTFS remontent au 02/12/2021.
FORMAT_GTFS = "GTFS"
# Date de téléchargement indiquée dans SOURCES.md : les versions publiées après
# sont ignorées, pour retrouver toujours les mêmes chiffres.
DERNIERE_PUBLICATION_GTFS = "2026-12-07"

# Période de T5 et jours servant aux vérifications de SOURCES.md
DEBUT_T5 = "2025-09-01"
FIN_T5 = "2026-08-31"
JOURS_VERIFIES = {
    "2024-10-15": "T2 : réseau d'octobre 2024 (début de la période des ventes)",
    "2025-09-16": "T2 et T5 : réseau de septembre 2025 (après la restructuration)",
    "2026-05-12": "T5 : jour d'école de mai 2026",
    "2026-06-16": "T5 : jour d'école de mi-juin 2026",
    "2026-11-24": "T2 et T3 : réseau actuel (novembre 2026)",
}


def charger_historique():
    """Renvoie les versions GTFS archivées, triées par date de publication.

    Chaque version est un dictionnaire : publication (AAAA-MM-JJ), horodatage, url, fichier.
    """
    import csv
    import json

    versions = []
    with open(FICHIER_HISTORIQUE_GTFS, encoding="utf-8", newline="") as f:
        for ligne in csv.DictReader(f):
            if json.loads(ligne["payload"]).get("format") != FORMAT_GTFS:
                continue
            publication = ligne["inserted_at"][:10]
            if publication > DERNIERE_PUBLICATION_GTFS:
                continue
            versions.append({
                "publication": publication,
                "horodatage": ligne["inserted_at"],
                "url": ligne["permanent_url"],
            })
    versions.sort(key=lambda v: v["horodatage"])
    # Nom de fichier : la date de publication, plus l'heure si deux versions le même jour
    jours = [v["publication"] for v in versions]
    for v in versions:
        nom = v["publication"]
        if jours.count(nom) > 1:
            nom += "_" + v["horodatage"][11:19].replace(":", "")
        v["fichier"] = DOSSIER_S2_VERSIONS / f"{nom}.zip"
    return versions


def version_pour_jour(versions, jour):
    """Règle de SOURCES.md : pour un jour donné, la dernière version publiée avant ce jour."""
    avant = [v for v in versions if v["publication"] < jour]
    return avant[-1] if avant else None


def jours_entre(debut, fin):
    """Liste des dates AAAA-MM-JJ de debut à fin inclus."""
    import datetime

    jour = datetime.date.fromisoformat(debut)
    dernier = datetime.date.fromisoformat(fin)
    resultat = []
    while jour <= dernier:
        resultat.append(jour.isoformat())
        jour += datetime.timedelta(days=1)
    return resultat


# Versions citées dans SOURCES.md sans servir de version du jour
VERSIONS_CITEES = ["2026-09-02"]  # sans fichier calendar_dates, écartée de T5


def versions_utiles(versions):
    """Versions nécessaires : celles de chaque jour de T5, des jours vérifiés et les versions citées."""
    utiles = {v["fichier"]: v for v in versions if v["publication"] in VERSIONS_CITEES}
    for jour in jours_entre(DEBUT_T5, FIN_T5) + list(JOURS_VERIFIES):
        v = version_pour_jour(versions, jour)
        if v:
            utiles[v["fichier"]] = v
    return sorted(utiles.values(), key=lambda v: v["horodatage"])


def ouvrir_url(url, essais=3):
    """Ouvre une URL et renvoie la réponse. Réessaie en cas d'erreur réseau."""
    requete = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for essai in range(1, essais + 1):
        try:
            return urllib.request.urlopen(requete, timeout=120)
        except OSError as erreur:
            if essai == essais:
                raise
            print(f"  erreur ({erreur}), nouvel essai dans 5 s…")
            time.sleep(5)


def telecharger(url, destination, ecraser=False):
    """Télécharge url vers destination. Ne refait pas le téléchargement si le fichier existe déjà."""
    destination = Path(destination)
    if destination.exists() and not ecraser:
        print(f"  déjà présent : {destination.relative_to(RACINE)}")
        return destination
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporaire = destination.with_suffix(destination.suffix + ".part")
    with ouvrir_url(url) as reponse, open(temporaire, "wb") as sortie:
        shutil.copyfileobj(reponse, sortie)
    temporaire.replace(destination)
    taille = destination.stat().st_size / 1_000_000
    print(f"  téléchargé : {destination.relative_to(RACINE)} ({taille:.1f} Mo)")
    return destination
