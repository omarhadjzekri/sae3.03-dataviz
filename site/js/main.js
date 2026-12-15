// Point d'entrée des visualisations du récit.
// D3.js est chargé avant ce module (js/vendor/d3.min.js).

import { chargerSeries } from "./these-1/donnees.js";
import { creerCourbePrix } from "./these-1/courbe-prix.js";
import { creerRecit } from "./these-1/recit.js";
import { dessinerTableau } from "./these-1/tableau.js";
import { chargerDonneesThese5 } from "./these-5/donnees.js";
import { creerCourbePassages } from "./these-5/courbe-passages.js";
import { creerBarresPeriodes } from "./these-5/barres-periodes.js";
import { dessinerTableauThese5 } from "./these-5/tableau.js";
import { RAYON_DEFAUT_M, calculerConcentration, chargerDonneesThese3 } from "./these-3/donnees.js";
import { creerCarteArrets } from "./these-3/carte-arrets.js";
import { creerBarresConcentration } from "./these-3/barres-concentration.js";
import { dessinerTableauThese3 } from "./these-3/tableau.js";
import { formatNombre } from "./commun/format.js";

async function these1() {
  const zone = document.getElementById("t1-courbe");
  try {
    const series = await chargerSeries();
    const courbe = creerCourbePrix({
      zone,
      lecture: document.getElementById("t1-lecture"),
      series
    });
    const recit = creerRecit({ conteneur: document.getElementById("t1-recit"), courbe });
    courbe.surEchap = recit.passerEnLibre;
    dessinerTableau(document.getElementById("t1-tableau"), series);
  } catch (erreur) {
    const message = document.createElement("p");
    message.className = "graphique__attente";
    message.textContent = "La courbe n'a pas pu être chargée. Les valeurs sont dans data/processed/these-1-prix-mensuels.csv.";
    zone.replaceChildren(message);
    console.error(erreur);
  }
}

if (document.getElementById("t1-courbe")) {
  these1();
}

async function these5() {
  const zoneCourbe = document.getElementById("t5-courbe");
  const zoneBarres = document.getElementById("t5-barres");
  try {
    const donnees = await chargerDonneesThese5();
    creerCourbePassages({
      zone: zoneCourbe,
      lecture: document.getElementById("t5-lecture"),
      boutonExclus: document.getElementById("t5-toggle-exclus"),
      donnees
    });
    creerBarresPeriodes({
      zone: zoneBarres,
      lecture: document.getElementById("t5-lecture-barres"),
      moyennes: donnees.moyennes
    });
    dessinerTableauThese5(document.getElementById("t5-tableau"), donnees.moyennes);
  } catch (erreur) {
    const message = document.createElement("p");
    message.className = "graphique__attente";
    message.textContent = "Les graphiques n'ont pas pu être chargés. Les valeurs sont dans data/processed/these-5-passages-quotidiens.csv.";
    zoneCourbe.replaceChildren(message);
    zoneBarres.replaceChildren();
    console.error(erreur);
  }
}

if (document.getElementById("t5-courbe")) {
  these5();
}

async function these3() {
  const zoneCarte = document.getElementById("t3-carte");
  const zoneBarres = document.getElementById("t3-barres");
  const curseur = document.getElementById("t3-rayon");
  const valeurRayon = document.getElementById("t3-rayon-valeur");
  try {
    const donnees = await chargerDonneesThese3();
    let rayon = Number(curseur.value) || RAYON_DEFAUT_M;

    const carte = creerCarteArrets({
      zone: zoneCarte,
      lecture: document.getElementById("t3-lecture"),
      donnees,
      rayonInitial: rayon,
      boutonsZoom: {
        plus: document.getElementById("t3-zoom-plus"),
        moins: document.getElementById("t3-zoom-moins"),
        centre: document.getElementById("t3-zoom-centre"),
        reset: document.getElementById("t3-zoom-reset")
      }
    });

    const barres = creerBarresConcentration({
      zone: zoneBarres,
      lecture: document.getElementById("t3-lecture-barres"),
      resume: document.getElementById("t3-resume"),
      statsInitiales: calculerConcentration(donnees.arrets, donnees.surfaceTotaleKm2, rayon)
    });

    dessinerTableauThese3(document.getElementById("t3-tableau"), donnees);

    curseur.addEventListener("input", () => {
      rayon = Number(curseur.value);
      valeurRayon.textContent = `${formatNombre(rayon)}\u00a0m`;
      carte.majRayon(rayon);
      barres.majStats(calculerConcentration(donnees.arrets, donnees.surfaceTotaleKm2, rayon));
    });
  } catch (erreur) {
    const message = document.createElement("p");
    message.className = "graphique__attente";
    message.textContent = "Les graphiques n'ont pas pu être chargés. Les valeurs sont dans data/processed/these-3-arrets-limoges.csv.";
    zoneCarte.replaceChildren(message);
    zoneBarres.replaceChildren();
    console.error(erreur);
  }
}

if (document.getElementById("t3-carte")) {
  these3();
}
