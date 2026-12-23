/** Chapitre 3, p. 14. Burton cherche une arme, essaie le cylindre contre un tronc, puis l'ouvre : six anneaux, six récipients vides. */
import * as THREE from 'three';
import { barre, membre, tendre } from '../../personnages/prises.js';
import { battement } from '../chambre.js';
import { versForet, versPlaine } from '../foret.js';
import { attacher, COLLINES, GENS, plaine, PLEINE_MAIN, semerGens, suivre, TAILLE } from '../plaine.js';
import { groupe } from './ch03-s04.js';

const V = (...a) => new THREE.Vector3(...a);
/** Du bas vers le haut du cylindre. */
const CONTENU = ['plat', 'bol', 'assiette', 'bol', 'plat', 'assiette'];

export default {
  titre: 'Une arme, un mystère',
  rangs: [
    ['cherche', 'brimes'],
    ['arme', 'cogne'],
    ['ouvre', 'vides'],
    ['chair', 'emerge'],
  ],
  plans: [
    {
      id: 'cherche',
      nom: 'Un bâton, un gourdin',
      format: 1.3,
      cadence: 60,
      page: 14,
      alt: 'Penché en avant, Burton tourne au pied des arbres et fouille l’herbe des yeux.',
      async tourner(p) {
        versForet(p, { inconnu: false, vers: [0.6, 0.8, -2.4], rayon: 3 });
        const a = await p.acteur('triestin', { geste: 'marche', expression: 'concentration' });
        attacher(p, a, { fin: false });
        p.action((t) => {
          const u = t * 0.75 + 2.4;
          const [c, s] = [Math.cos(u), Math.sin(u)];
          a.objet.position.set(1 + 1.25 * s, 0, -2.6 + 1.1 * c);
          a.objet.rotation.set(0.16, u + Math.PI / 2, 0, 'YXZ');
          a.regarder([1 + 1.25 * s + 1.4 * c, 0, -2.6 + 1.1 * c - 1.4 * s], { tete: 1 });
        });
        p.cadrer({ de: [0.9, 1.9, -7.4], vers: [0.6, 1, -1.6], focale: 36, derive: [0.3, 0.06, 0] });
      },
    },
    {
      id: 'brimes',
      nom: 'Chacun pour soi',
      format: 1.5,
      page: 14,
      alt: 'Ce qu’il prévoit, dans une lumière d’orage : deux hommes durs dominent un homme à genoux qui se protège de son bras.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.2]], disque: false, vers: [0, 0.9, 0], rayon: 2.2, soleil: [4.5, 3, -2.5], lumiere: '#ffcf9a', ombre: '#4a3568', penombre: 0.3 });
        p.fond({ haut: '#8a5a7a', bas: '#e0a07a' }, ['#a8708a', 10, 120]);
        const [un, deux, lui] = await groupe(p, [
          [GENS.grand, 'mainsHanches', [0.75, 0, 0.35], Math.PI + 0.75, 'colere', [-0.4, 0.9, -0.5]],
          [GENS.brun, 'debout', [-0.05, 0, 0.75], Math.PI + 0.45, 'colere', [-0.5, 0.9, -0.5]],
          [GENS.coreen, 'aGenoux', [-0.75, 0, -0.45], 0.9, 'peur', [0.6, 1.8, 0.4]],
        ]);
        // Il le montre du doigt, bras tendu ; l'autre lève le sien devant son visage.
        deux.saisir('l', tendre({ point: V(-0.45, 1.24, 0.3), main: 'pointe', coude: [0.5, -1, 0] }));
        const garde = [0, 0.1, 0.15];
        p.action((t) => {
          garde[1] = 0.1 + 0.015 * Math.sin(t * 5);
          un.objet.rotation.x = 0.03 * Math.sin(t * 1.2);
        });
        lui.saisir('r', tendre({ sur: 'front', ecart: garde, main: 'ouverte', doigts: [0.6, 0.8, 0.1], paume: [0, 0.1, 1], coude: [-0.7, -0.4, 0.6] }));
        p.cadrer({ de: [-0.6, 0.85, -3.9], vers: [-0.02, 1, 0.1], focale: 36, derive: [0.2, 0.04, 0] });
        await semerGens(p, { zone: [-20, 20, 5, 34], pas: 3.2, poses: { debout: 3, mainsHanches: 1, pointer: 1 }, plafond: 120 });
      },
    },
    {
      id: 'arme',
      nom: 'Au bout de la bande',
      format: 1,
      page: 14,
      alt: 'Burton a soulevé le bras gauche : au bout de sa bande transparente, le cylindre se balance devant ses yeux soudain attentifs.',
      async tourner(p) {
        versForet(p, { inconnu: false, vers: [0.2, 1.3, -2], rayon: 1.2, bois: { bambous: 2 } });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [0, 0, -2], rot: Math.PI, expression: 'determination' });
        const main = V();
        // Le poignet levé, la main pend : la bande tombe à côté de l'avant-bras.
        p.action((t) => main.set(-0.43, 1.56 + 0.01 * Math.sin(t * 1.5), -2.4));
        a.saisir('l', tendre({ point: main, doigts: [0.3, -0.5, 0.8], paume: [-0.3, -0.8, -0.4], coude: [0, -1, 0] }));
        attacher(p, a, { vers: [-0.2, 0, -1], ballant: (t) => 0.16 * Math.sin(t * 2.6) });
        a.regarder([-0.36, 1.3, -2.45], { tete: 0.8 });
        p.cadrer({ de: [0.4, 1.5, -4.05], vers: [-0.13, 1.45, -2.1], focale: 46, derive: [0.08, 0.03, 0] });
      },
    },
    {
      id: 'cogne',
      nom: 'Dur comme l’acier',
      format: 1.25,
      cadence: 60,
      page: 14,
      alt: 'Burton cogne le cylindre de toutes ses forces contre un tronc ; un éclat jaillit du choc.',
      async tourner(p) {
        versForet(p, { inconnu: false, vers: [0.9, 1.1, -0.3], rayon: 1.6, bois: { graine: 'cogne' } });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [1.14, 0, -0.14], rot: -Math.PI / 2 - 0.25, expression: 'effort' });
        // Recul lent, coup sec : 0 au contact, 1 au plus loin.
        const elan = (t) => {
          const u = (t * 0.75 + 0.02) % 1;
          return u < 0.7 ? Math.sin((u / 0.7) * Math.PI * 0.5) ** 1.5 : Math.max(0, 1 - ((u - 0.7) / 0.1) ** 2) * (u < 0.8 ? 1 : 0);
        };
        const [m, x, y, z, base] = [new THREE.Matrix4(), V(), V(), V(), V()];
        // Le fond du cylindre frappe : il bascule autour du coude, du ciel vers le tronc.
        p.action((t) => {
          const e = elan(t);
          base.set(0.71 + 0.26 * e, 1.48 + 0.16 * e, -0.34 - 0.08 * e);
          y.set(Math.cos(0.75 + 0.6 * e), Math.sin(0.75 + 0.6 * e), 0);
          x.set(0, 0, -1);
          z.crossVectors(x, y);
          m.makeBasis(x, y, z).setPosition(base);
          a.objet.rotation.z = -0.07 * e + 0.05;
        });
        const { cylindre } = attacher(p, a, { fixe: () => m });
        a.saisir('r', barre({ objet: cylindre, ...PLEINE_MAIN, pouce: 1 }));
        suivre(p, a, cylindre, { vers: [0.5, -0.8, 0.3], doigts: [0.3, 0.2, 0.9], paume: [-0.5, -0.8, 0] });
        a.regarder([0.7, 1.5, -0.35], { tete: 0.7 });
        const choc = p.poser('eclat', {
          pos: [0.7, 1.5, -0.4],
          interieur: 0.09,
          exterieur: 0.32,
          nombre: 22,
          largeur: 0.016,
          rythme: 0,
          couleurs: ['#fff7df', '#ffe2a0', '#ffffff'],
        });
        p.action((t) => {
          const e = elan(t);
          choc.visible = e < 0.12;
          choc.scale.setScalar(1.1 - 3 * Math.min(0.2, e));
        });
        p.cadrer({ de: [1.5, 1.45, -3.5], vers: [0.92, 1.22, 0], focale: 40, derive: [0.12, 0.04, 0] });
      },
    },
    {
      id: 'ouvre',
      nom: 'Six anneaux, six récipients',
      format: 1,
      page: 14,
      alt: 'Le cylindre ouvert, son couvercle basculé ; au-dessus, comme sur un dessin éclaté, six anneaux portent chacun un bol, une assiette ou un plat rectangulaire.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 1.6]], gazon: { brins: 1.2 }, vers: [0, 0.3, 0], rayon: 0.7, soleil: [-2, 4, -3.4] });
        p.poser('cylindre', { ouvert: 1.9, ech: TAILLE, rot: 0.35 });
        // Ce que contient le cylindre, sorti en l'air l'un au-dessus de l'autre, dans l'ordre où cela se range.
        CONTENU.forEach((forme, i) => {
          const etage = new THREE.Group();
          p.scene.add(etage);
          p.poser('recipient', { forme: 'anneau', dans: etage, ech: TAILLE });
          p.poser('recipient', { forme, dans: etage, ech: TAILLE, pos: [0, 0.004, 0], rot: 0.5 + i * 0.2 });
          p.action((t) => {
            etage.position.y = 0.215 + i * 0.062 + 0.006 * Math.sin(t * 1.2 - i * 0.5);
            etage.rotation.y = 0.25 * Math.sin(t * 0.5 + i * 0.4);
          });
        });
        p.cadrer({ de: [0.16, 0.74, -0.98], vers: [0.015, 0.305, 0], focale: 44, derive: [0.05, 0.03, 0] });
      },
    },
    {
      id: 'vides',
      nom: 'Tous vides',
      format: 1.2,
      page: 14,
      alt: 'Assis dans l’herbe, Burton penche vers lui le cylindre ouvert et regarde au fond, perplexe.',
      async tourner(p) {
        versForet(p, { inconnu: false, vers: [0, 0.8, -2], rayon: 1.2, bois: { graine: 'vides' } });
        const a = await p.acteur('triestin', { geste: 'assisSol', pos: [0, 0, -1.6], rot: Math.PI, expression: 'mefiance' });
        const [m, tour] = [new THREE.Matrix4(), new THREE.Euler()];
        p.action((t) => m.makeRotationFromEuler(tour.set(0.42 + 0.03 * Math.sin(t * 1.1), Math.PI, 0)).setPosition(0.02, 0.62, -2.08));
        const { cylindre } = attacher(p, a, { fixe: () => m, ouvert: 1.75 });
        a.saisir('r', barre({ objet: cylindre, ...PLEINE_MAIN }));
        suivre(p, a, cylindre, { vers: [-0.4, -0.8, 0.4], doigts: [-0.7, 0, 0.7], paume: [-0.3, 1, 0] });
        a.regarder([0.02, 0.7, -2.04], { tete: 1 });
        p.cadrer({ de: [0.75, 1.18, -3.5], vers: [0, 0.83, -1.8], focale: 47, derive: [0.1, 0.04, 0] });
      },
    },
    {
      id: 'chair',
      nom: 'De chair et de sang',
      format: 1,
      page: 14,
      alt: 'Burton serre son bras gauche dans sa main droite, en plein soleil ; son cœur bat, marqué de traits chauds.',
      async tourner(p) {
        versForet(p, { inconnu: false, vers: [0, 1.3, -2], rayon: 1.1, soleil: [-2.6, 3.6, -4.5], bois: { graine: 'chair' } });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [0, 0, -2], rot: Math.PI + 0.2, expression: 'determination' });
        // L'avant-bras gauche plié devant lui, la paume vers le ciel ; la main droite en fait le tour. (Le poing levé se lirait comme une insulte.)
        a.saisir('l', tendre({ point: V(-0.12, 1.24, -2.42), doigts: [-0.7, 0.25, 0.6], paume: [0, 1, -0.2], coude: [0.8, -0.8, 0] }));
        a.saisir('r', membre({ de: 'lowerarm_l', vers: 'hand_l', part: 0.42 }));
        battement(p, a, 'sternum', {
          ecart: [-0.04, 0.03, -0.09],
          interieur: 0.05,
          exterieur: 0.12,
          nombre: 18,
          largeur: 0.012,
          rythme: 1.1,
          couleurs: ['#ffc27a', '#ffdca0', '#f6a35c'],
        });
        a.regarder([0.02, 1.2, -2.6], { tete: 0.7 });
        p.cadrer({ de: [0.3, 1.45, -4], vers: [0, 1.36, -2], focale: 45, derive: [0.08, 0.03, 0] });
      },
    },
    {
      id: 'emerge',
      nom: 'Sortir du choc',
      format: 1.6,
      page: 14,
      alt: 'De profil sous l’arbre, Burton regarde la plaine noyée d’une brume pâle, qui s’écarte peu à peu.',
      async tourner(p) {
        const semer = await versPlaine(p, { vers: [0.6, 1, -1.6], rayon: 2 });
        p.fond({ haut: '#d5e2dd', bas: '#e6ebdd' }, ['#dfe8dc', 4, 60]);
        const a = await p.acteur('triestin', { geste: 'debout', pos: [1, 0, -1.9], rot: Math.PI - 0.35, expression: 'reverie' });
        attacher(p, a, { fin: false });
        a.regarder([-2, 1.7, -12], { tete: 0.5 });
        p.action((t) => {
          const v = 0.5 - 0.5 * Math.cos(t * 0.35 + 1.5);
          p.scene.fog.near = 4 + 16 * v;
          p.scene.fog.far = 24 + 90 * v;
        });
        p.cadrer({ de: [3.9, 1.6, -2.6], vers: [0.2, 1.15, -3.1], focale: 31, derive: [0.2, 0.05, 0] });
        await semer();
      },
    },
  ],
};
