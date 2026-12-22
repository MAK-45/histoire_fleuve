/** Chapitre 1, p. 8, au téléphone : les voisins, un par un. */
import { MAILLE, PLACES } from '../chambre.js';

const lieu = (qui) => PLACES[qui].map((n, i) => n * MAILLE[i]);
const TOSCAN = lieu('toscan');
const ASIATIQUE = lieu('asiatique');
const NORDIQUE = lieu('nordique');
const SANS_VISAGE = lieu('sans-visage');
/** Un point donné par rapport au bassin d'un dormeur. */
const pres = ([x, y, z], [dx, dy, dz]) => [x + dx, y + dy, z + dz];

export default {
  toscan: {
    format: 0.95,
    cadre: { vers: pres(TOSCAN, [0.74, 0.02, 0]), focale: 45 },
    texte: { haut: 8, x: 8, l: 78 },
  },
  asiatique: {
    format: 1,
    cadre: { vers: pres(ASIATIQUE, [0.68, 0.02, 0]), focale: 46 },
    texte: { bas: 8, x: 8, l: 76 },
  },
  // Vu de ses pieds, la tête en haut : le géant remplit l'image comme une statue.
  nordique: {
    format: 0.6,
    cadre: { de: pres(NORDIQUE, [-1.35, 0.45, 1.75]), vers: pres(NORDIQUE, [0.12, 0.02, 0]), haut: [1, 0, 0], focale: 32, derive: [0, 0.1, 0.1] },
    texte: { haut: 8, x: 26, l: 68 },
  },
  rotations: {
    format: 0.72,
    cadre: { focale: 23 },
    texte: { bas: 8, x: 8, l: 82 },
  },
  // L'avant-bras debout : du coude, en haut, jusqu'au bout des doigts.
  avantbras: {
    format: 0.76,
    cadre: { vers: pres(NORDIQUE, [0.12, 0, 0.2]), haut: [1, 0.1, 0], focale: 50 },
    texte: { haut: 8, x: 8, l: 82 },
  },
  sansvisage: {
    format: 0.86,
    cadre: { vers: pres(SANS_VISAGE, [0.55, -0.02, 0]) },
    texte: { bas: 8, x: 8, l: 84 },
  },
  squelette: {
    format: 0.72,
    cadre: { haut: [1, 0.45, 0], focale: 52 },
    texte: { haut: 8, x: 8, l: 84 },
  },
  bondit: {
    format: 0.88,
    cadre: { focale: 44 },
    texte: { bas: 8, x: 8, l: 82 },
  },
  mortuaire: {
    format: 0.62,
    cadre: { focale: 23 },
    texte: { haut: 8, x: 8, l: 84 },
  },
  ou: {
    format: 0.72,
    cadre: { focale: 38 },
    texte: { bas: 8, x: 24, l: 70 },
  },
  trieste: {
    format: 0.8,
    cadre: { focale: 27 },
    texte: { haut: 8, x: 8, l: 78 },
  },
};
