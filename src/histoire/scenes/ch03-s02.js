/** Chapitre 3, p. 12. Les rochers-champignons, les gens qui s'éveillent, et ce corps neuf qui n'est pas un rêve. */
import * as THREE from 'three';
import { tendre } from '../../personnages/prises.js';
import { chambre, eclairerVide, suspendre } from '../chambre.js';
import { COLLINES, COUCHE, FLEUVE, GENS, palper, plaine, semerGens } from '../plaine.js';

/** Les rochers, à intervalles réguliers des deux côtés du fleuve. eau : distance de la rive. */
export function rochers(p, { eau = 30, pas = 34, decale = 6, nombre = 3, loin = true, finesse = 2 } = {}) {
  for (let i = -nombre; i <= nombre; i++) {
    if (Math.abs(i * pas + decale) < 52) p.poser('champignon', { pos: [i * pas + decale, 0, -eau + 9], finesse });
    // Sur l'autre rive, à plus d'un kilomètre et demi : la toile est à soixante mètres, ils y sont petits.
    if (loin) p.poser('champignon', { pos: [Math.sin(i * 0.2 + 0.05) * 56, 2.05, -Math.cos(i * 0.2 + 0.05) * 56], ech: 0.14, finesse: 3 });
  }
}
/** Assis dans l'herbe, face à +x, le fleuve à sa gauche. */
export const assis = (p, o) => p.acteur('triestin', { geste: 'assisSol', rot: COUCHE, ...o });

export default {
  titre: 'Le rocher-champignon',
  rangs: [['rocher'], ['coude', 'eveil'], ['mains', 'corps'], ['reve', 'doute']],
  plans: [
    {
      id: 'rocher',
      nom: 'Le rocher',
      format: 1.8,
      cadence: 60,
      page: 12,
      alt: 'Au bord du fleuve, un énorme rocher gris moucheté de rouge, en forme de champignon ; les corps étendus à son pied paraissent minuscules.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE, 2.8]], eau: 30, vers: [-2, 1, -14], rayon: 13, soleil: [-6, 9, 1] });
        p.poser('champignon', { pos: [-2, 0, -17] });
        p.cadrer({ de: [7, 2.4, 3.6], vers: [-1.4, 2.5, -16], focale: 31, derive: [0.8, 0.15, 0], periode: 20 });
        await semerGens(p, { zone: [-26, 26, -27, 2], pas: 2.6, vides: [[-2, -17, 3.4]] });
      },
    },
    {
      id: 'coude',
      nom: 'D’autres rochers',
      format: 1.6,
      cadence: 60,
      page: 12,
      alt: 'Dressé sur ses coudes, il découvre d’autres rochers semblables, alignés le long des deux rives.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE, 2.8]], eau: 32, vers: [0, 0.6, -1], rayon: 4, soleil: [-4, 5, 1] });
        rochers(p, { eau: 32, pas: 23, decale: 4 });
        const a = await p.acteur('triestin', { geste: 'surUnCoude', pos: [0, 0, 0], rot: COUCHE + 0.9, expression: 'surprise' });
        a.regarder([3, 1.6, -20], { tete: 0.9 });
        p.cadrer({ de: [-2.6, 1.75, 3.3], vers: [1.3, 0.95, -8], focale: 29, derive: [0.3, 0.05, 0] });
        await semerGens(p, { zone: [-26, 30, -28, -2], pas: 2.6 });
      },
    },
    {
      id: 'eveil',
      nom: 'Ils s’éveillent',
      format: 1.35,
      page: 12,
      alt: 'Partout, des gens au crâne nu gardent les yeux ouverts sur le ciel ; quelques-uns remuent la tête ou commencent à s’asseoir.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.4]], gazon: { centre: [0, 1] }, vers: [0, 0.3, 1.4], rayon: 3.4 });
        const gens = [
          [GENS.brun, 'allonge', [-0.5, 0, 0.3], 1.9, [0.5, 4, 0]],
          [GENS.noire, 'surUnCoude', [1.45, 0, 1.7], -2.5, [-0.5, 0.9, -3]],
          [GENS.coreen, 'assisSol', [-1.7, 0, 3], 2.6, [1, 0.6, 0]],
          [GENS.enfant, 'genouxContreSoi', [0.3, 0, 3.4], 3, [0.4, 1, -3]],
        ];
        for (const [i, [qui, geste, pos, rot, vers]] of gens.entries()) {
          const a = await p.acteur(qui, { geste, pos, rot, expression: i % 2 ? 'peur' : 'surprise' });
          p.action((t) => a.regarder([vers[0] + 0.7 * Math.sin(t * 0.8 + i * 2), vers[1], vers[2]], { tete: 0.8 }));
        }
        p.cadrer({ de: [0.5, 1.75, -3], vers: [0.05, 0.35, 1.9], focale: 34, derive: [0.2, 0.06, 0] });
        await semerGens(p, { zone: [-26, 26, 5, 44], pas: 2.4, poses: { allonge: 6, assisSol: 1.2, surUnCoude: 1 } });
      },
    },
    {
      id: 'mains',
      nom: 'Lisses',
      format: 1,
      page: 12,
      alt: 'Assis dans l’herbe, il passe une main sur son crâne et l’autre sur sa joue, stupéfait de les trouver si lisses.',
      async tourner(p) {
        plaine(p, { vues: [[-1.4, 2.4]], vers: [0, 0.6, 0], rayon: 1.3, soleil: [4, 4, -3] });
        const a = await assis(p, { expression: 'surprise' });
        palper(a);
        a.regarder([3, 0.95, -0.8], { tete: 0.6 });
        p.cadrer({ de: [2, 0.95, -0.75], vers: [0, 0.68, 0], focale: 47, derive: [0.06, 0.03, 0.06] });
        await semerGens(p, { zone: [-34, -3, -14, 14], pas: 2.6, poses: { allonge: 5, assisSol: 1 } });
      },
    },
    {
      id: 'corps',
      nom: 'L’homme qu’il était',
      format: 1.45,
      page: 12,
      alt: 'Côte à côte dans l’herbe : le vieil homme malade sur son lit de mort, et lui, jeune, la peau lisse, qui regarde ses mains.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.2]], vers: [0, 0.5, 0], rayon: 2.6, soleil: [-3, 4.6, -4] });
        const lit = new THREE.Group();
        lit.position.set(1.35, 0, 0.9);
        lit.rotation.y = Math.PI - 0.55;
        p.scene.add(lit);
        p.poser('lit', {
          dans: lit,
          bois: '#5a3524',
          clair: '#7b4c31',
          couverture: ['#6d3038', '#7d3a3e', '#5c2932', '#8c4a48'],
          etoiles: false,
          corps: { x: 0, large: 0.36, haut: 0.15, fin: 0.66, pieds: 0.05 },
        });
        const vieux = await p.acteur('triestin', { moment: 'ch01-s01', tenue: 'lit', geste: 'alite', dans: lit, pos: [0.02, 0, -0.42], assise: 0.5, expression: 'fatigue' });
        vieux.regarder([0, 1.2, -4], { tete: 0.4 });
        const a = await p.acteur('triestin', { geste: 'assisSol', pos: [-0.95, 0, -0.35], rot: Math.PI - 0.35, expression: 'surprise' });
        a.saisir('l', tendre({ point: new THREE.Vector3(-1.12, 0.6, -0.72), main: 'ouverte', doigts: [-0.3, 0.75, 0.5], paume: [0, 0.35, -1], coude: [0.7, -1, 0] }));
        a.saisir('r', tendre({ point: new THREE.Vector3(-0.78, 0.62, -0.78), main: 'ouverte', doigts: [0.3, 0.75, 0.5], paume: [0, 0.35, -1], coude: [-0.7, -1, 0] }));
        a.regarder([-0.95, 0.6, -0.85], { tete: 0.8 });
        p.cadrer({ de: [-0.2, 1.35, -4], vers: [0.2, 0.62, 0.2], focale: 40, derive: [0.2, 0.05, 0] });
      },
    },
    {
      id: 'reve',
      nom: 'Entre les tiges rouges',
      format: 1.45,
      page: 12,
      alt: 'Le souvenir de son rêve : le même corps, en suspens entre les tiges rouges, au milieu des dormeurs.',
      async tourner(p) {
        eclairerVide(p);
        await suspendre(p, 'triestin', { place: [0, 0, 0], geste: 'suspendu', expression: 'surprise', angle: (t) => 0.35 + 0.25 * Math.sin(t * 0.5) });
        p.cadrer({ de: [0.5, 1.5, 3.3], vers: [0.1, 0, 0], focale: 32, derive: [0.15, 0.08, 0] });
        await chambre(p, {
          portee: 22,
          paliers: [4.6, 8, 13],
          sauf: [-1, 0, 1]
            .flatMap((i) =>
              [-1, 0, 1, 2].flatMap((j) => [
                [i, j, 1],
                [i, j, 2],
              ]),
            )
            .concat([[0, 0, 0]]),
          sansTiges: [
            [0, 1],
            [-1, 1],
            [0, 2],
            [-1, 2],
          ],
        });
      },
    },
    {
      id: 'doute',
      nom: 'Pas un rêve',
      format: 1,
      page: 12,
      alt: 'Son visage de près : le doute, puis la certitude.',
      async tourner(p) {
        plaine(p, { vues: [[-1.75, 1.8]], vers: [0, 0.75, 0], rayon: 0.8, soleil: [4, 3.4, -3] });
        const a = await assis(p, { expression: 'mefiance' });
        p.action((t) => {
          const u = t % 8;
          a.exprimer(u < 3.4 ? 'mefiance' : u < 4.6 ? 'surprise' : 'determination');
          a.regarder(u < 3.4 ? [2, 0.35, 0.9] : [4, 1, -0.4], { tete: 0.7 });
        });
        p.cadrer({ de: [1.85, 0.95, 0.12], vers: [0.05, 0.8, 0], focale: 52, derive: [0.02, 0.02, 0.06] });
      },
    },
  ],
};
