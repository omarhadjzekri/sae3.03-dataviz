# Thèse 2 — À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher

> « À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher. »

Statut : en cours

## 1. Cadrage (espace, temps, critères pour trancher)

- **Espace :** les ventes de la commune de Limoges (code `87085`), comme en thèses 1, 3 et 5. Pour trouver l'arrêt le plus proche d'une vente, on garde en revanche tous les arrêts du réseau, même hors de Limoges : une vente près de la limite de la commune peut avoir son arrêt le plus proche à Panazol ou à Isle.
- **Temps :** les ventes du 01/10/2024 au 30/06/2026 (voir la fiche S2 de [SOURCES.md](../SOURCES.md)). Avant, le réseau a été restructuré deux fois ; après, les ventes ne sont pas encore publiées.
- **Réseau pris pour chaque vente :** celui en service à la date de la vente (T2-001).
  - Vente du 01/10/2024 au 31/08/2025 : réseau du mardi 15/10/2024 (GTFS du 14/10/2024).
  - Vente du 01/09/2025 au 30/06/2026 : réseau du mardi 18/11/2025 (GTFS du 10/10/2025), après la restructuration de septembre 2025 et la fin des lignes 14, 21 et 22 le 10/10/2025.
- **Ce qu'on mesure pour chaque vente :**
  - le prix au m², en euros de juin 2026 (correction de l'inflation comme en thèse 1) ;
  - l'arrêt le plus proche à vol d'oiseau (un arrêt = un poteau, un côté de la rue, comme en thèse 3) et sa distance ;
  - le nombre de bus qui s'arrêtent à cet arrêt entre 7 h et 19 h, toutes lignes confondues (méthode de la thèse 3) ;
  - la distance à l'Hôtel de Ville (arrêt *Mairie*), pour séparer l'effet du bus de l'effet du centre.
- **Maisons et appartements séparés**, comme en thèse 1 : une maison se vend plus cher au m² et n'est pas située aux mêmes endroits.
- **Aucun seuil** (T2-002) : ni « ligne fréquente » définie par un nombre de bus par heure, ni « proche » défini par une distance fixe. On utilise des mesures continues et, quand il faut des groupes, des groupes de même effectif (moitiés, tiers).
- **Comment on tranche :** dans chaque tiers de distance à l'Hôtel de Ville (même nombre de ventes par tiers), on compare le prix médian au m² de la moitié des ventes dont l'arrêt le plus proche a le plus de bus à celui de l'autre moitié, avec la marge d'incertitude à 95 % de chaque médiane (rééchantillonnage, comme en thèse 1). Maisons et appartements séparément.
  - **Confirmée** si, dans les trois tiers, la moitié la mieux desservie est plus chère et que les marges ne se chevauchent pas.
  - **Réfutée** si les médianes sont proches (marges qui se chevauchent) ou si la moitié la mieux desservie est moins chère, dans les trois tiers.
  - **Nuancée** dans les autres cas (seulement dans certains tiers, seulement pour les maisons ou les appartements).
  - Comparer sans tenir compte de la distance au centre ne suffit pas : les arrêts avec le plus de bus sont surtout au centre (thèse 3), où les prix sont déjà différents.

## 2. Données retenues et justification

- **S1, DVF** : prix, surface, type et coordonnées de chaque vente. Même nettoyage que la thèse 1 (D-006) : 3 251 ventes du 01/10/2024 au 30/06/2026, dont 5 sans coordonnées, écartées.
- **S2, GTFS du réseau TCL** : position de chaque arrêt et heure de chaque bus, pour les deux réseaux de la période.
- **S5, indice des prix de l'INSEE** : pour exprimer les prix en euros de juin 2026.
- **S6, contour de Limoges** : seulement pour la carte (contour, arrêts dans Limoges). Les ventes de DVF sont déjà filtrées sur la commune `87085`.

## 3. Visualisations envisagées et choix retenu

Pistes testées en maquette (prix simulés, pour ne pas voir le résultat avant le pronostic) :

| Visualisation | Pour | Contre |
|---|---|---|
| Nuage des ventes : prix au m² selon le nombre de bus à l'arrêt le plus proche | Montre chaque vente | Illisible : on ne voit pas ce qu'on doit regarder |
| Carte des ventes et des arrêts superposés | Montre où sont les ventes et les bus | Deux types de cercles superposés, difficile à lire |
| Deux cartes côte à côte (prix, bus) | Une carte par question | Il faut combiner les deux cartes de tête |
| Carte des tronçons de bus et des ventes (à la manière de John Snow) | Montre les lignes, pas seulement les arrêts | Ne sépare pas l'effet du centre |
| Prix selon la distance au centre, une courbe par moitié de desserte | Sépare l'effet du centre | Deux courbes à suivre |
| Nuage des arrêts nommés (bus, prix médian autour) | Lieux connus des Limougeauds | Les quais d'un même pôle sont additionnés, ce que la thèse 3 a abandonné |
| Carte en hexagones (prix) qui bascule vers les arrêts (bus), dans le style de la thèse 3 | Même fond que la thèse 3, une seule carte | Ne sépare pas l'effet du centre ; beaucoup d'hexagones sans vente |
| Tableau croisé : tiers de distance au centre × moitiés de desserte, prix médian dans chaque case | Sépare l'effet du centre, lecture ligne par ligne | Moins visuel qu'une carte |

**Choix retenu (T2-004) :** deux graphiques l'un sous l'autre.
1. La carte en hexagones de 500 m (prix médian au m², un bouton par type de logement et un pour les deux), avec les arrêts en cercles (taille selon le nombre de bus) et les trois zones de distance en pointillés : elle montre où sont les prix et les bus.
2. Le graphique des écarts : dans chaque zone, le prix médian de la moitié la mieux desservie face à l'autre moitié, avec leur marge. Il montre directement le critère de T2-003, sans phrase chiffrée.

## 4. Pronostic (verdict pressenti, confiance, ce qui ferait changer d'avis)

Rédigé avant tout calcul sur les ventes réelles : les maquettes n'utilisent que des prix simulés.

- **Verdict pressenti :** nuancée. Sans tenir compte du centre, les logements près des arrêts les mieux desservis seront sans doute plus chers, parce que ces arrêts sont surtout au centre. À distance égale du centre, on s'attend à un écart faible ou variable selon le tiers et le type de logement. Les études trouvées sur le sujet donnent des résultats partagés : les dessertes très fréquentes (métro, bus express) font souvent monter les prix, les bus ordinaires beaucoup moins, et parfois les font baisser (bruit, circulation).
- **Confiance :** faible.
- **Ce qui ferait changer d'avis :** un écart net en faveur de la moitié la mieux desservie dans les trois tiers et pour les deux types de logement (confirmée), ou aucun écart, voire un écart inverse, partout (réfutée).

## 5. Choix techniques (stack, librairies, justification)

- **Préparation des données :** un script Python avec la bibliothèque standard seulement (`scripts/these-2/01_ventes_et_bus.py`). Il reprend le nettoyage de la thèse 1, le comptage des bus de la thèse 3 et la correction de l'inflation de la thèse 1, puis écrit une ligne par vente dans `data/processed/these-2-ventes-bus.csv`. Il n'affiche aucun prix médian : les résultats seront calculés après la revue.
- **Arrêts de la carte et verdict :** `scripts/these-2/02_arrets_carte.py` écrit les 610 arrêts de Limoges du réseau du 18/11/2025 (`data/processed/these-2-arrets-carte.csv`) ; `scripts/these-2/03_verdict.py` applique le critère et écrit `data/processed/these-2-verdict.csv` (graine 2026 pour la marge, comme en thèse 1).
- **Visualisation :** D3.js pour la carte (hexagones calculés sur une grille fixe en mètres, arrêts, zones, zoom, survol) et le graphique des écarts, dans le style des thèses 1 et 3.

## 6. Après exécution : pronostic vs résultats

Prix médian au m² (euros de juin 2026) de la moitié des ventes la mieux desservie et de l'autre moitié, avec la marge à 95 %. Zones : trois groupes de même nombre de ventes selon la distance à l'Hôtel de Ville, calculés pour chaque type.

| Type | Zone | Mieux desservie | Moins desservie | Écart net ? |
|---|---|---|---|---|
| Appartements | Près du centre (moins de 1 km) | 1 670 € (1 619 – 1 729) | 1 555 € (1 524 – 1 596) | Oui, plus cher |
| Appartements | Entre les deux (1 à 1,7 km) | 1 585 € (1 516 – 1 661) | 1 496 € (1 454 – 1 540) | Non |
| Appartements | Loin du centre (plus de 1,7 km) | 1 390 € (1 318 – 1 424) | 1 397 € (1 286 – 1 448) | Non |
| Maisons | Près du centre (moins de 1,9 km) | 1 953 € (1 840 – 2 061) | 2 020 € (1 902 – 2 205) | Non |
| Maisons | Entre les deux (1,9 à 3 km) | 1 894 € (1 815 – 1 969) | 1 853 € (1 755 – 1 921) | Non |
| Maisons | Loin du centre (plus de 3 km) | 1 676 € (1 589 – 1 727) | 1 865 € (1 781 – 1 940) | Oui, moins cher |

- **Pronostic :** nuancée, confiance faible.
- **Ce qui s'est passé :** un seul écart net en faveur du bus (appartements près du centre) ; un écart net dans l'autre sens (maisons loin du centre) ; ailleurs, les marges se chevauchent.
- **Verdict : nuancée.** Un logement bien desservi ne se vend pas plus cher partout : c'est vrai pour les appartements proches du centre, pas ailleurs, et loin du centre les maisons bien desservies se vendent même moins cher.

## Entrées

### T2-001 — 2026-12-16 16:00 — Ventes, réseau à la date de vente et mesure de la desserte
- **Décision :** garder les ventes du 01/10/2024 au 30/06/2026 (nettoyage D-006). Pour chaque vente, prendre le réseau en service à sa date : celui d'octobre 2024 (mardi 15/10/2024) avant le 01/09/2025, celui de novembre 2025 (mardi 18/11/2025) ensuite. Mesurer la desserte par le nombre de bus entre 7 h et 19 h à l'arrêt le plus proche (un poteau, méthode de la thèse 3), chercher cet arrêt dans tout le réseau, et noter aussi la distance à l'arrêt et à l'Hôtel de Ville. Prix au m² en euros de juin 2026.
- **Alternatives écartées :** le réseau de novembre 2026 pour toutes les ventes, comme la thèse 3 (postérieur à toutes les ventes) ; le seul réseau d'octobre 2024 (ignore la restructuration de septembre 2025) ; le réseau de septembre 2025 (les lignes 14, 21 et 22 circulent encore jusqu'au 10/10/2025) ; les arrêts de Limoges seulement (fausse l'arrêt le plus proche des ventes près de la limite de la commune) ; l'arrêt « zone » qui additionne les deux côtés de la rue (abandonné par la thèse 3, T3-006).
- **Raison :** chaque acheteur a vu le réseau de son époque ; même définition de l'arrêt et du nombre de bus que la thèse 3, pour que les deux thèses se lisent ensemble.

### T2-002 — 2026-12-16 16:00 — Aucun seuil pour « fréquente » ni pour « proche »
- **Décision :** ne pas définir de « ligne fréquente » (la règle « au moins 4 bus par heure » de la fiche S2 ne sert qu'à vérifier la stabilité du réseau) ni de distance « proche » fixe (400 m, 500 m…). On garde des mesures continues et des groupes de même effectif : moitiés selon le nombre de bus, tiers selon la distance au centre.
- **Alternatives écartées :** les 7 lignes fréquentes (1, 2, 4, 5, 6, 8, 10) ; un rayon de 400 ou 500 m autour des arrêts. Un bus de plus ou de moins par heure, ou 50 m de plus ou de moins, ne changent pas la réalité d'un logement, mais feraient changer de groupe des ventes et pourraient changer le verdict.
- **Raison :** un seuil est difficile à justifier et peut faire pencher le résultat ; des groupes de même effectif ne dépendent d'aucun chiffre choisi par nous.

### T2-003 — 2026-12-16 16:00 — Critère pour trancher : à distance égale du centre
- **Décision :** trancher en comparant, dans chaque tiers de distance à l'Hôtel de Ville, le prix médian au m² des deux moitiés de desserte, avec la marge à 95 % de chaque médiane, maisons et appartements séparés (détail en section 1).
- **Alternatives écartées :** comparer les deux moitiés sur toute la ville (les arrêts les mieux desservis sont au centre : on mesurerait l'effet du centre) ; un modèle de régression (difficile à expliquer sur le site) ; un écart minimal en % pour conclure (seuil arbitraire).
- **Raison :** à distance égale du centre, une différence de prix ne vient plus de la position dans la ville ; la marge d'incertitude dit si l'écart dépasse le hasard des ventes, comme en thèse 1.

### T2-004 — 2026-12-17 10:16 — Visualisation : carte des prix et graphique des écarts
- **Décision :** une carte en hexagones de 500 m (prix médian au m²) avec les arrêts et les trois zones de distance, puis un graphique des écarts par zone (point = prix médian, trait = marge). Un arrêt reste un poteau, comme en thèse 3, même si un carrefour en compte plusieurs du même nom. Verdict rédigé sans chiffres : c'est le graphique qui les montre.
- **Alternatives écartées :** celles de la section 3 ; un tableau chiffré dans le verdict (texte trop lourd) ; regrouper les poteaux d'un même arrêt (s'écarte de la thèse 3, T3-006).
- **Raison :** la carte seule ne sépare pas l'effet du centre ; le graphique des écarts montre le critère de T2-003 tel quel.

### T2-005 — 2026-12-17 10:16 — Départage des ventes ex aequo à la coupure des moitiés
- **Décision :** quand plusieurs ventes d'une zone ont le même nombre de bus à la coupure entre les deux moitiés, les départager par leur identifiant DVF.
- **Alternatives écartées :** couper au nombre de bus médian (moitiés de tailles inégales) ; tirer au sort (résultat qui change à chaque calcul).
- **Raison :** l'identifiant n'a aucun lien avec le prix ni avec la desserte, et le calcul reste identique à chaque exécution.
