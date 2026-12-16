"""Thèse 1 — prépare les données de la courbe des prix, de juillet 2015 à juin 2026.

Sources : livraison d'octobre 2026 (juillet 2021 à juin 2026, 01_telecharger_dvf.py),
anciennes livraisons (juillet 2015 à juin 2021, 03_telecharger_archives_dvf.py)
et indice des prix de l'INSEE (04_telecharger_inflation.py).
Le nettoyage est celui de 02_verifier_donnees.py (D-006), appliqué aux deux livraisons.

Chaque prix au m² est exprimé en euros de juin 2026 : il est multiplié par l'indice
des prix de juin 2026 divisé par l'indice du mois de la vente.

Dans les anciennes livraisons (format d'origine de la DGFiP), une vente n'a pas
d'identifiant : ses lignes se suivent et partagent la date, la nature et le prix.
Appliquée à la livraison d'octobre 2026, cette règle retrouve exactement les mêmes
ventes retenues que l'identifiant d'Etalab (2 185 ventes en 2022).

Pour chaque mois et chaque type de logement (maison, appartement), en euros de juin 2026 :
- le nombre de ventes et le prix médian au m² du mois ;
- le prix médian au m² des 12 derniers mois (médiane glissante) ;
- la marge d'incertitude de cette médiane (intervalle à 95 %, par rééchantillonnage) ;
- la même médiane et la même marge sans correction de l'inflation (euros courants),
  pour la case « Corriger l'inflation » du site (T1-013).

Sortie : data/processed/these-1-prix-mensuels.csv

Usage : python scripts/these-1/05_courbe_mensuelle.py
"""

import collections
import csv
import glob
import random
import statistics
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from commun import DOSSIER_S1, DOSSIER_S5, RACINE  # noqa: E402

LOCAL_COMMERCIAL = "Local industriel. commercial ou assimilé"
LOGEMENTS = ("Maison", "Appartement")
FENETRE = 12        # mois dans la médiane glissante
TIRAGES = 1000      # rééchantillonnages pour la marge d'incertitude
SORTIE = RACINE / "data" / "processed" / "these-1-prix-mensuels.csv"
INFLATION = DOSSIER_S5 / "ipc_insee_011814056.csv"
MOIS_REFERENCE = "2026-06"  # les prix sont exprimés en euros de ce mois

# Semestres pris dans chaque ancienne livraison : fichier, premier mois, mois de fin (exclu)
ARCHIVES = [
    ("2015-s2_2020-10", "2015-07", "2016-01"),
    ("2016_2021-04", "2016-01", "2017-01"),
    ("2017_2022-04", "2017-01", "2017-07"),
    ("2017-s2_2022-10", "2017-07", "2018-01"),
    ("2018_2022-10", "2018-01", "2019-01"),
    ("2019_2022-10", "2019-01", "2019-07"),
    ("2019-s2_2024-10", "2019-07", "2020-01"),
    ("2020_2025-04", "2020-01", "2020-07"),
    ("2020-s2_2025-10", "2020-07", "2021-01"),
    ("2021_2026-04", "2021-01", "2021-07"),
]


def garder(lignes_vente, nature, type_local, prix, surface):
    """Applique le nettoyage D-006 à une vente. Renvoie (type, prix au m²) ou None."""
    logements = [l for l in lignes_vente if l[type_local] in LOGEMENTS]
    if lignes_vente[0][nature] != "Vente":
        return None
    if any(l[type_local] == LOCAL_COMMERCIAL for l in lignes_vente):
        return None
    if len(logements) != 1:
        return None
    l = logements[0]
    if not (l[prix] and l[surface]) or float(l[surface].replace(",", ".")) == 0:
        return None
    return l[type_local], float(l[prix].replace(",", ".")) / float(l[surface].replace(",", "."))


def ventes_archives():
    retenues = []
    for nom, debut, fin in ARCHIVES:
        chemin = DOSSIER_S1 / "archives" / f"dvf_brut_87085_{nom}.txt"
        with open(chemin, encoding="utf-8") as f:
            colonnes = f.readline().rstrip("\n").split("|")
            lignes = [dict(zip(colonnes, l.rstrip("\n").split("|"))) for l in f]
        ventes, precedente = [], None
        for l in lignes:
            cle = (l["Date mutation"], l["Nature mutation"], l["Valeur fonciere"])
            if cle != precedente:
                ventes.append([])
            ventes[-1].append(l)
            precedente = cle
        for lignes_vente in ventes:
            jour, mois, annee = lignes_vente[0]["Date mutation"].split("/")
            if not debut <= f"{annee}-{mois}" < fin:
                continue
            vente = garder(lignes_vente, "Nature mutation", "Type local", "Valeur fonciere", "Surface reelle bati")
            if vente:
                retenues.append((f"{annee}-{mois}",) + vente)
    return retenues


def ventes_octobre_2026():
    actes = collections.defaultdict(list)
    for chemin in sorted(glob.glob(str(DOSSIER_S1 / "dvf_87085_*.csv"))):
        with open(chemin, encoding="utf-8", newline="") as f:
            for l in csv.DictReader(f):
                actes[l["id_mutation"]].append(l)
    retenues = []
    for lignes_vente in actes.values():
        vente = garder(lignes_vente, "nature_mutation", "type_local", "valeur_fonciere", "surface_reelle_bati")
        if vente:
            retenues.append((lignes_vente[0]["date_mutation"][:7],) + vente)
    return retenues


def euros_de_reference(ventes):
    """Corrige l'inflation : exprime chaque prix au m² en euros de MOIS_REFERENCE.
    Garde aussi le prix d'origine (euros courants)."""
    with open(INFLATION, encoding="utf-8", newline="") as f:
        indices = {l["mois"]: float(l["indice"]) for l in csv.DictReader(f)}
    reference = indices[MOIS_REFERENCE]
    return [(m, type_local, prix * reference / indices[m], prix) for m, type_local, prix in ventes]


def marge(prix, hasard):
    medianes = sorted(statistics.median(hasard.choices(prix, k=len(prix))) for _ in range(TIRAGES))
    return medianes[int(0.025 * TIRAGES)], medianes[int(0.975 * TIRAGES) - 1]


def main():
    anciennes, recentes = ventes_archives(), ventes_octobre_2026()
    print(f"{len(anciennes)} ventes de juillet 2015 à juin 2021 (anciennes livraisons)")
    print(f"{len(recentes)} ventes de juillet 2021 à juin 2026 (livraison d'octobre 2026)")
    par_mois = collections.defaultdict(list)
    courants = collections.defaultdict(list)
    for m, type_local, prix, prix_courant in euros_de_reference(anciennes + recentes):
        par_mois[(m, type_local)].append(prix)
        courants[(m, type_local)].append(prix_courant)
    mois = sorted({m for m, _ in par_mois})
    hasard = random.Random(2026)
    # Tirages à part pour les euros courants : les colonnes corrigées ne changent pas.
    hasard_courants = random.Random(2026)
    SORTIE.parent.mkdir(parents=True, exist_ok=True)
    with open(SORTIE, "w", encoding="utf-8", newline="") as f:
        sortie = csv.writer(f, lineterminator="\n")
        sortie.writerow(["mois", "type", "ventes_du_mois", "mediane_du_mois",
                         "ventes_12_mois", "mediane_12_mois", "marge_basse", "marge_haute",
                         "mediane_12_mois_courants", "marge_basse_courants", "marge_haute_courants"])
        for type_local in LOGEMENTS:
            for i, m in enumerate(mois):
                du_mois = par_mois[(m, type_local)]
                ligne = [m, type_local, len(du_mois), round(statistics.median(du_mois))]
                if i >= FENETRE - 1:
                    fenetre = [p for mm in mois[i - FENETRE + 1:i + 1] for p in par_mois[(mm, type_local)]]
                    bas, haut = marge(fenetre, hasard)
                    ligne += [len(fenetre), round(statistics.median(fenetre)), round(bas), round(haut)]
                    fenetre_c = [p for mm in mois[i - FENETRE + 1:i + 1] for p in courants[(mm, type_local)]]
                    bas_c, haut_c = marge(fenetre_c, hasard_courants)
                    ligne += [round(statistics.median(fenetre_c)), round(bas_c), round(haut_c)]
                else:
                    ligne += ["", "", "", "", "", "", ""]
                sortie.writerow(ligne)
    print(f"Écrit : {SORTIE.relative_to(RACINE)} ({len(mois)} mois)")


if __name__ == "__main__":
    main()
