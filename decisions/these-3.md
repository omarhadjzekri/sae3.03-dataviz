# Thèse 3 — Le réseau de bus de Limoges concentre son offre dans le centre-ville

> « Le réseau de bus de Limoges concentre son offre dans le centre-ville. »

Statut : traitée

## 1. Cadrage (espace, temps, critères pour trancher)

- **Espace :** la commune de Limoges uniquement (code `87085`, comme en Thèse 1 et Thèse 5). Les arrêts de S2 sont filtrés à l'intérieur du contour officiel de Limoges (S6).
- **Définition du « centre-ville » :** aucun contour officiel du centre-ville n'existe dans les données ouvertes. On retient un cercle centré sur l'Hôtel de Ville (arrêt *Mairie* de S2 : `45.827202° N, 1.260131° E`), avec un **rayon par défaut de 1 km**. Pour ne pas dépendre d'un seul rayon arbitraire, la visualisation permet de faire varier ce rayon de **0,5 km à 2,5 km** (par pas de 0,25 km).
- **Temps :** un jour de semaine scolaire ordinaire sur le réseau actuel (mardi 24 novembre 2026, version GTFS publiée le 20/11/2026, déjà identifiée dans `scripts/commun.py` pour T2 et T3).
- **Ce qu'on mesure :** le nombre de passages de bus prévus ce jour-là à chaque zone d'arrêt active située dans Limoges (regroupement des quais par `parent_station`, comme en Thèse 5), ainsi que le nombre de lignes desservant chaque arrêt.
- **Comment on tranche :** on compare la part des arrêts du centre-ville à sa part des passages de bus (et le nombre moyen de passages par arrêt, dedans vs dehors), en faisant varier le rayon de **0,5 à 2,5 km**. Si le centre-ville reçoit nettement plus de passages que sa part d'arrêts quel que soit le rayon, la thèse est confirmée ; si les deux parts sont proches ou s'inversent selon le rayon, elle est nuancée ou réfutée.

## 2. Données retenues et justification

- **S2, GTFS du réseau TCL (version du 20/11/2026) :** horaires théoriques du réseau actuel, permettant de compter les passages prévus et les lignes distinctes à chaque arrêt pour le mardi 24/11/2026.
- **S6, contour officiel de la commune de Limoges (`87085`) :** pour ne garder que les 274 zones d'arrêt actives situées dans Limoges.
- On mesure l'offre de transport (passages prévus) et non la population ou les emplois desservis (les données IRIS/INSEE ont été écartées en D-003).

## 3. Visualisations envisagées et choix retenu

| Visualisation | Pour | Contre |
|---|---|---|
| Carte des arrêts de Limoges (points proportionnels et colorés par passages/jour) + cercle du centre-ville | Montre immédiatement où se trouvent les gros pôles et le vide relatif en périphérie | Ne donne pas à elle seule les parts exactes en % |
| Barres comparatives (arrêts vs passages : centre-ville vs hors centre-ville) | Chiffre directement la concentration (ex. 8,4 % des arrêts pour 21,3 % des passages) | Cache la répartition géographique fine |
| Heatmap / grille hexagonale | Lisse les arrêts proches | Cache les arrêts réels et les pôles nommés |

**Choix retenu :** la **carte des arrêts de Limoges** (contour S6 + les 274 arrêts dimensionnés/colorés par passages/jour + cercle du centre-ville autour de l'Hôtel de Ville) couplée aux **barres comparatives** (arrêts, passages et moyenne par arrêt). **Interaction :** un curseur permet de régler le rayon du centre-ville (de 0,5 km à 2,5 km, 1 km par défaut) et met à jour en direct le cercle sur la carte et les barres de concentration ; le survol d'un arrêt affiche son nom, ses passages/jour, son nombre de lignes et sa distance à l'Hôtel de Ville.

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Verdict pressenti :** confirmée. Le réseau TCL est historiquement organisé en étoile autour du centre-ville (Place Winston-Churchill, Opéra, Place Jourdan, Mairie).
- **Confiance :** forte.
- **Ce qui ferait changer d'avis :** si la part des passages dans un rayon de 1 à 1,5 km était proche de sa part d'arrêts, ou si l'essentiel de l'offre était réparti dans des pôles périphériques.
- **Attention :** ce pronostic a été rédigé en connaissant déjà les premiers chiffres de l'offre par arrêt (exemple du tableau des visualisations). Il n'est donc pas fait à l'aveugle.

## 5. Choix techniques (stack, librairies, justification)

- **Préparation des données :** un script Python avec les modules standard (`csv`, `datetime`, `json`, `math`, `zipfile`) : rien à installer. Il garde les zones d'arrêt situées dans le contour de Limoges (S6), compte les passages prévus le 24/11/2026 et les lignes de chaque zone, puis calcule la distance à vol d'oiseau jusqu'à l'arrêt *Mairie*. Le résultat tient dans un petit fichier CSV de 274 lignes, une par zone d'arrêt (`scripts/these-3/`).
- **Visualisation :** D3.js pour la carte (contour, arrêts, cercle du centre-ville, zoom) et les barres de concentration, avec le curseur de rayon, le survol et la navigation au clavier.

## 6. Après exécution : pronostic vs résultats

Passages de bus prévus le mardi 24/11/2026 aux 274 zones d'arrêt actives de Limoges, soit 43 852 passages (`data/processed/these-3-arrets-limoges.csv`).

| Rayon autour de *Mairie* | Part des arrêts | Part des passages | Passages par arrêt, centre vs hors centre |
|---|---|---|---|
| 500 m | 2,2 % (6) | 5,1 % | 376 vs 155 (×2,4) |
| 750 m | 5,8 % (16) | 16,6 % | 456 vs 142 (×3,2) |
| 1 000 m | 8,4 % (23) | 21,3 % | 407 vs 137 (×3,0) |
| 1 500 m | 18,2 % (50) | 35,2 % | 309 vs 127 (×2,4) |
| 2 000 m | 27,7 % (76) | 46,4 % | 268 vs 119 (×2,3) |
| 2 500 m | 40,5 % (111) | 62,4 % | 247 vs 101 (×2,4) |

1. **Le centre-ville reçoit-il plus que sa part ?** Oui : à 1 km, il ne regroupe que 8,4 % des arrêts, mais reçoit 21,3 % des passages.
2. **Le constat dépend-il du rayon ?** Non : à chaque cran du curseur, de 500 m à 2,5 km, un arrêt du centre voit passer 2,3 à 3,2 fois plus de bus qu'un arrêt hors centre. L'écart le plus fort est à 750 m (×3,2), pas au rayon par défaut.
3. **Existe-t-il de gros pôles hors du centre ?** Oui, mais moins chargés : le premier arrêt du réseau est la place Winston-Churchill (1 054 passages, 20 lignes, à 675 m de la mairie) ; le premier hors du cercle de 1 km est le pôle La Bastide (652 passages, à 3,3 km), puis la gare des Bénédictins (507 passages, à 1,1 km).

- **Pronostic :** confirmée, confiance forte.
- **Ce qui s'est passé :** la part des passages au centre est nettement au-dessus de sa part d'arrêts, quel que soit le rayon. Les pôles périphériques existent mais ne rivalisent pas avec l'hypercentre.
- **Verdict : confirmée.** Le réseau de bus de Limoges concentre son offre dans le centre-ville : à 1 km de l'Hôtel de Ville, 8,4 % des arrêts reçoivent 21,3 % des passages, et chaque arrêt du centre voit passer 2,3 à 3,2 fois plus de bus qu'ailleurs selon le rayon.

## Entrées

### T3-001 — 2026-12-15 10:47 — Périmètre, définition du centre-ville et métrique de la Thèse 3
- **Décision :** restreindre l'analyse à la commune de Limoges (`87085`, via S6), mesurer les passages prévus par zone d'arrêt (`parent_station`) sur un jour de semaine scolaire type du réseau actuel (mardi 24/11/2026, GTFS du 20/11/2026), et définir le centre-ville par un rayon autour de l'arrêt *Mairie* (Hôtel de Ville, `45.827202° N, 1.260131° E`) réglable de 0,5 km à 2,5 km (1 km par défaut).
- **Alternatives écartées :** inclure toute l'agglomération de Limoges Métropole (incohérent avec T1 et T5) ; tracer un polygone fixe autour des boulevards (ne permet pas de tester la sensibilité du seuil) ; utiliser les IRIS et la population INSEE (écartés en D-003).
- **Raison :** méthode simple, reproductible en Python standard à partir de S2 et S6 déjà présents dans le dépôt, et transparente face à l'absence de définition officielle du centre-ville grâce au curseur de rayon.

### T3-002 — 2026-12-15 11:10 — Centre-ville aligné sur la fiche S2
- **Décision :** garder la définition de T3-001 (cercle centré sur l'arrêt *Mairie* de S2, rayon de 0,5 à 2,5 km, 1 km par défaut) et mettre la fiche S2 de SOURCES.md à jour, qui plaçait le centre sur l'adresse de l'hôtel de ville (place Léon-Betoulle, Base Adresse Nationale) et testait seulement 1, 1,5 et 2 km.
- **Alternatives écartées :** reprendre le point de la Base Adresse Nationale (il n'est qu'à 58 m de l'arrêt *Mairie* et obligerait à ajouter un point qui n'est pas dans S2).
- **Raison :** une seule définition du centre-ville dans tout le dépôt, prise dans S2 comme le reste du calcul.

### T3-003 — 2026-12-16 08:28 — Simplification du critère pour trancher (sans surface ni seuil chiffré)
- **Décision :** retirer la part de surface et la densité au km² du critère pour trancher et des graphiques/tableaux du site, et ne pas fixer de seuil chiffré arbitraire. On compare uniquement la part des arrêts du centre-ville à sa part des passages (et la moyenne de passages par arrêt, dedans vs dehors) sur toute la plage 0,5 – 2,5 km.
- **Alternatives écartées :** garder la surface et les passages/km² (inclure des zones non bâties de la commune n'apporte pas de sens pour mesurer l'offre aux arrêts) ; fixer un ratio seuil (ex. ×2).
- **Raison :** critère plus direct, plus lisible et sans valeur artificielle, aligné sur T1-006 et T5.
