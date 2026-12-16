// Thèse 3 — lecture des données produites par scripts/these-3/01_offre_par_arret.py
// et nombre moyen de bus entre 7 h et 19 h selon le rayon du centre-ville

const d3 = window.d3;

export const FICHIER_ARRETS = "../data/processed/these-3-arrets-limoges.csv";
export const FICHIER_CONTOUR = "../data/raw/s6_contour/limoges_87085.geojson";
export const RAYON_DEFAUT_M = 1000;

/**
 * Charge la liste des arrêts actifs dans Limoges et le contour GeoJSON de la commune.
 */
export async function chargerDonneesThese3() {
  const [lignes, contour] = await Promise.all([
    d3.csv(FICHIER_ARRETS),
    d3.json(FICHIER_CONTOUR)
  ]);

  const arrets = lignes.map((l) => ({
    id: l.stop_id,
    nom: l.nom,
    lat: Number(l.lat),
    lon: Number(l.lon),
    distanceM: Number(l.distance_m),
    passages: Number(l.passages),
    lignes: Number(l.lignes),
    busJour: Number(l.bus_7h_19h)
  }));

  const mairie = arrets.find((a) => a.distanceM === 0) || {
    nom: "Mairie",
    lat: 45.827202,
    lon: 1.260131
  };

  return {
    arrets,
    contour,
    mairie
  };
}

// Moyenne du nombre de bus entre 7 h et 19 h par arrêt (un arrêt = un côté de la rue, sans regroupement)
function moyenneBus(arrets) {
  return arrets.length ? d3.mean(arrets, (a) => a.busJour) : 0;
}

/**
 * Compare le nombre moyen de bus par arrêt entre 7 h et 19 h à l'intérieur et à l'extérieur
 * d'un cercle de rayon donné autour de l'Hôtel de Ville.
 */
export function calculerOffre(arrets, rayonM) {
  const centre = arrets.filter((a) => a.distanceM <= rayonM);
  const hors = arrets.filter((a) => a.distanceM > rayonM);
  const busCentre = moyenneBus(centre);
  const busHors = moyenneBus(hors);

  return {
    rayonM,
    nbCentre: centre.length,
    nbHors: hors.length,
    totalArrets: arrets.length,
    busCentre,
    busHors,
    comparaison: [
      { cle: "Centre-ville", centre: true, valeur: busCentre, detail: `${centre.length} arrêts` },
      { cle: "Hors centre-ville", centre: false, valeur: busHors, detail: `${hors.length} arrêts` }
    ]
  };
}
