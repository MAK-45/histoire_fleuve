/** Chapitre 1, p. 7 et 8. Ni haut ni bas ; sous lui, une femme endormie ; tout autour, d'autres corps. */
import { BRUME, chambre, eclairerVide, MAILLE, suspendre, TIGE, TOUR } from '../chambre.js';

/** Ses yeux s'habituent : les corps voisins sont nets, le reste se perd encore dans la brume. */
const brouillard = (p, pres = 3.5, loin = 15) => p.fond(BRUME, [BRUME, pres, loin]);
/** La dormeuse, deux mètres sous lui. */
const [X0, Y1] = [0, -MAILLE[1]];

export default {
  titre: 'Haut et bas',
  rangs: [['envers', 'miroir'], ['cocon'], ['dessous', 'endormie'], ['raide'], ['broche', 'rangees'], ['noir']],
  plans: [
    {
      id: 'envers',
      nom: 'Tourné vers le bas',
      format: 1.6,
      page: 7,
      alt: 'Vu d’en dessous et de travers, son visage inquiet regarde vers le bas ; au-dessus de lui, d’autres corps flottent dans la brume.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.9, -2.2, 1.6], vers: [0.6, 0, 0], rayon: 0.9 });
        brouillard(p, 2.5, 13);
        p.cadrer({ de: [1.02, -1.12, 0.62], vers: [0.55, 0.05, 0], focale: 40, roulis: 0.55, derive: [0.1, 0, 0.1] });
        const { a } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => Math.PI + 0.22 * Math.sin(t * 0.45), expression: 'peur' });
        p.action(() => a.regarder(p.camera.position));
        await chambre(p, { portee: 14, paliers: [4, 7, 10], tiges: false });
      },
    },
    {
      id: 'miroir',
      nom: 'Le même spectacle',
      format: 0.62,
      page: 7,
      alt: 'Une colonne de corps couchés, espacés avec régularité : au-dessus de lui comme au-dessous, la même image se répète.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, 0, 0], rayon: 2.6 });
        brouillard(p, 7, 17);
        p.cadrer({ de: [0.15, 0, 7.4], vers: [0.05, 0, 0], focale: 46, derive: [0.4, 0, 0], periode: 20 });
        const devant = [-1, 0, 1].flatMap((i) => [-3, -2, -1, 0, 1, 2, 3].flatMap((j) => [1, 2, 3].map((k) => [i, j, k])));
        await chambre(p, { portee: 18, paliers: [9, 12, 15], tiges: false, sauf: [[0, 0, 0], ...devant] });
        await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 0.5 + 0.15 * Math.sin(t * 0.4), expression: 'surprise' });
        for (const x of [TIGE[0], -TIGE[0]]) for (let j = -3; j < 3; j++) p.poser('tige', { pos: [x, j * 4.2 + 2.1, 0], longueur: 4.2 });
      },
    },
    {
      id: 'cocon',
      nom: 'Le cocon',
      format: 2.2,
      page: 7,
      alt: 'De longs filets clairs, à peine visibles, dessinent autour de lui un cocon qui le retient au-dessus du vide.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, 0, 0], rayon: 1.6 });
        await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 0.35 + (t / TOUR) * Math.PI * 2, expression: 'surprise' });
        p.poser('champ', { forme: 'cocon', rayon: 0.62, longueur: 2.5, nombre: 20, trait: 0.0085, couleurs: ['#ffffff', '#e8f2f6', '#cfe0ea'] });
        p.cadrer({ de: [1.1, 0.95, 2.6], vers: [0.02, 0, 0], focale: 42, derive: [0.35, 0.1, 0] });
      },
    },
    {
      id: 'dessous',
      nom: 'Deux mètres plus bas',
      format: 1.25,
      page: 7,
      alt: 'Par-dessus son épaule, on découvre une femme très pâle, chauve, vêtue d’une tunique de lin, qui flotte deux mètres plus bas.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.6, 2.6, 2.4], vers: [0, -1.4, 0], rayon: 2 });
        brouillard(p, 4, 14);
        p.cadrer({ de: [1.05, 1.3, 0.85], vers: [0.22, -1.6, -0.12], focale: 36, derive: [0.12, 0, 0.1], haut: [0.25, 0, -1] });
        const { a } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 2.7 + 0.12 * Math.sin(t * 0.5), expression: 'surprise' });
        a.regarder(null);
        await suspendre(p, 'dormeuse-pale', { angle: (t) => 0.15 + 0.25 * Math.sin(t * 0.3) });
        await chambre(p, {
          portee: 15,
          paliers: [4.6, 8, 11],
          sauf: [
            [0, 0, 0],
            [0, -1, 0],
            [0, 1, 0],
            [1, 0, 0],
            [1, 1, 0],
            [0, -1, -1],
            [0, -1, 1],
            [-1, -1, 0],
            [-1, -1, 1],
            [0, -1, -2],
          ],
          tiges: false,
        });
        for (let j = -4; j < 2; j++) p.poser('tige', { pos: [TIGE[0], j * 4.2 - 2.1, 0], longueur: 4.2 });
      },
    },
    {
      id: 'endormie',
      nom: 'Endormie',
      format: 1.35,
      page: 8,
      alt: 'Gros plan sur son visage pâle et paisible, sans cheveux ni sourcils, les yeux clos ; le tissu de sa tunique se soulève à peine.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.7, 1.6, 1.1], vers: [0.72, Y1 + 0.05, 0], rayon: 0.5 });
        const { a, axe } = await suspendre(p, 'dormeuse-pale', { angle: () => 0 });
        a.regarder(null);
        p.cadrer({ de: [0.42, 0.66, 0.7], vers: [0.735, 0.06, 0.01], focale: 74, repere: axe, haut: [1, 0.2, 0], derive: [0, 0.03, 0.05] });
      },
    },
    {
      id: 'raide',
      nom: 'Raide',
      format: 2.5,
      page: 8,
      alt: 'De profil, la dormeuse est droite comme une planche entre deux tiges rouges : jambes jointes, bras le long du corps.',
      async tourner(p) {
        eclairerVide(p, { vers: [X0, Y1, 0], rayon: 1.5 });
        brouillard(p, 3.5, 13);
        p.cadrer({ de: [-0.25, Y1 + 0.34, 2.75], vers: [0, Y1 - 0.02, 0], focale: 41, derive: [0.25, 0.06, 0] });
        await suspendre(p, 'dormeuse-pale', { angle: (t) => 0.1 + 0.1 * Math.sin(t * 0.4) });
        await chambre(p, {
          portee: 14,
          paliers: [4.6, 8, 11],
          sauf: [
            [0, -1, 0],
            [0, 0, 0],
            [0, -1, 1],
            [1, -1, 1],
            [-1, -1, 1],
          ],
          tiges: false,
        });
        for (const x of [TIGE[0], -TIGE[0]]) p.poser('tige', { pos: [x, Y1 - 2.1, 0], longueur: 4.2 });
      },
    },
    {
      id: 'broche',
      nom: 'À la broche',
      format: 1.2,
      page: 8,
      alt: 'Un poulet doré tourne lentement sur sa broche au-dessus d’un feu de bois.',
      async tourner(p) {
        p.ambiance({ lumiere: '#ffc98a', ombre: '#3a2240', penombre: 0.28 });
        p.fond(['#5b3b3a', '#221626']);
        p.lumiere({ depuis: [0.7, 1.5, 1.4], vers: [0, 0.55, 0], rayon: 0.9 });
        p.poser('broche', { viande: 'poulet', tour: TOUR });
        p.poser('feu', { largeur: 0.72, hauteur: 0.44 });
        p.cadrer({ de: [0.55, 0.72, 1.75], vers: [0.02, 0.47, 0], focale: 54, derive: [0.12, 0.03, 0] });
      },
    },
    {
      id: 'rangees',
      nom: 'Des rangées entières',
      format: 2.3,
      page: 8,
      alt: 'Au-delà de sa main, des rangées de corps endormis s’étirent dans la brume : des femmes, des hommes, des enfants, tous chauves et vêtus de lin clair.',
      async tourner(p) {
        eclairerVide(p, { vers: [1, 0, -3], rayon: 4, depuis: [1.4, 4, 3] });
        brouillard(p, 6, 24);
        p.cadrer({ de: [-2.9, 1.25, 1.9], vers: [2.2, -0.35, -4.6], focale: 27, derive: [0.5, 0.15, 0], periode: 20 });
        await chambre(p, {
          portee: 25,
          paliers: [5.5, 11, 17],
          sauf: [
            [0, 0, 0],
            [-1, 0, 0],
            [-1, 1, 0],
            [-1, 0, 1],
            [-2, 0, 0],
            [-2, 1, 0],
            [-2, 0, 1],
            [-1, 1, 1],
            [-2, 1, 1],
          ],
        });
        await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => (t / TOUR) * Math.PI * 2 + 0.4, expression: 'surprise' });
      },
    },
    {
      id: 'noir',
      nom: 'Son voisin',
      format: 1.6,
      page: 8,
      alt: 'Tout près, un homme noir, chauve, dort en suspens ; derrière lui, les rangées s’enfoncent dans la brume.',
      async tourner(p) {
        const [x, y, z] = [MAILLE[0], 0, MAILLE[2]];
        eclairerVide(p, { depuis: [-1.2, 1.7, -1.6], vers: [x + 0.4, y, z], rayon: 1.2, penombre: 0.7, ombre: '#9aa3bd' });
        brouillard(p, 4, 17);
        p.cadrer({ de: [x + 0.95, y + 0.62, z - 1.65], vers: [x + 0.38, y, z], focale: 40, derive: [0.2, 0, 0] });
        await suspendre(p, 'dormeur-noir', { angle: (t) => -0.55 + 0.3 * Math.sin(t * 0.3) });
        await chambre(p, {
          portee: 18,
          paliers: [4.6, 9, 13],
          sauf: [
            [1, 0, 1],
            [1, 0, 0],
            [2, 0, 0],
            [2, 1, 0],
            [1, 1, 0],
          ],
        });
      },
    },
  ],
};
