/** Chapitre 1, p. 8, au téléphone : un corps tout neuf, et la peur. */

/** Les quatre visages, sur deux rangs comme sur une photo de groupe : les hommes derrière, les femmes devant. */
const RANGS = [
  [-0.2, 0.2, 0.09],
  [0.14, -0.1, 0.27],
  [-0.24, 0.22, -0.13],
  [0.14, -0.1, -0.27],
];

export default {
  penche: {
    format: 0.84,
    cadre: { vers: [0.5, 0.17, 0.02], focale: 44 },
    texte: { haut: 8, x: 8, l: 78 },
  },
  muscles: {
    format: 0.8,
    cadre: { focale: 24 },
    texte: { bas: 8, x: 8, l: 80 },
  },
  mains: {
    format: 1,
    cadre: { vers: [0, 1.47, 0.32], focale: 24 },
    texte: { haut: 8, x: 8, l: 82 },
  },
  // Le jeune et le vieux, debout côte à côte dans le vide.
  vieux: {
    format: 0.9,
    cadre: { de: [0.1, 0.04, 2.55], vers: [0.02, -0.02, 0], focale: 28.5, haut: [1, 0, 0], derive: [0, 0.2, 0] },
    texte: { bas: 8, x: 8, l: 84 },
  },
  ages: {
    format: 0.95,
    cadre: { de: [0.5, 2.05, 0], vers: [0.63, 0, 0], focale: 50 },
    texte: { haut: 8, x: 8, l: 84 },
    ajuster(p) {
      p.acteurs.forEach((a, i) => a.objet.parent.parent.position.set(...RANGS[i]));
    },
  },
  cri: {
    format: 0.84,
    cadre: { focale: 53 },
    texte: { bas: 8, x: 8, l: 80 },
  },
  terreur: {
    format: 0.62,
    cadre: { vers: [0.14, 0.45, 0], focale: 27 },
    texte: { haut: 8, x: 8, l: 74 },
  },
};
