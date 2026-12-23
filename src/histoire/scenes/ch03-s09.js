/** Chapitre 3, p. 14. Burton se relève et regarde la forêt : un pin familier, un géant inconnu, des bambous, et pas une bête. */
import * as THREE from 'three';
import { tendre } from '../../personnages/prises.js';
import { foret, INCONNU, versForet } from '../foret.js';
import { attacher, COLLINES, plaine } from '../plaine.js';

export default {
  titre: 'La forêt sans bruit',
  rangs: [['pin', 'inconnu'], ['feuilles', 'cime'], ['bambous'], ['rien']],
  plans: [
    {
      id: 'pin',
      nom: 'Le pin rouge',
      format: 0.75,
      cadence: 60,
      page: 14,
      alt: 'Vu du sol, un pin immense au tronc roux file vers le ciel ; Burton, debout au pied, lève la tête, minuscule.',
      async tourner(p) {
        versForet(p, { inconnu: false, zenith: true, vers: [0, 1, -1], rayon: 3, bois: { zone: [-46, 46, 20, 50] } });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [1.35, 0, -0.9], rot: Math.PI + 1.1, expression: 'reverie' });
        attacher(p, a, { fin: false });
        a.regarder([-1, 14, -1], { tete: 1 });
        p.cadrer({ de: [4.6, 0.7, -9.5], vers: [0, 8.2, 0], focale: 20, derive: [0.4, 0.05, 0], periode: 22 });
      },
    },
    {
      id: 'inconnu',
      nom: 'Une espèce inconnue',
      format: 1.6,
      cadence: 60,
      page: 14,
      alt: 'De dos, Burton découvre plus loin un arbre colossal à l’écorce noire, couvert de longues feuilles pendantes.',
      async tourner(p) {
        versForet(p, {
          pin: false,
          vers: [0, 1, 0],
          rayon: 3,
          bois: {
            vides: [
              [0, 0, 9],
              [INCONNU[0], INCONNU[2], 14],
              [-3, 13, 7],
            ],
          },
        });
        const a = await p.acteur('triestin', { geste: 'mainsHanches', pos: [1.6, 0, 0], rot: -0.35, expression: 'surprise' });
        a.regarder([INCONNU[0], 9, INCONNU[2]], { tete: 0.7 });
        p.cadrer({ de: [3.4, 1.25, -5], vers: [-2.6, 5.4, 14], focale: 25, derive: [0.4, 0.08, 0], periode: 22 });
      },
    },
    {
      id: 'feuilles',
      nom: 'Feuilles triangulaires',
      format: 1,
      page: 14,
      alt: 'Près d’un tronc noir et noueux pendent des feuilles en triangle, aussi longues que Burton est grand, vertes, veinées de rouge.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.6]], vers: [0, 3, 0], rayon: 6, soleil: [-3, 5, -5] });
        p.poser('arbre', { espece: 'inconnu', pos: [0.6, 0, 6.6], rot: 0.9 });
        foret(p, { zone: [-40, 40, 24, 50], especes: ['chene', 'sapin'], bambous: 0 });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [2.3, 0, 0.9], rot: 0.35, expression: 'surprise' });
        a.regarder([3.6, 5, 4], { tete: 1 });
        p.cadrer({ de: [1.3, 1.2, -4.2], vers: [2.4, 3.6, 3], focale: 25, derive: [0.2, 0.08, 0] });
      },
    },
    {
      id: 'cime',
      nom: 'Cent mètres de haut',
      format: 0.75,
      cadence: 60,
      page: 14,
      alt: 'L’arbre noir domine de très haut toute la forêt : des chênes ronds, des sapins pointus, des araucarias étagés.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 4.6]], zenith: true, vers: [0, 6, 20], rayon: 30, soleil: [-20, 40, -24] });
        p.poser('arbre', { espece: 'inconnu', pos: [2, 0, 34], finesse: 2 });
        foret(p, {
          zone: [-40, 40, 14, 48],
          pas: 11.5,
          vides: [
            [2, 34, 10],
            [0, 10, 8],
          ],
          especes: ['chene', 'sapin', 'araucaria', 'chene'],
          graine: 'cime',
        });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [-1.5, 0, -16], rot: 0.1 });
        a.regarder([2, 60, 34], { tete: 1 });
        p.cadrer({ de: [-3, 1.6, -36], vers: [0.5, 41, 34], focale: 20, derive: [0.8, 0.1, 0], periode: 24 });
      },
    },
    {
      id: 'bambous',
      nom: 'Hautes tiges',
      format: 1.6,
      cadence: 60,
      page: 14,
      alt: 'Entre les arbres, sur un tapis d’herbe, des touffes de longues tiges vertes ; Burton marche au milieu, deux fois plus petit qu’elles.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.6]], vers: [0, 1.4, 1], rayon: 7, soleil: [-4, 6, -4] });
        for (const [x, z, r, e] of [
          [-3.1, 2.6, 0, 1],
          [3.3, 1.4, 1.2, 0.92],
          [0.9, 7.4, 2.4, 1.05],
          [-8, 8, 0.6, 1],
          [8.6, 7, 3, 0.9],
        ])
          p.poser('bambou', { pos: [x, 0, z], rot: r, ech: e });
        foret(p, { zone: [-44, 44, 16, 50], bambous: 0, graine: 'bambous' });
        const a = await p.acteur('triestin', { geste: 'marche', pos: [0, 0, 1.4], rot: 0.5, expression: 'mefiance' });
        attacher(p, a, { fin: false });
        // Un petit tour entre les touffes.
        p.action((t) => {
          const u = t * 0.8 + 0.4;
          a.objet.position.set(0.2 + 1.15 * Math.sin(u), 0, 1.6 + 1.15 * Math.cos(u));
          a.objet.rotation.y = u + Math.PI / 2;
        });
        p.cadrer({ de: [0.6, 1.6, -6.2], vers: [0, 2.6, 3], focale: 27, derive: [0.5, 0.08, 0], periode: 22 });
      },
    },
    {
      id: 'rien',
      nom: 'Pas une bête',
      format: 1.9,
      page: 14,
      alt: 'Au ras de l’herbe, rien ne bouge : ni insecte ni oiseau ; Burton, immobile entre les troncs, tend l’oreille.',
      async tourner(p) {
        versForet(p, { gazon: { brins: 1.6, centre: [0, -4] }, vers: [0, 0.8, -1], rayon: 4.5, bois: { graine: 'rien' } });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [1.9, 0, -0.9], rot: Math.PI - 0.4, expression: 'mefiance' });
        attacher(p, a, { fin: false });
        const main = new THREE.Vector3();
        a.saisir(
          'r',
          tendre({ sur: 'oreilleD', axes: 'Head', ecart: [-0.045, 0, -0.035], main: 'tasse', doigts: [0.35, 0.93, 0.05], paume: [0.25, 0, 0.97], coude: [-0.9, -0.6, 0.2] }),
        );
        p.action((t) => a.regarder(main.set(2 + 5 * Math.sin(t * 0.5), 2.2, -6), { tete: 0.7 }));
        p.cadrer({ de: [0.1, 0.32, -5.4], vers: [0.5, 1.15, 0], focale: 27, derive: [0.25, 0.03, 0] });
      },
    },
  ],
};
