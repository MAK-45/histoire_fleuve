/** Chapitre 1, p. 9, au téléphone : le crawl. */
export default {
  // De trois quarts dans son dos : il nage vers le fond, vers la tige.
  crawl: {
    format: 0.76,
    cadre: { de: [-2.35, 1.15, 1.75], vers: [-0.12, 0, 0], focale: 29, derive: [0.1, 0.05, 0.2] },
    texte: { haut: 8, x: 8, l: 84 },
  },
  resistance: {
    format: 0.92,
    cadre: { vers: [0.82, 0.02, 0.02], focale: 34 },
    texte: { bas: 8, x: 8, l: 78 },
  },
  renoncer: {
    format: 0.92,
    cadre: { focale: 58 },
    texte: { haut: 8, x: 8, l: 86 },
  },
  sueur: {
    format: 0.84,
    cadre: { focale: 50 },
    texte: { bas: 8, x: 8, l: 78 },
  },
  sirop: {
    format: 0.76,
    cadre: { vers: [-0.05, 0, 0], focale: 32, roulis: 0.8 },
    texte: { haut: 8, x: 8, l: 80 },
  },
  touche: {
    format: 0.95,
    cadre: { focale: 47 },
    texte: { bas: 8, x: 8, l: 80 },
  },
};
