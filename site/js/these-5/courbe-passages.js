// Thèse 5 — courbe quotidienne des passages de bus à Limoges (D3, SVG)
//
// Choix retenu (journal, § 3 et T5-006) :
// - par défaut, seuls les jours de semaine ordinaires (hors jours exclus) sont tracés ;
// - les 5 grandes vacances scolaires sont surlignées ;
// - un bouton permet d'afficher ou masquer les jours exclus (week-ends, fériés, 15/05, 31/08) ;
// - survol (souris, toucher ou clavier) pour lire la date, la période et les passages.

import { formatEcart, formatJour, formatJourCourt, formatNombre } from "../commun/format.js";

const d3 = window.d3;

const MARGES = { haut: 32, droite: 18, bas: 34, gauche: 60 };
const MARGES_ETROIT = { haut: 28, droite: 12, bas: 34, gauche: 50 };

export function creerCourbePassages({ zone, lecture, boutonExclus, donnees }) {
  const { jours, vacances, moyenneScolaire } = donnees;

  const etat = {
    afficherExclus: false,
    curseur: null
  };

  function joursVisibles() {
    return etat.afficherExclus ? jours : jours.filter((j) => !j.exclu);
  }

  // Structure fixe : SVG + infobulle -------------------------------------------------

  const svg = d3.create("svg")
    .attr("tabindex", "0")
    .attr("role", "group")
    .attr("aria-roledescription", "graphique interactif")
    .attr("aria-labelledby", "t5-unite-courbe")
    .attr("aria-describedby", "t5-description t5-lecture");

  const infobulle = document.createElement("div");
  infobulle.className = "infobulle";
  infobulle.hidden = true;

  zone.replaceChildren(svg.node(), infobulle);

  const calques = {
    vacances: svg.append("g").attr("class", "vacances-bandes"),
    grille: svg.append("g").attr("class", "grille"),
    axeX: svg.append("g").attr("class", "axe axe--x"),
    axeY: svg.append("g").attr("class", "axe axe--y"),
    ligne: svg.append("path").attr("class", "serie__ligne serie--Bus"),
    pointsExclus: svg.append("g").attr("class", "points-exclus"),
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
    const hauteur = Math.round(Math.min(Math.max(largeur * 0.46, 280), 420));
    dims = { largeur, hauteur, m, etroit };

    svg.attr("viewBox", `0 0 ${largeur} ${hauteur}`).attr("width", largeur).attr("height", hauteur);

    x = d3.scaleTime()
      .domain([jours[0].date, jours[jours.length - 1].date])
      .range([m.gauche, largeur - m.droite]);

    const maximum = d3.max(jours, (j) => j.passages);
    // Axe à partir de 0, pour ne pas grossir une variation.
    y = d3.scaleLinear()
      .domain([0, maximum])
      .nice()
      .range([hauteur - m.bas, m.haut]);

    const graduationsY = etroit ? 5 : 6;

    // Bandes des 5 grandes vacances scolaires
    const hauteurZone = hauteur - m.haut - m.bas;
    calques.vacances
      .selectAll("g")
      .data(vacances, (v) => v.periode)
      .join((enter) => {
        const g = enter.append("g").attr("class", "vacance-bande");
        g.append("rect").attr("class", "periode");
        g.append("text").attr("class", "vacance-bande__nom");
        return g;
      })
      .call((g) => g.select("rect")
        .attr("x", (v) => x(v.debut))
        .attr("y", m.haut)
        .attr("width", (v) => Math.max(x(v.fin) - x(v.debut), 3))
        .attr("height", hauteurZone))
      .call((g) => g.select("text")
        .attr("x", (v) => (x(v.debut) + x(v.fin)) / 2)
        .attr("y", m.haut - 8)
        .attr("text-anchor", "middle")
        .attr("display", etroit ? "none" : null)
        .text((v) => v.periode));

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

    const moisDebut = new Date(2025, 8, 1);
    const moisFin = new Date(2026, 8, 1);
    const moisTicks = d3.timeMonth.range(moisDebut, moisFin, etroit ? 2 : 1);
    const moisCourts = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

    calques.axeX
      .attr("transform", `translate(0,${hauteur - m.bas})`)
      .call(
        d3.axisBottom(x)
          .tickValues(moisTicks)
          .tickFormat((d) => (d.getMonth() === 0 ? "janv. 26" : moisCourts[d.getMonth()]))
          .tickSizeOuter(0)
      );

    // Courbe
    const visibles = joursVisibles();
    const generateur = d3.line()
      .x((j) => x(j.date))
      .y((j) => y(j.passages));

    calques.ligne.attr("d", generateur(visibles));

    // Points discrets pour les jours isolés (fériés, pont, pré-rentrée) quand exclus affichés
    const speciaux = etat.afficherExclus
      ? visibles.filter((j) => j.exclu && j.periode !== "Week-end")
      : [];
    calques.pointsExclus
      .selectAll("circle")
      .data(speciaux, (j) => j.cle)
      .join("circle")
      .attr("cx", (j) => x(j.date))
      .attr("cy", (j) => y(j.passages))
      .attr("r", 3.5);

    calques.capture
      .attr("x", m.gauche)
      .attr("y", m.haut)
      .attr("width", largeur - m.gauche - m.droite)
      .attr("height", hauteurZone);

    dessinerCurseur();
  }

  // Curseur et textes ----------------------------------------------------------------

  function dessinerCurseur() {
    const visibles = joursVisibles();
    if (etat.curseur === null || etat.curseur >= visibles.length) {
      calques.curseur.attr("visibility", "hidden");
      return;
    }
    const jour = visibles[etat.curseur];
    calques.curseur.attr("visibility", "visible");

    calques.curseur
      .selectAll("line")
      .data([jour])
      .join("line")
      .attr("x1", x(jour.date))
      .attr("x2", x(jour.date))
      .attr("y1", dims.m.haut)
      .attr("y2", dims.hauteur - dims.m.bas);

    calques.curseur
      .selectAll("circle")
      .data([jour])
      .join("circle")
      .attr("class", "serie--Bus")
      .attr("r", 5)
      .attr("cx", x(jour.date))
      .attr("cy", y(jour.passages));
  }

  function texteEcart(jour) {
    if (jour.periode === "Période scolaire") {
      return "Période scolaire";
    }
    const ecart = (jour.passages - moyenneScolaire) / moyenneScolaire;
    return `${formatEcart(ecart)} par rapport à la période scolaire`;
  }

  function ecrireLecture() {
    const visibles = joursVisibles();
    if (etat.curseur === null || etat.curseur >= visibles.length) {
      return;
    }
    const jour = visibles[etat.curseur];
    lecture.textContent = `${formatJour(jour.date)} (${jour.periode}) : ${formatNombre(jour.passages)} passages (${texteEcart(jour)}).`;
  }

  function remplirInfobulle() {
    const jour = joursVisibles()[etat.curseur];
    const titre = document.createElement("p");
    titre.className = "infobulle__mois";
    titre.textContent = formatJourCourt(jour.date);

    const bloc = document.createElement("p");
    bloc.className = "infobulle__ligne";

    const cle = document.createElement("span");
    cle.className = "infobulle__cle serie--Bus";
    cle.setAttribute("aria-hidden", "true");

    const texte = document.createElement("span");
    const valeur = document.createElement("span");
    valeur.className = "infobulle__valeur";
    valeur.textContent = `${formatNombre(jour.passages)} passages`;

    const detail = document.createElement("span");
    detail.className = "infobulle__detail";
    detail.textContent = jour.periode;

    const ecart = document.createElement("span");
    ecart.className = "infobulle__ecart";
    ecart.textContent = texteEcart(jour);

    texte.append(valeur, " · ", detail, ecart);
    bloc.append(cle, texte);
    infobulle.replaceChildren(titre, bloc);
  }

  function placerInfobulle() {
    const jour = joursVisibles()[etat.curseur];
    const xCurseur = x(jour.date);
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
    const visibles = joursVisibles();
    etat.curseur = Math.max(0, Math.min(visibles.length - 1, index));
    dessinerCurseur();
    ecrireLecture();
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
    const visibles = joursVisibles();
    return d3.minIndex(visibles, (j) => Math.abs(j.date - date));
  }

  // Interaction : afficher ou masquer les jours exclus -------------------------------

  if (boutonExclus) {
    boutonExclus.addEventListener("click", () => {
      etat.afficherExclus = !etat.afficherExclus;
      boutonExclus.setAttribute("aria-pressed", String(etat.afficherExclus));
      boutonExclus.textContent = etat.afficherExclus
        ? "Masquer les week-ends et jours fériés"
        : "Afficher les week-ends et jours fériés";
      etat.curseur = null;
      infobulle.hidden = true;
      dessiner();
      lecture.textContent = etat.afficherExclus
        ? "Tous les jours de l'année sont affichés, week-ends et jours fériés compris."
        : "Seuls les jours de semaine ordinaires sont affichés.";
    });
  }

  // Évènements -----------------------------------------------------------------------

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
    });

  svg.on("keydown", (evenement) => {
    const visibles = joursVisibles();
    const actuel = etat.curseur ?? 0;
    const deplacements = {
      ArrowLeft: actuel - 1,
      ArrowRight: actuel + 1,
      ArrowDown: actuel - 1,
      ArrowUp: actuel + 1,
      PageDown: actuel - 10,
      PageUp: actuel + 10,
      Home: 0,
      End: visibles.length - 1
    };
    if (evenement.key in deplacements) {
      evenement.preventDefault();
      montrer(deplacements[evenement.key], { bulle: true });
    } else if (evenement.key === "Escape") {
      etat.curseur = null;
      infobulle.hidden = true;
      dessinerCurseur();
    }
  });

  svg.on("focus", () => {
    if (etat.curseur === null) {
      montrer(0, { bulle: true });
    }
  });

  svg.on("blur", () => {
    infobulle.hidden = true;
  });

  let largeurPrecedente = 0;
  new ResizeObserver(() => {
    if (zone.clientWidth !== largeurPrecedente) {
      largeurPrecedente = zone.clientWidth;
      infobulle.hidden = true;
      dessiner();
    }
  }).observe(zone);

  dessiner();
}
