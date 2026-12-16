// Thèse 3 — barres comparatives du nombre de bus entre 7 h et 19 h (D3, SVG)
//
// Compare le nombre moyen de bus par arrêt entre 7 h et 19 h dans le centre-ville
// (rayon réglable autour de l'Hôtel de Ville) et dans le reste de Limoges.

import { formatNombre } from "../commun/format.js";

const d3 = window.d3;

const MARGES = { haut: 16, droite: 90, bas: 36, gauche: 140 };
const MARGES_ETROIT = { haut: 16, droite: 70, bas: 34, gauche: 104 };
const MAX_BUS = 150;

function bus(valeur) {
  return String(Math.round(valeur));
}

export function creerBarresConcentration({ zone, lecture, resume, statsInitiales }) {
  let stats = statsInitiales;

  const svg = d3.create("svg")
    .attr("tabindex", "0")
    .attr("role", "group")
    .attr("aria-roledescription", "graphique en barres")
    .attr("aria-labelledby", "t3-unite-barres")
    .attr("aria-describedby", "t3-description t3-lecture-barres");

  zone.replaceChildren(svg.node());

  const calques = {
    grille: svg.append("g").attr("class", "grille"),
    axeX: svg.append("g").attr("class", "axe axe--x"),
    axeY: svg.append("g").attr("class", "axe axe--y"),
    barres: svg.append("g").attr("class", "barres-empilees")
  };

  function majResume() {
    const texte =
      `Rayon ${formatNombre(stats.rayonM)} m : au centre-ville, un arrêt voit passer en moyenne ` +
      `${bus(stats.busCentre)} bus entre 7 h et 19 h ; ailleurs dans Limoges, ${bus(stats.busHors)}.`;
    if (resume) resume.textContent = texte;
    if (lecture) lecture.textContent = texte;
  }

  function dessiner() {
    const largeur = Math.max(zone.clientWidth, 280);
    const etroit = largeur < 520;
    const m = etroit ? MARGES_ETROIT : MARGES;
    const hauteur = etroit ? 150 : 160;

    svg.attr("viewBox", `0 0 ${largeur} ${hauteur}`).attr("width", largeur).attr("height", hauteur);

    const x = d3.scaleLinear().domain([0, MAX_BUS]).range([m.gauche, largeur - m.droite]);
    const y = d3.scaleBand()
      .domain(stats.comparaison.map((d) => d.cle))
      .range([m.haut, hauteur - m.bas])
      .padding(0.32);

    const graduations = [0, 25, 50, 75, 100, 125, 150];

    calques.grille
      .selectAll("line")
      .data(graduations)
      .join("line")
      .attr("x1", (d) => x(d))
      .attr("x2", (d) => x(d))
      .attr("y1", m.haut)
      .attr("y2", hauteur - m.bas);

    calques.axeX
      .attr("transform", `translate(0,${hauteur - m.bas})`)
      .call(
        d3.axisBottom(x)
          .tickValues(graduations)
          .tickFormat((d) => `${d}`)
          .tickSizeOuter(0)
      );

    calques.axeY
      .attr("transform", `translate(${m.gauche},0)`)
      .call(d3.axisLeft(y).tickSize(0).tickPadding(10))
      .call((g) => g.select(".domain").remove());

    const lignes = calques.barres
      .selectAll("g.ligne-barre")
      .data(stats.comparaison, (d) => d.cle)
      .join((enter) => {
        const g = enter.append("g").attr("class", "ligne-barre");
        g.append("rect");
        g.append("text").attr("class", "barre-label-hors");
        return g;
      });

    lignes.select("rect")
      .attr("class", (d) => (d.centre ? "barre-centre" : "barre-hors"))
      .attr("x", x(0))
      .attr("y", (d) => y(d.cle))
      .attr("width", (d) => Math.max(2, x(Math.min(d.valeur, MAX_BUS)) - x(0)))
      .attr("height", y.bandwidth());

    lignes.select("text")
      .attr("x", (d) => x(Math.min(d.valeur, MAX_BUS)) + 8)
      .attr("y", (d) => y(d.cle) + y.bandwidth() / 2 + 4)
      .attr("text-anchor", "start")
      .text((d) => `${bus(d.valeur)} bus`);
  }

  let largeurPrecedente = 0;
  new ResizeObserver(() => {
    if (zone.clientWidth !== largeurPrecedente) {
      largeurPrecedente = zone.clientWidth;
      dessiner();
    }
  }).observe(zone);

  majResume();
  dessiner();

  return {
    majStats(nouvellesStats) {
      stats = nouvellesStats;
      majResume();
      dessiner();
    }
  };
}
