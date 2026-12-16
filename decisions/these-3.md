# Thèse 3 — Le réseau de bus de Limoges concentre son offre dans le centre-ville

> « Le réseau de bus de Limoges concentre son offre dans le centre-ville. »

Statut : traitée

## 1. Cadrage (espace, temps, critères pour trancher)

- **Espace :** la commune de Limoges uniquement (code `87085`, comme en Thèse 1 et Thèse 5). Les arrêts de S2 sont filtrés à l'intérieur du contour officiel de Limoges (S6).
- **Définition du « centre-ville » :** aucun contour officiel du centre-ville n'existe dans les données ouvertes. On retient un cercle centré sur l'Hôtel de Ville (arrêt *Mairie* de S2 : `45.827202° N, 1.260131° E`), avec un **rayon par défaut de 1 km**. Pour ne pas dépendre d'un seul rayon arbitraire, la visualisation permet de faire varier ce rayon de **0,5 km à 2,5 km** (par pas de 0,25 km).
- **Temps :** un jour de semaine scolaire ordinaire sur le réseau actuel (mardi 24 novembre 2026, version GTFS publiée le 20/11/2026, déjà identifiée dans `scripts/commun.py` pour T2 et T3).
- **Ce qu'on mesure :** l'intervalle typique entre deux bus à chaque zone d'arrêt active située dans Limoges, de 7 h à 19 h ce jour-là : pour chaque quai, 12 h divisées par le nombre de bus prévus dans la plage (toutes lignes confondues) ; pour la zone, médiane de ses quais (regroupement par `parent_station`, comme en Thèse 5). Le nombre de passages par jour et le nombre de lignes restent dans le CSV (T3-004).
- **Comment on tranche :** on compare l'intervalle typique (médiane des arrêts) dans le cercle et hors du cercle, en faisant varier le rayon de **0,5 à 2,5 km**. Si l'intervalle au centre est plus courte qu'ailleurs à tous les rayons, la thèse est confirmée ; si elle est proche ou s'inverse selon le rayon, elle est nuancée ou réfutée (modifié par T3-004).

## 2. Données retenues et justification

- **S2, GTFS du réseau TCL (version du 20/11/2026) :** horaires théoriques du réseau actuel, permettant de lire l'heure de chaque bus prévu à chaque quai le mardi 24/11/2026, donc de calculer l'intervalle entre deux bus.
- **S6, contour officiel de la commune de Limoges (`87085`) :** pour ne garder que les 274 zones d'arrêt actives situées dans Limoges.
- On mesure l'offre de transport (fréquence des bus) et non la population ou les emplois desservis (les données IRIS/INSEE ont été écartées en D-003).

## 3. Visualisations envisagées et choix retenu

| Visualisation | Pour | Contre |
|---|---|---|
| Carte des arrêts de Limoges (points proportionnels à la fréquence) + cercle du centre-ville | Montre immédiatement où les bus sont fréquents et le vide relatif en périphérie | Ne donne pas à elle seule les intervalles exacts |
| Barres comparatives (intervalle typique : centre-ville vs hors centre-ville) | Une seule question, un seul nombre : « un bus toutes les X minutes » | Cache la répartition géographique fine |
| Heatmap / grille hexagonale | Lisse les arrêts proches | Cache les arrêts réels et les pôles nommés |

**Choix retenu :** la **carte des arrêts de Limoges** (contour S6 + les 274 arrêts dimensionnés par leur fréquence + cercle du centre-ville autour de l'Hôtel de Ville) couplée aux **deux barres d'intervalle** (centre vs hors centre). **Interaction :** un curseur règle le rayon du centre-ville (de 0,5 km à 2,5 km, 1 km par défaut) et met à jour en direct le cercle et les barres ; le survol d'un arrêt affiche son nom, « un bus toutes les X min », son nombre de lignes et sa distance à l'Hôtel de Ville.

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Verdict pressenti :** confirmée. Le réseau TCL est historiquement organisé en étoile autour du centre-ville (Place Winston-Churchill, Opéra, Place Jourdan, Mairie).
- **Confiance :** forte.
- **Ce qui ferait changer d'avis :** si la part des passages dans un rayon de 1 à 1,5 km était proche de sa part d'arrêts, ou si l'essentiel de l'offre était réparti dans des pôles périphériques.
- **Attention :** ce pronostic a été rédigé en connaissant déjà les premiers chiffres de l'offre par arrêt (exemple du tableau des visualisations). Il n'est donc pas fait à l'aveugle.

## 5. Choix techniques (stack, librairies, justification)

- **Préparation des données :** un script Python avec les modules standard (`csv`, `datetime`, `json`, `math`, `zipfile`) : rien à installer. Il garde les zones d'arrêt situées dans le contour de Limoges (S6), compte les passages prévus le 24/11/2026 et les lignes de chaque zone, puis calcule la distance à vol d'oiseau jusqu'à l'arrêt *Mairie*. Le résultat tient dans un petit fichier CSV de 274 lignes, une par zone d'arrêt (`scripts/these-3/`).
- **Visualisation :** D3.js pour la carte (contour, arrêts, cercle du centre-ville, zoom) et les barres de concentration, avec le curseur de rayon, le survol et la navigation au clavier.

## 6. Après exécution : pronostic vs résultats

Intervalle typique entre deux bus, de 7 h à 19 h le mardi 24/11/2026, aux 272 zones d'arrêt de Limoges qui ont au moins un bus dans la plage (2 des 274 zones actives n'en ont aucun : D. Ellington et Zénith). Médiane de la commune : un bus toutes les 17,6 min (`data/processed/these-3-arrets-limoges.csv`).

| Rayon autour de *Mairie* | Arrêts au centre | Intervalle au centre vs hors centre |
|---|---|---|
| 500 m | 6 | 6,9 vs 17,6 min (×2,6) |
| 750 m | 16 | 5,9 vs 18,0 min (×3,0) |
| 1 000 m | 23 | 6,3 vs 18,5 min (×2,9) |
| 1 500 m | 50 | 7,7 vs 18,9 min (×2,5) |
| 2 000 m | 76 | 9,2 vs 18,9 min (×2,1) |
| 2 500 m | 111 | 9,6 vs 20,0 min (×2,1) |

1. **Le centre-ville est-il plus fréquent ?** Oui : à 1 km, un bus passe typiquement toutes les 6,3 min, contre 18,5 min dans le reste de Limoges.
2. **Le constat dépend-il du rayon ?** Non : de 500 m à 2,5 km (pas de 250 m), l'intervalle au centre est 2,0 à 3,0 fois plus court. L'écart le plus fort est à 750 m (×3,0), le plus faible vers 2,25 km (×2,0).
3. **Existe-t-il des pôles fréquents hors du centre ?** Oui, mais peu nombreux : par exemple La Bastide (3,3 km), St-Lazare ou Le Cluzeau, qui restent des pôles relais.

- **Pronostic :** confirmée, confiance forte.
- **Ce qui s'est passé :** l'intervalle typique est plus courte au centre quel que soit le rayon. Les pôles périphériques existent mais ne changent pas la médiane.
- **Verdict : confirmée.** Le réseau de bus de Limoges concentre son offre dans le centre-ville : à 1 km de l'Hôtel de Ville, un bus passe typiquement toutes les 6,3 min en journée contre 18,5 min ailleurs, et l'intervalle entre deux bus au centre est 2 à 3 fois plus court selon le rayon.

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

### T3-004 — 2026-12-16 11:24 — Critère de la thèse 3 : l'intervalle entre deux bus au lieu des passages par zone
- **Décision :** remplacer le critère « part des arrêts vs part des passages, passages par arrêt » par l'**intervalle typique entre deux bus** de 7 h à 19 h, comparée dans et hors du cercle du centre-ville (de 0,5 à 2,5 km). Pour chaque quai : 12 h divisées par le nombre de bus de la plage, toutes lignes confondues ; pour la zone d'arrêt : médiane de ses quais ; pour le cercle : médiane des arrêts. Le critère pour trancher devient : l'intervalle est-elle plus courte au centre qu'ailleurs à tous les rayons.
- **Alternatives écartées :** garder les passages par zone d'arrêt (additionne tous les quais, toutes les lignes et les deux sens sur 5 h – 24 h : « 456 passages par arrêt » se lit comme un bus toutes les 3 minutes alors que c'est environ un bus toutes les 7 minutes par quai, et la moyenne baisse mécaniquement quand le cercle grandit, ce qui a embrouillé la lecture à l'oral) ; l'intervalle de la meilleure ligne de chaque arrêt (ignore les autres lignes) ; une moyenne plutôt qu'une médiane (tirée par quelques arrêts à un bus par jour, jusqu'à 300 min d'intervalle).
- **Raison :** c'est ce que regarde un voyageur : « combien de temps avant le prochain bus ». Un seul nombre en minutes, sans unité à expliquer. Le verdict ne change pas (confirmée), seule la mesure change. Le script (`scripts/these-3/01_offre_par_arret.py`) ajoute la colonne `intervalle_min` ; les passages et les lignes restent dans le CSV.
