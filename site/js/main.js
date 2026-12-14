// Point d'entrée des visualisations du récit.
// D3.js est chargé avant ce module (js/vendor/d3.min.js).

import { chargerSeries } from "./these-1/donnees.js";
import { creerCourbePrix } from "./these-1/courbe-prix.js";
import { creerRecit } from "./these-1/recit.js";
import { dessinerTableau } from "./these-1/tableau.js";

async function these1() {
  const zone = document.getElementById("t1-courbe");
  try {
    const series = await chargerSeries();
    const courbe = creerCourbePrix({
      zone,
      lecture: document.getElementById("t1-lecture"),
      boutonsType: [...document.querySelectorAll("input[name='t1-type']")],
      series
    });
    creerRecit({ conteneur: document.getElementById("t1-recit"), courbe });
    dessinerTableau(document.getElementById("t1-tableau"), series);
  } catch (erreur) {
    const message = document.createElement("p");
    message.className = "graphique__attente";
    message.textContent = "La courbe n'a pas pu être chargée. Les valeurs sont dans data/processed/these-1-prix-mensuels.csv.";
    zone.replaceChildren(message);
    console.error(erreur);
  }
}

these1();
