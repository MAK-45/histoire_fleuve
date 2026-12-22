/** Chapitre 1, p. 7, au téléphone. Les plans, les décors et les acteurs sont ceux de la planche ; la caméra change, et parfois la place d'une chose. */
const SEUIL = -2.8;
const PORTE = 1.35;

export default {
  etreinte: {
    format: 0.9,
    cadre: { de: [0.78, 1.52, -0.02], vers: [-2.03, 0.85, -0.41], focale: 36, derive: [-0.12, 0, -0.06] },
    texte: { haut: 13, x: 8, l: 80 },
  },
  cri: {
    format: 0.84,
    cadre: { de: [-0.95, 1.22, -0.35], vers: [-1.97, 1.17, -0.74], focale: 46, derive: [-0.05, 0, 0] },
    texte: { haut: 9, x: 8, l: 80, parole: true },
  },
  porte: {
    format: 0.8,
    cadre: { de: [-0.35, 1.45, 0.6], vers: [1.13, 1.43, SEUIL], focale: 39, derive: [0.1, 0, 0] },
    texte: { bas: 9, x: 8, l: 66 },
  },
  dromadaire: {
    format: 0.66,
    cadre: { de: [PORTE - 0.02, 0.62, -0.75], vers: [PORTE + 0.01, 1.11, -3.67], focale: 38, derive: [0.08, 0, 0] },
    texte: { haut: 7, x: 24, l: 70 },
    ajuster(p) {
      const d = p.scene.getObjectByName('dromadaire');
      d.position.set(PORTE + 0.95, -0.05, SEUIL - 8.4);
      d.scale.setScalar(2.1);
    },
  },
  grelots: {
    format: 0.86,
    cadre: { de: [2.4, 1, 2.6], vers: [0.41, 1.54, 1.07], focale: 64, derive: [0.06, 0.02, 0] },
    texte: { bas: 8, x: 8, l: 82 },
  },
  visage: {
    format: 0.74,
    cadre: { de: [PORTE - 0.3, 1.12, -0.55], vers: [PORTE, 0.76, SEUIL], focale: 35, derive: [0.08, 0, 0] },
    texte: { haut: 8, x: 8, l: 84 },
    ajuster(p) {
      const [a] = p.acteurs;
      const g = a.objet.parent;
      a.objet.scale.setScalar(5);
      p.action((t) => g.position.set(PORTE + 0.03, -8.86, SEUIL - 1.5 + 0.08 * Math.sin(t * 0.5)));
    },
  },
  cimeterre: {
    format: 0.74,
    cadre: { de: [0.05, 0.5, 0.95], vers: [1.03, 2.19, SEUIL + 0.8], focale: 29, derive: [0.12, 0, 0] },
    texte: { bas: 8, x: 8, l: 82 },
  },
  mort: {
    format: 0.74,
    cadre: { de: [0.95, 0.95, 0.72], vers: [-0.99, 0.95, -0.88], focale: 27, derive: [0.08, 0, 0.04] },
    texte: { haut: 8, x: 8, l: 84 },
  },
};
