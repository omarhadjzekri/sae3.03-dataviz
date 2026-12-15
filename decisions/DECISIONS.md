# Journal de décisions — index et décisions communes

Chaque entrée est **numérotée et horodatée** (AAAA-MM-JJ HH:MM) et écrite **avant** sa mise en œuvre.

Paquet : **Mobilités et territoire**.

**Récit en ligne :** <https://omarhadjzekri.github.io/sae3.03-dataviz/site/>

## Journaux par thèse

- [Thèse 1](these-1.md) : Les prix des logements baissent à Limoges.
- [Thèse 2](these-2.md) : À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher.
- [Thèse 3](these-3.md) : Le réseau de bus de Limoges concentre son offre dans le centre-ville.
- [Thèse 4](these-4.md) : Toutes les lignes du réseau de bus de Limoges ne se valent pas.
- [Thèse 5](these-5.md) : L'offre de bus à Limoges baisse fortement pendant les vacances scolaires.

## Décisions communes

### D-001 — 2026-12-08 14:22 — Classement des thèses par difficulté
- **Décision :** classer les quatre thèses retenues de la plus difficile à la plus simple : Thèse 2, Thèse 3, Thèse 5, Thèse 1 (justification détaillée ci-dessous).
- **Alternatives écartées :** suivre l'ordre numérique du sujet (ne reflète pas la complexité réelle) ou classer la thèse 4 (écartée en D-004).
- **Raison :** hiérarchiser le travail en identifiant les thèses qui demandent un croisement de sources (T2) ou un choix de périmètre (T3) avant les analyses sur une source principale (T5, T1).

### D-002 — 2026-12-10 10:08 — Stack technique transverse
- **Décision :** Python (modules standard : `csv`, `datetime`, `math`, `statistics`) pour les scripts de préparation reproductibles dans `scripts/`, et HTML5 / CSS3 / JavaScript avec D3.js (SVG) pour le récit interactif dans `site/`.
- **Alternatives écartées :** pandas/Jupyter (dépendances lourdes non nécessaires pour ces volumes) ; bibliothèques de graphiques clés en main comme Chart.js (moins adaptées aux visualisations sur mesure et aux cartes SVG exigées par le sujet).
- **Raison :** zéro dépendance externe côté préparation (reproductibilité maximale) et contrôle complet sur les graphiques sur mesure, les interactions et l'accessibilité côté site.

### D-003 — 2026-12-07 16:45 — Choix des sources (T1, T2, T3, T5)
- **Décision :** retenir trois sources en données brutes à manipuler nous-mêmes : S1 Demandes de valeurs foncières géolocalisées (DGFiP / Etalab) pour T1 et T2 ; S2 horaires théoriques du réseau TCL au format GTFS, version actuelle et archives de transport.data.gouv.fr, pour T2, T3 et T5 ; S3 calendrier scolaire zone A (Éducation nationale) pour T5. Critères de choix : source professionnelle, impartiale et récente. Détail dans [SOURCES.md](../SOURCES.md) (complété par S4 en D-005).
- **Alternatives écartées :** la carte explore.data.gouv.fr/immobilier (représentation déjà exploitée, pas des données brutes) ; le DVF brut de la DGFiP (sans coordonnées, nécessaires pour T2) ; les indices Notaires-INSEE (pas de détail par vente ni à l'échelle de Limoges) ; les fiches horaires PDF du site TCL (non exploitables) ; les contours IRIS (IGN) et la population par IRIS (INSEE), inutiles avec l'approche simple de T3 sans rapport à la population ; la liste des jours fériés (calendrier.api.gouv.fr), inutile en comparant des jours de semaine ordinaires, les jours fériés se repérant directement dans le GTFS.
- **Raison :** ces trois sources suffisent à trancher les quatre thèses traitées, viennent d'organismes publics, sont exhaustives et à jour (DVF livré le 2026-10-20, dernière version GTFS publiée le 2026-11-20 et téléchargée le 2026-12-07, calendrier jusqu'en 2027-2028). Le GTFS archivé couvre toute l'année scolaire 2025-2026 (01/09/2025 → 31/08/2026) nécessaire à T5.


### D-004 — 2026-12-07 16:50 — Abandon de la thèse 4
- **Décision :** on ne traite pas la thèse 4 (« Toutes les lignes du réseau de bus de Limoges ne se valent pas »). On garde les thèses 1, 2, 3 et 5, le sujet en demandant au moins 4 sur 5. Détail dans [these-4.md](these-4.md).
- **Alternatives écartées :** traiter la thèse en gardant un seul critère, la fréquence des bus. Ce choix serait arbitraire et le résultat connu d'avance.
- **Raison :** « se valoir » est flou. Les critères qui comptent le plus pour un usager (ponctualité par ligne, fréquentation exploitable en données ouvertes) font défaut : aucune donnée de ponctualité par ligne n'est publiée, et les rapports PDF de la STCLM (ajoutés ensuite en S4) ne donnent qu'une fréquentation annuelle par ligne fiable pour 2024 (2025 étant inexploitable). Avec les seuls horaires GTFS, la thèse serait vraie d'avance et ferait doublon avec la thèse 3.

### D-005 — 2026-12-10 10:08 — Ajout de la source S4 (rapports annuels STCLM)
- **Décision :** ajouter S4 (rapports annuels du délégataire STCLM 2022, 2023 et 2025, publiés en PDF par Limoges Métropole) comme source de contexte pour T2 et T5. Détail dans [SOURCES.md](../SOURCES.md).
- **Alternatives écartées :** se contenter du GTFS seul (ne donne ni la fréquentation par ligne ni les dates officielles des restructurations).
- **Raison :** S4 permet de dater les phases 2, 3 et 4 de restructuration du réseau (justifiant la période retenue pour T2 et la stabilité du réseau sur T5) et de vérifier sur 2024 que les lignes les plus fréquentes sont aussi les plus fréquentées.


### D-006 — 2026-12-10 10:45 — Nettoyage des ventes DVF (T1, T2)
- **Décision :** garder les mutations de nature « Vente » qui contiennent exactement une ligne Maison ou Appartement, aucun local commercial, et un prix et une surface renseignés : 9 575 ventes. Pas de dédoublonnage des lignes répétées, pas de seuil sur le prix au m² : on résume avec la médiane.
- **Alternatives écartées :** garder les ventes avec un local commercial (134 ventes dont le prix au m² serait faux) ; dédoublonner les maisons répétées sur plusieurs parcelles (9 760 ventes, script plus complexe, médianes quasi identiques) ; écarter les prix extrêmes (P1-P99), inutile avec la médiane.
- **Raison :** règles simples à vérifier, et un prix au m² juste pour chaque vente gardée. Médiane 2021-S2 → 2026-S1 : 1 714 → 1 545 €/m², proche des autres variantes (−9,9 %, contre −10,1 % en gardant les ventes avec un local commercial et −10,4 % en dédoublonnant).

### D-007 — 2026-12-11 18:50 — Ajout de la source S5 (indice des prix à la consommation, INSEE)
- **Décision :** ajouter S5, l'indice des prix à la consommation de l'INSEE (base 2025, hors tabac, un indice par mois), pour corriger l'inflation dans T1. Détail dans [SOURCES.md](../SOURCES.md) et en T1-009.
- **Alternatives écartées :** rester en euros courants (sur 11 ans, les prix à la consommation ont augmenté de 22 %, ce qui fausse la comparaison) ; l'indice des prix harmonisé (IPCH), fait pour comparer les pays européens.
- **Raison :** c'est la mesure officielle de l'inflation en France, publiée chaque mois par un organisme public, et la seule source en plus dont T1 a besoin.

### D-008 — 2026-12-14 08:57 — Ajout de la source S6 (contour de la commune de Limoges)
- **Décision :** ajouter S6, le contour officiel GeoJSON de la commune de Limoges (`87085`, IGN / Etalab), pour filtrer les arrêts de S2 situés dans Limoges en T5. Détail dans [SOURCES.md](../SOURCES.md) et en T5-006.
- **Alternatives écartées :** garder tout le réseau TCL de Limoges Métropole (en contradiction avec le périmètre « Limoges uniquement » de T1).
- **Raison :** S2 ne contient pas la commune des arrêts ; ce petit fichier officiel de 33 Ko permet de rester cohérent avec T1 sans dépendance externe.

### D-009 — 2026-12-15 08:30 — Organisation des pages du récit
- **Décision :** le site compte une page d'accueil (`index.html`) qui présente les cinq thèses et leur état (verdict, en cours ou écartée), une page par thèse traitée (`these-1.html`, `these-5.html`, puis 2 et 3), et une IAgraphie commune à toutes les thèses (`iagraphie.html`), en fin de récit. Le même menu relie toutes les pages.
- **Alternatives écartées :** garder une IAgraphie par page (le sujet demande un récit qui se termine par l'IAgraphie, pas une par thèse) ; tout mettre sur une seule page (trop longue avec quatre thèses et leurs graphiques).
- **Raison :** l'accueil donne une vue d'ensemble des verdicts, chaque thèse se lit seule, et l'IAgraphie déclare en un seul endroit tous les usages de l'IA, y compris ceux qui touchent tout le site.

### Classement des thèses par difficulté (du plus au moins dur)

- [Thèse 2](these-2.md) : À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher.
- [Thèse 3](these-3.md) : Le réseau de bus de Limoges concentre son offre dans le centre-ville.
- [Thèse 5](these-5.md) : L'offre de bus à Limoges baisse fortement pendant les vacances scolaires.
- [Thèse 1](these-1.md) : Les prix des logements baissent à Limoges.


**Justification**

La thèse 2 est la plus difficile parce que c'est la seule qui croise deux sources, les prix de vente et les horaires de bus. Il faut rattacher chaque vente aux arrêts proches, ce qui demande un calcul de distance. Et même si les logements sont plus chers près des bus fréquents, ça ne prouve pas que le bus en est la cause : les bus fréquents passent surtout dans le centre, où les prix sont déjà différents.

La thèse 3 vient ensuite parce qu'il faut décider ce qu'est le « centre-ville ». La thèse ne le précise pas, et aucun périmètre n'est disponible sous forme de données. On doit donc fixer nous-mêmes une limite et la justifier, et le résultat peut changer selon l'endroit où on la place.

La thèse 5 pose une question claire : y a-t-il moins de bus pendant les vacances ? La difficulté est de comparer des jours comparables, par exemple des jours de semaine en période scolaire et pendant les vacances, sans jours fériés, sur une période d'un an fixée à l'avance (du 01/09/2025 au 31/08/2026).

La thèse 1 est la plus simple. Elle n'utilise qu'une source (DVF) et un calcul : le prix médian au m² des 12 derniers mois, recalculé chaque mois. Il faut quand même faire attention au choix de la période, au mélange de maisons et d'appartements qui varie d'une période à l'autre, et à l'inflation.
