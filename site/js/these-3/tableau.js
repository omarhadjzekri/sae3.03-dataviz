// Thèse 3 — alternative textuelle : tableau des seuils de rayon autour de l'Hôtel de Ville

import { formatNombre } from "../commun/format.js";
import { calculerIntervalle } from "./donnees.js";

const RAYONS_TABLEAU = [500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500];

function cellule(balise, texte, attributs = {}) {
  const element = document.createElement(balise);
  element.textContent = texte;
  Object.entries(attributs).forEach(([nom, valeur]) => element.setAttribute(nom, valeur));
  return element;
}

function minutes(valeur) {
  return `${valeur.toFixed(1).replace(".", ",")}\u00a0min`;
}

export function dessinerTableauThese3(conteneur, donnees) {
  const table = document.createElement("table");
  table.append(cellule(
    "caption",
    "Intervalle typique entre deux bus (7 h – 19 h) dans Limoges selon le rayon autour de l'Hôtel de Ville (mardi 24 novembre 2026)"
  ));

  const thead = table.createTHead();
  const entete = thead.insertRow();
  entete.append(
    cellule("th", "Rayon", { scope: "col" }),
    cellule("th", "Arrêts au centre", { scope: "col" }),
    cellule("th", "Intervalle au centre", { scope: "col" }),
    cellule("th", "Intervalle hors centre", { scope: "col" }),
    cellule("th", "Écart", { scope: "col" })
  );

  const tbody = table.createTBody();
  RAYONS_TABLEAU.forEach((r) => {
    const s = calculerIntervalle(donnees.arrets, r);
    const ligne = tbody.insertRow();
    ligne.append(
      cellule("th", `${formatNombre(r)}\u00a0m`, { scope: "row" }),
      cellule("td", `${s.nbCentre}/${s.totalArrets}`, { class: "nombre" }),
      cellule("td", minutes(s.intervalleCentre), { class: "nombre" }),
      cellule("td", minutes(s.intervalleHors), { class: "nombre" }),
      cellule("td", `×${s.ratio.toFixed(1).replace(".", ",")}`, { class: "nombre" })
    );
  });

  conteneur.replaceChildren(table);
}
