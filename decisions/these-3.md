# Thèse 3 — Le réseau de bus de Limoges concentre son offre dans le centre-ville

> « Le réseau de bus de Limoges concentre son offre dans le centre-ville. »

Statut : traitée

## 1. Cadrage (espace, temps, critères pour trancher)

- **Espace :** la commune de Limoges uniquement (code `87085`, comme en Thèse 1 et Thèse 5). Les arrêts de S2 sont filtrés à l'intérieur du contour officiel de Limoges (S6).
- **Définition du « centre-ville » :** aucun contour officiel du centre-ville n'existe dans les données ouvertes. On retient un cercle centré sur l'Hôtel de Ville (arrêt *Mairie* de S2 : `45.827202° N, 1.260131° E`), avec un **rayon par défaut de 1 km** (3,14 km², soit 3,9 % de la surface de Limoges). Pour ne pas dépendre d'un seul seuil arbitraire, la visualisation permet de faire varier ce rayon de **0,5 km à 2,5 km** (par pas de 0,25 km).
- **Temps :** un jour de semaine scolaire ordinaire sur le réseau actuel (mardi 24 novembre 2026, version GTFS publiée le 20/11/2026, déjà identifiée dans `scripts/commun.py` pour T2 et T3).
- **Ce qu'on mesure :** le nombre de passages de bus prévus ce jour-là à chaque zone d'arrêt active située dans Limoges (regroupement des quais par `parent_station`, comme en Thèse 5), ainsi que le nombre de lignes desservant chaque arrêt.
- **Comment on tranche :** on compare la part de surface, la part des arrêts et la part des passages captées par le centre-ville (et la moyenne de passages par arrêt et au km²) par rapport au reste de Limoges, à 1 km et sur toute la plage 0,5 – 2,5 km.

## 2. Données retenues et justification

- **S2, GTFS du réseau TCL (version du 20/11/2026) :** horaires théoriques du réseau actuel, permettant de compter les passages prévus et les lignes distinctes à chaque arrêt pour le mardi 24/11/2026.
- **S6, contour officiel de la commune de Limoges (`87085`) :** pour ne garder que les 274 zones d'arrêt actives situées dans Limoges et calculer la surface totale de la commune (79,75 km²).
- On mesure l'offre de transport (passages prévus) et non la population ou les emplois desservis (les données IRIS/INSEE ont été écartées en D-003).

## 3. Visualisations envisagées et choix retenu

| Visualisation | Pour | Contre |
|---|---|---|
| Carte des arrêts de Limoges (points proportionnels et colorés par passages/jour) + cercle du centre-ville | Montre immédiatement où se trouvent les gros pôles et le vide relatif en périphérie | Ne donne pas à elle seule les parts exactes en % |
| Barres comparatives (surface vs arrêts vs passages : centre-ville vs hors centre-ville) | Chiffre directement la concentration (ex. 3,9 % de surface pour 20,3 % des passages) | Cache la répartition géographique fine |
| Heatmap / grille hexagonale | Lisse les arrêts proches | Cache les arrêts réels et les pôles nommés |

**Choix retenu :** la **carte des arrêts de Limoges** (contour S6 + les 274 arrêts dimensionnés/colorés par passages/jour + cercle du centre-ville autour de l'Hôtel de Ville) couplée aux **barres comparatives** (surface, arrêts, passages, et densité/moyenne par arrêt). **Interaction :** un curseur permet de régler le rayon du centre-ville (de 0,5 km à 2,5 km, 1 km par défaut) et met à jour en direct le cercle sur la carte et les barres de concentration ; le survol d'un arrêt affiche son nom, ses passages/jour, son nombre de lignes et sa distance à l'Hôtel de Ville.

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Verdict pressenti :** confirmée. Le réseau TCL est historiquement organisé en étoile autour du centre-ville (Place Winston-Churchill, Opéra, Place Jourdan, Mairie).
- **Confiance :** forte.
- **Ce qui ferait changer d'avis :** si la part des passages dans un rayon de 1 à 1,5 km était proche de sa part d'arrêts ou de surface, ou si l'essentiel de l'offre était réparti dans des pôles périphériques.

## Décisions

### T3-001 — 2026-12-15 10:47 — Périmètre, définition du centre-ville et métrique de la Thèse 3
- **Décision :** restreindre l'analyse à la commune de Limoges (`87085`, via S6), mesurer les passages prévus par zone d'arrêt (`parent_station`) sur un jour de semaine scolaire type du réseau actuel (mardi 24/11/2026, GTFS du 20/11/2026), et définir le centre-ville par un rayon autour de l'arrêt *Mairie* (Hôtel de Ville, `45.827202° N, 1.260131° E`) réglable de 0,5 km à 2,5 km (1 km par défaut).
- **Alternatives écartées :** inclure toute l'agglomération de Limoges Métropole (incohérent avec T1 et T5) ; tracer un polygone fixe autour des boulevards (ne permet pas de tester la sensibilité du seuil) ; utiliser les IRIS et la population INSEE (écartés en D-003).
- **Raison :** méthode simple, reproductible en Python standard à partir de S2 et S6 déjà présents dans le dépôt, et transparente face à l'absence de définition officielle du centre-ville grâce au curseur de rayon.
