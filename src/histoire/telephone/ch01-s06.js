/** Chapitre 1, p. 8, au téléphone : la fenêtre s'ouvre. */

/** La vitre est un tableau couché : au téléphone, on la dresse et on l'agrandit pour qu'elle barre toute la vue. */
const dresser = (p) => {
  const vitre = p.scene.getObjectByName('vitre');
  vitre.rotateZ(Math.PI / 2);
  vitre.scale.setScalar(1.2);
};

export default {
  stupeur: {
    format: 0.88,
    texte: { haut: 8, x: 8, l: 84 },
  },
  voile: {
    format: 0.84,
    texte: { bas: 8, x: 8, l: 78 },
    ajuster: dresser,
  },
  craque: {
    format: 0.84,
    texte: { haut: 8, x: 8, l: 82 },
    ajuster: dresser,
  },
  monde: {
    format: 0.64,
    cadre: { focale: 26 },
    texte: { bas: 8, x: 8, l: 84 },
  },
  vingt: {
    format: 0.88,
    cadre: { vers: [1.13, -2.1, 0], focale: 34 },
    texte: { haut: 8, x: 8, l: 80 },
  },
  deux: {
    format: 0.54,
    texte: { bas: 8, x: 8, l: 78 },
  },
  abime: {
    format: 0.6,
    cadre: { focale: 20 },
    texte: { haut: 8, x: 8, l: 80 },
  },
  gris: {
    format: 0.72,
    cadre: { de: [-0.55, 1.5, 3.3], vers: [0.55, -0.35, -3.2], focale: 26 },
    texte: { bas: 8, x: 8, l: 84 },
    // La rangée qui passerait entre l'objectif et lui, juste derrière le texte.
    vides: [
      [0, 0, 1],
      [1, 0, 1],
    ],
  },
};
