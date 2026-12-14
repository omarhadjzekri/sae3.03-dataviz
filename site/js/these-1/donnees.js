// Thèse 1 — lecture des données produites par scripts/these-1/05_courbe_mensuelle.py

import { lireMois } from "../commun/format.js";

const d3 = window.d3;

export const FICHIER = "../data/processed/these-1-prix-mensuels.csv";

export const TYPES = [
  { cle: "Maison", libelle: "Maisons" },
  { cle: "Appartement", libelle: "Appartements" }
];

/**
 * Charge le CSV et renvoie une série par type de logement.
 * Seuls les mois qui ont une médiane sur 12 mois sont gardés
 * (les 11 premiers mois de la période n'en ont pas).
 */
export async function chargerSeries(chemin = FICHIER) {
  const lignes = await d3.csv(chemin);

  return TYPES.map(({ cle, libelle }) => {
    const points = lignes
      .filter((ligne) => ligne.type === cle && ligne.mediane_12_mois !== "")
      .map((ligne) => ({
        cle: ligne.mois,
        date: lireMois(ligne.mois),
        mediane: Number(ligne.mediane_12_mois),
        basse: Number(ligne.marge_basse),
        haute: Number(ligne.marge_haute),
        ventes: Number(ligne.ventes_12_mois)
      }))
      .sort((a, b) => a.date - b.date);

    const pic = points.reduce((max, point) => (point.mediane > max.mediane ? point : max));

    return { type: cle, libelle, points, pic };
  });
}
