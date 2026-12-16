// Thèse 3 — alternative textuelle : tableau des seuils de rayon autour de l'Hôtel de Ville

import { formatNombre } from "../commun/format.js";
import { calculerOffre } from "./donnees.js";

const RAYONS_TABLEAU = [500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500];

function cellule(balise, texte, attributs = {}) {
  const element = document.createElement(balise);
  element.textContent = texte;
  Object.entries(attributs).forEach(([nom, valeur]) => element.setAttribute(nom, valeur));
  return element;
}

function bus(valeur) {
  return String(Math.round(valeur));
}

export function dessinerTableauThese3(conteneur, donnees) {
  const table = document.createElement("table");
  table.append(cellule(
    "caption",
    "Nombre moyen de bus par arrêt entre 7 h et 19 h dans Limoges selon le rayon autour de l'Hôtel de Ville (mardi 24 novembre 2026)"
  ));

  const thead = table.createTHead();
  const entete = thead.insertRow();
  entete.append(
    cellule("th", "Rayon", { scope: "col" }),
    cellule("th", "Arrêts dans le cercle", { scope: "col" }),
    cellule("th", "Bus par arrêt au centre", { scope: "col" }),
    cellule("th", "Bus par arrêt hors centre", { scope: "col" })
  );

  const tbody = table.createTBody();
  RAYONS_TABLEAU.forEach((r) => {
    const s = calculerOffre(donnees.arrets, r);
    const ligne = tbody.insertRow();
    ligne.append(
      cellule("th", `${formatNombre(r)}\u00a0m`, { scope: "row" }),
      cellule("td", `${s.nbCentre}/${s.totalArrets}`, { class: "nombre" }),
      cellule("td", bus(s.busCentre), { class: "nombre" }),
      cellule("td", bus(s.busHors), { class: "nombre" })
    );
  });

  conteneur.replaceChildren(table);
}
