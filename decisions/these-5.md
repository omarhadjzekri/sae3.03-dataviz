# Thèse 5 — L'offre de bus à Limoges baisse fortement pendant les vacances scolaires

> « L'offre de bus à Limoges baisse fortement pendant les vacances scolaires. »

Statut : traitée

## 1. Cadrage (espace, temps, critères pour trancher)

- **Espace :** la commune de Limoges uniquement (code 87085, comme en Thèse 1). Les fichiers GTFS (S2) ne contiennent pas la commune des arrêts, seulement leurs coordonnées GPS : on filtre donc les arrêts situés à l'intérieur du contour officiel de la commune de Limoges (S6). Aucun arrêt des communes voisines n'est compté.
- **Temps :** du 01/09/2025 au 31/08/2026, soit l'année scolaire 2025-2026 avec toutes ses vacances. La période commence juste après la restructuration du réseau de septembre 2025, donc tout se passe sur le même réseau ; seuls changements : la fin des lignes 14, 21 et 22 en octobre 2025 et l'ajout de la ligne AERO en mars 2026 (voir [SOURCES.md](../SOURCES.md), fiches S2 et S4).
- **Ce qu'on mesure :** le nombre de passages de bus aux arrêts situés dans la commune de Limoges, prévus chaque jour. Comme une ligne urbaine peut traverser plusieurs communes, compter uniquement les passages aux arrêts de Limoges garantit de ne mesurer que l'offre à Limoges.
- **Jours comparés :** uniquement les jours de semaine ordinaires (lundi à vendredi) entre la période scolaire et les 5 grandes périodes de vacances (Toussaint, Noël, hiver, printemps, été). Pour garder une comparaison simple et sans biais, on exclut entièrement :
  - les week-ends (horaires propres toute l'année) ;
  - les jours fériés en semaine (repérés dans S2 par une offre réduite de type dimanche ou nulle le 1er mai) ;
  - les deux jours isolés où calendrier scolaire et horaires TCL ne coïncident pas ou ne forment pas de vraies vacances : le vendredi du pont de l'Ascension (15/05/2026) et le lundi de pré-rentrée (31/08/2026).
- **Comment on tranche :** il n'y a pas de seuil chiffré (comme en Thèse 1, décision T1-006). Les consignes demandent un verdict (confirmée, réfutée ou nuancée) argumenté par les visualisations : ce sont la courbe et les barres par période qui servent d'argument, selon l'ampleur de la baisse observée en été et pendant les petites vacances.

## 2. Données retenues et justification

- **S2, GTFS du réseau TCL, versions archivées** : les horaires prévus pour chaque jour de la période. Pour chaque jour, on prend la dernière version publiée avant ce jour. Les 13 versions publiées entre le 27/08/2025 et le 17/08/2026 couvrent tous les jours, sans trou.
- **S3, calendrier scolaire** : pour classer chaque jour en vacances ou en période scolaire (zone A, académie de Limoges).
- **S4, rapports de l'exploitant** : pour dater la restructuration de septembre 2025 et vérifier que la période est stable.
- **S6, contour officiel de la commune de Limoges (87085)** : pour ne garder que les arrêts de S2 situés dans Limoges.
- On mesure l'offre (les passages de bus) et pas la fréquentation : c'est ce que dit la thèse, et il n'existe aucun chiffre de fréquentation par mois ou par période de vacances (S4).

## 3. Visualisations envisagées et choix retenu

| Visualisation | Pour | Contre |
|---|---|---|
| Courbe du nombre de passages par jour dans Limoges sur l'année, vacances surlignées | Montre toute l'année d'un coup, les baisses se voient | Les week-ends et jours fériés font des creux qui brouillent la lecture |
| Barres : moyenne des passages par jour de semaine ordinaire, période scolaire contre chaque grande vacance | Donne un chiffre précis par période, tranche directement | Cache les variations à l'intérieur d'une période |
| Calendrier (une case par jour, couleur selon le nombre de passages) | Se lit comme un agenda | Difficile de comparer des valeurs précises par la couleur |

**Choix retenu :** la courbe jour par jour, limitée par défaut aux jours de semaine ordinaires (hors jours exclus), avec les 5 grandes vacances surlignées, et les barres par période juste en dessous pour donner les moyennes. L'axe des passages part de 0. Interaction : afficher ou masquer les jours exclus (week-ends, jours fériés, 15/05/2026 et 31/08/2026) sur la courbe, et survoler un jour pour voir sa date et son nombre de passages.

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Verdict pressenti :** nuancée. Les réseaux urbains réduisent en général leur offre pendant les vacances, surtout en été, quand les lignes scolaires ne circulent plus. Pendant les petites vacances, la baisse devrait être plus faible.
- **Confiance :** forte pour la baisse en été, moyenne pour les petites vacances.
- **Ce qui ferait changer d'avis :** une baisse nette et marquée pendant toutes les périodes de vacances (thèse confirmée), ou une offre presque au même niveau toute l'année (thèse réfutée).
- **Attention :** en vérifiant que les archives couvraient bien la période (SOURCES.md), on a déjà compté les courses jour par jour sur le réseau complet. Ce pronostic n'est donc pas fait à l'aveugle.

## 5. Choix techniques (stack, librairies, justification)

- **Préparation des données :** script Python avec les modules standard (`csv`, `datetime`, `io`, `json`, `zipfile`). Il filtre d'abord les arrêts situés dans le contour de Limoges (S6), puis pour chaque jour il lit le calendrier de la bonne version du GTFS, compte les passages à ces arrêts et ajoute le type de jour (période scolaire, grande vacance ou jour exclu). Le résultat tient dans un petit fichier CSV de 365 lignes, une par jour.
- **Visualisation :** D3.js pour la courbe et les barres, avec l'interaction sur les jours affichés et le survol.

## 6. Après exécution : pronostic vs résultats

Passages de bus prévus par jour aux arrêts situés dans Limoges, jours de semaine ordinaires (`data/processed/these-5-passages-quotidiens.csv`).

| Période | Jours comptés | Moyenne (passages/j) | Écart vs période scolaire |
|---|---|---|---|
| Période scolaire | 174 | 43 535 | — |
| Toussaint | 10 | 36 302 | −16,6 % |
| Noël | 8 | 36 379 | −16,4 % |
| Hiver | 10 | 36 379 | −16,4 % |
| Printemps | 9 | 36 379 | −16,4 % |
| Été | 39 | 30 815 | −29,2 % |

1. **L'offre baisse-t-elle pendant toutes les vacances ?** Oui : il n'y a aucune vacance au niveau de la période scolaire. En semaine ordinaire, la période scolaire tourne autour de 43 535 passages par jour (de 41 606 à 43 872), contre 36 302 à 36 379 aux petites vacances et 30 815 en été.
2. **La baisse est-elle la même partout ?** Non : elle se fait en deux paliers nets. Les quatre petites vacances sont quasi identiques (−16,4 % à −16,6 %), tandis que l'été creuse beaucoup plus (−29,2 %, soit près d'un tiers de passages en moins).
3. **Et les jours exclus (115 jours) ?** 104 week-ends (8 206 à 31 527 passages), 9 jours fériés en semaine (0 le 1er mai, jusqu'à 8 212), le pont de l'Ascension le 15 mai (36 565, niveau petites vacances) et la pré-rentrée du 31 août (43 852, niveau scolaire).

- **Pronostic :** nuancée, confiance forte pour l'été et moyenne pour les petites vacances. Baisse marquée en été, plus modérée aux petites vacances.
- **Ce qui s'est passé :** les chiffres suivent bien deux paliers (−29,2 % en été et −16,4 % à −16,6 % aux petites vacances), mais comme l'offre baisse nettement dans chaque période de vacances sans exception, la thèse est confirmée.
- **Verdict : confirmée.** L'offre de bus à Limoges baisse dans toutes les périodes de vacances scolaires (autour de −16 % aux petites vacances et −29 % en été). Même si la baisse est plus marquée en été, elle reste nette pendant toute la durée des vacances.

## Entrées

### T5-001 — 2026-12-08 15:10 — Cadrage de la thèse
- **Décision :** comparer le nombre moyen de courses par jour de semaine pendant chaque période de vacances à celui de la période scolaire, du 01/09/2025 au 06/09/2026 ; « fortement » veut dire une baisse d'au moins 25 %.
- **Alternatives écartées :** compter tous les jours, week-ends compris (leurs horaires sont différents toute l'année) ; une période à cheval sur la restructuration de septembre 2025 (on comparerait deux réseaux différents) ; mesurer la fréquentation (aucun chiffre par période de vacances n'existe).
- **Raison :** une année scolaire complète contient toutes les vacances une fois, sur un réseau stable, et les jours de semaine sont les seuls comparables entre période scolaire et vacances.

### T5-002 — 2026-12-09 15:24 — Modification du plan : fin de la période au 31/08/2026
- **Décision :** arrêter la période au 31/08/2026 au lieu du 06/09/2026 (remplace la fin de période de T5-001).
- **Alternatives écartées :** garder le 06/09/2026 (les jours du 01 au 06/09/2026 sont déjà la rentrée 2026-2027, et ils dépendent de la version du 02/09/2026, qui n'a pas de fichier `calendar_dates` pour les exceptions).
- **Raison :** la période correspond exactement à l'année scolaire 2025-2026, et elle n'utilise que des versions complètes du GTFS (13 versions, du 27/08/2025 au 17/08/2026).

### T5-003 — 2026-12-10 09:42 — Précision des critères de verdict, du pont de l'Ascension et du 31/08/2026
- **Décision :** couvrir tous les cas possibles dans les critères de verdict (notamment les baisses entre 10 % et 24 % ou limitées à certaines périodes), exclure le vendredi du pont de l'Ascension (15/05/2026) de la moyenne scolaire pour le traiter à part, et signaler la reprise anticipée des horaires scolaires TCL dès le lundi 31/08/2026.
- **Alternatives écartées :** laisser le pont de l'Ascension dans la période scolaire (cela tirerait sa moyenne vers le bas) ; laisser un trou entre 10 % et 25 % dans les critères de verdict.
- **Raison :** aligner exactement T5 sur le calendrier S3 et garantir que les trois verdicts possibles couvrent tous les résultats observables.

### T5-004 — 2026-12-10 11:25 — Lundi 31/08/2026 et jours fériés
- **Décision :** exclure le lundi 31/08/2026 des moyennes et le traiter à part, comme le vendredi 15/05/2026 (remplace le classement en vacances d'été de T5-003). Un jour de semaine est férié quand il a l'offre d'un dimanche dans S2.
- **Alternatives écartées :** garder le 31/08/2026 dans les vacances d'été (il a l'offre d'un jour d'école, ce qui ferait monter la moyenne de l'été) ; le classer en période scolaire (S3 le place dans les vacances) ; ajouter une liste officielle des jours fériés (écartée en D-003).
- **Raison :** les deux jours où S3 et les horaires TCL ne disent pas la même chose sont traités de la même façon, et les jours fériés se repèrent sans source en plus.

### T5-005 — 2026-12-14 08:31 — Abandon des seuils chiffrés et simplification des exclusions
- **Décision :** retirer les seuils de 10 % et 25 % et la règle automatique de T5-001 et T5-003 (le verdict est argumenté à partir des graphiques, comme en T1-006) ; exclure entièrement les jours fériés en semaine (offre de type dimanche ou nulle le 1er mai), le 15/05/2026 et le 31/08/2026 des moyennes et de la courbe par défaut (sans les traiter à part) ; garder l'ensemble du réseau TCL de S2 en justifiant l'impossibilité d'isoler la commune seule sans nouvelle source.
- **Alternatives écartées :** garder des seuils arbitraires de 10 % et 25 % (même défaut qu'en T1-006 : un chiffre fixé à l'avance décide à la place de l'analyse visuelle) ; ajouter un contour GeoJSON externe pour filtrer la commune de Limoges dans S2 (alourdit le projet avec une source supplémentaire pour des lignes qui traversent l'agglomération) ; analyser à part deux jours isolés (15/05 et 31/08).
- **Raison :** se concentrer sur une comparaison simple et lisible des jours ouvrés ordinaires entre période scolaire et les 5 grandes périodes de vacances, sans seuils artificiels ni source en plus.

### T5-006 — 2026-12-14 08:57 — Périmètre limité à la commune de Limoges (S6) et corrections de cohérence
- **Décision :** restreindre la mesure à la commune de Limoges uniquement (code 87085, grâce au contour officiel S6) et compter les passages de bus aux arrêts situés dans Limoges plutôt que les courses sur toute l'agglomération (remplace le périmètre et la métrique de T5-001 et T5-005). Préciser que l'interaction de la courbe affiche ou masque l'ensemble des jours exclus (week-ends, jours fériés, 15/05/2026 et 31/08/2026), et que le 15/05/2026 concorde bien entre S3 et les horaires TCL mais reste exclu en tant que pont isolé d'un jour (contrairement à la formulation de T5-004).
- **Alternatives écartées :** garder tout le réseau de Limoges Métropole comme en T5-005 (en contradiction avec la Thèse 1 qui exclut les communes voisines) ; filtrer les courses qui touchent au moins un arrêt dans Limoges (99,96 % des courses du réseau passent par Limoges, ce qui reviendrait presque au réseau entier sans vraiment isoler la commune).
- **Raison :** être strictement cohérent avec l'intitulé de la thèse (« à Limoges ») et avec la Thèse 1, tout en gardant un calcul simple en Python standard et facile à défendre.
