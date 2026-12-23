/** Chapitre 3, p. 13. Une femme gémit, une autre lui répond au loin, et des milliers de voix éclatent. */
import * as THREE from 'three';
import { positionRepere } from '../../personnages/contacts.js';
import { COLLINES, FLEUVE, GENS, palper, plaine, semerGens } from '../plaine.js';
import { groupe } from './ch03-s04.js';

const FIGES = { debout: 6, assisSol: 1.4, aGenoux: 0.6 };
export const TERREUR = { debout: 2, implorer: 2.4, plainte: 1.6, aGenoux: 1, platVentre: 1.4 };

export default {
  titre: 'La plainte',
  rangs: [['gemit', 'plainte'], ['echo'], ['signal'], ['ciel', 'loups']],
  plans: [
    {
      id: 'gemit',
      nom: 'Un gémissement',
      format: 0.9,
      page: 13,
      alt: 'Au milieu des gens figés, le visage d’une femme se défait, bouche entrouverte.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 1.8]], vers: [0, 1.4, 0], rayon: 1 });
        const [a] = await groupe(p, [[GENS.pleureuse, 'debout', [0, 0, 0], Math.PI + 0.15, 'tristesse', [0.2, 1.75, -4]]]);
        p.action((t) =>
          a.exprimer({
            'sourcilG.interne': 1,
            'sourcilD.interne': 1,
            'bouche.triste': 0.7,
            'bouche.ouverte': 0.12 + 0.1 * Math.sin(t * 2.2),
            'paupiereG.fermee': 0.25,
            'paupiereD.fermee': 0.25,
          }),
        );
        p.cadrer({ de: [0.35, 1.5, -2.1], vers: [0, 1.4, 0], focale: 50, derive: [0.08, 0.03, 0] });
        await semerGens(p, { zone: [-18, 18, 3, 36], pas: 2.6, poses: FIGES, cylindres: true });
      },
    },
    {
      id: 'plainte',
      nom: 'À genoux',
      format: 1.25,
      page: 13,
      alt: 'Tombée à genoux, la tête et les épaules renversées en arrière, elle crie vers le ciel ; tous se tournent vers elle.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2]], vers: [0, 0.8, 0], rayon: 2.6 });
        const [elle] = await groupe(p, [
          [GENS.pleureuse, 'plainte', [0, 0, 0], -Math.PI / 2 - 0.35, 'cri'],
          [GENS.brun, 'debout', [-1.35, 0, 1.6], 2.4, 'peur', [0, 1, 0]],
          [GENS.noire, 'debout', [1.45, 0, 1.5], -2.3, 'surprise', [0, 1, 0]],
        ]);
        p.action((t) => (elle.objet.rotation.z = 0.05 * Math.sin(t * 1.5)));
        p.cadrer({ de: [-0.4, 0.85, -3.7], vers: [0.05, 0.92, 0.2], focale: 36, derive: [0.25, 0.05, 0] });
        await semerGens(p, { zone: [-20, 20, 4, 40], pas: 2.7, poses: FIGES, cylindres: true });
      },
    },
    {
      id: 'echo',
      nom: 'En aval',
      format: 1.9,
      cadence: 60,
      page: 13,
      alt: 'Loin en aval, au bord du fleuve, une silhouette minuscule à genoux : une autre plainte répond.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE - 1.2, 3]], eau: 12, vers: [-7, 0.5, -4], rayon: 11, soleil: [4, 9, -3] });
        for (const [i, x] of [-20, -44].entries()) p.poser('champignon', { pos: [x, 0, -6], ech: i ? 0.95 : 1, finesse: 2 });
        const [elle] = await groupe(p, [[GENS.menue, 'plainte', [-8.5, 0, -6.4], 1.9, 'cri']]);
        p.poser('eclat', { pos: [-8.8, 1.15, -6.6], rot: 0.95, interieur: 0.75, exterieur: 1.5, nombre: 26, largeur: 0.03, rythme: 40, couleurs: ['#fff8e2', '#f6e3b8'] });
        p.action((t) => (elle.objet.rotation.z = 0.05 * Math.sin(t * 1.5)));
        p.cadrer({ de: [1.5, 2.2, 1.5], vers: [-9, 1.4, -6.6], focale: 34, derive: [0.3, 0.1, 0], periode: 20 });
        await semerGens(p, {
          zone: [-48, 2, -9.5, 24],
          pas: 3,
          poses: FIGES,
          cylindres: true,
          vides: [
            [-8.5, -6.4, 2.6],
            [-4, -3, 3],
            [-20, -6, 3],
            [-44, -6, 3],
          ],
        });
      },
    },
    {
      id: 'signal',
      nom: 'Des milliers de voix',
      format: 1.9,
      cadence: 60,
      page: 13,
      alt: 'D’un seul coup, toute la plaine crie : des centaines de gens, jusqu’aux collines, à genoux ou les bras au ciel.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.8]], vers: [0, 0.8, 1], rayon: 5 });
        await groupe(p, [
          [GENS.grand, 'implorer', [-2.5, 0, 0.4], Math.PI + 0.3, 'cri', [-2, 3, -5]],
          [GENS.blonde, 'debout', [0, 0, 0.2], Math.PI, 'cri', [0.4, 1.8, -5]],
          [GENS.coreen, 'plainte', [2.4, 0, 0.6], Math.PI - 0.5, 'cri'],
        ]);
        p.cadrer({ de: [0.4, 2.5, -5.4], vers: [0, 1.15, 5], focale: 29, derive: [0.5, 0.1, 0], periode: 20 });
        await semerGens(p, { zone: [-28, 28, 2.6, 46], pas: 2.75, poses: TERREUR, cylindres: true, tourne: Math.PI });
      },
    },
    {
      id: 'ciel',
      nom: 'Les bras au ciel',
      format: 1.15,
      page: 13,
      alt: 'Une femme se griffe les joues, un homme se frappe la poitrine, une enfant à genoux lève les bras.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.2]], vers: [0, 1, 0], rayon: 2 });
        const [femme, homme] = await groupe(p, [
          [GENS.noire, 'debout', [-0.75, 0, 0.1], Math.PI + 0.2, 'cri', [-0.6, 1.9, -4]],
          [GENS.brun, 'debout', [0.7, 0, 0.35], Math.PI - 0.15, 'douleur', [0.6, 1.8, -4]],
          [GENS.enfant, 'implorer', [0.02, 0, -0.65], Math.PI, 'cri', [0, 3, -4], [0, 0, 1]],
        ]);
        homme.exprimer({ 'paupiereG.fermee': 0.8, 'paupiereD.fermee': 0.8, 'sourcilG.interne': 1, 'sourcilD.interne': 1, 'bouche.ouverte': 0.45, 'bouche.triste': 0.5 });
        palper(femme, { l: 'joue', r: 'joue' });
        const poing = new THREE.Vector3();
        p.action((t) => poing.copy(positionRepere(homme, 'sternum')).add({ x: 0.02, y: 0.03, z: -0.05 - 0.17 * Math.abs(Math.sin(t * 4.2)) }));
        homme.saisir('r', { point: poing, doigts: [-0.9, 0.2, 0.2], paume: [0, 0, 1], coude: [0.8, -0.6, 0] });
        p.cadrer({ de: [0.1, 1.05, -3.7], vers: [0, 1.02, 0], focale: 36, derive: [0.2, 0.05, 0] });
        await semerGens(p, { zone: [-22, 22, 3.8, 42], pas: 2.6, poses: TERREUR, cylindres: true });
      },
    },
    {
      id: 'loups',
      nom: 'Comme des loups',
      format: 1.45,
      page: 13,
      alt: 'Certains, à plat ventre, enfouissent leur visage dans l’herbe ; d’autres, à genoux, se balancent d’avant en arrière et hurlent.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.2]], vers: [0, 0.5, 0.2], rayon: 2.6 });
        const [, , un, deux] = await groupe(p, [
          [GENS.brun, 'platVentre', [-0.75, 0, -0.75], Math.PI - 0.9, 'douleur', null, [-1, 0, -0.15]],
          [GENS.blonde, 'platVentre', [1.25, 0, 0.15], Math.PI + 0.7, 'douleur'],
          [GENS.grand, 'plainte', [0.15, 0, 1.3], Math.PI + 0.3, 'cri'],
          [GENS.menue, 'plainte', [-1.55, 0, 1], Math.PI - 0.5, 'cri'],
        ]);
        for (const a of [un, deux]) a.objet.rotation.order = 'YXZ';
        p.action((t) => {
          un.objet.rotation.x = 0.16 + 0.2 * Math.sin(t * 2.3);
          deux.objet.rotation.x = 0.16 + 0.2 * Math.sin(t * 2 + 2);
        });
        p.cadrer({ de: [0.1, 1.55, -3.7], vers: [-0.05, 0.5, 0.3], focale: 33, derive: [0.3, 0.06, 0] });
        await semerGens(p, { zone: [-22, 22, 4, 42], pas: 2.6, poses: { platVentre: 2, plainte: 2, aGenoux: 1 }, cylindres: true, remue: 0.14, plafond: 170 });
      },
    },
  ],
};
