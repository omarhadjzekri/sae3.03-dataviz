// Thèse 5 — alternative textuelle : tableau des moyennes par période

import { formatEcart, formatNombre } from "../commun/format.js";

function cellule(balise, texte, attributs = {}) {
  const element = document.createElement(balise);
  element.textContent = texte;
  Object.entries(attributs).forEach(([nom, valeur]) => element.setAttribute(nom, valeur));
  return element;
}

/**
 * Remplace le contenu de `conteneur` par un tableau des moyennes par période
 * (jours de semaine ordinaires, hors week-ends, jours fériés, 15/05/2026 et 31/08/2026).
 */
export function dessinerTableauThese5(conteneur, moyennes) {
  const table = document.createElement("table");
  table.append(cellule(
    "caption",
    "Passages de bus prévus par jour dans Limoges (jours de semaine ordinaires, septembre 2025 à août 2026)"
  ));

  const thead = table.createTHead();
  const entete = thead.insertRow();
  entete.append(
    cellule("th", "Période", { scope: "col" }),
    cellule("th", "Jours", { scope: "col" }),
    cellule("th", "Moyenne / jour", { scope: "col" }),
    cellule("th", "Écart avec la période scolaire", { scope: "col" }),
    cellule("th", "Min – Max", { scope: "col" })
  );

  const tbody = table.createTBody();
  moyennes.forEach((m) => {
    const ligne = tbody.insertRow();
    ligne.append(
      cellule("th", m.periode, { scope: "row" }),
      cellule("td", formatNombre(m.jours), { class: "nombre" }),
      cellule("td", formatNombre(m.moyenne), { class: "nombre" }),
      cellule("td", m.estScolaire ? "Référence" : formatEcart(m.ecart), { class: "nombre" }),
      cellule("td", `${formatNombre(m.min)} – ${formatNombre(m.max)}`, { class: "nombre" })
    );
  });

  conteneur.replaceChildren(table);
}
