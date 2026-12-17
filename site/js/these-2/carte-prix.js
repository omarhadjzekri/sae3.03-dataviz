// Thèse 2 — carte des prix : hexagones de 500 m (prix médian au m²), arrêts (bus entre 7 h et 19 h)
// et les trois zones de distance à l'Hôtel de Ville utilisées pour le verdict (T2-003, T2-004).

import { formatNombre as fmt } from "../commun/format.js";
import { MAIRIE as mairie, NOMS_ZONES } from "./donnees.js";

const d3 = window.d3;

export function creerCartePrix({ zone, legende, unite, lecture, donnees, boutonsZoom, caseArrets }) {
  const { ventes, arrets, limites, contour } = donnees;
  const LARGEUR_HEXA_M = 500;
  const COULEURS = ["#fff1b8", "#f6c26b", "#e0803a", "#b4461b", "#5e1f08"];
  const POLES = new Set(["Pl. W. Churchill", "Gare des Bénédictins", "Pôle La Bastide", "Pôle St Lazare", "Le Cluzeau", "Beaubreuil C.C."]);
  const rayonArret = d3.scaleSqrt().domain([0, d3.max(arrets, (a) => a.bus)]).range([0.8, 6.5]);
  const distanceM = (a, b) => d3.geoDistance(a, b) * 6_371_000;

  let type = "Appartement";
  let transformActuelle = d3.zoomIdentity;
  let projection, largeur, hauteur;

  const svg = d3.create("svg").attr("tabindex", "0").attr("role", "img").attr("aria-labelledby", "t2-unite");
  const infobulle = document.createElement("div");
  infobulle.className = "infobulle";
  infobulle.hidden = true;
  zone.replaceChildren(svg.node(), infobulle);
  const monde = svg.append("g");
  const calques = {
    fond: monde.append("g"), hexas: monde.append("g"), contour: monde.append("g"), zones: monde.append("g"),
    arrets: monde.append("g"), etiquettes: monde.append("g"), mairie: monde.append("g")
  };

  function bulle(px, py, titre, lignes) {
    infobulle.innerHTML = "";
    const t = document.createElement("p");
    t.className = "infobulle__mois";
    t.textContent = titre;
    infobulle.append(t);
    for (const texte of lignes) {
      const p = document.createElement("p");
      p.className = "infobulle__detail";
      p.style.margin = "0.2rem 0 0";
      p.textContent = texte;
      infobulle.append(p);
    }
    infobulle.hidden = false;
    const x = transformActuelle.applyX(px), y = transformActuelle.applyY(py);
    const dx = x > largeur * 0.6 ? -infobulle.offsetWidth - 14 : 14;
    const dy = y > hauteur * 0.65 ? -infobulle.offsetHeight - 10 : 12;
    infobulle.style.left = `${Math.max(6, Math.min(largeur - infobulle.offsetWidth - 6, x + dx))}px`;
    infobulle.style.top = `${Math.max(6, Math.min(hauteur - infobulle.offsetHeight - 6, y + dy))}px`;
    lecture.textContent = `${titre} : ${lignes.join(", ")}.`;
  }
  function cacher() {
    infobulle.hidden = true;
    calques.hexas.selectAll("path").classed("hexa--actif", false);
    calques.arrets.selectAll("circle").classed("arret-t2--actif", false);
  }

  // Grille d'hexagones fixée sur le terrain (en mètres, à partir de l'Hôtel de Ville) :
  // elle ne dépend pas de la taille de l'écran. Chaque vente va dans l'hexagone qui la contient.
  const M_PAR_DEG_LAT = 111_320;
  const M_PAR_DEG_LON = 111_320 * Math.cos((mairie[1] * Math.PI) / 180);
  const versMetres = ([lon, lat]) => [(lon - mairie[0]) * M_PAR_DEG_LON, (lat - mairie[1]) * M_PAR_DEG_LAT];
  const versDegres = ([x, y]) => [mairie[0] + x / M_PAR_DEG_LON, mairie[1] + y / M_PAR_DEG_LAT];
  const R_HEXA = LARGEUR_HEXA_M / Math.sqrt(3); // du centre à un sommet
  const PAS_X = LARGEUR_HEXA_M, PAS_Y = R_HEXA * 1.5;
  const centreCellule = (l, c) => [c * PAS_X + (Math.abs(l) % 2 ? PAS_X / 2 : 0), -l * PAS_Y];

  function celluleDe([x, y]) {
    const l0 = Math.round(-y / PAS_Y);
    let meilleure = null, dMin = Infinity;
    for (let l = l0 - 1; l <= l0 + 1; l++) {
      const dec = Math.abs(l) % 2 ? PAS_X / 2 : 0, c0 = Math.round((x - dec) / PAS_X);
      for (let c = c0 - 1; c <= c0 + 1; c++) {
        const [cx, cy] = centreCellule(l, c);
        const d = (x - cx) ** 2 + (y - cy) ** 2;
        if (d < dMin) { dMin = d; meilleure = [l, c]; }
      }
    }
    return meilleure;
  }

  const cache = new Map();
  function hexagones() {
    if (cache.has(type)) return cache.get(type);
    const cellules = new Map();
    const ajouter = (l, c) => {
      const cle = `${l},${c}`;
      if (!cellules.has(cle)) {
        const centre = centreCellule(l, c);
        const sommets = d3.range(6).map((i) => {
          const a = (Math.PI / 3) * i + Math.PI / 6;
          return versDegres([centre[0] + R_HEXA * Math.cos(a), centre[1] + R_HEXA * Math.sin(a)]);
        });
        cellules.set(cle, { geo: versDegres(centre), sommets, prix: [] });
      }
      return cellules.get(cle);
    };
    // Hexagones dont le centre est dans Limoges
    const [[o, s], [e, n]] = d3.geoBounds(contour);
    const [xMin, yMin] = versMetres([o, s]), [xMax, yMax] = versMetres([e, n]);
    for (let l = Math.floor(-yMax / PAS_Y) - 1; l <= Math.ceil(-yMin / PAS_Y) + 1; l++) {
      for (let c = Math.floor(xMin / PAS_X) - 1; c <= Math.ceil(xMax / PAS_X) + 1; c++) {
        if (d3.geoContains(contour, versDegres(centreCellule(l, c)))) ajouter(l, c);
      }
    }
    // Chaque vente dans son hexagone (on garde aussi les hexagones du bord qui ont des ventes)
    for (const v of ventes) {
      if (type !== "Tous" && v.type !== type) continue;
      const [l, c] = celluleDe(versMetres([v.lon, v.lat]));
      ajouter(l, c).prix.push(v.prix);
    }
    const liste = [...cellules.values()];
    liste.forEach((c) => { c.mediane = c.prix.length ? d3.median(c.prix) : null; });
    cache.set(type, liste);
    return liste;
  }

  const zoom = d3.zoom().scaleExtent([1, 10]).on("zoom", (e) => {
    transformActuelle = e.transform;
    echelleZoom();
    cacher();
  });
  svg.call(zoom).on("dblclick.zoom", null);

  function echelleZoom() {
    const k = transformActuelle.k;
    monde.attr("transform", transformActuelle);
    const f = 1 / Math.pow(k, 0.55);
    calques.arrets.selectAll("circle").attr("r", (d) => rayonArret(d.bus) * f).style("stroke-width", `${1 / k}px`);
    calques.hexas.selectAll("path").style("stroke-width", `${0.8 / k}px`);
    calques.contour.selectAll("path").style("stroke-width", `${2 / k}px`);
    calques.fond.selectAll("path").style("stroke-width", "0");
    calques.zones.selectAll("path").style("stroke-width", `${2 / k}px`).style("stroke-dasharray", `${6 / k} ${4 / k}`);
    calques.zones.selectAll("text").style("font-size", `${12 / k}px`).style("stroke-width", `${3 / k}px`)
      .attr("display", k >= 2 ? null : "none"); // noms des zones lisibles seulement une fois zoomé
    calques.mairie.selectAll("path").attr("d", d3.symbol(d3.symbolStar, 120 / Math.pow(k, 1.1))()).style("stroke-width", `${1.4 / k}px`);
    calques.etiquettes.selectAll("text").style("font-size", `${11 / k}px`).style("stroke-width", `${3 / k}px`)
      .attr("display", largeur >= 420 ? null : "none");
  }

  function dessiner() {
    largeur = Math.max(zone.clientWidth, 280);
    hauteur = Math.round(Math.min(Math.max(largeur * 0.85, 360), 680));
    const marge = largeur < 500 ? 14 : 22;
    svg.attr("viewBox", `0 0 ${largeur} ${hauteur}`).attr("width", largeur).attr("height", hauteur);
    zoom.translateExtent([[0, 0], [largeur, hauteur]]);
    projection = d3.geoMercator().fitExtent([[marge, marge], [largeur - marge, hauteur - marge]], contour);
    const path = d3.geoPath(projection);

    calques.fond.selectAll("path").data([contour]).join("path").attr("class", "commune__contour").attr("d", path);
    calques.contour.selectAll("path").data([contour]).join("path").attr("class", "contour-dessus").attr("d", path);

    const liste = hexagones();
    liste.forEach((c) => { [c.cx, c.cy] = projection(c.geo); });
    const medianes = liste.filter((c) => c.mediane != null).map((c) => c.mediane).sort(d3.ascending);
    const bas = d3.quantile(medianes, 0.05), haut = d3.quantile(medianes, 0.95);
    const couleur = d3.scaleSequential(d3.interpolateRgbBasis(COULEURS)).domain([bas, haut]).clamp(true);
    const libelle = { Appartement: "appartements", Maison: "maisons", Tous: "logements" }[type];
    const accord = type === "Maison" ? "vendues" : "vendus";

    calques.hexas.selectAll("path").data(liste).join("path")
      .attr("d", (c) => `M${c.sommets.map((s) => projection(s).join(",")).join("L")}Z`)
      .attr("class", (c) => (c.mediane == null ? "hexa hexa--vide" : "hexa"))
      .style("fill", (c) => (c.mediane == null ? null : couleur(c.mediane)))
      .on("pointerenter", (e, c) => {
        cacher();
        d3.select(e.currentTarget).classed("hexa--actif", true).raise();
        const dist = `à ${(distanceM(c.geo, mairie) / 1000).toFixed(1).replace(".", ",")} km de l'Hôtel de Ville`;
        bulle(c.cx, c.cy, c.mediane == null ? `Aucune vente de ${libelle}` : `${fmt(c.mediane)} €/m²`,
          c.mediane == null ? [dist] : [`prix médian de ${c.prix.length} ${c.prix.length > 1 ? libelle : libelle.slice(0, -1)} ${accord.slice(0, -1)}${c.prix.length > 1 ? "s" : ""}`, dist]);
      })
      .on("pointerleave", cacher);

    calques.arrets.selectAll("circle").data(arrets).join("circle")
      .attr("class", "arret-t2")
      .attr("cx", (d) => projection([d.lon, d.lat])[0])
      .attr("cy", (d) => projection([d.lon, d.lat])[1])
      .on("pointerenter", (e, d) => {
        cacher();
        d3.select(e.currentTarget).classed("arret-t2--actif", true);
        const [px, py] = projection([d.lon, d.lat]);
        bulle(px, py, d.nom, [`${d.bus} bus entre 7 h et 19 h`, `à ${(distanceM([d.lon, d.lat], mairie) / 1000).toFixed(1).replace(".", ",")} km de l'Hôtel de Ville`]);
      })
      .on("pointerleave", cacher);

    // Les trois zones de distance utilisées pour le verdict (seulement pour un type de logement)
    const rayons = type === "Tous" ? [] : limites[type];
    calques.zones.selectAll("path").data(rayons).join("path").attr("class", "zone-t2")
      .attr("d", (r) => path(d3.geoCircle().center(mairie).radius((r / 6_371_000) * 180 / Math.PI)()));
    const noms = type === "Tous" ? [] : NOMS_ZONES;
    calques.zones.selectAll("text").data(noms).join("text").attr("class", "carte__etiquette zone-t2__nom").attr("paint-order", "stroke")
      .attr("text-anchor", "middle")
      .attr("x", projection(mairie)[0])
      .attr("y", (n, i) => {
        const r = i === 0 ? rayons[0] * 0.55 : i === 1 ? (rayons[0] + rayons[1]) / 2 : rayons[1] + 450;
        return projection([mairie[0], mairie[1] - (r / 6_371_000) * 180 / Math.PI])[1] + 4;
      })
      .text((n) => n);

    const poles = [...d3.group(arrets.filter((a) => POLES.has(a.nom)), (a) => a.nom).values()].map((g) => g[0]);
    calques.etiquettes.selectAll("text").data(poles, (d) => d.nom).join("text")
      .attr("class", "carte__etiquette").attr("paint-order", "stroke")
      .attr("x", (d) => projection([d.lon, d.lat])[0] + 9)
      .attr("y", (d) => projection([d.lon, d.lat])[1] + 4)
      .text((d) => d.nom);

    const [mx, my] = projection(mairie);
    calques.mairie.selectAll("path").data([0]).join("path").attr("class", "mairie__repere").attr("transform", `translate(${mx},${my})`);

    const barre = d3.range(5).map((i) => couleur(bas + (i / 4) * (haut - bas))).join(",");
    legende.innerHTML =
      `<span class="legende-carte__item legende-degrade">${fmt(bas)} € <span class="legende-degrade__barre" style="background:linear-gradient(90deg,${barre})"></span> ${fmt(haut)} €/m²</span>` +
      `<span class="legende-carte__item"><span class="legende-carte__pastille legende-carte__pastille--vide"></span> Aucune vente</span>` +
      `<span class="legende-carte__item"><span class="legende-carte__pastille legende-carte__pastille--arret"></span> Arrêt (plus grand = plus de bus)</span>` +
      `<span class="legende-carte__item">★ Hôtel de Ville</span>` +
      (type === "Tous" ? "" : `<span class="legende-carte__item"><span class="legende-carte__trait"></span> Zones de distance</span>`);
    unite.textContent = `Prix médian au m² des ${libelle} ${accord}, et bus par arrêt entre 7 h et 19 h`;

    echelleZoom();
  }

  boutonsZoom.plus.addEventListener("click", () => svg.transition().duration(220).call(zoom.scaleBy, 1.6));
  boutonsZoom.moins.addEventListener("click", () => svg.transition().duration(220).call(zoom.scaleBy, 1 / 1.6));
  boutonsZoom.reset.addEventListener("click", () => svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity));
  boutonsZoom.centre.addEventListener("click", () => {
    const [mx, my] = projection(mairie), f = 3;
    svg.transition().duration(350).call(zoom.transform, d3.zoomIdentity.translate(largeur / 2 - mx * f, hauteur / 2 - my * f).scale(f));
  });

  caseArrets.addEventListener("change", () => {
    cacher();
    calques.arrets.attr("display", caseArrets.checked ? null : "none");
  });

  let largeurPrecedente = 0;
  new ResizeObserver(() => {
    if (zone.clientWidth !== largeurPrecedente) { largeurPrecedente = zone.clientWidth; dessiner(); }
  }).observe(zone);

  return {
    changerType(t) {
      type = t;
      cacher();
      dessiner();
    }
  };
}
