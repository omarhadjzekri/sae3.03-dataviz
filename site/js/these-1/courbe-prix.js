// Thèse 1 — courbe du prix médian au m² sur 12 mois glissants (D3, SVG)
//
// Interactions (journal, T1-010) :
// - afficher les maisons, les appartements ou les deux ;
// - survoler un mois (souris, toucher ou flèches du clavier) pour lire sa médiane et sa marge ;
// - fixer un mois de référence (clic, Entrée) pour lire l'écart en % et savoir si les bandes se chevauchent ;
// - les étapes du récit (recit.js) surlignent une période et posent une comparaison.

import {
  cleMois,
  formatEcart,
  formatMois,
  formatMoisCourt,
  formatNombre,
  formatPrixM2,
  lireMois
} from "../commun/format.js";

const d3 = window.d3;

const CHANGEMENT_LIVRAISON = lireMois("2021-07");
const MARGES = { haut: 28, droite: 104, bas: 34, gauche: 54 };
const MARGES_ETROIT = { haut: 28, droite: 12, bas: 34, gauche: 46 };

/** Les deux bandes d'incertitude se touchent-elles ? */
function bandesSeChevauchent(a, b) {
  return a.basse <= b.haute && b.basse <= a.haute;
}

export function creerCourbePrix({ zone, lecture, boutonsType, series }) {
  const mois = series[0].points.map((p) => p.date);
  const indexDe = new Map(series[0].points.map((p, i) => [p.cle, i]));

  const etat = {
    visibles: new Set(series.map((s) => s.type)),
    curseur: null,
    references: new Map(),
    periode: null
  };

  // Structure fixe : SVG + infobulle -------------------------------------------------

  const svg = d3.create("svg")
    .attr("tabindex", "0")
    .attr("role", "group")
    .attr("aria-roledescription", "graphique interactif")
    .attr("aria-labelledby", "t1-unite")
    .attr("aria-describedby", "t1-description t1-lecture");

  const infobulle = document.createElement("div");
  infobulle.className = "infobulle";
  infobulle.hidden = true;

  zone.replaceChildren(svg.node(), infobulle);

  const calques = {
    grille: svg.append("g").attr("class", "grille"),
    axeX: svg.append("g").attr("class", "axe axe--x"),
    axeY: svg.append("g").attr("class", "axe axe--y"),
    periode: svg.append("rect").attr("class", "periode"),
    livraison: svg.append("g").attr("class", "repere-livraison"),
    series: svg.append("g").attr("class", "series"),
    reference: svg.append("g").attr("class", "reference"),
    curseur: svg.append("g").attr("class", "curseur").attr("visibility", "hidden"),
    capture: svg.append("rect").attr("fill", "transparent")
  };

  let x;
  let y;
  let dims;

  // Dessin ---------------------------------------------------------------------------

  function dessiner() {
    const largeur = Math.max(zone.clientWidth, 280);
    const etroit = largeur < 560;
    const m = etroit ? MARGES_ETROIT : MARGES;
    const hauteur = Math.round(Math.min(Math.max(largeur * 0.52, 300), 460));
    dims = { largeur, hauteur, m, etroit };

    svg.attr("viewBox", `0 0 ${largeur} ${hauteur}`).attr("width", largeur).attr("height", hauteur);

    x = d3.scaleTime()
      .domain(d3.extent(mois))
      .range([m.gauche, largeur - m.droite]);

    // Axe des prix à partir de 0, même échelle quel que soit le filtre.
    const maximum = d3.max(series, (s) => d3.max(s.points, (p) => p.haute));
    y = d3.scaleLinear()
      .domain([0, maximum])
      .nice()
      .range([hauteur - m.bas, m.haut]);

    const graduationsY = etroit ? 5 : 6;

    calques.grille
      .selectAll("line")
      .data(y.ticks(graduationsY))
      .join("line")
      .attr("x1", m.gauche)
      .attr("x2", largeur - m.droite)
      .attr("y1", (d) => y(d))
      .attr("y2", (d) => y(d));

    calques.axeY
      .attr("transform", `translate(${m.gauche},0)`)
      .call(d3.axisLeft(y).ticks(graduationsY).tickSize(0).tickPadding(8).tickFormat(formatNombre))
      .call((g) => g.select(".domain").remove());

    const annees = d3.timeYear.range(lireMois("2017-01"), lireMois("2027-01"), etroit ? 2 : 1);
    calques.axeX
      .attr("transform", `translate(0,${hauteur - m.bas})`)
      .call(d3.axisBottom(x).tickValues(annees).tickFormat(d3.timeFormat("%Y")).tickSizeOuter(0));

    // Repère du changement de livraison DVF
    const xLivraison = x(CHANGEMENT_LIVRAISON);
    calques.livraison.selectAll("*").remove();
    calques.livraison.append("line")
      .attr("x1", xLivraison).attr("x2", xLivraison)
      .attr("y1", m.haut - 10).attr("y2", hauteur - m.bas);
    calques.livraison.append("text")
      .attr("x", xLivraison + 5).attr("y", m.haut - 12)
      .text(etroit ? "Livraison 2026 →" : "Livraison d'octobre 2026 →");
    calques.livraison.append("text")
      .attr("x", xLivraison - 5).attr("y", m.haut - 12)
      .attr("text-anchor", "end")
      .text(etroit ? "← Archives" : "← Anciennes livraisons");

    // Séries : bande d'incertitude, ligne, étiquette directe
    const aire = d3.area()
      .x((p) => x(p.date))
      .y0((p) => y(p.basse))
      .y1((p) => y(p.haute));
    const ligne = d3.line()
      .x((p) => x(p.date))
      .y((p) => y(p.mediane));

    calques.series
      .selectAll("g")
      .data(series, (s) => s.type)
      .join((enter) => {
        const g = enter.append("g").attr("class", (s) => `serie serie--${s.type}`);
        g.append("path").attr("class", "serie__bande");
        g.append("path").attr("class", "serie__ligne");
        g.append("text").attr("class", "serie__etiquette");
        return g;
      })
      .call((g) => g.select(".serie__bande").attr("d", (s) => aire(s.points)))
      .call((g) => g.select(".serie__ligne").attr("d", (s) => ligne(s.points)))
      .call((g) => g.select(".serie__etiquette")
        .attr("x", (s) => (etroit ? x(s.points[0].date) + 4 : largeur - m.droite + 8))
        .attr("y", (s) => (etroit
          ? y(s.points[0].haute) - 8
          : y(s.points[s.points.length - 1].mediane) + 4))
        .text((s) => s.libelle));

    calques.capture
      .attr("x", m.gauche)
      .attr("y", m.haut)
      .attr("width", largeur - m.gauche - m.droite)
      .attr("height", hauteur - m.haut - m.bas);

    mettreAJour();
  }

  // Mise à jour sans redessiner les axes ----------------------------------------------

  function seriesVisibles() {
    return series.filter((s) => etat.visibles.has(s.type));
  }

  function mettreAJour() {
    calques.series.selectAll("g.serie")
      .attr("display", (s) => (etat.visibles.has(s.type) ? null : "none"));

    dessinerPeriode();
    dessinerReferences();
    dessinerCurseur();
    ecrireLecture();
  }

  function dessinerPeriode() {
    if (!etat.periode) {
      calques.periode.attr("display", "none");
      return;
    }
    const [debut, fin] = etat.periode.map((cle) => x(lireMois(cle)));
    calques.periode
      .attr("display", null)
      .attr("x", debut)
      .attr("y", dims.m.haut)
      .attr("width", Math.max(fin - debut, 2))
      .attr("height", dims.hauteur - dims.m.haut - dims.m.bas);
  }

  function dessinerReferences() {
    const visibles = seriesVisibles().filter((s) => etat.references.has(s.type));
    const datesDistinctes = [...new Set(visibles.map((s) => etat.references.get(s.type)))];

    calques.reference
      .selectAll("line")
      .data(datesDistinctes)
      .join("line")
      .attr("x1", (cle) => x(lireMois(cle)))
      .attr("x2", (cle) => x(lireMois(cle)))
      .attr("y1", dims.m.haut)
      .attr("y2", dims.hauteur - dims.m.bas);

    // Une étiquette par mois de référence, empilées si les types n'ont pas le même mois
    const plusieurs = datesDistinctes.length > 1;
    calques.reference
      .selectAll("text")
      .data(datesDistinctes)
      .join("text")
      .attr("x", (cle) => x(lireMois(cle)))
      .attr("y", (cle, i) => dims.hauteur - dims.m.bas - 6 - i * 14)
      .attr("text-anchor", (cle) => (x(lireMois(cle)) > dims.largeur / 2 ? "end" : "start"))
      .attr("dx", (cle) => (x(lireMois(cle)) > dims.largeur / 2 ? -4 : 4))
      .text((cle) => {
        const types = visibles
          .filter((s) => etat.references.get(s.type) === cle)
          .map((s) => s.libelle.toLowerCase());
        const pour = plusieurs ? ` ${types.join(", ")}` : "";
        return `Référence${pour} : ${formatMoisCourt(lireMois(cle))}`;
      });

    calques.reference
      .selectAll("circle")
      .data(visibles, (s) => s.type)
      .join("circle")
      .attr("class", (s) => `serie--${s.type}`)
      .attr("r", 6)
      .attr("cx", (s) => x(lireMois(etat.references.get(s.type))))
      .attr("cy", (s) => y(s.points[indexDe.get(etat.references.get(s.type))].mediane));
  }

  function dessinerCurseur() {
    if (etat.curseur === null) {
      calques.curseur.attr("visibility", "hidden");
      return;
    }
    const date = mois[etat.curseur];
    calques.curseur.attr("visibility", "visible");

    calques.curseur
      .selectAll("line")
      .data([date])
      .join("line")
      .attr("x1", x(date))
      .attr("x2", x(date))
      .attr("y1", dims.m.haut)
      .attr("y2", dims.hauteur - dims.m.bas);

    calques.curseur
      .selectAll("circle")
      .data(seriesVisibles(), (s) => s.type)
      .join("circle")
      .attr("class", (s) => `serie--${s.type}`)
      .attr("r", 5)
      .attr("cx", x(date))
      .attr("cy", (s) => y(s.points[etat.curseur].mediane));
  }

  // Textes : infobulle et zone de lecture ----------------------------------------------

  /** Comparaison d'un point avec la référence de sa série, ou null. */
  function comparer(serie, point) {
    const cleReference = etat.references.get(serie.type);
    if (!cleReference) {
      return null;
    }
    const reference = serie.points[indexDe.get(cleReference)];
    if (reference.cle === point.cle) {
      return { estReference: true, reference };
    }
    return {
      estReference: false,
      reference,
      ecart: point.mediane / reference.mediane - 1,
      chevauchement: bandesSeChevauchent(point, reference)
    };
  }

  function phraseComparaison(comparaison) {
    if (comparaison.estReference) {
      return "mois de référence";
    }
    const bandes = comparaison.chevauchement ? "bandes qui se chevauchent" : "bandes séparées";
    return `${formatEcart(comparaison.ecart)} par rapport à ${formatMois(comparaison.reference.date)} (${bandes})`;
  }

  function ecrireLecture() {
    if (etat.curseur === null) {
      return;
    }
    const date = mois[etat.curseur];
    const phrases = seriesVisibles().map((serie) => {
      const point = serie.points[etat.curseur];
      const comparaison = comparer(serie, point);
      let phrase = `${serie.libelle} : ${formatPrixM2(point.mediane)}, marge de ${formatNombre(point.basse)} à ${formatNombre(point.haute)}`;
      if (comparaison) {
        phrase += `, ${phraseComparaison(comparaison)}`;
      }
      return `${phrase}.`;
    });
    lecture.textContent = `${formatMois(date)}. ${phrases.join(" ")}`;
  }

  function remplirInfobulle() {
    const date = mois[etat.curseur];
    const titre = document.createElement("p");
    titre.className = "infobulle__mois";
    titre.textContent = `12 mois jusqu'à ${formatMois(date)}`;

    const lignes = seriesVisibles().map((serie) => {
      const point = serie.points[etat.curseur];
      const bloc = document.createElement("p");
      bloc.className = "infobulle__ligne";

      const cle = document.createElement("span");
      cle.className = `infobulle__cle serie--${serie.type}`;
      cle.setAttribute("aria-hidden", "true");

      const texte = document.createElement("span");
      const valeur = document.createElement("span");
      valeur.className = "infobulle__valeur";
      valeur.textContent = formatPrixM2(point.mediane);
      const detail = document.createElement("span");
      detail.className = "infobulle__detail";
      detail.textContent = `${serie.libelle} · marge de ${formatNombre(point.basse)} à ${formatNombre(point.haute)} · ${formatNombre(point.ventes)} ventes`;
      texte.append(valeur, " ", detail);

      const comparaison = comparer(serie, point);
      if (comparaison) {
        const ecart = document.createElement("span");
        ecart.className = "infobulle__ecart";
        ecart.textContent = comparaison.estReference
          ? "Mois de référence"
          : `${formatEcart(comparaison.ecart)} vs ${formatMoisCourt(comparaison.reference.date)} · ${comparaison.chevauchement ? "bandes qui se chevauchent" : "bandes séparées"}`;
        texte.append(ecart);
      }

      bloc.append(cle, texte);
      return bloc;
    });

    infobulle.replaceChildren(titre, ...lignes);
  }

  function placerInfobulle() {
    const xCurseur = x(mois[etat.curseur]);
    const largeurZone = zone.clientWidth;
    const echelle = largeurZone / dims.largeur;
    const xPixels = xCurseur * echelle;
    infobulle.hidden = false;
    const largeurBulle = infobulle.offsetWidth;
    const aGauche = xPixels + 16 + largeurBulle > largeurZone;
    infobulle.style.left = `${Math.max(0, aGauche ? xPixels - 16 - largeurBulle : xPixels + 16)}px`;
    infobulle.style.top = `${dims.m.haut * echelle}px`;
  }

  function montrer(index, { bulle }) {
    etat.curseur = Math.max(0, Math.min(mois.length - 1, index));
    dessinerCurseur();
    ecrireLecture();
    // Sur petit écran, l'infobulle cacherait la courbe : la zone de lecture suffit.
    if (bulle && !dims.etroit) {
      remplirInfobulle();
      placerInfobulle();
    } else {
      infobulle.hidden = true;
    }
  }

  function indexSousPointeur(evenement) {
    const [px] = d3.pointer(evenement, svg.node());
    const date = x.invert(px);
    return d3.minIndex(mois, (d) => Math.abs(d - date));
  }

  // Références et comparaisons ---------------------------------------------------------

  function fixerReference(cle) {
    etat.references = new Map(series.map((s) => [s.type, cle]));
    mettreAJour();
  }

  /**
   * Étape du récit : période surlignée, mois de référence ("pic" = plus haut
   * niveau de chaque type) et mois affiché. Sans argument, retour à l'exploration libre.
   */
  function montrerEtape(etape) {
    if (!etape) {
      etat.periode = null;
      etat.references = new Map();
      mettreAJour();
      return;
    }
    etat.periode = [etape.debut, etape.fin];
    etat.references = new Map(series.map((s) => [
      s.type,
      etape.reference === "pic" ? s.pic.cle : etape.reference
    ]));
    mettreAJour();
    montrer(indexDe.get(etape.curseur), { bulle: false });
  }

  // Évènements -------------------------------------------------------------------------

  // Au toucher, un appui sert à lire un mois ; la référence se fixe avec les boutons.
  let pointeur = "mouse";

  calques.capture
    .on("pointermove pointerdown", (evenement) => {
      pointeur = evenement.pointerType;
      montrer(indexSousPointeur(evenement), { bulle: true });
    })
    .on("pointerleave", () => {
      if (pointeur === "mouse") {
        infobulle.hidden = true;
      }
    })
    .on("click", (evenement) => {
      if (pointeur === "touch") {
        return;
      }
      fixerReference(cleMois(mois[indexSousPointeur(evenement)]));
      if (!infobulle.hidden) {
        remplirInfobulle();
      }
    });

  svg.on("keydown", (evenement) => {
    const actuel = etat.curseur ?? mois.length - 1;
    const deplacements = {
      ArrowLeft: actuel - 1,
      ArrowRight: actuel + 1,
      ArrowDown: actuel - 1,
      ArrowUp: actuel + 1,
      PageDown: actuel - 12,
      PageUp: actuel + 12,
      Home: 0,
      End: mois.length - 1
    };
    if (evenement.key in deplacements) {
      evenement.preventDefault();
      montrer(deplacements[evenement.key], { bulle: true });
    } else if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();
      fixerReference(cleMois(mois[actuel]));
      montrer(actuel, { bulle: true });
    } else if (evenement.key === "Escape") {
      montrerEtape(null);
    }
  });

  svg.on("focus", () => {
    if (etat.curseur === null) {
      montrer(mois.length - 1, { bulle: true });
    }
  });

  svg.on("blur", () => {
    infobulle.hidden = true;
  });

  boutonsType.forEach((bouton) => {
    bouton.addEventListener("change", () => {
      etat.visibles = bouton.value === "les-deux"
        ? new Set(series.map((s) => s.type))
        : new Set([bouton.value]);
      mettreAJour();
      if (!infobulle.hidden) {
        remplirInfobulle();
      }
    });
  });

  // Redessin à chaque changement de largeur
  let largeurPrecedente = 0;
  new ResizeObserver(() => {
    if (zone.clientWidth !== largeurPrecedente) {
      largeurPrecedente = zone.clientWidth;
      infobulle.hidden = true;
      dessiner();
    }
  }).observe(zone);

  dessiner();

  return { montrerEtape };
}
