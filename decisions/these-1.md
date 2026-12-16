# Thèse 1 — Les prix des logements baissent à Limoges

> « Les prix des logements baissent à Limoges. »

Statut : traitée

## 1. Cadrage (espace, temps, critères pour trancher)

- **Espace :** la commune de Limoges (code 87085), sans les communes voisines (Panazol, Feytiat…) : la thèse parle de Limoges, pas de Limoges Métropole.
- **Temps :** toutes les ventes de juillet 2015 à juin 2026, soit 11 ans, mois par mois (132 mois).
  - De juillet 2021 à juin 2026 : livraison DVF d'octobre 2026.
  - De juillet 2015 à juin 2021 : anciennes livraisons DVF, retirées de data.gouv.fr mais conservées par l'Internet Archive (voir T1-008). Chaque semestre vient de la livraison la plus récente qui le contient et que l'on peut encore télécharger.
  - Pas avant juillet 2015 : aucune livraison conservée ne remonte plus loin.
  - Pas après juin 2026 : les ventes sont publiées 4 à 10 mois après l'acte.
- **Ce qu'on mesure :** le prix médian au m² des logements vendus, séparément pour les maisons et pour les appartements.
  - Au m² et non le prix total, pour comparer un studio de 25 m² et une maison de 120 m².
  - Maisons et appartements séparés : une maison se vend 22 % plus cher au m² qu'un appartement (médianes de 1 928 et 1 574 €/m² de 2021 à 2026), et la part des maisons varie de 25 % à 30 % selon le semestre. Mélangés, le prix global bougerait selon la part de maisons vendues, sans que les prix changent.
- **Comment on tranche :** il n'y a pas de seuil chiffré (voir T1-006). Les consignes demandent un verdict (confirmée, réfutée ou nuancée) démontré par les visualisations : c'est la courbe qui sert d'argument. On la lit en trois questions :
  1. Les prix des 12 derniers mois sont-ils plus bas que ceux d'avant ?
  2. Cette baisse est-elle plus grande que la marge d'incertitude de la médiane (les bandes de la courbe se séparent-elles) ?
  3. Que montre la période longue : la baisse efface-t-elle la hausse d'avant ou seulement une partie ?
- **Inflation :** les prix sont corrigés de l'inflation et exprimés en euros de juin 2026, avec l'indice des prix à la consommation de l'INSEE (S5, voir T1-009). Les prix à la consommation ont augmenté de 22 % de juillet 2015 à juin 2026 : sans correction, une partie de la hausse des logements ne serait que la hausse générale des prix.

## 2. Données retenues et justification

- **S1, DVF** (voir [SOURCES.md](../SOURCES.md)) : c'est la seule source qui donne toutes les ventes avec leur prix et leur surface à l'échelle de Limoges. Les indices des notaires et de l'INSEE ne donnent ni le détail par vente ni de chiffre pour Limoges seule.
- **S5, indice des prix à la consommation de l'INSEE** (voir [SOURCES.md](../SOURCES.md)) : un indice par mois, pour corriger l'inflation. Chaque prix au m² est multiplié par l'indice de juin 2026, puis divisé par l'indice du mois de la vente.
- **Nettoyage (D-006), livraison d'octobre 2026 :** 34 599 lignes, soit 13 455 actes (un acte occupe une ligne par bien : un appartement et sa cave font 2 lignes). On écarte :

| Actes écartés | Nombre | Raison |
|---|---|---|
| Pas une vente ordinaire : 529 ventes sur plan (VEFA), 58 échanges, 41 adjudications, 41 terrains à bâtir, 6 expropriations | 675 | Neuf vendu sur plan ou prix qui ne vient pas d'un marché ordinaire |
| Avec un local commercial ou industriel, dont 134 qui contiennent aussi un seul logement | 1 184 | Le prix inclut le local, dont la surface n'est pas comptée |
| Sans maison ni appartement (terrains, garages, parkings) | 1 239 | Pas de logement |
| Avec plusieurs logements, dont 162 maisons qui apparaissent sur plusieurs lignes | 780 | Un seul prix pour plusieurs logements |
| Sans prix ou sans surface | 2 | Pas de prix au m² |

- Il reste **9 575 ventes** de juillet 2021 à juin 2026. Les autres variantes donnent la même tendance : de 2021-S2 à 2026-S1, la médiane passe de 1 714 à 1 545 €/m² (−9,9 %), contre −10,1 % en gardant les 134 ventes avec commerce et −10,2 % en récupérant les 162 maisons sur plusieurs lignes (−10,4 % avec les deux).
- **Anciennes livraisons :** même nettoyage, **11 289 ventes** de juillet 2015 à juin 2021. Au total, **20 864 ventes** sur 11 ans.
- **Nombre de ventes par mois :** en moyenne 111 appartements (de 46 à 173) et 47 maisons (de 18 à 77). La médiane d'un seul mois repose donc sur peu de ventes, surtout pour les maisons, et saute d'un mois à l'autre (par exemple 1 747 €/m² en février 2024 puis 2 156 €/m² en juillet 2024, en euros de juin 2026). C'est pourquoi la courbe montre la médiane des 12 derniers mois, qui repose sur 450 à 710 maisons et 1 020 à 1 620 appartements.
- **Médiane et non moyenne :** sur 11 ans, 54 ventes sont sous 100 €/m² (jusqu'à 0,01 €/m²) et 33 au-dessus de 5 000 €/m², en euros de juin 2026. La moyenne en dépend, la médiane très peu : elle est le prix du logement « du milieu ». Aucun filtre sur les prix n'est donc nécessaire. La moyenne sur 12 mois donne la même tendance (maisons −21,5 % depuis le pic, appartements −17,3 %), un peu plus haut.
- **Marge d'incertitude :** pour chaque point de la médiane sur 12 mois, on tire 1 000 fois au hasard, avec remise, autant de ventes qu'il y en a, et on garde 95 % des médianes obtenues. La bande montre de combien la médiane pourrait bouger par simple hasard des ventes.
- **Limites assumées :** rien sur l'état, l'étage ou l'étiquette énergie des biens ; on mesure le marché des ventes ordinaires d'un seul logement (sans VEFA ni ventes groupées) ; les livraisons de 2015 à 2021 sont des copies de l'Internet Archive, pas les fichiers servis aujourd'hui par data.gouv.fr.

## 3. Visualisations envisagées et choix retenu

| Visualisation | Pour | Contre |
|---|---|---|
| Courbe du prix médian au m² par semestre | Simple, chaque point repose sur beaucoup de ventes | 22 points sur 11 ans : trop peu pour voir quand la tendance change |
| Médiane de chaque mois seule | Le plus de détail | Les points sautent de ±10 % d'un mois à l'autre pour les maisons : le bruit cache la tendance |
| Médiane des 12 derniers mois, recalculée chaque mois, avec une bande d'incertitude | Un point par mois, courbe lisible, pas d'effet des saisons, la bande montre si une baisse dépasse le hasard | Le point d'un mois résume les 12 mois précédents : un changement apparaît progressivement |
| Barres du prix par année | Simple | Ne montre pas le moment du retournement |
| Carte des prix par quartier | Montre où sont les prix | Ne montre pas l'évolution dans le temps, qui est la question |

**Choix retenu :** la médiane des 12 derniers mois, mois par mois, en euros de juin 2026, de juillet 2015 à juin 2026, une ligne pour les maisons et une pour les appartements, toujours affichées ensemble, avec la bande d'incertitude à 95 %. La légende indique que les ventes d'avant juillet 2021 viennent des anciennes livraisons. L'axe des prix part de 0, pour ne pas grossir une petite variation. Interaction : suivre un récit en quatre étapes, survoler un mois (à la souris ou au clavier) pour lire sa médiane et sa marge d'incertitude, et fixer un mois de référence pour lire l'écart en % (voir T1-010 et T1-011).

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

- **Verdict pressenti :** nuancée. On s'attend à une hausse jusqu'en 2022, quand les crédits étaient bon marché, puis à une baisse avec la hausse des taux d'intérêt, sans revenir aux prix d'avant 2020.
- **Confiance :** moyenne. On connaît la tendance nationale, pas celle de Limoges.
- **Ce qui ferait changer d'avis :** des prix des 12 derniers mois revenus au niveau d'avant 2020 ou plus bas, avec des bandes séparées (thèse confirmée sans réserve) ; des prix des 12 derniers mois dans la bande de leur plus haut niveau (thèse réfutée).

## 5. Choix techniques (stack, librairies, justification)

- **Préparation des données :** scripts Python avec les modules standard (`csv`, `statistics`, `random`, `xml`) : rien à installer, et le calcul se limite à filtrer les ventes, corriger l'inflation, calculer des médianes et tirer des ventes au hasard pour la marge. Les scripts de la thèse sont dans `scripts/these-1/`.
- **Visualisation :** D3.js, pour construire la courbe sur mesure, la bande d'incertitude, le survol et le choix maisons / appartements.

## 6. Après exécution : pronostic vs résultats

Médiane des 12 derniers mois, en euros de juin 2026 (`data/processed/these-1-prix-mensuels.csv`).

| | Juin 2016 | Juin 2019 | Plus haut niveau | Juin 2025 | Juin 2026 |
|---|---|---|---|---|---|
| Maisons | 1 867 € | 1 920 € | 2 334 € (novembre 2022) | 1 920 € | 1 823 € |
| Appartements | 1 455 € | 1 455 € | 1 847 € (juillet 2022) | 1 532 € | 1 506 € |

1. **Les 12 derniers mois sont-ils plus bas que ceux d'avant ?** Maisons : oui, −5 %, et les bandes de juin 2025 et de juin 2026 sont séparées. Appartements : −2 %, les bandes se chevauchent : le prix est stable depuis fin 2024 (1 550 € en décembre 2024).
2. **La baisse dépasse-t-elle la marge d'incertitude ?** Depuis le plus haut niveau de 2022, oui pour les deux : −22 % pour les maisons, −18 % pour les appartements, bandes séparées.
3. **La baisse efface-t-elle la hausse d'avant ?** Presque entièrement : de juin 2016 au plus haut niveau, les maisons avaient pris 25 % et les appartements 27 %. En juin 2026, les maisons sont 2 % sous juin 2016 et les appartements 3 % au-dessus ; dans les deux cas, les bandes de juin 2016 et de juin 2026 se chevauchent.

- **Pronostic :** nuancée, confiance moyenne. Hausse jusqu'en 2022 puis baisse, sans revenir aux prix d'avant 2020.
- **Ce qui s'est passé :** la hausse jusqu'en 2022 et la baisse ensuite sont confirmées. L'écart avec le pronostic : les prix reviennent au niveau d'avant 2020, ce que nous n'attendions pas. Les maisons passent même sous juin 2019 (bandes séparées), le cas « confirmée sans réserve » de la partie 4 ; les appartements restent au niveau de juin 2019 (bandes qui se chevauchent) et ne baissent plus depuis fin 2024.
- **Verdict : nuancée** (voir T1-012). Les prix des logements ont nettement baissé à Limoges depuis 2022 : −22 % pour les maisons, −18 % pour les appartements. Mais prise dans son ensemble, la courbe se stabilise : la baisse efface la hausse de 2016 à 2022, et en juin 2026 les prix sont revenus au niveau de juin 2016 (bandes qui se chevauchent). Les prix ne baissent pas sur la durée : ils retombent après une flambée.

## Entrées

### T1-001 — 2026-12-08 15:10 — Cadrage de la thèse
- **Décision :** mesurer le prix médian au m² par semestre, de juillet 2021 à juin 2026, séparément pour les maisons et les appartements, et trancher en comparant les 12 derniers mois aux 12 mois d'avant.
- **Alternatives écartées :** le prix moyen (trop sensible aux ventes extrêmes) ; maisons et appartements mélangés (leur part change d'un semestre à l'autre) ; des prix corrigés de l'inflation (il faudrait une source en plus, et la thèse parle des prix tels qu'ils sont affichés).
- **Raison :** c'est la mesure la plus simple qui reste juste malgré le mélange des types de logement, sur toute la période que le DVF couvre.

### T1-002 — 2026-12-10 09:42 — Précision des seuils de verdict
- **Décision :** appliquer explicitement le seuil de 2 % aux trois cas du verdict (confirmée, nuancée, réfutée) pour éviter tout chevauchement si une variation se situe entre 0 % et -2 %.
- **Alternatives écartées :** laisser le critère « confirmée » sans seuil alors que « réfutée » comporte un seuil de 2 %.
- **Raison :** les trois issues doivent former une partition sans ambiguïté avant l'exécution.

### T1-003 — 2026-12-10 10:45 — Écart au pic chiffré
- **Décision :** « en dessous du pic » veut dire au moins 2 % sous le prix médian le plus haut de la période.
- **Alternatives écartées :** « nettement en dessous du pic », sans chiffre (un recul de 1 % ne donnait ni « nuancée » ni « réfutée »).
- **Raison :** le même seuil de 2 % sert partout, et chaque résultat mène à un seul verdict.

### T1-004 — 2026-12-10 11:25 — Verdict sans cas oublié
- **Décision :** « réfutée » couvre tous les cas qui ne sont ni « confirmée » ni « nuancée », et le pic est le prix médian semestriel le plus haut de chaque type, comparé au prix médian des 12 derniers mois.
- **Alternatives écartées :** garder les critères de T1-003 (un type stable et l'autre en hausse ne menait à aucun verdict) ; un pic calculé sur 12 mois glissants (plus long à expliquer).
- **Raison :** chaque résultat possible mène à un seul verdict, et le pic se lit directement sur la courbe par semestre.

### T1-005 — 2026-12-11 09:45 — Seuil de 3 %
- **Décision :** le seuil passe de 2 % à 3 %, pour la baisse sur un an et pour l'écart au pic.
- **Alternatives écartées :** 2 % (avec environ 500 maisons vendues par an, la médiane annuelle des maisons peut bouger de 2 à 3 % par simple hasard) ; 5 % ou 10 % (on raterait une baisse réelle de 3 à 4 % en un an, déjà importante pour l'immobilier).
- **Raison :** 3 % correspond à ce que le hasard peut faire bouger la médiane annuelle des maisons (de 2,3 à 3,1 % selon l'année), tout en captant une vraie baisse : environ 50 €/m² sur une médiane de 1 667 €/m².

### T1-006 — 2026-12-11 15:30 — Abandon du seuil et de la règle de verdict
- **Décision :** retirer le seuil de 3 % et la règle automatique de T1-002 à T1-005. Le verdict (confirmée, réfutée ou nuancée) est argumenté à partir de la courbe : sens et ampleur de la baisse, bandes d'incertitude séparées ou non, comparaison avec la période d'avant.
- **Alternatives écartées :** garder le seuil de 3 % (un chiffre fixé à l'avance décide à la place du graphique, et un résultat à 2,9 % ou 3,1 % changerait le verdict sans rien changer à la réalité) ; un autre seuil (même défaut).
- **Raison :** les consignes demandent un récit de données où chaque visualisation est une pièce à conviction et où le verdict est justifié ; elles n'exigent aucun seuil. La bande d'incertitude remplace le seuil : elle montre directement si un écart dépasse ce que le hasard peut produire.

### T1-007 — 2026-12-11 15:35 — Courbe mois par mois et médiane sur 12 mois
- **Décision :** passer de la courbe par semestre à une courbe mensuelle : médiane des 12 derniers mois recalculée chaque mois, avec une bande d'incertitude à 95 %.
- **Alternatives écartées :** garder les semestres (trop peu de points pour voir quand les prix se retournent) ; la médiane de chaque mois seule (47 maisons par mois en moyenne, le bruit cache la tendance) ; une médiane sur 6 mois (deux fois moins de ventes, et toutes les saisons n'y sont pas) ; la moyenne sur 12 mois (même tendance, mais tirée par les ventes extrêmes).
- **Raison :** 12 mois contiennent toutes les saisons et assez de ventes (au moins 450 maisons) pour une médiane stable, et un point par mois montre précisément le moment où la tendance change.

### T1-008 — 2026-12-11 15:40 — Période étendue à juillet 2015 grâce aux anciennes livraisons
- **Décision :** compléter la livraison d'octobre 2026 avec les anciennes livraisons DVF de la DGFiP, pour couvrir juillet 2015 à juin 2021. Chaque semestre vient de la livraison la plus récente qui le contient et dont l'Internet Archive conserve une copie. Les ventes sont regroupées comme dans la livraison d'Etalab (lignes qui se suivent avec la même date, la même nature et le même prix) puis nettoyées comme en D-006.
- **Alternatives écartées :** rester sur 5 ans (on ne voit que la baisse, pas la hausse qui la précède : c'est le piège de la « période choisie avec soin » cité par les consignes) ; mélanger plusieurs livraisons pour une même période (une vente pourrait être comptée deux fois, les identifiants changent d'une livraison à l'autre) ; les indices des notaires (pas de détail par vente, pas de chiffre pour Limoges seule).
- **Raison :** vérifié sur les périodes que deux livraisons ont en commun : 2022 donne les mêmes 2 185 ventes et les mêmes médianes dans les livraisons d'avril et d'octobre 2026, comme 2021-S2, 2020-S2 et 2019-S2 d'une livraison à l'autre. Notre regroupement des lignes retrouve exactement les ventes retenues avec l'identifiant d'Etalab sur 2022. La courbe ne fait pas de saut en juillet 2021, au changement de livraison.

### T1-009 — 2026-12-11 18:50 — Prix corrigés de l'inflation
- **Décision :** exprimer tous les prix en euros de juin 2026, avec l'indice des prix à la consommation de l'INSEE (S5), et ne montrer que cette courbe.
- **Alternatives écartées :** garder les euros courants, comme en T1-001 (sur 11 ans, les prix à la consommation ont augmenté de 22 % : la hausse de 2016 à 2022 paraît plus forte qu'elle ne l'est, et la baisse depuis 2022 plus faible) ; montrer les deux courbes avec un bouton pour passer de l'une à l'autre (deux lectures du même graphique, moins lisible) ; corriger avec l'indice du coût de la construction (il suit le prix de construire, pas la valeur de l'euro).
- **Raison :** sur 11 ans, comparer des euros de 2016 et de 2026 n'a de sens qu'une fois l'inflation retirée. Corrigés, les prix baissent de 22 % pour les maisons et de 18 % pour les appartements depuis leur plus haut niveau de 2022, contre 15 % et 12 % en euros courants. Ils reviennent au niveau de 2016 : les bandes de juin 2016 et de juin 2026 se chevauchent.

### T1-010 — 2026-12-14 14:20 — Récit guidé et interactions de la courbe sur le site
- **Décision :** la courbe se lit d'abord comme un récit en quatre étapes : 2016-2019 (prix stables), 2020-2022 (hausse), depuis 2022 (baisse depuis le plus haut niveau), la dernière année (juin 2025 / juin 2026). Chaque étape surligne sa période, fixe un mois de référence et affiche l'écart en % et si les bandes d'incertitude se chevauchent. Le lecteur peut ensuite explorer seul : choix maisons / appartements / les deux, survol à la souris ou au clavier (flèches), clic ou touche Entrée pour fixer sa propre référence. Un tableau de toutes les valeurs sert d'alternative textuelle.
- **Alternatives écartées :** le survol seul (le lecteur doit calculer l'écart et comparer les bandes de tête) ; un curseur pour choisir la période affichée (permet de montrer une période qui arrange la thèse, piège cité par les consignes) ; un bouton pour revenir aux euros courants (écarté en T1-009).
- **Raison :** les trois questions du cadrage (partie 1) se lisent directement sur la courbe, dans l'ordre du récit : hausse puis baisse, bandes séparées ou non, baisse sur les 12 derniers mois.

### T1-011 — 2026-12-14 15:45 — Courbe simplifiée sur le site
- **Décision :** retirer le choix maisons / appartements / les deux : les deux courbes restent toujours affichées. Retirer la ligne verticale de juillet 2021 et écrire dans la légende que les ventes d'avant juillet 2021 viennent des anciennes livraisons (modifie T1-010 et la partie 3).
- **Alternatives écartées :** garder le choix (masquer une courbe ne prouve rien de plus, et le verdict compare justement les deux types) ; garder la ligne verticale (une marque de plus sur la courbe, alors qu'aucun saut n'apparaît en juillet 2021, voir T1-008).
- **Raison :** les consignes demandent une interaction qui sert la démonstration, pas une interaction décorative. Le récit en quatre étapes, le survol et le mois de référence suffisent à répondre aux trois questions du cadrage.

### T1-012 — 2026-12-16 08:25 — Verdict fondé sur la courbe entière
- **Décision :** justifier le verdict « nuancée » par la courbe prise dans son ensemble : les prix baissent entre 2022 et 2026, mais cette baisse ramène les prix au niveau de 2016, donc sur les 11 ans ils se stabilisent. Le verdict reste « nuancée » ; seule sa justification change (partie 6, page de la thèse 1, accueil et bilan de prédiction).
- **Alternatives écartées :** garder « seules les maisons baissent encore » (la stabilité des appartements depuis fin 2024 est un détail de la dernière année : elle ne dit pas pourquoi la thèse est nuancée, et les maisons sont elles aussi revenues au niveau de 2016).
- **Raison :** c'est la réponse à la question 3 du cadrage (la baisse efface-t-elle la hausse d'avant ?) qui nuance la thèse : la baisse est réelle depuis 2022, mais elle ne fait qu'annuler la flambée de 2020-2022.

### T1-013 — 2026-12-16 — Case « Corriger l'inflation » sur la courbe
- **Décision :** ajouter au-dessus de la courbe une case « Corriger l'inflation », cochée par défaut. Décochée, la courbe, la marge d'incertitude, l'infobulle et le tableau passent en euros courants, et un encadré rappelle que la hausse paraît alors plus forte et la baisse plus faible. Le script `05_courbe_mensuelle.py` calcule aussi la médiane et la marge en euros courants (colonnes `*_courants`), avec des tirages à part : les colonnes corrigées ne changent pas. Revient sur l'alternative écartée en T1-009 et T1-010.
- **Alternatives écartées :** garder la seule courbe corrigée (le lecteur doit nous croire sur l'effet de la correction) ; diviser les médianes corrigées par l'indice dans le navigateur (la médiane de 12 mois de prix corrigés n'est pas la médiane des prix d'origine, et la marge ne se convertit pas ainsi).
- **Raison :** l'objection « et sans corriger l'inflation ? » se vérifie sur la courbe même. La case reste cochée au départ : le verdict et les chiffres du récit sont en euros de juin 2026.
