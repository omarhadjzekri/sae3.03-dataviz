# Fiches sources

Six sources couvrent les quatre thèses traitées (T1, T2, T3, T5). Toutes sont gratuites et téléchargeables sans clé d'accès. S1, S2, S3, S5 et S6 sont des données brutes ; S4 est un rapport en PDF qui sert de contexte.

| Code | Source | Producteur | Thèses |
|---|---|---|---|
| S1 | Ventes immobilières géolocalisées (DVF) | DGFiP | T1, T2 |
| S2 | Horaires théoriques du réseau de bus TCL (GTFS) | Nouvelle-Aquitaine Mobilités | T2, T3, T5 |
| S3 | Calendrier scolaire de Limoges | Ministère de l'Éducation nationale | T5 |
| S4 | Rapports annuels de l'exploitant du réseau TCL | STCLM, publiés par Limoges Métropole | T2, T5 (contexte) |
| S5 | Indice des prix à la consommation | INSEE | T1, T2 |
| S6 | Contour officiel de la commune de Limoges (`87085`) | IGN / Etalab (`geo.api.gouv.fr`) | T2, T3, T5 |

---

## S1 — Ventes immobilières géolocalisées (DVF)

### Thèse(s) concernée(s)

- **T1** « Les prix des logements baissent à Limoges. »
  Usage : évolution du prix au m² des logements vendus, corrigé de l'inflation avec S5.
- **T2** « À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher. »
  Usage : prix au m² de chaque vente, rattachée grâce à ses coordonnées à l'arrêt de bus le plus proche (S2). Seulement les ventes du 01/10/2024 au 30/06/2026, la période où les lignes les plus desservies ne changent pas (voir S2).

### Producteur et lien

- **Producteur :** Direction générale des Finances publiques (DGFiP), à partir des actes de vente enregistrés par les notaires. Mise en forme et géolocalisation par Etalab.
- **Lien :** <https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres-geolocalisees>
- **Version :** 20/10/2026, téléchargée le 07/12/2026.
- **Anciennes livraisons (T1 seulement) :** fichiers d'origine de la DGFiP (<https://www.data.gouv.fr/datasets/demandes-de-valeurs-foncieres>), livraisons d'octobre 2020 à avril 2026, retirées de data.gouv.fr et téléchargées le 11/12/2026 depuis leurs copies sur l'Internet Archive (<https://web.archive.org>). Liste des fichiers dans `scripts/these-1/03_telecharger_archives_dvf.py`.

### Couverture

- **Lieu :** toutes les ventes immobilières de Limoges (code commune 87085).
- **Période :** du 01/07/2021 au 30/06/2026, soit 5 ans. 2021 et 2026 ne comptent qu'un semestre chacune.
- **Anciennes livraisons (T1) :** du 01/07/2015 au 30/06/2021, chaque semestre pris dans la livraison la plus récente qui le contient et dont une copie existe.

### Granularité

- Une ligne par bien d'une vente : une vente qui comprend un appartement et une cave occupe 2 lignes avec le même identifiant.
- Date au jour près.
- Position GPS du centre de la parcelle.

Le fichier compte 40 colonnes. Nous en utilisons 9 :

| Colonne | Contenu |
|---|---|
| `code_commune` | Filtre sur la commune de Limoges (`87085`) |
| `id_mutation` | Identifiant de la vente |
| `date_mutation` | Date de la vente |
| `nature_mutation` | Vente, adjudication, échange… |
| `valeur_fonciere` | Prix total en € |
| `surface_reelle_bati` | Surface en m² |
| `type_local` | Sert uniquement à garder les maisons et appartements, et à écarter dépendances et locaux commerciaux |
| `longitude`, `latitude` | Position de la vente |

### Format et accès

- Fichiers CSV compressés, un par année (un par semestre pour 2021 et 2026), pour la France entière : on garde les lignes du code commune 87085. Les fichiers par commune du même site viennent d'une ancienne livraison (avril 2026, sans 2026) et ne sont pas utilisés.
- Limoges sur 5 ans : 34 599 lignes, soit 13 455 mutations (ventes, échanges, adjudications, expropriations).
- Après nettoyage : 9 575 ventes d'un seul logement (maison ou appartement), sans local commercial, dont 3 251 depuis le 01/10/2024 (période de T2).
- Anciennes livraisons : fichiers texte de la France entière (séparateur `|`, une année ou un semestre par fichier, sans identifiant de vente ni coordonnées). On garde les lignes de Limoges (département 87, commune 85). Après le même nettoyage : 11 289 ventes de juillet 2015 à juin 2021.

### Licence

Licence Ouverte 2.0 : réutilisation libre, à condition de citer « DGFiP, Demandes de valeurs foncières géolocalisées, Etalab, octobre 2026 ».

### Limites repérées

- Pas de données avant juillet 2021 dans la livraison d'octobre 2026 (fenêtre glissante de 5 ans). Les livraisons antérieures ne sont plus sur data.gouv.fr : pour T1, on utilise leurs copies sur l'Internet Archive, qui ne remontent pas avant juillet 2015.
- La DGFiP publie deux livraisons par an (avril et octobre) qui retraitent rétroactivement l'ensemble des 5 années (actes tardifs et corrections ; `id_mutation` n'est pas stable d'une livraison à l'autre). Les chiffres de 2021 à 2026 reposent uniquement sur la livraison d'octobre 2026. Avant juillet 2021, chaque semestre vient d'une seule livraison ; sur les périodes communes à deux livraisons (2019-S2, 2020-S2, 2021-S2, 2022), les ventes retenues et les médianes de Limoges sont identiques.
- Une vente de plusieurs logements n'a qu'un prix global, donc pas de prix au m² par logement : ces ventes sont écartées. Une maison sur plusieurs parcelles apparaît sur plusieurs lignes : sa vente est écartée aussi.
- Une vente qui contient un local commercial est écartée : son prix inclut le commerce, dont la surface n'est pas comptée.
- Rien sur l'état du bien, son étage ou son étiquette énergie.
- Les données sont publiées deux fois par an, 4 à 10 mois après la vente (livraison d'octobre 2026 : ventes jusqu'au 30/06/2026).
- 7 ventes de logement n'ont pas de coordonnées (5 depuis le 01/10/2024) et ne peuvent pas servir pour T2.

### Pourquoi celle-ci

- C'est la seule source qui recense toutes les ventes avec leur prix et leur position.
- Le fichier DVF d'origine de la DGFiP n'a pas de coordonnées.
- Les indices des notaires et de l'INSEE ne donnent ni le détail par vente ni de chiffre pour Limoges seule.

---

## S2 — Horaires théoriques du réseau de bus TCL (GTFS)

### Thèse(s) concernée(s)

- **T2** « À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher. »
  Usage : position de chaque arrêt et nombre de bus qui s'y arrêtent entre 7 h et 19 h, dans le réseau en service à la date de chaque vente (octobre 2024, puis novembre 2025).
- **T3** « Le réseau de bus de Limoges concentre son offre dans le centre-ville. »
  Usage : calculer le nombre moyen de bus entre 7 h et 19 h aux arrêts situés dans la commune de Limoges (filtrés avec S6) le mardi 24/11/2026 (version du 20/11/2026), selon leur distance au centre-ville.
  Définition du centre-ville : la zone à moins de 1 km de l'arrêt *Mairie* de S2, devant l'hôtel de ville (latitude 45,8272, longitude 1,2601). Ce cercle englobe l'hypercentre (place Winston-Churchill à 675 m ; la gare des Bénédictins, à 1,1 km, reste en dehors) ; l'hôtel de ville étant situé au bord sud des boulevards, le cercle déborde toutefois au sud de la Vienne. On prend l'hôtel de ville et non la place Winston-Churchill, où se croisent la plupart des lignes de bus, pour ne pas choisir un centre qui favorise d'avance la thèse ; sur le site, le rayon se règle de 0,5 à 2,5 km (T3-001, T3-002).
- **T5** « L'offre de bus à Limoges baisse fortement pendant les vacances scolaires. »
  Usage : compter les passages aux arrêts situés dans la commune de Limoges (filtrés avec S6) les jours de vacances et les jours d'école, du 01/09/2025 au 31/08/2026.

### Producteur et lien

- **Producteur :** Nouvelle-Aquitaine Mobilités, pour Limoges Métropole (réseau TCL, exploité par la STCLM).
- **Archivage :** chaque version publiée est archivée par transport.data.gouv.fr, le portail national des données de transport.
- **Lien (liste des versions) :** <https://transport.data.gouv.fr/datasets/211/resources_history_csv>
- **Téléchargé le :** 07/12/2026.

### Couverture

- **Lieu :** tout le réseau de Limoges Métropole, y compris les communes voisines.
- **Période :** 205 versions GTFS publiées entre le 02/12/2021 et le 20/11/2026.
- Chaque version couvre quelques mois de service : la dernière va du 17/11/2026 au 13/06/2027.
- **Période de T5 vérifiée :** du 01/09/2025 au 31/08/2026, on utilise 13 versions, publiées entre le 27/08/2025 et le 17/08/2026 (pour chaque jour, la dernière publiée avant ce jour). Elles couvrent chaque jour, sans trou. Seul le 1er mai 2026 n'a aucun bus, ce qui correspond à un jour sans service. La version du 02/09/2026 n'a pas de fichier `calendar_dates` et n'est pas utilisée.

### Granularité

Chaque passage de chaque bus à chaque arrêt, à la minute, pour chaque jour de service. Une version contient 8 tables. Nous en utilisons 6 :

| Table | Contenu |
|---|---|
| `routes` | Les lignes : numéro, nom |
| `stops` | Les arrêts : nom, latitude, longitude. Le fichier mélange deux niveaux : les zones d'arrêt (l'arrêt au sens de l'usager, par exemple « Place Winston Churchill ») et les quais qui les composent (un poteau par sens ou par groupe de lignes) |
| `trips` | Les courses : ligne, sens, jours de circulation |
| `stop_times` | L'heure de passage de chaque course à chaque arrêt |
| `calendar`, `calendar_dates` | Les jours où chaque course circule, avec les exceptions comme les jours fériés |

Dernière version : 47 lignes, 533 zones d'arrêt regroupant 1 116 quais (1 649 lignes dans la table `stops`), 12 452 courses, 314 775 passages.

Dans tout le projet, « arrêt » veut dire zone d'arrêt : les passages des quais d'une même zone sont additionnés.

### Format et accès

- Format standard international GTFS : un ZIP de fichiers CSV par version (2,6 Mo compressé, 52 Mo décompressé).
- La liste des versions est un CSV : chaque ligne donne la date de publication et le lien de téléchargement (colonne `permanent_url`).
- Le format de chaque version est indiqué dans la colonne `payload` (champ `format` : GTFS ou NeTEx). Seules les versions GTFS sont utilisées ; les versions NeTEx (XML) contiennent les mêmes données.
- Avant le 03/10/2024, la colonne `resource_id` est vide : le tri se fait sur `payload`, pas sur `resource_id`.

### Licence

ODbL (Open Database License).

### Limites repérées

- Ce sont les horaires **prévus** : pas de retards, pas de bus supprimés, pas de nombre de voyageurs.
- Pour un jour donné, il faut utiliser la dernière version publiée avant ce jour.
- Les archives commencent le 02/12/2021 : les horaires de juillet à novembre 2021 manquent.
- Les jours fériés ne sont pas signalés comme tels : un jour férié en semaine a l'offre d'un dimanche (265 à 267 courses du 01/09/2025 au 31/08/2026, aucun bus le 1er mai), contre 1 478 à 2 133 les autres jours de semaine.

#### Vérifications faites sur les archives

Le réseau a été restructuré plusieurs fois depuis 2020 (dates dans la fiche S4). En comparant les versions archivées :

- **T5 :** la période du 01/09/2025 au 31/08/2026 commence juste après la dernière restructuration (septembre 2025), donc tout se passe sur le même réseau. En semaine de période scolaire, l'offre reste stable toute l'année (2 109 courses par jour en septembre 2025, 2 128 en mai 2026). Seuls changements : la fin des lignes 14, 21 et 22 en octobre 2025 (49 lignes, puis 46), l'ajout de la ligne AERO en mars 2026 (47 lignes) et une légère baisse à partir de mi-juin 2026 (2 016 courses par jour). On commence bien le 01/09/2025 : avant, c'était l'ancien réseau (1 938 courses par jour en octobre 2024). On s'arrête au 31/08/2026 : à partir du 01/09/2026, c'est la rentrée 2026-2027.
- **T2 :** 66 % des ventes DVF de 2021 à 2026 ont eu lieu avant octobre 2024, et le réseau a été restructuré deux fois pendant cette période (2022, puis 2023-2024). On ne garde donc que les ventes du 01/10/2024 au 30/06/2026. Sur cette période, les 7 lignes fréquentes (1, 2, 4, 5, 6, 8 et 10 : au moins 4 bus par heure dans un sens, de 7 h à 19 h ; cette règle sert seulement à vérifier la stabilité du réseau, pas à trancher la thèse, voir T2-002) sont les mêmes en octobre 2024, en septembre 2025 et en novembre 2026. À l'échelle du réseau complet, 6 zones d'arrêt sur 529 (octobre 2024) ont disparu, 1 a bougé de plus de 100 m et 10 ont été créées (soit 533 zones en novembre 2026). Sur les 7 lignes fréquentes uniquement, seuls 3 arrêts ont été perdus (C.H.U. Dupuytren, Laboratoire Départemental, Campus Marcland) et 1 ajouté (C.H.U. Dupuytren 2).

### Pourquoi celle-ci

- C'est la seule source officielle et lisible par un programme des horaires du réseau.
- C'est la seule qui garde les horaires des mois passés (nécessaires pour T5).
- Les fiches horaires du site TCL sont des PDF, sans historique.

---

## S3 — Calendrier scolaire de Limoges

### Thèse(s) concernée(s)

- **T5** « L'offre de bus à Limoges baisse fortement pendant les vacances scolaires. »
  Usage : classer chaque jour du 01/09/2025 au 31/08/2026 en jour de vacances ou jour d'école.

### Producteur et lien

- **Producteur :** ministère de l'Éducation nationale.
- **Lien (export limité à Limoges) :** <https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-calendrier-scolaire/exports/csv?where=location%3D%22Limoges%22>
- **Téléchargé le :** 07/12/2026.

### Couverture

- **Lieu :** académie de Limoges (zone A).
- **Période :** années scolaires 2017-2018 à 2027-2028.

Vacances 2025-2026 (la date de fin est celle de la reprise des cours) :

| Vacances | Début | Fin |
|---|---|---|
| Toussaint | 18/10/2025 | 03/11/2025 |
| Noël | 20/12/2025 | 05/01/2026 |
| Hiver | 07/02/2026 | 23/02/2026 |
| Printemps | 04/04/2026 | 20/04/2026 |
| Pont de l'Ascension | 14/05/2026 | 18/05/2026 |
| Été | 04/07/2026 | 01/09/2026 |

### Granularité

Une ligne par période de vacances. Le fichier compte 7 colonnes. Nous en utilisons 4 :

| Colonne | Contenu |
|---|---|
| `description` | Nom des vacances |
| `population` | Élèves ou enseignants |
| `start_date`, `end_date` | Début et fin |

### Format et accès

Un CSV (séparateur `;`) de 75 lignes.

### Licence

Licence Ouverte 2.0 : réutilisation libre en citant le ministère de l'Éducation nationale.

### Limites repérées

- Les dates sont en heure universelle (UTC) : `2025-10-17T22:00:00+00:00` correspond au samedi 18/10/2025 à 0 h, heure de Paris. Il faut les convertir avant de les comparer aux horaires de bus.
- Les vacances d'été apparaissent deux fois, une ligne pour les élèves et une pour les enseignants : on garde la ligne des élèves.
- Le lundi 31/08/2026 est encore dans les vacances d'été des élèves (reprise le 01/09/2026), mais le réseau TCL repasse déjà en horaires scolaires dès ce jour (pré-rentrée des enseignants) : 2 128 courses, contre 1 478 les autres jours de semaine de fin août. Le pont de l'Ascension (vendredi 15/05/2026) figure bien dans S3 et bascule en horaires de vacances.

### Pourquoi celle-ci

- C'est le calendrier officiel publié par le ministère, déjà filtrable sur Limoges.
- Alternative écartée : la liste des jours fériés (calendrier.api.gouv.fr), inutile car les jours fériés se repèrent directement dans le GTFS (S2). Il n'existe pas d'autre source officielle du calendrier scolaire.

---

## S4 — Rapports annuels de l'exploitant du réseau TCL (STCLM)

### Thèse(s) concernée(s)

- **T5** « L'offre de bus à Limoges baisse fortement pendant les vacances scolaires. »
  Usage : dater la dernière restructuration du réseau, pour vérifier que la période étudiée (du 01/09/2025 au 31/08/2026) se passe sur un seul et même réseau.
- **T2** « À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher. »
  Usage : dater les restructurations, pour justifier la période des ventes retenue (octobre 2024 à juin 2026, avec une seule restructuration, en septembre 2025), et vérifier avec la fréquentation par ligne que les lignes avec le plus de bus sont aussi les plus utilisées.

### Producteur et lien

- **Producteur :** Société des transports en commun de Limoges Métropole (STCLM), qui exploite le réseau TCL. Chaque année, elle doit remettre ce rapport à Limoges Métropole, qui organise le réseau et le publie.
- **Liens :**
  - Rapport 2025 (le plus récent, publié en juillet 2026) : <https://www.limoges-metropole.fr/fileadmin/0-PAGE_ACCUEIL/7-Publications/2026/Rapports_d_activit%C3%A9s_2025/20260709_RapportAnnuel_STCL.pdf>
  - Rapport 2023 : <https://www.limoges-metropole.fr/fileadmin/0-PAGE_ACCUEIL/7-Publications/2024/2024_DACC/Compte_rendu_activit%C3%A9_2023_STCLM.pdf>
  - Rapport 2022 : <https://www.limoges-metropole.fr/fileadmin/0-PAGE_ACCUEIL/7-Publications/2023/20230706_ComptesRendusDAAC/Rapport_annuel_2022_STCLM.pdf>
- **Téléchargés le :** 08/12/2026.

### Couverture

- **Lieu :** tout le réseau TCL de Limoges Métropole.
- **Période :** restructurations de 2022 à 2025 ; fréquentation par ligne pour 2024.
- **Trou :** pas de rapport 2024 en ligne. La fréquentation 2024 vient du rapport 2025, qui compare 2024 et 2025.

Restructurations pendant nos périodes d'étude :

| Date | Changement | Source |
|---|---|---|
| Septembre 2022 | Phase 2 | Rapport 2022 |
| Septembre 2023 et janvier 2024 | Phase 3 (Limoges et Panazol, puis Le Palais, Feytiat, Boisseuil, Saint-Just) | Rapport 2023 |
| Septembre 2025 | Phase 4 : lignes 14, 21, 22 et 44 supprimées ; lignes 15, 32, R2, 45, N1 et N2 créées (dans le GTFS, les lignes 14, 21 et 22 circulent jusqu'au 10/10/2025) | Rapport 2025 |

Lignes les plus fréquentées en 2024 : ligne 10 (2,2 millions de voyages), trolleybus 4 (1,5 million) et 5 (1,4 million).

### Granularité

- Fréquentation : un chiffre par an et par ligne.
- Restructurations : datées au mois près.

Chaque rapport compte 240 à 301 pages. Nous en utilisons 6 passages :

| Rapport | Page du PDF | Contenu |
|---|---|---|
| 2022 | 32 | Phase 2 de la restructuration, à la rentrée 2022 |
| 2023 | 30 | Phase 3 : partie 1 en septembre 2023, partie 2 en janvier 2024 |
| 2025 | 30 | Limites des données 2025 : 25,1 % de validations non rattachées et gratuité du week-end depuis le 1er juillet 2025 |
| 2025 | 31 | Nombre de voyages par ligne, 2024 et 2025 |
| 2025 | 56 | Phase 4 : lignes supprimées et créées à la rentrée 2025 |
| 2025 | 58 | Démarrage de la nouvelle billettique : plus de 40 % d'absence de remontées de validations |

### Format et accès

- Un PDF par année, de 5 à 11 Mo, téléchargeable sans clé d'accès.
- Les chiffres sont dans des tableaux à recopier à la main : ce ne sont pas des données lisibles par un programme.

### Licence

Document public publié par Limoges Métropole, sans licence ouverte explicite. Les informations publiques peuvent être réutilisées en citant la source et la date : « STCLM, Rapport annuel du délégataire 2025, Limoges Métropole, juillet 2026 ».

### Limites repérées

- Le rapport est écrit par l'exploitant, qui rend compte de son propre travail : il n'est pas totalement neutre. Les chiffres sont toutefois contrôlés par Limoges Métropole.
- La fréquentation 2025 n'est pas utilisable : le nouveau système de validation des tickets a mal fonctionné (jusqu'à 40 % de validations non enregistrées) et les voyages gratuits du week-end ne sont plus comptés depuis juillet 2025. L'année fiable la plus récente est 2024.
- Aucun chiffre par mois ni par période de vacances : on ne peut pas mesurer la fréquentation pendant les vacances. Pour T5, ce n'est pas bloquant, car la thèse porte sur l'offre (le nombre de bus) et pas sur le nombre de voyageurs.

### Pourquoi celle-ci

- C'est la seule source publique sur la fréquentation du réseau TCL et sur les dates de ses restructurations.
- Le GTFS (S2) ne donne pas le nombre de voyageurs.

---

## S5 — Indice des prix à la consommation (INSEE)

### Thèse(s) concernée(s)

- **T1** « Les prix des logements baissent à Limoges. »
  Usage : corriger l'inflation, pour exprimer tous les prix de vente de juillet 2015 à juin 2026 en euros de juin 2026.
- **T2** « À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher. »
  Usage : exprimer les prix des ventes du 01/10/2024 au 30/06/2026 en euros de juin 2026.

### Producteur et lien

- **Producteur :** Institut national de la statistique et des études économiques (INSEE).
- **Lien :** <https://www.insee.fr/fr/statistiques/serie/011814056>
- **Lien de téléchargement :** <https://bdm.insee.fr/series/sdmx/data/SERIES_BDM/011814056>
- **Version :** base 2025, téléchargée le 11/12/2026.

### Couverture

- **Lieu :** France entière, ensemble des ménages.
- **Période :** un indice par mois depuis janvier 1996. On utilise les 132 mois de juillet 2015 à juin 2026, ceux des ventes de S1.
- De juillet 2015 à juin 2026, l'indice passe de 83,49 à 102,09 : les prix à la consommation ont augmenté de 22 %.

### Granularité

Un indice par mois, base 100 en moyenne sur 2025. Le fichier donne plusieurs informations par mois. Nous en utilisons 2 :

| Champ | Contenu |
|---|---|
| `TIME_PERIOD` | Mois (AAAA-MM) |
| `OBS_VALUE` | Valeur de l'indice |

### Format et accès

- Un fichier XML (format SDMX, 43 Ko), téléchargeable sans clé d'accès depuis la Banque de données macroéconomiques de l'INSEE.
- Le script garde les 132 mois utiles dans un CSV de 2 colonnes (`mois`, `indice`).

### Licence

Licence Ouverte 2.0 : réutilisation libre, à condition de citer « INSEE, indice des prix à la consommation, base 2025 ».

### Limites repérées

- Aucune limite gênante pour T1 : la série couvre les 132 mois de S1, sans trou.

### Pourquoi celle-ci

- C'est la mesure officielle de l'inflation en France, publiée chaque mois.
- La série hors tabac est celle qui sert en France à revaloriser les contrats (pensions alimentaires, rentes).
- Alternatives écartées : l'indice des prix harmonisé (IPCH), fait pour comparer les pays européens ; l'indice du coût de la construction, qui suit le prix de construire et non la valeur de l'euro.

---

## S6 — Contour de la commune de Limoges (`87085`)

### Thèse(s) concernée(s)

- **T2** « À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher. »
  Usage : dessiner la commune sur la carte et n'y afficher que les arrêts de S2 situés dans Limoges.
- **T3** « Le réseau de bus de Limoges concentre son offre dans le centre-ville. »
  Usage : ne garder que les arrêts de S2 situés dans Limoges, dessiner la commune sur la carte et calculer sa surface (79,75 km²).
- **T5** « L'offre de bus à Limoges baisse fortement pendant les vacances scolaires. »
  Usage : filtrer les arrêts de S2 situés à l'intérieur de la commune de Limoges (`87085`), sans compter ceux des communes voisines.

### Producteur et lien

- **Producteur :** IGN (Admin Express), diffusé par Etalab via l'API Découpage administratif.
- **Lien :** <https://geo.api.gouv.fr/communes/87085?fields=nom,code,contour&geometry=contour&format=geojson>
- **Téléchargé le :** 14/12/2026.

### Couverture

- **Lieu :** commune de Limoges (code INSEE `87085`).

### Granularité

Un polygone GeoJSON (`Polygon`, 1 602 sommets) décrivant les limites administratives de la commune.

### Format et accès

- Un fichier GeoJSON de 33 Ko (`33 424` octets), téléchargeable directement sans clé d'accès.

### Licence

Licence Ouverte 2.0 : réutilisation libre en citant « IGN / Etalab, API Découpage administratif ».

### Limites repérées

- Un arrêt placé exactement à la limite communale peut dépendre de la précision de ses coordonnées GPS dans le GTFS.
- Ne dit pas où circulent les bus entre deux arrêts : sert seulement à savoir si un arrêt est dans Limoges et, en T3, à dessiner la commune et à calculer sa surface.

### Pourquoi celle-ci

- C'est la référence officielle la plus légère et directe pour isoler la commune de Limoges sans télécharger les contours de toute la France.
