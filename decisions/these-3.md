# Thèse 3 — Le réseau de bus de Limoges concentre son offre dans le centre-ville

> « Le réseau de bus de Limoges concentre son offre dans le centre-ville. »

Statut : traitée

## 1. Cadrage (espace, temps, critères pour trancher)

- **Espace :** la commune de Limoges uniquement (code `87085`, comme en Thèse 1 et Thèse 5). Les arrêts de S2 sont filtrés à l'intérieur du contour officiel de Limoges (S6).
- **Définition du « centre-ville » :** aucun contour officiel du centre-ville n'existe dans les données ouvertes. On retient un cercle centré sur l'Hôtel de Ville (arrêt *Mairie* de S2 : `45.827202° N, 1.260131° E`), avec un **rayon par défaut de 1 km**. Pour ne pas dépendre d'un seul rayon arbitraire, la visualisation permet de faire varier ce rayon de **0,5 km à 2,5 km** (par pas de 0,25 km).
- **Temps :** un jour de semaine scolaire ordinaire sur le réseau actuel (mardi 24 novembre 2026, version GTFS publiée le 20/11/2026, déjà identifiée dans `scripts/commun.py` pour T2 et T3).
- **Ce qu'on mesure :** pour chaque arrêt de Limoges, le nombre de bus qui s'y arrêtent entre 7 h et 19 h le jour de référence, toutes lignes confondues. Un arrêt est un poteau, d'un seul côté de la rue : l'aller et le retour sont deux arrêts, comptés chacun une fois, sans aucun regroupement (modifié par T3-006).
- **Comment on tranche :** on affiche le nombre moyen de bus par arrêt dans le cercle et hors du cercle, en faisant varier le rayon de **0,5 à 2,5 km**. Pas de seuil ni de rapport chiffré : on lit le graphique et le tableau. Si le centre a nettement plus de bus qu'ailleurs à tous les rayons, la thèse est confirmée ; si l'écart est faible ou s'inverse selon le rayon, elle est nuancée ou réfutée (modifié par T3-006).

## 2. Données retenues et justification

- **S2, GTFS du réseau TCL (version du 20/11/2026) :** horaires théoriques du réseau actuel, permettant de lire l'heure de chaque bus prévu à chaque quai le mardi 24/11/2026, donc de calculer l'intervalle entre deux bus.
- **S6, contour officiel de la commune de Limoges (`87085`) :** pour ne garder que les 613 arrêts actifs situés dans Limoges.
- On mesure l'offre de transport (fréquence des bus) et non la population ou les emplois desservis (les données IRIS/INSEE ont été écartées en D-003).

## 3. Visualisations envisagées et choix retenu

| Visualisation | Pour | Contre |
|---|---|---|
| Carte des arrêts de Limoges (points proportionnels à la fréquence) + cercle du centre-ville | Montre immédiatement où les bus sont fréquents et le vide relatif en périphérie | Ne donne pas à elle seule les intervalles exacts |
| Barres comparatives (bus par arrêt entre 7 h et 19 h : centre-ville vs hors centre-ville) | Une seule question, un seul nombre | Cache la répartition géographique fine |
| Heatmap / grille hexagonale | Lisse les arrêts proches | Cache les arrêts réels et les pôles nommés |

**Choix retenu :** la **carte des arrêts de Limoges** (contour S6 + les 613 arrêts dimensionnés par leur nombre de bus + cercle du centre-ville autour de l'Hôtel de Ville) couplée aux **deux barres du nombre de bus par arrêt** (centre vs hors centre). **Interaction :** un curseur règle le rayon du centre-ville (de 0,5 km à 2,5 km, 1 km par défaut) et met à jour en direct le cercle et les barres ; le survol d'un arrêt affiche son nom, « un bus toutes les X min », son nombre de lignes et sa distance à l'Hôtel de Ville.

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Verdict pressenti :** confirmée. Le réseau TCL est historiquement organisé en étoile autour du centre-ville (Place Winston-Churchill, Opéra, Place Jourdan, Mairie).
- **Confiance :** forte.
- **Ce qui ferait changer d'avis :** si la part des passages dans un rayon de 1 à 1,5 km était proche de sa part d'arrêts, ou si l'essentiel de l'offre était réparti dans des pôles périphériques.
- **Attention :** ce pronostic a été rédigé en connaissant déjà les premiers chiffres de l'offre par arrêt (exemple du tableau des visualisations). Il n'est donc pas fait à l'aveugle.

## 5. Choix techniques (stack, librairies, justification)

- **Préparation des données :** un script Python avec les modules standard (`csv`, `datetime`, `json`, `math`, `zipfile`) : rien à installer. Il garde les arrêts (un côté de rue chacun) situés dans le contour de Limoges (S6), compte les passages prévus le 24/11/2026 et les lignes de chaque arrêt, puis calcule la distance à vol d'oiseau jusqu'à l'arrêt *Mairie*. Le résultat tient dans un petit fichier CSV de 613 lignes, une par arrêt (`scripts/these-3/`).
- **Visualisation :** D3.js pour la carte (contour, arrêts, cercle du centre-ville, zoom) et les barres de concentration, avec le curseur de rayon, le survol et la navigation au clavier.

## 6. Après exécution : pronostic vs résultats

Nombre moyen de bus par arrêt entre 7 h et 19 h, le mardi 24/11/2026, aux 613 arrêts de Limoges (un arrêt = un côté de la rue, sans regroupement).

| Rayon autour de *Mairie* | Arrêts dans le cercle | Bus par arrêt dans le cercle | Bus par arrêt hors du cercle |
|---|---|---|---|
| 500 m | 18 | 126 | 58 |
| 750 m | 47 | 133 | 54 |
| 1 000 m | 65 | 121 | 53 |
| 1 250 m | 104 | 106 | 51 |
| 1 500 m | 135 | 97 | 50 |
| 1 750 m | 171 | 92 | 48 |
| 2 000 m | 191 | 92 | 46 |
| 2 250 m | 228 | 90 | 43 |
| 2 500 m | 267 | 87 | 39 |

1. **Le centre-ville a-t-il plus de bus ?** Oui : à 1 km, un arrêt voit passer en moyenne 121 bus entre 7 h et 19 h, contre 53 pour un arrêt hors du cercle.
2. **Le constat dépend-il du rayon ?** Non : à tous les rayons de 500 m à 2,5 km, le centre a plus de bus par arrêt.
3. **Existe-t-il des pôles fréquents hors du centre ?** Oui, mais peu nombreux : par exemple La Bastide (3,3 km), St-Lazare ou Le Cluzeau, qui restent des pôles relais.

- **Pronostic :** confirmée, confiance forte.
- **Ce qui s'est passé :** le centre a plus de bus par arrêt quel que soit le rayon. Les pôles périphériques existent mais ne changent pas la moyenne.
- **Verdict : confirmée.** À 1 km de l'Hôtel de Ville, un arrêt voit passer en moyenne 121 bus entre 7 h et 19 h, contre 53 ailleurs, et le centre reste devant à tous les rayons.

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

### T3-006 — 2026-12-16 — Critère de la thèse 3 : le nombre de bus par arrêt entre 7 h et 19 h, sans regroupement ni seuil
- **Décision :** mesurer, pour chaque arrêt (un seul côté de la rue, aller et retour comptés séparément), le nombre de bus qui s'y arrêtent entre 7 h et 19 h, toutes lignes confondues, puis en faire la moyenne dans et hors du cercle. Aucun seuil : on lit le graphique. Le script (`scripts/these-3/01_offre_par_arret.py`) compte chaque quai séparément (613 arrêts au lieu de 274 zones) et écrit la colonne `bus_7h_19h`.
- **Alternatives écartées :** « un bus toutes les X minutes » (deux médianes, difficiles à expliquer) ; le regroupement des côtés de rue en zones (additionne les deux sens et toutes les lignes) ; les passages sur 5 h – 24 h (456 passages par arrêt : exact pour une zone entière, mais ne correspond à aucun arrêt réel) ; un seuil chiffré ou un rapport « ×2 ».
- **Raison :** la définition est concrète (un poteau, des bus, une plage horaire) et la comparaison se lit directement.
- **Limite :** toutes les lignes sont confondues et les terminus comptent comme un passage ; pour une ligne précise, il y a moins de bus.
