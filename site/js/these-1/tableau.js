// Thèse 1 — alternative textuelle : tableau de toutes les valeurs de la courbe

import { formatMois, formatNombre } from "../commun/format.js";

function cellule(balise, texte, attributs = {}) {
  const element = document.createElement(balise);
  element.textContent = texte;
  Object.entries(attributs).forEach(([nom, valeur]) => element.setAttribute(nom, valeur));
  return element;
}

/**
 * Remplace le contenu de `conteneur` par un tableau :
 * une ligne par mois, et pour chaque type la médiane, la marge et le nombre de ventes.
 */
export function dessinerTableau(conteneur, series, unite = "en euros de juin 2026") {
  const table = document.createElement("table");
  table.append(cellule("caption", `Prix médian au m² des 12 derniers mois, ${unite}, avec la marge d'incertitude à 95 % et le nombre de ventes`));

  const thead = table.createTHead();
  const ligneTypes = thead.insertRow();
  ligneTypes.append(cellule("th", "Mois", { scope: "col", rowspan: "2" }));
  series.forEach((serie) => {
    ligneTypes.append(cellule("th", serie.libelle, { scope: "colgroup", colspan: "3" }));
  });

  const ligneMesures = thead.insertRow();
  series.forEach(() => {
    ligneMesures.append(
      cellule("th", "Médiane (€/m²)", { scope: "col" }),
      cellule("th", "Marge (€/m²)", { scope: "col" }),
      cellule("th", "Ventes", { scope: "col" })
    );
  });

  const tbody = table.createTBody();
  series[0].points.forEach((point, i) => {
    const ligne = tbody.insertRow();
    ligne.append(cellule("th", formatMois(point.date), { scope: "row" }));
    series.forEach((serie) => {
      const p = serie.points[i];
      ligne.append(
        cellule("td", formatNombre(p.mediane), { class: "nombre" }),
        cellule("td", `${formatNombre(p.basse)} à ${formatNombre(p.haute)}`, { class: "nombre" }),
        cellule("td", formatNombre(p.ventes), { class: "nombre" })
      );
    });
  });

  conteneur.replaceChildren(table);
}
