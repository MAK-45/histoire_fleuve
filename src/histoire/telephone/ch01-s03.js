/** Chapitre 1, p. 7, au téléphone : la tige rouge. */
export default {
  // Penchée, la caméra le met en biais : il tient dans une image haute, et l'on ne sait plus où est le bas.
  redresser: {
    format: 0.84,
    cadre: { vers: [0, 0.05, 0], roulis: 0.85 },
    texte: { haut: 8, x: 8, l: 74 },
  },
  rien: {
    format: 0.8,
    cadre: { vers: [0.06, 0, 0], focale: 31 },
    texte: { bas: 8, x: 26, l: 68 },
  },
  melasse: {
    format: 0.84,
    cadre: { focale: 31 },
    texte: { haut: 8, x: 8, l: 78 },
  },
  doigts: {
    format: 0.86,
    cadre: { vers: [0.99, 0.01, 0], focale: 48 },
    texte: { bas: 8, x: 8, l: 72 },
  },
  infini: {
    format: 0.5,
    texte: { haut: 8, x: 8, l: 62 },
  },
  resiste: {
    format: 0.9,
    cadre: { vers: [0.98, 0, 0], focale: 43 },
    texte: { bas: 8, x: 8, l: 82 },
  },
  pivote: {
    format: 0.8,
    cadre: { de: [1.95, 0.75, 1.15], vers: [0.5, -0.02, 0], focale: 36 },
    texte: { haut: 8, x: 8, l: 80 },
  },
  gagne: {
    format: 0.95,
    cadre: { focale: 52 },
    texte: { bas: 8, x: 8, l: 80 },
  },
  souffle: {
    format: 0.86,
    cadre: { focale: 64 },
    texte: { haut: 7, x: 24, l: 70 },
  },
  bras: {
    format: 0.76,
    cadre: { focale: 30, haut: [1, 0, -0.25] },
    texte: { bas: 8, x: 8, l: 84 },
  },
};
