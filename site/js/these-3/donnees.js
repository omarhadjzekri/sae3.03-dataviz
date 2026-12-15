// Thèse 3 — lecture des données produites par scripts/these-3/01_offre_par_arret.py

const d3 = window.d3;

export const FICHIER_ARRETS = "../data/processed/these-3-arrets-limoges.csv";
export const FICHIER_CONTOUR = "../data/raw/s6_contour/limoges_87085.geojson";
export const SURFACE_LIMOGES_KM2 = 79.75;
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
    lignes: Number(l.lignes)
  }));

  const mairie = arrets.find((a) => a.distanceM === 0) || {
    nom: "Mairie",
    lat: 45.827202,
    lon: 1.260131
  };

  return {
    arrets,
    contour,
    mairie,
    surfaceTotaleKm2: SURFACE_LIMOGES_KM2
  };
}

/**
 * Calcule les indicateurs de concentration pour un rayon donné autour de l'Hôtel de Ville.
 */
export function calculerConcentration(arrets, surfaceTotaleKm2, rayonM) {
  const rayonKm = rayonM / 1000;
  const surfaceCentreKm2 = Math.min(surfaceTotaleKm2, Math.PI * rayonKm * rayonKm);
  const surfaceHorsKm2 = Math.max(0.01, surfaceTotaleKm2 - surfaceCentreKm2);

  let nbCentre = 0;
  let passagesCentre = 0;
  let nbHors = 0;
  let passagesHors = 0;

  for (const a of arrets) {
    if (a.distanceM <= rayonM) {
      nbCentre += 1;
      passagesCentre += a.passages;
    } else {
      nbHors += 1;
      passagesHors += a.passages;
    }
  }

  const totalArrets = nbCentre + nbHors;
  const totalPassages = passagesCentre + passagesHors;

  const partSurfaceCentre = surfaceCentreKm2 / surfaceTotaleKm2;
  const partArretsCentre = nbCentre / totalArrets;
  const partPassagesCentre = passagesCentre / totalPassages;

  const moyCentre = nbCentre > 0 ? passagesCentre / nbCentre : 0;
  const moyHors = nbHors > 0 ? passagesHors / nbHors : 0;
  const densiteCentre = passagesCentre / surfaceCentreKm2;
  const densiteHors = passagesHors / surfaceHorsKm2;

  return {
    rayonM,
    surfaceCentreKm2,
    surfaceHorsKm2,
    nbCentre,
    nbHors,
    totalArrets,
    passagesCentre,
    passagesHors,
    totalPassages,
    partSurfaceCentre,
    partArretsCentre,
    partPassagesCentre,
    moyCentre,
    moyHors,
    densiteCentre,
    densiteHors,
    ratioMoyenne: moyHors > 0 ? moyCentre / moyHors : 0,
    ratioDensite: densiteHors > 0 ? densiteCentre / densiteHors : 0,
    comparaison: [
      {
        cle: "Surface",
        centre: partSurfaceCentre,
        hors: 1 - partSurfaceCentre,
        detailCentre: `${surfaceCentreKm2.toFixed(1).replace(".", ",")} km²`,
        detailHors: `${surfaceHorsKm2.toFixed(1).replace(".", ",")} km²`
      },
      {
        cle: "Arrêts",
        centre: partArretsCentre,
        hors: 1 - partArretsCentre,
        detailCentre: `${nbCentre} arrêts`,
        detailHors: `${nbHors} arrêts`
      },
      {
        cle: "Passages / jour",
        centre: partPassagesCentre,
        hors: 1 - partPassagesCentre,
        detailCentre: `${passagesCentre.toLocaleString("fr-FR")} passages`,
        detailHors: `${passagesHors.toLocaleString("fr-FR")} passages`
      }
    ]
  };
}
