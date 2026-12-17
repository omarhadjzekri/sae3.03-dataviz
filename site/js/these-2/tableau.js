// Thèse 2 — alternative textuelle : prix médian au m² par zone de distance, moitié la mieux desservie et autre moitié

import { formatNombre } from "../commun/format.js";

function cellule(balise, texte, attributs = {}) {
  const element = document.createElement(balise);
  element.textContent = texte;
  Object.entries(attributs).forEach(([nom, valeur]) => element.setAttribute(nom, valeur));
  return element;
}

function km(metres) {
  return (metres / 1000).toFixed(1).replace(".", ",");
}

function prix([mediane, basse, haute]) {
  return `${formatNombre(mediane)} € (${formatNombre(basse)} à ${formatNombre(haute)})`;
}

// Écart net quand les deux marges ne se chevauchent pas
function ecartNet(mieux, moins) {
  if (mieux[1] > moins[2]) return "Oui, plus cher";
  if (mieux[2] < moins[1]) return "Oui, moins cher";
  return "Non";
}

export function dessinerTableauThese2(conteneur, verdict) {
  const table = document.createElement("table");
  table.append(cellule(
    "caption",
    "Prix médian au m² (euros de juin 2026) et marge d'incertitude, selon la distance à l'Hôtel de Ville et la desserte de l'arrêt le plus proche"
  ));

  const entete = table.createTHead().insertRow();
  entete.append(
    cellule("th", "Type", { scope: "col" }),
    cellule("th", "Zone", { scope: "col" }),
    cellule("th", "Moitié la mieux desservie", { scope: "col" }),
    cellule("th", "Autre moitié", { scope: "col" }),
    cellule("th", "Écart net ?", { scope: "col" })
  );

  const tbody = table.createTBody();
  for (const [type, libelle] of [["Appartement", "Appartements"], ["Maison", "Maisons"]]) {
    for (const z of verdict[type]) {
      const ligne = tbody.insertRow();
      ligne.append(
        cellule("th", libelle, { scope: "row" }),
        cellule("td", `${z.zone} (${km(z.distanceMin)} à ${km(z.distanceMax)} km)`),
        cellule("td", prix(z.mieux), { class: "nombre" }),
        cellule("td", prix(z.moins), { class: "nombre" }),
        cellule("td", ecartNet(z.mieux, z.moins))
      );
    }
  }

  conteneur.replaceChildren(table);
}
