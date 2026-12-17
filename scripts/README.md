# Scripts de préparation

Chaque script part des fichiers de `data/raw/` et écrit dans `data/processed/`. Indiquer ici l'ordre d'exécution et les dépendances.

## Dépendances

Python 3.10 ou plus récent, avec seulement la bibliothèque standard : rien à installer. Les scripts se lancent depuis la racine du dépôt.

## Organisation

Les thèses sont traitées l'une après l'autre, après le feu vert de chaque revue : chaque thèse a son dossier.

- `commun.py` : chemins de `data/raw/`, fonction de téléchargement, règle de choix de la version GTFS pour un jour, jours vérifiés. Partagé par tous les scripts.
- `these-1/` : thèse 1 (S1 et S5).
- `these-2/` : thèse 2 (S1, S2 et S5).
- `these-3/` : thèse 3 (S2 et S6).
- `these-5/` : thèse 5 (S2, S3 et S6).
- `autres-theses/` : téléchargement de S2, S3 et S4 et vérification des chiffres des thèses 2, 3 et 5. Ces scripts seront rangés dans le dossier de chaque thèse avant sa revue.

## Thèse 1

| Script | Ce qu'il fait | Durée |
|---|---|---|
| `these-1/01_telecharger_dvf.py` | S1 — DVF géolocalisées, livraison du 20/10/2026 : écrit `data/raw/s1_dvf/dvf_87085_<période>.csv`, les lignes de Limoges, 6 fichiers (2021-s2 à 2026-s1) | plusieurs minutes |
| `these-1/02_verifier_donnees.py` | Recalcule les chiffres de la fiche S1 et du journal de la thèse 1 (nettoyage, médianes, volumes), avec [OK] ou [ÉCART] | quelques secondes |
| `these-1/03_telecharger_archives_dvf.py` | S1 — anciennes livraisons DVF (juillet 2015 à juin 2021), copies de l'Internet Archive : écrit `data/raw/s1_dvf/archives/dvf_brut_87085_<période>_<livraison>.txt`, les lignes de Limoges, 10 fichiers | 10 à 30 minutes |
| `these-1/04_telecharger_inflation.py` | S5 — indice des prix à la consommation de l'INSEE, un indice par mois de juillet 2015 à juin 2026 : écrit `data/raw/s5_inflation/ipc_insee_011814056.csv` | quelques secondes |
| `these-1/05_courbe_mensuelle.py` | Médiane du prix au m² en euros de juin 2026 (corrigé de l'inflation), par mois et sur 12 mois glissants, avec sa marge d'incertitude, maisons et appartements, de juillet 2015 à juin 2026 : écrit `data/processed/these-1-prix-mensuels.csv` | environ 1 minute |

```
python scripts/these-1/01_telecharger_dvf.py
python scripts/these-1/02_verifier_donnees.py
python scripts/these-1/03_telecharger_archives_dvf.py
python scripts/these-1/04_telecharger_inflation.py
python scripts/these-1/05_courbe_mensuelle.py
```

## Thèse 2

| Script | Ce qu'il fait | Durée |
|---|---|---|
| `these-2/01_ventes_et_bus.py` | Pour chaque vente d'un seul logement du 01/10/2024 au 30/06/2026 (S1, nettoyage D-006) : prix au m² en euros de juin 2026 (S5), arrêt le plus proche dans le réseau en service à la date de la vente (S2, mardi 15/10/2024 ou mardi 18/11/2025), sa distance, son nombre de bus entre 7 h et 19 h et la distance à l'arrêt *Mairie* : écrit `data/processed/these-2-ventes-bus.csv` | quelques secondes |
| `these-2/02_arrets_carte.py` | Arrêts de Limoges (S6) du réseau du mardi 18/11/2025 (S2) et leur nombre de bus entre 7 h et 19 h, pour la carte : écrit `data/processed/these-2-arrets-carte.csv` | quelques secondes |
| `these-2/03_verdict.py` | Applique le critère T2-003 : dans chaque zone de distance à l'Hôtel de Ville, prix médian au m² et marge à 95 % de la moitié des ventes la mieux desservie et de l'autre moitié, maisons et appartements séparés : écrit `data/processed/these-2-verdict.csv` | quelques secondes |

Ils ont besoin de `these-1/01_telecharger_dvf.py`, `these-1/04_telecharger_inflation.py`, `autres-theses/02_telecharger_gtfs.py` et `autres-theses/06_telecharger_contour.py`.

```
python scripts/these-2/01_ventes_et_bus.py
python scripts/these-2/02_arrets_carte.py
python scripts/these-2/03_verdict.py
```

## Thèse 3

| Script | Ce qu'il fait | Durée |
|---|---|---|
| `these-3/01_offre_par_arret.py` | Compte les passages de bus prévus et les lignes de chaque zone d'arrêt située dans Limoges le mardi 24/11/2026 (S2, version du 20/11/2026 + S6), compte les bus entre 7 h et 19 h à chaque arrêt et la distance à l'arrêt *Mairie* : écrit `data/processed/these-3-arrets-limoges.csv` | quelques secondes |

```
python scripts/these-3/01_offre_par_arret.py
```

## Thèse 5

| Script | Ce qu'il fait | Durée |
|---|---|---|
| `these-5/01_passages_quotidiens.py` | Compte les passages de bus prévus chaque jour aux arrêts situés dans Limoges (S2 + S3 + S6) du 01/09/2025 au 31/08/2026 et classe les jours : écrit `data/processed/these-5-passages-quotidiens.csv` | quelques secondes |

```
python scripts/these-5/01_passages_quotidiens.py
```

## Thèses 2, 3 et 5

| Script | Source | Ce qu'il écrit dans `data/raw/` | Durée |
|---|---|---|---|
| `autres-theses/02_telecharger_gtfs.py` | S2 — GTFS du réseau TCL, archives transport.data.gouv.fr | `s2_gtfs/historique_versions.csv` (liste des versions) et `s2_gtfs/versions/AAAA-MM-JJ.zip` (une archive par version utile) | environ 1 minute |
| `autres-theses/03_telecharger_calendrier.py` | S3 — Calendrier scolaire de Limoges | `s3_calendrier/calendrier_scolaire_limoges.csv` | quelques secondes |
| `autres-theses/04_telecharger_rapports.py` | S4 — Rapports annuels STCLM 2022, 2023 et 2025 | `s4_rapports/rapport_stclm_<année>.pdf` | quelques secondes |
| `autres-theses/05_verifier_sources.py` | S1 à S4 | Rien : affiche chaque chiffre de SOURCES.md recalculé, avec [OK] ou [ÉCART] | environ 1 minute |
| `autres-theses/06_telecharger_contour.py` | S6 — Contour de la commune de Limoges (`87085`) | `s6_contour/limoges_87085.geojson` | quelques secondes |

`05_verifier_sources.py` a besoin des 4 sources, S1 comprise (`these-1/01_telecharger_dvf.py`).

```
python scripts/autres-theses/02_telecharger_gtfs.py
python scripts/autres-theses/03_telecharger_calendrier.py
python scripts/autres-theses/04_telecharger_rapports.py
python scripts/autres-theses/05_verifier_sources.py
python scripts/autres-theses/06_telecharger_contour.py
```

Un fichier déjà présent n'est pas retéléchargé. L'option `--ecraser` force un nouveau téléchargement.

### Détails par source

- **S1 :** les fichiers de la livraison d'octobre 2026 couvrent la France entière (plusieurs dizaines de Mo chacun, compressés). Le script les lit au fil du téléchargement et n'écrit que les lignes du code commune `87085`. Les liens sont figés sur cette livraison : une livraison plus récente donnerait d'autres chiffres (voir SOURCES.md, limites de S1).
- **S2 :** pour un jour donné, on utilise la dernière version publiée avant ce jour. Par défaut, le script ne télécharge que les versions utiles : une pour chaque jour de T5 (du 01/09/2025 au 31/08/2026) et celles des jours qui servent aux vérifications de T2 et T3 (liste dans `commun.py`). `--toutes` télécharge les 205 versions. Les versions publiées après le 07/12/2026, date de téléchargement de SOURCES.md, sont ignorées.
- **S3 :** export CSV (séparateur `;`) limité à Limoges. Les dates sont en heure universelle (UTC) : voir SOURCES.md.
- **S4 :** les chiffres utilisés sont recopiés à la main depuis les pages citées dans SOURCES.md. Le script ne fait que télécharger les PDF.
- **S6 :** fichier GeoJSON du contour officiel de la commune de Limoges (`87085`), utilisé pour filtrer les arrêts de S2 en T3 et T5.

### Ce qui est versionné dans Git

Les fichiers lourds (archives GTFS `.zip`, PDF, fichiers `.csv.gz`) sont exclus par `.gitignore` : il suffit de relancer les scripts pour les retrouver. Les petits fichiers bruts sont versionnés, pour garder une trace exacte des données utilisées : l'extrait DVF de Limoges, la liste des versions GTFS, le calendrier scolaire, l'indice des prix et le contour de Limoges.
