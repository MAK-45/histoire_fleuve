/** Chapitre 3, p. 12. À son poignet, un bracelet transparent ; au bout, un gros cylindre de métal gris. Tous en ont un. */
import * as THREE from 'three';
import { attacher, COLLINES, FLEUVE, GENS, plaine, present, semerGens } from '../plaine.js';
import { assis } from './ch03-s02.js';

const V = (...a) => new THREE.Vector3(...a);
/** Place d'un cylindre debout ou penché : pos, puis angles. */
const place = (pos, rot = [0, 0, 0]) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(...pos);

/** Il lève la main gauche devant lui. */
async function poignet(p) {
  const a = await assis(p, { expression: 'surprise' });
  a.saisir('l', { point: V(0.42, 0.62, -0.16), doigts: [-0.5, 0.15, 0.85], paume: [0, -1, 0.1], coude: [1, -0.5, 0] });
  a.regarder([0.36, 0.55, -0.2], { tete: 0.9 });
  attacher(p, a, { vers: [0.92, 0, -0.38] });
  return a;
}

export default {
  titre: 'Le cylindre',
  rangs: [['bracelet', 'boucle'], ['soupese', 'taille'], ['tous']],
  plans: [
    {
      id: 'bracelet',
      nom: 'Le bracelet',
      format: 1.25,
      page: 12,
      alt: 'Autour de son poignet, un fin bracelet transparent qui se prolonge par une bande étroite.',
      async tourner(p) {
        plaine(p, { vues: [], gazon: { rayon: 9, centre: [0.4, 0] }, vers: [0.3, 0.55, -0.2], rayon: 0.7, soleil: [2, 4, -3] });
        await poignet(p);
        p.cadrer({ de: [0.34, 1.0, -1.15], vers: [0.44, 0.52, -0.2], focale: 56, derive: [0.04, 0.02, 0] });
      },
    },
    {
      id: 'boucle',
      nom: 'La boucle',
      format: 0.85,
      page: 12,
      alt: 'La bande s’accroche par une boucle de métal au couvercle d’un gros cylindre gris, posé dans l’herbe à côté de lui.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 1.8]], gazon: { brins: 1.4, centre: [0.5, -0.3] }, vers: [0.5, 0.4, -0.3], rayon: 1, soleil: [1.4, 4, -3] });
        await poignet(p);
        p.cadrer({ de: [0.45, 1.35, -2.1], vers: [0.55, 0.47, -0.2], focale: 38, derive: [0.05, 0.04, 0] });
      },
    },
    {
      id: 'soupese',
      nom: 'Si léger',
      format: 1,
      page: 12,
      alt: 'L’air absent, il soulève l’énorme cylindre à deux mains comme s’il ne pesait rien.',
      async tourner(p) {
        plaine(p, { vues: [[-1.4, 2.4]], vers: [0.2, 0.6, 0], rayon: 1.4, soleil: [4, 4, -3] });
        const a = await assis(p, { expression: 'fatigue' });
        // Couché en travers de ses mains, le couvercle à sa gauche.
        const m = new THREE.Matrix4();
        const mains = [V(0.4, 0, -0.17), V(0.4, 0, 0.17)];
        p.action((t) => {
          const y = 0.52 + 0.05 * Math.sin(t * 1.7);
          m.makeBasis(V(1, 0, 0), V(0, 0, -1), V(0, 1, 0)).setPosition(0.46, y, 0.375);
          for (const q of mains) q.y = y - 0.235;
        });
        a.saisir('l', { point: mains[0], doigts: [1, 0.1, 0], paume: [0, 1, 0], coude: [0.2, -1, -0.8] });
        a.saisir('r', { point: mains[1], doigts: [1, 0.1, 0], paume: [0, 1, 0], coude: [0.2, -1, 0.8] });
        attacher(p, a, { fixe: () => m });
        a.regarder([3, 0.4, 1], { tete: 0.4 });
        p.cadrer({ de: [2.5, 1.35, -1.5], vers: [0.2, 0.55, 0], focale: 46, derive: [0.08, 0.04, 0.08] });
        await semerGens(p, { zone: [-34, -3, -14, 14], pas: 2.7, poses: { allonge: 4, assisSol: 2 } });
      },
    },
    {
      id: 'taille',
      nom: 'Sa taille',
      format: 1.2,
      page: 12,
      alt: 'Debout dans l’herbe, le cylindre arrive presque à l’épaule de Burton, assis à côté.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2]], vers: [0, 0.5, 0], rayon: 1.6 });
        const a = await p.acteur('triestin', { geste: 'assisSol', rot: Math.PI, pos: [-0.35, 0, 0], expression: 'mefiance' });
        attacher(p, a, { fixe: () => place([-0.98, 0, -0.1], [0, Math.PI + 0.5, 0]) });
        a.regarder([-0.95, 0.5, -0.3], { tete: 0.8 });
        p.cadrer({ de: [-0.35, 0.85, -3], vers: [-0.62, 0.52, 0], focale: 45, derive: [0.15, 0.03, 0] });
        await semerGens(p, { zone: [-22, 22, 3.5, 40], pas: 2.6, poses: { allonge: 4, assisSol: 2 } });
      },
    },
    {
      id: 'tous',
      nom: 'Le même au poignet',
      format: 1.9,
      cadence: 60,
      page: 12,
      alt: 'Dans toute la plaine, jusqu’au fleuve, chacun a le même cylindre gris couché près de lui dans l’herbe.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE, 2.8]], eau: 32, vers: [0, 0.4, -2], rayon: 5, soleil: [-4, 6, 1] });
        for (const [qui, geste, pos, rot] of [
          [GENS.grand, 'assisSol', [-1.9, 0, 0.3], 0.5],
          [GENS.menue, 'genouxContreSoi', [0.4, 0, -0.7], -0.3],
          [GENS.blonde, 'surUnCoude', [2.5, 0, 0.2], 0.4],
        ]) {
          const a = await present(p, qui, { geste, pos, rot, expression: 'surprise' });
          a.regarder([pos[0] + 0.7, 0.2, pos[2] + 0.4], { tete: 0.7 });
        }
        p.cadrer({ de: [0.4, 2.7, 5.4], vers: [0.1, 0.4, -5], focale: 29, derive: [0.4, 0.1, 0], periode: 20 });
        await semerGens(p, { zone: [-28, 28, -29, -2.4], pas: 2.6, poses: { allonge: 4, assisSol: 2, surUnCoude: 1 }, cylindres: true });
      },
    },
  ],
};
