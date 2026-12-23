/** Chapitre 3, p. 12. À son poignet, un bracelet transparent ; au bout, un cylindre de métal gris, qui tient dans une main. Tous en ont un. */
import * as THREE from 'three';
import { barre, porter, tendre } from '../../personnages/prises.js';
import { attacher, COLLINES, FLEUVE, GENS, plaine, PLEINE_MAIN, present, semerGens, suivre } from '../plaine.js';
import { assis } from './ch03-s02.js';

const V = (...a) => new THREE.Vector3(...a);
/** Place d'un cylindre debout ou penché : pos, puis angles. */
const place = (pos, rot = [0, 0, 0]) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(...pos);

/** Il lève la main gauche devant lui. */
async function poignet(p) {
  const a = await assis(p, { expression: 'surprise' });
  a.saisir('l', tendre({ point: V(0.42, 0.62, -0.16), doigts: [-0.5, 0.15, 0.85], paume: [0, -1, 0.1], coude: [1, -0.5, 0] }));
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
      alt: 'La bande s’accroche par une boucle de métal au couvercle d’un cylindre gris, à peine plus grand que la main.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 1.8]], gazon: { brins: 1.4, centre: [0.5, -0.3] }, vers: [0.5, 0.4, -0.3], rayon: 1, soleil: [1.4, 4, -3] });
        await poignet(p);
        p.cadrer({ de: [0.62, 0.72, -1.25], vers: [0.47, 0.42, -0.22], focale: 48, derive: [0.05, 0.04, 0] });
      },
    },
    {
      id: 'soupese',
      nom: 'Si léger',
      format: 1,
      page: 12,
      alt: 'L’air absent, il soupèse le cylindre au creux de sa main droite, comme s’il ne pesait rien.',
      async tourner(p) {
        plaine(p, { vues: [[-1.4, 2.4]], vers: [0.2, 0.6, 0], rayon: 1.4, soleil: [4, 4, -3] });
        const a = await assis(p, { expression: 'fatigue' });
        // Debout sur sa paume droite, la boucle du côté de la main gauche, qui le suit.
        const m = new THREE.Matrix4();
        p.action((t) => m.makeRotationY(-Math.PI / 2).setPosition(0.42, 0.56 + 0.035 * Math.sin(t * 1.7), 0.06));
        const { cylindre } = attacher(p, a, { fixe: () => m });
        a.saisir('r', porter({ objet: cylindre, rayon: PLEINE_MAIN.rayon, coude: [-0.5, -1, 0] }));
        suivre(p, a, cylindre, { vers: [-0.45, -0.6, -0.6], doigts: [-0.6, 0.1, 0.8], paume: [-0.5, -0.6, 0] });
        a.regarder([3, 0.4, 1], { tete: 0.4 });
        p.cadrer({ de: [1.75, 1.05, -1.1], vers: [0.2, 0.68, 0], focale: 46, derive: [0.08, 0.04, 0.08] });
        await semerGens(p, { zone: [-34, -3, -14, 14], pas: 2.7, poses: { allonge: 4, assisSol: 2 } });
      },
    },
    {
      id: 'taille',
      nom: 'Sa taille',
      format: 1.2,
      page: 12,
      alt: 'Burton tient le cylindre dans sa main, devant ses yeux, et le mesure du regard.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2]], vers: [0, 0.5, 0], rayon: 1.6 });
        const a = await p.acteur('triestin', { geste: 'assisSol', rot: Math.PI, pos: [-0.35, 0, 0], expression: 'mefiance' });
        // La main droite tient le cylindre par le milieu ; la gauche, tout près, suit la bande.
        const m = place([-0.12, 0.8, -0.42], [0, 0, 0.9]);
        const { cylindre } = attacher(p, a, { fixe: () => m });
        a.saisir('r', barre({ objet: cylindre, ...PLEINE_MAIN }));
        suivre(p, a, cylindre, { vers: [-0.35, -0.9, 0.1], doigts: [-0.3, 0.7, 0.6], paume: [-0.8, 0.2, -0.3] });
        a.regarder([-0.12, 0.84, -0.42], { tete: 0.8 });
        p.cadrer({ de: [-0.75, 1.05, -1.8], vers: [-0.27, 0.84, -0.1], focale: 46, derive: [0.1, 0.03, 0] });
        await semerGens(p, { zone: [-22, 22, 3.5, 40], pas: 2.6, poses: { allonge: 4, assisSol: 2 } });
      },
    },
    {
      id: 'tous',
      nom: 'Le même au poignet',
      format: 1.9,
      cadence: 60,
      page: 12,
      alt: 'Dans toute la plaine, jusqu’au fleuve, chacun a le même petit cylindre gris près de lui dans l’herbe.',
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
