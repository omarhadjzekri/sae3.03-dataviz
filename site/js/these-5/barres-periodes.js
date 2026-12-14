// Thèse 5 — barres des passages moyens par période (D3, SVG)
//
// Compare directement la période scolaire aux 5 grandes périodes de vacances
// sur les jours de semaine ordinaires, avec l'axe des passages à partir de 0.

import { formatEcart, formatNombre } from "../commun/format.js";

const d3 = window.d3;

const MARGES = { haut: 36, droite: 16, bas: 38, gauche: 60 };
const MARGES_ETROIT = { haut: 32, droite: 10, bas: 54, gauche: 50 };

export function creerBarresPeriodes({ zone, lecture, moyennes }) {
  const svg = d3.create("svg")
    .attr("tabindex", "0")
    .attr("role", "group")
    .attr("aria-roledescription", "graphique en barres")
    .attr("aria-labelledby", "t5-unite-barres")
    .attr("aria-describedby", "t5-description t5-lecture-barres");

  zone.replaceChildren(svg.node());

  const calques = {
    grille: svg.append("g").attr("class", "grille"),
    axeX: svg.append("g").attr("class", "axe axe--x"),
    axeY: svg.append("g").attr("class", "axe axe--y"),
    barres: svg.append("g").attr("class", "barres")
  };

  let selection = null;

  function annoncer(d) {
    if (!d) {
      return;
    }
    const ecart = d.estScolaire ? "période de référence" : `${formatEcart(d.ecart)} par rapport à la période scolaire`;
    lecture.textContent = `${d.periode} (${d.jours} jours) : ${formatNombre(d.moyenne)} passages par jour en moyenne, ${ecart}.`;
  }

  function dessiner() {
    const largeur = Math.max(zone.clientWidth, 280);
    const etroit = largeur < 560;
    const m = etroit ? MARGES_ETROIT : MARGES;
    const hauteur = Math.round(Math.min(Math.max(largeur * 0.36, 230), 320));

    svg.attr("viewBox", `0 0 ${largeur} ${hauteur}`).attr("width", largeur).attr("height", hauteur);

    const x = d3.scaleBand()
      .domain(moyennes.map((d) => d.periode))
      .range([m.gauche, largeur - m.droite])
      .padding(0.28);

    const maximum = d3.max(moyennes, (d) => d.moyenne);
    // Axe à partir de 0.
    const y = d3.scaleLinear()
      .domain([0, maximum * 1.12])
      .nice()
      .range([hauteur - m.bas, m.haut]);

    const graduationsY = etroit ? 4 : 5;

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

    calques.axeX
      .attr("transform", `translate(0,${hauteur - m.bas})`)
      .call(
        d3.axisBottom(x)
          .tickFormat((nom) => (etroit && nom === "Période scolaire" ? "Scolaire" : nom))
          .tickSizeOuter(0)
      );

    if (etroit) {
      calques.axeX.selectAll("text")
        .attr("transform", "rotate(-20)")
        .style("text-anchor", "end");
    } else {
      calques.axeX.selectAll("text")
        .attr("transform", null)
        .style("text-anchor", "middle");
    }

    const groupes = calques.barres
      .selectAll("g")
      .data(moyennes, (d) => d.periode)
      .join((enter) => {
        const g = enter.append("g").attr("class", "barre");
        g.append("rect").attr("class", "barre__rect");
        g.append("text").attr("class", "barre__valeur");
        g.append("text").attr("class", "barre__ecart");
        return g;
      });

    groupes
      .attr("class", (d, i) => `barre ${d.estScolaire ? "serie--Scolaire" : "serie--Vacances"}${selection === i ? " barre--active" : ""}`)
      .on("pointerenter pointerdown", (_, d) => {
        selection = moyennes.indexOf(d);
        annoncer(d);
      });

    groupes.select(".barre__rect")
      .attr("x", (d) => x(d.periode))
      .attr("y", (d) => y(d.moyenne))
      .attr("width", x.bandwidth())
      .attr("height", (d) => hauteur - m.bas - y(d.moyenne));

    groupes.select(".barre__valeur")
      .attr("x", (d) => x(d.periode) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.moyenne) - (etroit ? 6 : 18))
      .attr("text-anchor", "middle")
      .text((d) => formatNombre(d.moyenne));

    groupes.select(".barre__ecart")
      .attr("x", (d) => x(d.periode) + x.bandwidth() / 2)
      .attr("y", (d) => y(d.moyenne) - 5)
      .attr("text-anchor", "middle")
      .attr("display", etroit ? "none" : null)
      .text((d) => (d.estScolaire ? "réf." : formatEcart(d.ecart)));
  }

  svg.on("keydown", (evenement) => {
    const actuel = selection ?? 0;
    const deplacements = {
      ArrowLeft: Math.max(0, actuel - 1),
      ArrowRight: Math.min(moyennes.length - 1, actuel + 1),
      Home: 0,
      End: moyennes.length - 1
    };
    if (evenement.key in deplacements) {
      evenement.preventDefault();
      selection = deplacements[evenement.key];
      dessiner();
      annoncer(moyennes[selection]);
    }
  });

  svg.on("focus", () => {
    if (selection === null) {
      selection = 0;
      dessiner();
      annoncer(moyennes[0]);
    }
  });

  let largeurPrecedente = 0;
  new ResizeObserver(() => {
    if (zone.clientWidth !== largeurPrecedente) {
      largeurPrecedente = zone.clientWidth;
      dessiner();
    }
  }).observe(zone);

  dessiner();
}
