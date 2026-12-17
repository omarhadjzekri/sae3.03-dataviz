# SAÉ 3.DWeb-DI.03 — Visualisation de données

> BUT2 MMI · parcours DWDI · 2026-2027 · équipe de 2

Concevoir des visualisations de données pour le web et une application interactive : un **récit de données** qui établit, données à l'appui, si chaque thèse de notre paquet est **confirmée, réfutée ou nuancée**.

## Équipe

| Membre | GitHub |
|---|---|
| Omar | [@Omar081206](https://github.com/Omar081206) |
| Magueye Ngom | [@MagueyeNGOM](https://github.com/MagueyeNGOM) |

**Paquet de thèses :** Mobilités et territoire  
**Récit en ligne :** <https://omarhadjzekri.github.io/sae3.03-dataviz/site/> (accueil, une page par thèse, IAgraphie)

## Voir le récit en local

Le site lit ses données dans `data/processed/` : il faut le servir depuis la racine du dépôt, pas ouvrir les pages HTML directement.

```
python -m http.server 8000
```

Puis ouvrir <http://localhost:8000/site/>.

Pour refaire les données à partir des fichiers bruts : [scripts/README.md](scripts/README.md).

## Avancement

| Thèse | Statut | Où lire |
|---|---|---|
| 1 | Traitée : récit en ligne, verdict « nuancée » | [journal](decisions/these-1.md), `site/these-1.html`, `scripts/these-1/` |
| 2 | Traitée : récit en ligne, verdict « nuancée » | [journal](decisions/these-2.md), `site/these-2.html`, `scripts/these-2/` |
| 3 | Traitée : récit en ligne, verdict « confirmée » | [journal](decisions/these-3.md), `site/these-3.html`, `scripts/these-3/` |
| 4 | Écartée (D-004) | [journal](decisions/these-4.md), `site/these-4.html` |
| 5 | Traitée : récit en ligne, verdict « confirmée » | [journal](decisions/these-5.md), `site/these-5.html`, `scripts/these-5/` |

## Thèses du paquet

Ordre du sujet (non classé par difficulté : le classement est la décision D-001).

1. [Les prix des logements baissent à Limoges.](decisions/these-1.md)
2. [À Limoges, un logement proche d'une ligne de bus fréquente se vend plus cher.](decisions/these-2.md)
3. [Le réseau de bus de Limoges concentre son offre dans le centre-ville.](decisions/these-3.md)
4. [Toutes les lignes du réseau de bus de Limoges ne se valent pas.](decisions/these-4.md)
5. [L'offre de bus à Limoges baisse fortement pendant les vacances scolaires.](decisions/these-5.md)

## Règles clés du sujet

- Traiter **au moins 4 des 5 thèses** du paquet ; une thèse écartée est justifiée dans son journal.
- **Aucune source fournie** : trouver les données fait partie du travail.
- Chaque décision structurante est consignée dans `decisions/` **avant** le commit qui l'applique (entrées numérotées et horodatées).
- Chaque thèse passe en **revue de thèse** (feu vert enseignant) avant toute exécution.
- Usage de l'IA autorisé mais déclaré : section **IAgraphie** en fin de récit (outil + version, apport, prompt principal, citation APA, pictos NIA / AIA / GIA).

## Livrables (rendu J10, début des restitutions)

1. **Récit de données interactif** publié sur un hébergement statique (`site/`) : pour chaque thèse, question, sources, preuves visualisées, objections et limites, verdict ; se termine par l'IAgraphie.
2. **Scripts de préparation reproductibles** (`scripts/`) : des fichiers bruts (`data/raw/`) aux données utilisées (`data/processed/`).
3. **[SOURCES.md](SOURCES.md)** et **journaux de décisions** ([decisions/](decisions/DECISIONS.md)) tenus à jour.
4. **Bilan de prédiction** (une page) : [docs/bilan-prediction.md](docs/bilan-prediction.md).

## Exigences techniques

- [ ] Au moins **2 visualisations sur mesure** (D3, Canvas ou SVG).
- [ ] Au moins **1 interaction qui sert la démonstration** (filtre, période, seuil, survol détaillé, vues liées).
- [ ] **Honnêteté graphique** : axes non tronqués sans justification, échelles comparables, période justifiée, unités et sources sur chaque graphique.
- [ ] **Accessibilité** : palette adaptée aux daltoniens, navigation clavier, alternative textuelle pour chaque visualisation.
- [ ] Affichage correct sur **ordinateur et mobile**.
- [ ] HTML et CSS **valides W3C**.

## Déroulé (10 jours ouvrés)

| Jours | Étape |
|---|---|
| J1-J2 | Recherche des sources, classement des thèses par difficulté, `SOURCES.md` rempli avant la revue de fin de J2 |
| J3-J8 | Revues de thèse (créneaux matin et début d'après-midi), puis exécution thèse par thèse |
| J9 | Finalisation du récit, IAgraphie, bilan de prédiction |
| J10 | Rendu du dépôt et restitution |

## Arborescence

```
├── SOURCES.md              fiches sources
├── decisions/              journal général + un journal par thèse
├── data/raw/               fichiers bruts téléchargés (non versionnés si volumineux)
├── data/processed/         données produites par les scripts
├── scripts/                préparation des données
├── site/                   récit de données (HTML, CSS, JS)
└── docs/                   bilan de prédiction
```

## Évaluation

50 % revues (argumentation, maîtrise des données) · 50 % livrables (réalisation, honnêteté graphique, accessibilité, reproductibilité, capacité à convaincre). Le verdict n'est pas noté, seule sa justification l'est.
