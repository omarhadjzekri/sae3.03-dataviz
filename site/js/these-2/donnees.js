// Thèse 2 — lecture des données produites par scripts/these-2/ (ventes, arrêts de la carte, verdict)

const d3 = window.d3;

export const FICHIER_VENTES = "../data/processed/these-2-ventes-bus.csv";
export const FICHIER_ARRETS = "../data/processed/these-2-arrets-carte.csv";
export const FICHIER_VERDICT = "../data/processed/these-2-verdict.csv";
export const FICHIER_CONTOUR = "../data/raw/s6_contour/limoges_87085.geojson";
export const MAIRIE = [1.260131, 45.827202]; // arrêt Mairie (Hôtel de Ville), comme en thèse 3
export const NOMS_ZONES = ["Près du centre", "Entre les deux", "Loin du centre"];

/**
 * Charge les ventes, les arrêts de Limoges, le verdict par zone et le contour de la commune.
 * verdict[type][i] = { zone, distanceMin, distanceMax, mieux: [médiane, basse, haute], moins: [...] }
 */
export async function chargerDonneesThese2() {
  const [lignesVentes, lignesArrets, lignesVerdict, contour] = await Promise.all([
    d3.csv(FICHIER_VENTES),
    d3.csv(FICHIER_ARRETS),
    d3.csv(FICHIER_VERDICT),
    d3.json(FICHIER_CONTOUR)
  ]);

  const ventes = lignesVentes.map((l) => ({
    type: l.type,
    lon: Number(l.lon),
    lat: Number(l.lat),
    prix: Number(l.prix_m2_juin_2026)
  }));

  const arrets = lignesArrets
    .map((l) => ({ nom: l.nom, lon: Number(l.lon), lat: Number(l.lat), bus: Number(l.bus_7h_19h) }))
    .sort((a, b) => b.bus - a.bus);

  const verdict = {};
  for (const l of lignesVerdict) {
    const zones = (verdict[l.type] ??= []);
    const i = Number(l.zone) - 1;
    zones[i] ??= { zone: l.nom_zone, distanceMin: Number(l.distance_min_m), distanceMax: Number(l.distance_max_m) };
    const valeurs = [Number(l.prix_m2_median), Number(l.marge_basse), Number(l.marge_haute)];
    zones[i][l.moitie === "mieux desservie" ? "mieux" : "moins"] = valeurs;
  }

  // Limites entre zones, au milieu de l'écart entre deux zones voisines
  const limites = Object.fromEntries(Object.entries(verdict).map(([type, zones]) =>
    [type, [0, 1].map((i) => (zones[i].distanceMax + zones[i + 1].distanceMin) / 2)]));

  return { ventes, arrets, verdict, limites, contour };
}
