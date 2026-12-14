// Formats d'affichage en français, communs à toutes les visualisations.

const d3 = window.d3;

const localeFr = d3.formatLocale({
  decimal: ",",
  thousands: "\u202f",
  grouping: [3],
  currency: ["", "\u00a0€"],
  percent: "\u202f%",
  minus: "−"
});

const nombre = localeFr.format(",.0f");
const pourcentSigne = localeFr.format("+.1%");

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre"
];

const MOIS_COURTS = [
  "janv.", "févr.", "mars", "avr.", "mai", "juin",
  "juil.", "août", "sept.", "oct.", "nov.", "déc."
];

/** 1867 → « 1 867 » */
export function formatNombre(valeur) {
  return nombre(valeur);
}

/** 1867 → « 1 867 €/m² » */
export function formatPrixM2(valeur) {
  return `${nombre(valeur)}\u00a0€/m²`;
}

/** −0,219 → « −21,9 % » */
export function formatEcart(ratio) {
  return pourcentSigne(ratio);
}

/** Date → « juin 2026 » */
export function formatMois(date) {
  return `${MOIS[date.getMonth()]} ${date.getFullYear()}`;
}

/** Date → « juin 2026 » en abrégé : « juin 2026 », « nov. 2022 » */
export function formatMoisCourt(date) {
  return `${MOIS_COURTS[date.getMonth()]} ${date.getFullYear()}`;
}

/** Date → « 2026-06 », la clé utilisée dans les fichiers de données */
export function cleMois(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** « 2026-06 » → Date (1er du mois) */
export function lireMois(texte) {
  const [annee, mois] = texte.split("-").map(Number);
  return new Date(annee, mois - 1, 1);
}

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

/** « 2025-09-01 » → Date */
export function lireJour(texte) {
  const [annee, mois, jour] = texte.split("-").map(Number);
  return new Date(annee, mois - 1, jour);
}

/** Date → « lundi 1 septembre 2025 » */
export function formatJour(date) {
  return `${JOURS[date.getDay()]} ${date.getDate()} ${MOIS[date.getMonth()]} ${date.getFullYear()}`;
}

/** Date → « 1 sept. 2025 » */
export function formatJourCourt(date) {
  return `${date.getDate()} ${MOIS_COURTS[date.getMonth()]} ${date.getFullYear()}`;
}
