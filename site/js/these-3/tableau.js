// Thèse 3 — alternative textuelle : tableau des seuils de rayon autour de l'Hôtel de Ville

import { formatNombre } from "../commun/format.js";
import { calculerConcentration } from "./donnees.js";

const RAYONS_TABLEAU = [500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500];

function cellule(balise, texte, attributs = {}) {
  const element = document.createElement(balise);
  element.textContent = texte;
  Object.entries(attributs).forEach(([nom, valeur]) => element.setAttribute(nom, valeur));
  return element;
}

function pct(ratio) {
  return `${(ratio * 100).toFixed(1).replace(".", ",")}\u00a0%`;
}

export function dessinerTableauThese3(conteneur, donnees) {
  const table = document.createElement("table");
  table.append(cellule(
    "caption",
    "Concentration des passages de bus dans Limoges selon le rayon autour de l'Hôtel de Ville (mardi 24 novembre 2026)"
  ));

  const thead = table.createTHead();
  const entete = thead.insertRow();
  entete.append(
    cellule("th", "Rayon", { scope: "col" }),
    cellule("th", "Part de la surface", { scope: "col" }),
    cellule("th", "Arrêts au centre", { scope: "col" }),
    cellule("th", "Passages au centre", { scope: "col" }),
    cellule("th", "Passages / arrêt (centre vs hors)", { scope: "col" })
  );

  const tbody = table.createTBody();
  RAYONS_TABLEAU.forEach((r) => {
    const s = calculerConcentration(donnees.arrets, donnees.surfaceTotaleKm2, r);
    const ligne = tbody.insertRow();
    ligne.append(
      cellule("th", `${formatNombre(r)}\u00a0m`, { scope: "row" }),
      cellule("td", pct(s.partSurfaceCentre), { class: "nombre" }),
      cellule("td", `${s.nbCentre}/${s.totalArrets} (${pct(s.partArretsCentre)})`, { class: "nombre" }),
      cellule("td", `${formatNombre(s.passagesCentre)} (${pct(s.partPassagesCentre)})`, { class: "nombre" }),
      cellule("td", `${formatNombre(s.moyCentre)} vs ${formatNombre(s.moyHors)} (×${s.ratioMoyenne.toFixed(1).replace(".", ",")})`, { class: "nombre" })
    );
  });

  conteneur.replaceChildren(table);
}
