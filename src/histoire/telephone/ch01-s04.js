/** Chapitre 1, p. 7 et 8, au téléphone : ni haut ni bas. */
import { MAILLE } from '../chambre.js';

/** La dormeuse, deux mètres sous lui ; son voisin, une rangée plus loin. */
const Y1 = -MAILLE[1];
const [X, Z] = [MAILLE[0], MAILLE[2]];

export default {
  envers: {
    format: 0.82,
    cadre: { focale: 38 },
    texte: { haut: 8, x: 8, l: 84 },
  },
  miroir: {
    format: 0.52,
    texte: { haut: 8, x: 8, l: 80 },
  },
  cocon: {
    format: 0.72,
    cadre: { vers: [0.05, 0, 0], focale: 35, haut: [1, 0.35, 0] },
    texte: { bas: 8, x: 8, l: 78 },
  },
  dessous: {
    format: 0.76,
    cadre: { focale: 35 },
    texte: { haut: 8, x: 8, l: 80 },
  },
  endormie: {
    format: 0.95,
    texte: { bas: 8, x: 8, l: 82 },
  },
  // Vue de dessus, la tête en haut : droite comme une planche, de la tête aux pieds.
  raide: {
    format: 0.62,
    cadre: { de: [-0.35, Y1 + 2.7, 1.1], vers: [0, Y1, 0], haut: [1, 0, 0.15], focale: 34, derive: [0.15, 0, 0.2] },
    texte: { haut: 8, x: 30, l: 62 },
  },
  broche: {
    format: 0.86,
    cadre: { vers: [0.02, 0.5, 0], focale: 50 },
    texte: { haut: 7, x: 8, l: 76 },
  },
  rangees: {
    format: 0.68,
    cadre: { focale: 25 },
    texte: { bas: 8, x: 8, l: 84 },
  },
  noir: {
    format: 0.84,
    cadre: { de: [X + 1.75, 0.75, Z - 1.05], vers: [X + 0.35, -0.02, Z] },
    texte: { haut: 7, x: 8, l: 76 },
  },
};
