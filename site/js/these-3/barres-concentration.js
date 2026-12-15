// Thèse 3 — barres comparatives de concentration (D3, SVG)
//
// Compare la part de la surface, des arrêts et des passages captée par le
// centre-ville (rayon réglable autour de l'Hôtel de Ville) vs le reste de Limoges.

import { formatNombre } from "../commun/format.js";

const d3 = window.d3;

const MARGES = { haut: 24, droite: 24, bas: 36, gauche: 120 };
const MARGES_ETROIT = { haut: 22, droite: 14, bas: 34, gauche: 94 };

function pct(ratio) {
  return `${(ratio * 100).toFixed(1).replace(".", ",")}\u202f%`;
}

export function creerBarresConcentration({ zone, lecture, resume, statsInitiales }) {
  let stats = statsInitiales;

  const svg = d3.create("svg")
    .attr("tabindex", "0")
    .attr("role", "group")
    .attr("aria-roledescription", "graphique en barres empilées")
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
    if (resume) {
      resume.textContent =
        `Rayon ${formatNombre(stats.rayonM)} m : ${pct(stats.partSurfaceCentre)} de la surface, ` +
        `${pct(stats.partArretsCentre)} des arrêts (${stats.nbCentre}/${stats.totalArrets}), ` +
        `${pct(stats.partPassagesCentre)} des passages (${formatNombre(stats.passagesCentre)}/${formatNombre(stats.totalPassages)}) — ` +
        `soit ${formatNombre(stats.moyCentre)} passages/arrêt au centre contre ${formatNombre(stats.moyHors)} hors centre (×${stats.ratioMoyenne.toFixed(1).replace(".", ",")}).`;
    }
    if (lecture) {
      lecture.textContent =
        `Dans un rayon de ${formatNombre(stats.rayonM)} mètres : le centre-ville représente ${pct(stats.partSurfaceCentre)} de la surface de Limoges, ` +
        `${pct(stats.partArretsCentre)} des arrêts et ${pct(stats.partPassagesCentre)} des passages de bus.`;
    }
  }

  function dessiner() {
    const largeur = Math.max(zone.clientWidth, 280);
    const etroit = largeur < 520;
    const m = etroit ? MARGES_ETROIT : MARGES;
    const hauteur = etroit ? 210 : 230;

    svg.attr("viewBox", `0 0 ${largeur} ${hauteur}`).attr("width", largeur).attr("height", hauteur);

    const x = d3.scaleLinear().domain([0, 1]).range([m.gauche, largeur - m.droite]);
    const y = d3.scaleBand()
      .domain(stats.comparaison.map((d) => d.cle))
      .range([m.haut, hauteur - m.bas])
      .padding(0.32);

    calques.grille
      .selectAll("line")
      .data([0, 0.25, 0.5, 0.75, 1])
      .join("line")
      .attr("x1", (d) => x(d))
      .attr("x2", (d) => x(d))
      .attr("y1", m.haut)
      .attr("y2", hauteur - m.bas);

    calques.axeX
      .attr("transform", `translate(0,${hauteur - m.bas})`)
      .call(
        d3.axisBottom(x)
          .tickValues([0, 0.25, 0.5, 0.75, 1])
          .tickFormat((d) => `${Math.round(d * 100)}\u202f%`)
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
        g.append("rect").attr("class", "barre-centre");
        g.append("rect").attr("class", "barre-hors");
        g.append("text").attr("class", "barre-label-centre");
        g.append("text").attr("class", "barre-label-hors");
        return g;
      });

    lignes.select(".barre-centre")
      .attr("x", x(0))
      .attr("y", (d) => y(d.cle))
      .attr("width", (d) => Math.max(2, x(d.centre) - x(0)))
      .attr("height", y.bandwidth());

    lignes.select(".barre-hors")
      .attr("x", (d) => x(d.centre))
      .attr("y", (d) => y(d.cle))
      .attr("width", (d) => Math.max(0, x(1) - x(d.centre)))
      .attr("height", y.bandwidth());

    lignes.select(".barre-label-centre")
      .attr("x", (d) => {
        const w = x(d.centre) - x(0);
        return w > 54 ? x(d.centre / 2) : x(d.centre) + 6;
      })
      .attr("y", (d) => y(d.cle) + y.bandwidth() / 2 + 4)
      .attr("text-anchor", (d) => (x(d.centre) - x(0) > 54 ? "middle" : "start"))
      .attr("class", (d) =>
        x(d.centre) - x(0) > 54
          ? "barre-label-centre barre-label--clair"
          : "barre-label-centre barre-label--sombre"
      )
      .text((d) => pct(d.centre));

    lignes.select(".barre-label-hors")
      .attr("x", x(1) - 8)
      .attr("y", (d) => y(d.cle) + y.bandwidth() / 2 + 4)
      .attr("text-anchor", "end")
      .attr("display", (d) => (x(1) - x(d.centre) > 72 ? null : "none"))
      .text((d) => (etroit ? pct(d.hors) : `${pct(d.hors)} hors centre`));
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
