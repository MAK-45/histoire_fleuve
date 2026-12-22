/** Chapitre 1, p. 9, au téléphone : décider, c'était agir. */
export default {
  calme: {
    format: 0.84,
    cadre: { focale: 41 },
    texte: { haut: 8, x: 8, l: 80 },
  },
  // Vu de trois quarts, le cochon se raccourcit et tient dans la largeur.
  cochon: {
    format: 0.86,
    cadre: { de: [-1.35, 0.8, 1.7], vers: [0, 0.56, 0], focale: 40 },
    texte: { bas: 8, x: 8, l: 84 },
  },
  quelquun: {
    format: 0.72,
    cadre: { de: [0.1, 1.05, 2.45], vers: [0.12, -0.3, -2.6], focale: 27 },
    texte: { haut: 8, x: 8, l: 80 },
  },
  agir: {
    format: 1.2,
    cadre: { vers: [0.808, 0.07, -0.018], focale: 140 },
    texte: { bas: 7, x: 8, l: 80 },
  },
  detente: {
    format: 0.84,
    cadre: { vers: [0.14, 0.02, 0], focale: 32 },
    texte: { haut: 8, x: 8, l: 84 },
  },
  repousse: {
    format: 0.86,
    cadre: { de: [-0.6, 0.75, 2.95], vers: [0.06, 0, 0], focale: 27 },
    texte: { bas: 8, x: 8, l: 84 },
  },
};
