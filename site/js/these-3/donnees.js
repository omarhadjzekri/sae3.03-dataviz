// Thèse 3 — lecture des données produites par scripts/these-3/01_offre_par_arret.py
// et intervalle typique entre deux bus selon le rayon du centre-ville

const d3 = window.d3;

export const FICHIER_ARRETS = "../data/processed/these-3-arrets-limoges.csv";
export const FICHIER_CONTOUR = "../data/raw/s6_contour/limoges_87085.geojson";
export const RAYON_DEFAUT_M = 1000;

/**
 * Charge la liste des zones d'arrêt actives dans Limoges et le contour GeoJSON de la commune.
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
    intervalleMin: l.intervalle_min === "" ? null : Number(l.intervalle_min)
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

function mediane(valeurs) {
  return valeurs.length ? d3.median(valeurs) : null;
}

/**
 * Compare l'intervalle typique entre deux bus (en minutes, de 7 h à 19 h) à l'intérieur et à l'extérieur
 * d'un cercle de rayon donné autour de l'Hôtel de Ville.
 */
export function calculerIntervalle(arrets, rayonM) {
  const centre = arrets.filter((a) => a.distanceM <= rayonM);
  const hors = arrets.filter((a) => a.distanceM > rayonM);
  const intervalleCentre = mediane(centre.filter((a) => a.intervalleMin !== null).map((a) => a.intervalleMin));
  const intervalleHors = mediane(hors.filter((a) => a.intervalleMin !== null).map((a) => a.intervalleMin));

  return {
    rayonM,
    nbCentre: centre.length,
    nbHors: hors.length,
    totalArrets: arrets.length,
    intervalleCentre,
    intervalleHors,
    ratio: intervalleCentre > 0 ? intervalleHors / intervalleCentre : 0,
    comparaison: [
      { cle: "Centre-ville", centre: true, minutes: intervalleCentre, detail: `${centre.length} arrêts` },
      { cle: "Hors centre-ville", centre: false, minutes: intervalleHors, detail: `${hors.length} arrêts` }
    ]
  };
}
