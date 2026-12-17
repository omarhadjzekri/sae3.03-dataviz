// Thèse 2 — graphique des écarts : dans chaque zone de distance à l'Hôtel de Ville, prix médian au m²
// de la moitié des ventes la mieux desservie face à l'autre moitié, avec la marge à 95 % (T2-003).

import { formatNombre as fmt } from "../commun/format.js";

const d3 = window.d3;

export function creerEcarts({ zone, verdict }) {
  let type = "Appartement";

  function dessiner() {
    const types = type === "Tous" ? ["Appartement", "Maison"] : [type];
    const L = Math.max(zone.clientWidth, 280);
    const ligne = 34, haut = 30, gauche = L < 480 ? 104 : 130, droite = 16;
    const H = haut + types.length * (3 * ligne + 34);
    const bornes = types.flatMap((t) => verdict[t]).flatMap((d) => [d.mieux[1], d.mieux[2], d.moins[1], d.moins[2]]);
    const x = d3.scaleLinear().domain([d3.min(bornes) - 40, d3.max(bornes) + 40]).nice().range([gauche, L - droite]);
    const svg = d3.create("svg").attr("viewBox", `0 0 ${L} ${H}`).attr("width", L).attr("height", H)
      .attr("role", "img").attr("aria-label", "Prix médian au m² de la moitié des ventes la mieux desservie et de l'autre moitié, dans chaque zone");
    svg.append("g").attr("class", "axe").attr("transform", `translate(0,${haut - 6})`)
      .call(d3.axisTop(x).ticks(L < 480 ? 4 : 6).tickFormat((v) => `${fmt(v)}\u00a0€`));
    let y0 = haut + 8;
    for (const t of types) {
      if (types.length > 1) {
        svg.append("text").attr("class", "ecart__type").attr("x", 0).attr("y", y0 + 6).text(t === "Appartement" ? "Appartements" : "Maisons");
        y0 += 18;
      }
      verdict[t].forEach((d, i) => {
        const y = y0 + i * ligne + ligne / 2;
        const g = svg.append("g");
        g.append("line").attr("class", "ecart__fond").attr("x1", gauche).attr("x2", L - droite).attr("y1", y).attr("y2", y);
        g.append("text").attr("class", "ecart__zone").attr("x", 0).attr("y", y + 4).text(d.zone);
        for (const [cle, classe, dy, libelle] of [["moins", "ecart--moins", 5, "Autre moitié"], ["mieux", "ecart--mieux", -5, "Moitié la mieux desservie"]]) {
          const [m, b, h] = d[cle];
          g.append("line").attr("class", `ecart__marge ${classe}`).attr("x1", x(b)).attr("x2", x(h)).attr("y1", y + dy).attr("y2", y + dy);
          g.append("circle").attr("class", `ecart__point ${classe}`).attr("cx", x(m)).attr("cy", y + dy).attr("r", 5.5)
            .append("title").text(`${d.zone}, ${libelle.toLowerCase()} : ${fmt(m)}\u00a0€/m² (marge de ${fmt(b)} à ${fmt(h)}\u00a0€)`);
        }
      });
      y0 += 3 * ligne + 16;
    }
    zone.replaceChildren(svg.node());
  }

  let largeurPrecedente = 0;
  new ResizeObserver(() => {
    if (zone.clientWidth !== largeurPrecedente) { largeurPrecedente = zone.clientWidth; dessiner(); }
  }).observe(zone);

  return {
    changerType(t) {
      type = t;
      dessiner();
    }
  };
}
