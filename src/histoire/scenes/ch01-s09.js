/** Chapitre 1, p. 9. Cinq rangées plus loin, un corps n'est pas humain. */
import * as THREE from 'three';
import { BRUME, chambre, eclairerVide, MAILLE, PLACES, suspendre, TOUR } from '../chambre.js';

const [MX, , MZ] = MAILLE;
const LUI = PLACES['quatre-doigts'].map((n, i) => n * MAILLE[i]);
const vide = (p, o = {}) => {
  eclairerVide(p, { vers: LUI, rayon: 1, ...o });
  p.fond(BRUME, [BRUME, 2.2, 13]);
};
/** Les tiges des colonnes voisines, sans celles qui passeraient devant l'objectif. */
const tiges = (p, l) => l.forEach(([i, k]) => [-1, 0, 1].forEach((j) => p.poser('tige', { pos: [(i + 0.5) * MX, j * 4.2 - 2.1, k * MZ], longueur: 4.2 })));

export default {
  titre: 'Cinq rangées plus loin',
  rangs: [['tour'], ['cinq'], ['quatre', 'orteils', 'museau']],
  plans: [
    {
      id: 'tour',
      nom: 'Un tour toutes les dix secondes',
      format: 2,
      page: 9,
      alt: 'Vu depuis le sommet de son crâne, il tourne autour de son axe comme l’aiguille d’une horloge, les bras écartés ; de fins arcs clairs marquent la rotation.',
      async tourner(p) {
        eclairerVide(p, { vers: [0.4, 0, 0], rayon: 1.3, depuis: [2.4, 2.2, 1.4] });
        p.fond(BRUME, [BRUME, 4, 20]);
        const angle = (t) => 0.4 + (t / TOUR) * Math.PI * 2;
        const { a } = await suspendre(p, 'triestin', { geste: 'suspendu', angle, expression: 'surprise' });
        a.regarder(null);
        for (const [i, r] of [0.62, 0.8].entries()) {
          const arcs = p.poser('sillage', {
            rayon: r,
            longueur: 0.5,
            nombre: 9,
            trait: 0.011,
            tour: 1.5 - 0.4 * i,
            couleurs: ['#ffffff', '#e4ecef', '#f7f3e6'],
            pos: [0.45, 0, 0],
          });
          p.action((t) => (arcs.rotation.x = angle(t) * (0.9 - 0.15 * i) + i));
        }
        p.cadrer({ de: [2.9, 0.95, 0.75], vers: [0.35, 0, 0], focale: 40, derive: [0, 0.2, 0.2], periode: 20 });
        await chambre(p, {
          portee: 22,
          paliers: [5, 9, 14],
          sauf: [
            [0, 0, 0],
            [1, 0, 0],
            [2, 0, 0],
            [1, 1, 0],
            [1, 0, 1],
            [1, 1, 1],
          ],
          sansTiges: [
            [0, 0],
            [1, 0],
            [2, 0],
            [1, 1],
          ],
        });
      },
    },
    {
      id: 'cinq',
      nom: 'La cinquième rangée',
      format: 2.2,
      page: 9,
      alt: 'Au bout de quatre rangées de dormeurs, un cinquième corps paraît semblable aux autres, sauf la tache noire à la place du nez et de la bouche.',
      async tourner(p) {
        eclairerVide(p, { vers: [0.3, 0, 9], rayon: 5, depuis: [-1, 5, -3], carte: 2048 });
        p.fond(BRUME, [BRUME, 9, 27]);
        p.cadrer({ de: [0.5, 2.15, 0], vers: [-0.05, 0.12, 12], focale: 125, derive: [0.25, 0.05, 0], periode: 20 });
        await suspendre(p, 'quatre-doigts', { angle: (t) => -0.95 + 0.2 * Math.sin(t * 0.35) });
        await chambre(p, {
          portee: 26,
          paliers: [11, 17, 22],
          sauf: [PLACES['quatre-doigts'], [0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [0, 1, 2]],
          sansTiges: [
            [0, 1],
            [0, 2],
            [-1, 1],
            [-1, 2],
          ],
        });
      },
    },
    {
      id: 'quatre',
      nom: 'Quatre doigts',
      format: 1.3,
      page: 9,
      alt: 'Gros plan d’une main détendue au-dessus du vide : un pouce et trois doigts, pas un de plus.',
      async tourner(p) {
        const [x, y, z] = LUI;
        vide(p, { depuis: [-0.6, 1.4, 0.9], vers: [x + 0.05, y, z + 0.45], rayon: 0.4 });
        p.cadrer({ de: [x + 0.1, y + 0.9, z + 0.75], vers: [x + 0.08, y + 0.1, z + 0.5], focale: 74, haut: [0, 0.2, -1], derive: [0.05, 0, 0.03] });
        const { a } = await suspendre(p, 'quatre-doigts', { geste: 'suspendu', angle: () => 0 });
        a.exprimer('sommeil');
        // La main dérive au-dessus du vide, le dos vers nous, les doigts ouverts.
        const but = new THREE.Vector3();
        a.saisir('l', { point: but, main: 'ecartee', doigts: [0.35, -1, 0.1], paume: [0, 0.05, -1], coude: [1, 0, -0.4] });
        p.action((t) => but.set(x + 0.16, y + 0.1 + 0.012 * Math.sin(t * 0.8), z + 0.5));
        await chambre(p, { portee: 13, paliers: [4.2, 7, 9], sauf: [PLACES['quatre-doigts'], [0, 0, 4], [0, 0, 6]], tiges: false });
        tiges(p, [
          [0, 4],
          [-1, 4],
          [0, 3],
          [-1, 3],
        ]);
      },
    },
    {
      id: 'orteils',
      nom: 'Quatre orteils',
      format: 1.2,
      page: 9,
      alt: 'Ses deux pieds, vus de face : quatre orteils à chacun.',
      async tourner(p) {
        const [x, y, z] = LUI;
        vide(p, { depuis: [-1.5, 1.2, 0.8], vers: [x - 0.9, y, z], rayon: 0.5 });
        p.cadrer({ de: [x - 1.75, y + 0.5, z + 0.32], vers: [x - 0.92, y + 0.02, z], focale: 66, derive: [0, 0.04, 0.06] });
        await suspendre(p, 'quatre-doigts', { angle: (t) => 0.1 * Math.sin(t * 0.4) });
        await chambre(p, { portee: 13, paliers: [4, 7, 9], sauf: [PLACES['quatre-doigts'], [-1, 0, 5], [-1, 1, 5]], tiges: false });
        tiges(p, [
          [0, 5],
          [0, 4],
          [0, 6],
        ]);
      },
    },
    {
      id: 'museau',
      nom: 'Le museau',
      format: 1,
      page: 9,
      alt: 'Son visage endormi : le nez et les lèvres sont d’un cuir noir et luisant, comme un museau de chien, et ses oreilles s’enroulent en spirales.',
      async tourner(p) {
        const [x, y, z] = LUI;
        vide(p, { depuis: [0.5, 1.4, 0.9], vers: [x + 0.75, y, z], rayon: 0.4 });
        const { axe } = await suspendre(p, 'quatre-doigts', { angle: (t) => -0.12 + 0.1 * Math.sin(t * 0.4) });
        p.cadrer({ de: [0.6, 0.8, 0.44], vers: [0.775, 0.06, 0.006], focale: 66, repere: axe, haut: [1, 0.2, 0], derive: [0.03, 0, 0.05] });
        await chambre(p, { portee: 13, paliers: [4, 7, 9], sauf: [PLACES['quatre-doigts'], [0, -1, 5]], tiges: false });
      },
    },
  ],
};
