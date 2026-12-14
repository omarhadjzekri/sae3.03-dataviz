// Thèse 1 — récit guidé : chaque étape surligne une période de la courbe
// et pose la comparaison qui sert l'argument (journal, T1-010).

/**
 * `conteneur` contient une <section class="recit__etape"> par étape, avec ses réglages
 * en attributs data-* (debut, fin, reference, curseur). Sans JavaScript, toutes les
 * étapes restent visibles et se lisent comme un texte.
 */
export function creerRecit({ conteneur, courbe }) {
  const etapes = [...conteneur.querySelectorAll(".recit__etape")];
  const boutonsEtape = [...conteneur.querySelectorAll("[data-aller]")];
  const libre = conteneur.querySelector("[data-recit='libre']");

  function afficher(index) {
    const actuelle = Math.max(0, Math.min(etapes.length - 1, index));
    etapes.forEach((etape, i) => {
      etape.hidden = i !== actuelle;
    });
    boutonsEtape.forEach((bouton, i) => {
      bouton.setAttribute("aria-pressed", String(i === actuelle));
    });
    libre.setAttribute("aria-pressed", "false");
    courbe.montrerEtape({ ...etapes[actuelle].dataset });
  }

  boutonsEtape.forEach((bouton, i) => bouton.addEventListener("click", () => afficher(i)));
  function passerEnLibre() {
    etapes.forEach((etape) => {
      etape.hidden = true;
    });
    boutonsEtape.forEach((bouton) => bouton.setAttribute("aria-pressed", "false"));
    libre.setAttribute("aria-pressed", "true");
    courbe.montrerEtape(null);
  }

  libre.addEventListener("click", passerEnLibre);

  conteneur.classList.add("recit--actif");
  afficher(0);

  return { passerEnLibre };
}
