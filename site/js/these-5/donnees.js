// Thèse 5 — lecture des données produites par scripts/these-5/01_passages_quotidiens.py

import { lireJour } from "../commun/format.js";

const d3 = window.d3;

export const FICHIER = "../data/processed/these-5-passages-quotidiens.csv";

export const ORDRE_PERIODES = [
  "Période scolaire",
  "Toussaint",
  "Noël",
  "Hiver",
  "Printemps",
  "Été"
];

/**
 * Charge le CSV quotidien et calcule :
 * - `jours` : les 365 jours triés par date ;
 * - `vacances` : les 5 plages de vacances scolaires (début/fin pour le surlignage) ;
 * - `moyennes` : moyenne, min, max et écart à la période scolaire pour les 6 périodes.
 */
export async function chargerDonneesThese5(chemin = FICHIER) {
  const lignes = await d3.csv(chemin);

  const jours = lignes
    .map((ligne) => ({
      cle: ligne.date,
      date: lireJour(ligne.date),
      categorie: ligne.categorie,
      periode: ligne.periode,
      passages: Number(ligne.passages_limoges),
      courses: Number(ligne.courses_reseau),
      exclu: ligne.categorie === "jour_exclu"
    }))
    .sort((a, b) => a.date - b.date);

  const vacancesParNom = new Map();
  for (const jour of jours) {
    if (jour.categorie !== "grande_vacance") {
      continue;
    }
    const existante = vacancesParNom.get(jour.periode);
    if (existante) {
      if (jour.date < existante.debut) existante.debut = jour.date;
      if (jour.date > existante.fin) existante.fin = jour.date;
    } else {
      vacancesParNom.set(jour.periode, {
        periode: jour.periode,
        debut: jour.date,
        fin: jour.date
      });
    }
  }
  const vacances = [...vacancesParNom.values()];

  const parPeriode = d3.group(
    jours.filter((j) => !j.exclu),
    (j) => j.periode
  );

  const scolaire = parPeriode.get("Période scolaire") || [];
  const moyenneScolaire = d3.mean(scolaire, (j) => j.passages);

  const moyennes = ORDRE_PERIODES.map((periode) => {
    const liste = parPeriode.get(periode) || [];
    const moyenne = d3.mean(liste, (j) => j.passages);
    return {
      periode,
      estScolaire: periode === "Période scolaire",
      jours: liste.length,
      moyenne,
      min: d3.min(liste, (j) => j.passages),
      max: d3.max(liste, (j) => j.passages),
      ecart: (moyenne - moyenneScolaire) / moyenneScolaire
    };
  });

  return { jours, vacances, moyennes, moyenneScolaire };
}
