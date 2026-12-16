// Thèse 3 — carte interactive et zoomable des arrêts de bus dans Limoges (D3, SVG)
//
// Affiche le contour de la commune (87085), chaque arrêt (un côté de rue) dimensionné
// par son nombre de bus entre 7 h et 19 h, et le cercle du centre-ville autour
// de l'Hôtel de Ville (arrêt Mairie), avec zoom/panoramique et raccourci centre-ville.

import { formatNombre } from "../commun/format.js";

const d3 = window.d3;

// Fréquence d'un arrêt : nombre de bus entre 7 h et 19 h
function frequence(a) {
  return a.busJour;
}

function texteBus(a) {
  return `${a.busJour}\u00a0bus entre 7\u00a0h et 19\u00a0h`;
}

const POLES_BASE = new Set([
  "Pl. W. Churchill",
  "Gare des Bénédictins",
  "Pôle La Bastide",
  "Pôle St Lazare",
  "Le Cluzeau"
]);

const POLES_ZOOM = new Set([
  "Pl. W. Churchill",
  "Opéra",
  "A. Dubouché",
  "Pl. Jourdan",
  "Mairie",
  "Gare des Bénédictins",
  "Pôle La Bastide",
  "Pôle St Lazare",
  "Le Cluzeau",
  "Mal Joffre"
]);

export function creerCarteArrets({
  zone,
  lecture,
  donnees,
  rayonInitial,
  boutonsZoom = {}
}) {
  const { arrets, contour, mairie } = donnees;
  // Petits arrêts d'abord, grands pôles par-dessus pour éviter qu'ils soient masqués
  const arretsTries = [...arrets].sort((a, b) => frequence(a) - frequence(b));

  let rayonM = rayonInitial;
  let selection = null;
  let transformActuelle = d3.zoomIdentity;
  let projectionActuelle = null;
  let largeurActuelle = 600;
  let hauteurActuelle = 420;

  const svg = d3.create("svg")
    .attr("tabindex", "0")
    .attr("role", "group")
    .attr("aria-roledescription", "carte interactive zoomable")
    .attr("aria-labelledby", "t3-unite-carte")
    .attr("aria-describedby", "t3-description t3-lecture");

  const infobulle = document.createElement("div");
  infobulle.className = "infobulle";
  infobulle.hidden = true;

  zone.replaceChildren(svg.node(), infobulle);

  const monde = svg.append("g").attr("class", "carte-monde");
  const calques = {
    commune: monde.append("g").attr("class", "carte-commune"),
    cercle: monde.append("g").attr("class", "carte-cercle"),
    arrets: monde.append("g").attr("class", "carte-arrets"),
    etiquettes: monde.append("g").attr("class", "carte-etiquettes"),
    mairie: monde.append("g").attr("class", "carte-mairie")
  };

  const maxFrequence = d3.max(arrets, frequence);
  const echelleRayonPoint = d3.scaleSqrt().domain([0, maxFrequence]).range([2, 11]);

  function annoncer(a) {
    if (!a) return;
    const dedans = a.distanceM <= rayonM ? "dans le centre-ville" : "hors centre-ville";
    lecture.textContent = `${a.nom} (${dedans}, à ${formatNombre(a.distanceM)} m de la Mairie) : ${texteBus(a)}, sur ${a.lignes} ligne${a.lignes > 1 ? "s" : ""}.`;
  }

  function placerInfobulle(a) {
    if (!a || !projectionActuelle) {
      infobulle.hidden = true;
      return;
    }
    const [bx, by] = projectionActuelle([a.lon, a.lat]);
    const posX = transformActuelle.applyX(bx);
    const posY = transformActuelle.applyY(by);
    const dedans = a.distanceM <= rayonM;

    infobulle.innerHTML = "";

    const titre = document.createElement("p");
    titre.className = "infobulle__mois";
    titre.textContent = a.nom;

    const l1 = document.createElement("p");
    l1.className = "infobulle__ligne";
    const cle = document.createElement("span");
    cle.className = "infobulle__cle";
    cle.style.color = dedans ? "var(--serie-maison)" : "var(--serie-appartement)";
    const val = document.createElement("span");
    val.innerHTML = `<span class="infobulle__valeur">${texteBus(a)}</span> · ${a.lignes} ligne${a.lignes > 1 ? "s" : ""}`;
    l1.append(cle, val);

    const l2 = document.createElement("p");
    l2.className = "infobulle__detail";
    l2.style.margin = "0.25rem 0 0";
    l2.textContent = `${dedans ? "Centre-ville" : "Hors centre"} · ${formatNombre(a.distanceM)} m de l'Hôtel de Ville`;

    infobulle.append(titre, l1, l2);
    infobulle.hidden = false;

    const margeX = posX > largeurActuelle * 0.65 ? -infobulle.offsetWidth - 14 : 14;
    const margeY = posY > hauteurActuelle * 0.7 ? -infobulle.offsetHeight - 10 : 12;
    infobulle.style.left = `${Math.max(6, Math.min(largeurActuelle - infobulle.offsetWidth - 6, posX + margeX))}px`;
    infobulle.style.top = `${Math.max(6, Math.min(hauteurActuelle - infobulle.offsetHeight - 6, posY + margeY))}px`;
  }

  function appliquerEchelleZoom() {
    const k = transformActuelle.k;
    monde.attr("transform", transformActuelle);

    // En zoomant, les cercles grossissent moins vite que la carte pour bien séparer les arrêts proches
    const facteurRayon = 1 / Math.pow(k, 0.55);
    calques.arrets
      .selectAll("circle")
      .attr("r", (d) => echelleRayonPoint(frequence(d)) * facteurRayon)
      .style("stroke-width", `${1 / k}px`);

    calques.commune.selectAll("path").style("stroke-width", `${1.8 / k}px`);
    calques.cercle.selectAll("path")
      .style("stroke-width", `${2.2 / k}px`)
      .style("stroke-dasharray", `${6 / k} ${4 / k}`);

    calques.mairie.selectAll("path")
      .attr("d", d3.symbol().type(d3.symbolStar).size(110 / Math.pow(k, 1.1)))
      .style("stroke-width", `${1.4 / k}px`);

    const ensembleEtiquettes = k >= 2 ? POLES_ZOOM : POLES_BASE;
    calques.etiquettes
      .selectAll("text")
      .attr("display", (d) => (largeurActuelle >= 420 && ensembleEtiquettes.has(d.nom) ? null : "none"))
      .style("font-size", `${11 / k}px`)
      .style("stroke-width", `${3 / k}px`)
      .attr("dx", (d) => (echelleRayonPoint(frequence(d)) * facteurRayon) + 4 / k);

    if (selection) {
      placerInfobulle(selection);
    }
  }

  const zoom = d3.zoom()
    .scaleExtent([1, 10])
    .on("zoom", (evenement) => {
      transformActuelle = evenement.transform;
      appliquerEchelleZoom();
    });

  svg.call(zoom).on("dblclick.zoom", null);

  function dessiner() {
    largeurActuelle = Math.max(zone.clientWidth, 280);
    hauteurActuelle = Math.round(Math.min(Math.max(largeurActuelle * 0.65, 320), 460));
    const pad = largeurActuelle < 500 ? 14 : 22;

    svg.attr("viewBox", `0 0 ${largeurActuelle} ${hauteurActuelle}`)
      .attr("width", largeurActuelle)
      .attr("height", hauteurActuelle);

    zoom.translateExtent([[0, 0], [largeurActuelle, hauteurActuelle]]);

    projectionActuelle = d3.geoMercator().fitExtent(
      [[pad, pad], [largeurActuelle - pad, hauteurActuelle - pad]],
      contour
    );
    const path = d3.geoPath(projectionActuelle);

    calques.commune
      .selectAll("path")
      .data([contour])
      .join("path")
      .attr("class", "commune__contour")
      .attr("d", path);

    const rayonDegres = (rayonM / 6_371_000) * (180 / Math.PI);
    const geoCercle = d3.geoCircle().center([mairie.lon, mairie.lat]).radius(rayonDegres)();

    calques.cercle
      .selectAll("path")
      .data([geoCercle])
      .join("path")
      .attr("class", "centre__cercle")
      .attr("d", path);

    const points = calques.arrets
      .selectAll("circle")
      .data(arretsTries, (d) => d.id)
      .join("circle")
      .attr("cx", (d) => projectionActuelle([d.lon, d.lat])[0])
      .attr("cy", (d) => projectionActuelle([d.lon, d.lat])[1])
      .attr("class", (d) => {
        const zoneClasse = d.distanceM <= rayonM ? "arret--centre" : "arret--hors";
        const actif = selection && selection.id === d.id ? " arret--actif" : "";
        return `arret ${zoneClasse}${actif}`;
      })
      .on("pointerenter pointerdown", (_, d) => {
        selection = d;
        dessiner();
        annoncer(d);
        placerInfobulle(d);
      })
      .on("pointerleave", () => {
        selection = null;
        dessiner();
        infobulle.hidden = true;
      });

    // Un seul nom par pôle : on garde le côté de rue qui a le plus de bus entre 7 h et 19 h
    const poles = [...d3.group(arrets.filter((d) => POLES_ZOOM.has(d.nom)), (d) => d.nom).values()]
      .map((groupe) => groupe.reduce((m, d) => (d.busJour > m.busJour ? d : m)));
    calques.etiquettes
      .selectAll("text")
      .data(poles, (d) => d.id)
      .join("text")
      .attr("class", "carte__etiquette")
      .attr("paint-order", "stroke")
      .attr("x", (d) => projectionActuelle([d.lon, d.lat])[0])
      .attr("y", (d) => {
        const [, py] = projectionActuelle([d.lon, d.lat]);
        if (d.nom === "Mairie") return py + 4;
        if (d.nom === "Pl. W. Churchill") return py - 4;
        return py + 3;
      })
      .text((d) => d.nom);

    const [mx, my] = projectionActuelle([mairie.lon, mairie.lat]);
    calques.mairie
      .selectAll("path")
      .data([mairie])
      .join("path")
      .attr("class", "mairie__repere")
      .attr("transform", `translate(${mx},${my})`);

    points.filter((d) => selection && selection.id === d.id).raise();
    appliquerEchelleZoom();
  }

  function zoomerSurCentre(facteur = 3.2) {
    if (!projectionActuelle) return;
    const [mx, my] = projectionActuelle([mairie.lon, mairie.lat]);
    const t = d3.zoomIdentity
      .translate(largeurActuelle / 2 - mx * facteur, hauteurActuelle / 2 - my * facteur)
      .scale(facteur);
    svg.transition().duration(350).call(zoom.transform, t);
  }

  if (boutonsZoom.plus) {
    boutonsZoom.plus.addEventListener("click", () => {
      svg.transition().duration(220).call(zoom.scaleBy, 1.6);
    });
  }
  if (boutonsZoom.moins) {
    boutonsZoom.moins.addEventListener("click", () => {
      svg.transition().duration(220).call(zoom.scaleBy, 1 / 1.6);
    });
  }
  if (boutonsZoom.centre) {
    boutonsZoom.centre.addEventListener("click", () => zoomerSurCentre(3.2));
  }
  if (boutonsZoom.reset) {
    boutonsZoom.reset.addEventListener("click", () => {
      svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
    });
  }

  svg.on("keydown", (evenement) => {
    const tries = [...arrets].sort((a, b) => frequence(b) - frequence(a));
    const indexActuel = selection ? tries.findIndex((a) => a.id === selection.id) : -1;
    let suivant = null;
    if (evenement.key === "ArrowRight" || evenement.key === "ArrowDown") {
      suivant = tries[Math.min(tries.length - 1, indexActuel + 1)];
    } else if (evenement.key === "ArrowLeft" || evenement.key === "ArrowUp") {
      suivant = tries[Math.max(0, indexActuel <= 0 ? 0 : indexActuel - 1)];
    } else if (evenement.key === "Home") {
      suivant = tries[0];
    } else if (evenement.key === "End") {
      suivant = tries[tries.length - 1];
    } else if (evenement.key === "+") {
      svg.transition().duration(200).call(zoom.scaleBy, 1.5);
      return;
    } else if (evenement.key === "-") {
      svg.transition().duration(200).call(zoom.scaleBy, 1 / 1.5);
      return;
    } else if (evenement.key === "Escape") {
      selection = null;
      dessiner();
      infobulle.hidden = true;
      return;
    }

    if (suivant) {
      evenement.preventDefault();
      selection = suivant;
      dessiner();
      annoncer(suivant);
      placerInfobulle(suivant);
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

  return {
    majRayon(nouveauRayonM) {
      rayonM = nouveauRayonM;
      dessiner();
      if (selection) annoncer(selection);
    }
  };
}
