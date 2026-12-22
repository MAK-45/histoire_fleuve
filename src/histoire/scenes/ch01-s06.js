/** Chapitre 1, p. 8. Une fenêtre s'ouvre dans son esprit : il voit enfin où il est, des dormeurs à perte de vue entre des tiges rouges. */
import * as THREE from 'three';
import { BRUME, chambre, eclairerVide, MAILLE, suspendre } from '../chambre.js';

const [MX, MY, MZ] = MAILLE;

/** Ce qu'il voit au travers de la vitre, puis sans elle : la même vue, des rangées qui fuient vers la droite. */
const VUE = { de: [-1.9, 0.75, 2.9], vers: [2.4, -0.7, -3.4], focale: 30 };
async function derriereLaVitre(p, vitre, { pres, loin }) {
  eclairerVide(p, { vers: [1, 0, -2], rayon: 4, depuis: [1.4, 4, 3] });
  p.fond(BRUME, [BRUME, pres, loin]);
  p.cadrer(VUE);
  await chambre(p, {
    portee: 32,
    paliers: [5.5, 11, 18],
    sauf: [
      [0, 0, 0],
      [-1, 0, 1],
      [-1, 1, 1],
      [-1, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [-1, 1, 0],
    ],
    sansTiges: [
      [-1, 1],
      [0, 1],
    ],
  });
  const carreau = p.poser('vitre', vitre);
  carreau.position.copy(p.camera.position).addScaledVector(p.camera.getWorldDirection(new THREE.Vector3()), 1);
  carreau.quaternion.copy(p.camera.quaternion);
}

export default {
  titre: 'La fenêtre s’ouvre',
  rangs: [['stupeur', 'voile'], ['craque'], ['monde'], ['vingt', 'deux'], ['abime', 'gris']],
  plans: [
    {
      id: 'stupeur',
      nom: 'La stupeur',
      format: 1,
      page: 8,
      alt: 'De face, son visage figé, les yeux grands ouverts et les lèvres entrouvertes ; derrière lui, le vide pâle tourne lentement.',
      async tourner(p) {
        const voute = eclairerVide(p, { depuis: [1.2, 1.9, 0.9], vers: [0.5, 0, 0], rayon: 1.2 });
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: () => 0, expression: 'surprise' });
        p.cadrer({ de: [0.64, 0.92, 0.12], vers: [0.7, 0.03, 0], focale: 44, repere: axe, haut: [1, 0.4, 0] });
        p.action(() => {
          a.exprimer({ 'oeilG.grand': 1, 'oeilD.grand': 1, 'sourcilG.haut': 0.9, 'sourcilD.haut': 0.9, 'bouche.ouverte': 0.28 });
          a.regarder(p.camera.position, { tete: 0.3 });
        });
        // Lui ne bouge plus ; c'est le monde qui tourne.
        p.action((t) => (voute.rotation.x = t * 0.09));
      },
    },
    {
      id: 'voile',
      nom: 'Derrière une vitre épaisse',
      format: 1.6,
      page: 8,
      alt: 'Une vitre laiteuse barre toute la vue ; derrière, on devine des formes couchées, sans pouvoir les compter.',
      async tourner(p) {
        await derriereLaVitre(p, { largeur: 1.75, hauteur: 1.1, voile: 0.8 }, { pres: 2.5, loin: 11 });
      },
    },
    {
      id: 'craque',
      nom: 'Le craquement',
      format: 2.4,
      cadence: 60,
      page: 8,
      alt: 'La vitre se fend et vole en éclats ; derrière, d’un seul coup, tout est net.',
      async tourner(p) {
        await derriereLaVitre(p, { largeur: 2.3, hauteur: 1, voile: 0.8, fendue: 1, rupture: 1.6, periode: 9 }, { pres: 7, loin: 34 });
      },
    },
    {
      id: 'monde',
      nom: 'À perte de vue',
      format: 2.3,
      page: 8,
      alt: 'Il est minuscule au milieu d’une foule de dormeurs alignés en rangées et en colonnes, à l’infini, entre des tiges rouges.',
      async tourner(p) {
        eclairerVide(p, { vers: [1, 0, -4], rayon: 6, depuis: [2, 5, 4] });
        p.cadrer({ de: [-3.1, 2.15, 5.2], vers: [2.1, -0.75, -3], focale: 27, derive: [0.6, 0.25, 0], periode: 24 });
        const devant = [-3, -2, -1, 0].flatMap((i) => [0, 1, 2].flatMap((j) => [1, 2].map((k) => [i, j, k])));
        await chambre(p, {
          portee: 40,
          paliers: [5, 11, 20],
          sauf: [[0, 0, 0], [-1, 0, 0], [-1, 1, 0], ...devant],
          sansTiges: [
            [-2, 2],
            [-1, 1],
            [-2, 1],
            [-1, 2],
          ],
        });
        await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 0.9 + 0.2 * Math.sin(t * 0.4), expression: 'surprise' });
      },
    },
    {
      id: 'vingt',
      nom: 'Vingt centimètres',
      format: 1.9,
      page: 8,
      alt: 'Une tige rouge passe entre la tête d’une dormeuse et les pieds du dormeur suivant, à une largeur de main de chacun.',
      async tourner(p) {
        const y = -MY;
        eclairerVide(p, { vers: [1.1, y, 0], rayon: 1.1 });
        p.fond(BRUME, [BRUME, 3, 16]);
        p.cadrer({ de: [1.28, y + 0.28, 1.55], vers: [1.1, y, 0], focale: 40, derive: [0.12, 0.04, 0] });
        await suspendre(p, 'dormeuse-pale', { angle: (t) => 0.35 + 0.2 * Math.sin(t * 0.35) });
        await suspendre(p, 'toscan', { place: [1, -1, 0], angle: (t) => 0.1 + 0.2 * Math.sin(t * 0.35 + 1) });
        await chambre(p, {
          portee: 17,
          paliers: [4, 8, 12],
          sauf: [
            [0, -1, 0],
            [1, -1, 0],
            [0, -1, 1],
            [1, -1, 1],
          ],
        });
      },
    },
    {
      id: 'deux',
      nom: 'Deux mètres',
      format: 0.62,
      page: 8,
      alt: 'En contre-plongée, une colonne de corps couchés, les uns au-dessus des autres, tous à la même distance.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, 0, 0], rayon: 3, depuis: [2, 1.4, 3] });
        p.fond(BRUME, [BRUME, 5, 20]);
        p.cadrer({ de: [1.7, -3.3, 3.6], vers: [0.05, 0.4, 0], focale: 25, derive: [0.2, 0.5, 0], periode: 20 });
        await chambre(p, {
          portee: 21,
          paliers: [5.5, 10, 15],
          sauf: [
            [0, 0, 0],
            ...[-2, -1, 0, 1].flatMap((j) => [
              [0, j, 1],
              [1, j, 1],
              [-1, j, 1],
              [1, j, 0],
            ]),
          ],
        });
        await suspendre(p, 'triestin', { geste: 'suspendu', expression: 'surprise', angle: (t) => 2.4 + 0.2 * Math.sin(t * 0.4) });
      },
    },
    {
      id: 'abime',
      nom: 'L’abîme',
      format: 0.72,
      page: 8,
      alt: 'Droit sous ses pieds, les tiges rouges convergent et disparaissent dans un gouffre pâle, entre des étages et des étages de dormeurs.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, -4, 0], rayon: 5, depuis: [2, 6, 2.5] });
        p.fond(['#d3d9da', '#aab4bb'], ['#cfd5d6', 5, 34]);
        p.cadrer({ de: [MX / 2 - 0.45, 1.3, MZ / 2 - 0.2], vers: [MX / 2, -18, MZ / 2 - 1.2], focale: 21, haut: [0.12, 0, -1], derive: [0.35, 0, 0.35], periode: 22 });
        await chambre(p, { portee: 36, paliers: [4.6, 10, 18], sauf: [] });
      },
    },
    {
      id: 'gris',
      nom: 'Ni terre ni ciel',
      format: 1.9,
      page: 8,
      alt: 'De dos, il regarde au loin : les rangées de corps pâlissent, puis se fondent dans un gris sans horizon.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, 0, -2], rayon: 3.4, depuis: [1.2, 3.4, 3] });
        p.fond(BRUME, [BRUME, 2.5, 21]);
        p.cadrer({ de: [0.25, 1.05, 2.5], vers: [1.15, -0.12, -3.2], focale: 27, derive: [0.3, 0.1, 0], periode: 22 });
        const { a } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => -1.15 + 0.12 * Math.sin(t * 0.4) });
        a.regarder([1.5, 0.2, -9]);
        await chambre(p, { portee: 23, paliers: [5, 9, 14] });
      },
    },
  ],
};
