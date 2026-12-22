/** Chapitre 1, p. 9, au téléphone : cinq rangées plus loin. */
import { MAILLE, PLACES } from '../chambre.js';

const [X, Y, Z] = PLACES['quatre-doigts'].map((n, i) => n * MAILLE[i]);

export default {
  tour: {
    format: 0.84,
    cadre: { focale: 35 },
    texte: { haut: 8, x: 8, l: 84 },
  },
  cinq: {
    format: 0.74,
    cadre: { vers: [0.02, 0.05, 12], focale: 112 },
    texte: { bas: 8, x: 8, l: 84 },
  },
  quatre: {
    format: 0.95,
    cadre: { vers: [X + 0.11, Y + 0.1, Z + 0.5], focale: 62 },
    texte: { haut: 8, x: 8, l: 70 },
  },
  orteils: {
    format: 0.88,
    cadre: { focale: 60 },
    texte: { bas: 8, x: 24, l: 70 },
  },
  museau: {
    format: 0.86,
    cadre: { focale: 63 },
    texte: { haut: 8, x: 8, l: 84 },
  },
};
