/** Chapitre 3, p. 14. À bout de forces, Burton tombe au pied d'un arbre ; de là, il regarde la foule qui s'apaise, et les enfants perdus. */
import * as THREE from 'three';
import { positionRepere } from '../../personnages/contacts.js';
import { ADOSSE, BAVARDS, versForet, versPlaine } from '../foret.js';
import { anonyme, attacher, COLLINES, FLEUVE, GENS, palper, plaine, semerGens } from '../plaine.js';
import { groupe } from './ch03-s04.js';

const V = (...a) => new THREE.Vector3(...a);
const PETITS = {
  fille: anonyme('petit-1', 'f', { age: 6, clarte: 0.8 }),
  garcon: anonyme('petit-2', 'h', { age: 7, clarte: 0.3, origine: 'afrique' }),
  grand: anonyme('petit-3', 'h', { age: 10, clarte: 0.7, origine: 'asie' }),
};
/** Quelqu'un parle : la bouche va, la tête accompagne. */
const parler = (p, gens) =>
  p.action((t) =>
    gens.forEach((a, i) => {
      const v = Math.abs(Math.sin(t * (4.1 + i * 0.7) + i * 2));
      a.exprimer({ 'bouche.ouverte': 0.06 + 0.26 * v, 'bouche.parle': 0.7 * v, 'sourcilG.haut': 0.5, 'sourcilD.haut': 0.5, 'oeilG.grand': 0.35, 'oeilD.grand': 0.35 });
    }),
  );
const PLEURE = {
  'sourcilG.interne': 1,
  'sourcilD.interne': 1,
  'paupiereG.fermee': 0.55,
  'paupiereD.fermee': 0.55,
  'bouche.triste': 0.8,
  'bouche.ouverte': 0.3,
};

export default {
  titre: 'Au pied de l’arbre',
  rangs: [['tombe', 'adosse'], ['discutent'], ['retrouvailles', 'enfants'], ['pleurent', 'cherchent']],
  plans: [
    {
      id: 'tombe',
      nom: 'À bout de souffle',
      format: 1.3,
      page: 14,
      alt: 'Burton s’est écroulé sur le dos au pied d’un énorme tronc roux ; la bouche ouverte, il cherche son souffle.',
      async tourner(p) {
        versForet(p, { inconnu: false, gazon: { centre: [0, -1.5] }, vers: [0, 0.4, -1.4], rayon: 1.8 });
        const a = await p.acteur('triestin', { geste: 'allonge', pos: [0.1, 0, -1.75], rot: Math.PI / 2 + 0.35, etat: { 'marques.sueur': 1 } });
        attacher(p, a, { vers: [0.3, 0, -1] });
        p.action((t) => {
          const v = Math.sin(t * 5.2);
          a.exprimer({ 'bouche.ouverte': 0.3 + 0.12 * v, 'sourcilG.interne': 0.9, 'sourcilD.interne': 0.9, 'paupiereG.fermee': 0.45, 'paupiereD.fermee': 0.45, 'nez.fronce': 0.2 });
          a.objet.scale.set(1, 1 + 0.05 * v, 1);
        });
        p.cadrer({ de: [-1.5, 1.35, -4.1], vers: [-0.1, 0.42, -1.3], focale: 36, derive: [0.12, 0.05, 0] });
      },
    },
    {
      id: 'adosse',
      nom: 'Face à la plaine',
      format: 1.7,
      cadence: 60,
      page: 14,
      alt: 'Assis contre le tronc, Burton fait face à la plaine : au loin, la foule debout discute au bord du fleuve.',
      async tourner(p) {
        const semer = await versPlaine(p, { gazon: { centre: [1, -1] }, vers: [0, 0.8, -1], rayon: 3 });
        const a = await p.acteur('triestin', { ...ADOSSE, expression: 'fatigue' });
        attacher(p, a);
        a.regarder([-3, 1, -20], { tete: 0.5 });
        p.cadrer({ de: [3.3, 1.55, 1.1], vers: [-0.6, 1.15, -4], focale: 28, derive: [0.25, 0.06, 0], periode: 20 });
        await semer();
      },
    },
    {
      id: 'discutent',
      nom: 'Tous parlent',
      format: 1.9,
      cadence: 60,
      page: 14,
      alt: 'Un groupe où chacun parle avec force gestes, sans que personne regarde celui qui parle ; derrière, toute la foule en fait autant.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE, 2.6]], eau: 40, vers: [0, 0.9, 0], rayon: 3.2, soleil: [-3, 5, 3] });
        const gens = await groupe(p, [
          [GENS.brun, 'discussion', [-1.7, 0, 0.1], 0.7, 'surprise', [1, 1.7, 6]],
          [GENS.noire, 'discussion', [-0.75, 0, -0.7], -0.4, 'surprise', [-4, 1.6, 2]],
          [GENS.coreen, 'discussion', [0.15, 0, 0.15], 0.25, 'surprise', [3, 1.4, 5]],
          [GENS.blonde, 'discussion', [1.05, 0, -0.55], -0.9, 'surprise', [-1, 2.2, 5]],
          [GENS.grand, 'discussion', [1.95, 0, 0.1], 0.5, 'surprise', [5, 1.7, 2]],
        ]);
        parler(p, gens);
        p.cadrer({ de: [0.3, 1.55, 4.7], vers: [0.1, 1.08, 0], focale: 33, derive: [0.35, 0.05, 0] });
        await semerGens(p, { zone: [-24, 24, -34, -3.4], pas: 3.6, paliers: [5, 8, 12], poses: BAVARDS, cylindres: true });
      },
    },
    {
      id: 'retrouvailles',
      nom: 'Se reconnaître',
      format: 1.15,
      page: 14,
      alt: 'Un homme et une femme se serrent dans les bras, les yeux fermés, comme deux amis qui se retrouvent.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2]], vers: [0, 1.2, 0], rayon: 1.6 });
        const [lui, elle] = await groupe(p, [
          [GENS.brun, 'debout', [0.15, 0, 0.05], -Math.PI / 2, 'sourire', null, [0.3, 0, 1]],
          [GENS.pleureuse, 'debout', [-0.17, 0, -0.05], Math.PI / 2, 'sourire', null, [-0.3, 0, -1]],
        ]);
        for (const a of [lui, elle]) a.exprimer({ 'paupiereG.fermee': 0.9, 'paupiereD.fermee': 0.9, 'bouche.sourire': 0.8, 'sourcilG.interne': 0.6, 'sourcilD.interne': 0.6 });
        const m = Array.from({ length: 4 }, () => V());
        p.action((t) => {
          const u = 0.012 * Math.sin(t * 2);
          m[0].copy(positionRepere(elle, 'nuque')).add({ x: -0.07, y: -0.3 + u, z: 0.02 });
          m[1].copy(positionRepere(elle, 'nuque')).add({ x: -0.07, y: -0.16 + u, z: -0.03 });
          m[2].copy(positionRepere(lui, 'nuque')).add({ x: 0.08, y: -0.26 - u, z: -0.09 });
          m[3].copy(positionRepere(lui, 'nuque')).add({ x: 0.08, y: -0.36 - u, z: 0.09 });
        });
        // Il regarde vers -x : sa gauche est vers +z… et la caméra vers -z voit sa main droite.
        lui.saisir('l', { point: m[0], doigts: [0, 0.2, -1], paume: [1, 0, 0], coude: [0.2, -0.4, 1] });
        lui.saisir('r', { point: m[1], doigts: [0, 0.2, 1], paume: [1, 0, 0], coude: [0.2, -0.4, -1] });
        elle.saisir('l', { point: m[2], doigts: [0, 0.3, 1], paume: [-1, 0, 0], coude: [-0.2, -0.3, -1] });
        elle.saisir('r', { point: m[3], doigts: [0, 0.3, -1], paume: [-1, 0, 0], coude: [-0.2, -0.3, 1] });
        p.cadrer({ de: [-0.35, 1.5, -2.9], vers: [0, 1.28, 0], focale: 42, derive: [0.15, 0.03, 0] });
        await semerGens(p, { zone: [-20, 20, 3.4, 40], pas: 2.7, poses: BAVARDS, cylindres: true });
      },
    },
    {
      id: 'enfants',
      nom: 'Des enfants',
      format: 1.5,
      page: 14,
      alt: 'Trois enfants au crâne nu, seuls au milieu des adultes, lèvent des yeux inquiets.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.2]], vers: [0, 0.7, 0], rayon: 2.2 });
        await groupe(p, [
          [PETITS.garcon, 'debout', [-0.75, 0, -0.1], Math.PI + 0.25, 'peur', [-1.6, 1.9, -4]],
          [PETITS.fille, 'debout', [-0.05, 0, -0.45], Math.PI, 'tristesse', [0.4, 1.7, -4]],
          [PETITS.grand, 'debout', [0.72, 0, 0.1], Math.PI - 0.3, 'peur', [2, 1.8, -4]],
          [GENS.brun, 'discussion', [-1.75, 0, 1.3], 2.2, 'neutre'],
        ]);
        p.cadrer({ de: [0.15, 0.95, -3.7], vers: [0, 0.78, 0], focale: 35, derive: [0.2, 0.04, 0] });
        await semerGens(p, { zone: [-22, 22, 3.8, 42], pas: 2.8, poses: BAVARDS, cylindres: true });
      },
    },
    {
      id: 'pleurent',
      nom: 'Ancrés sur place',
      format: 0.85,
      page: 14,
      alt: 'Une petite fille pleure, plantée au milieu de l’herbe, les poings contre les joues.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 1.8]], vers: [0, 0.7, 0], rayon: 1.2 });
        const [a] = await groupe(p, [[PETITS.fille, 'debout', [0, 0, 0], Math.PI - 0.1, 'tristesse', [0.1, 0.9, -3]]]);
        palper(a, { l: null, r: 'joue' });
        p.action((t) => {
          const v = Math.abs(Math.sin(t * 3.1));
          a.exprimer({ ...PLEURE, 'bouche.ouverte': 0.2 + 0.2 * v });
          a.objet.position.y = 0.006 * v;
        });
        p.cadrer({ de: [0.3, 1.05, -2.3], vers: [0, 0.74, 0], focale: 40, derive: [0.08, 0.03, 0] });
        await semerGens(p, { zone: [-20, 20, 3, 40], pas: 2.6, poses: BAVARDS, cylindres: true });
      },
    },
    {
      id: 'cherchent',
      nom: 'Chercher ses parents',
      format: 1.5,
      cadence: 60,
      page: 14,
      alt: 'Un enfant court d’un adulte à l’autre, la tête levée pour scruter chaque visage ; les grands parlent sans le voir.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.4]], vers: [0, 0.9, 0.3], rayon: 2.8 });
        const [petit, ...grands] = await groupe(p, [
          [PETITS.grand, 'footing', [0, 0, 0], 0, 'peur'],
          [GENS.blonde, 'discussion', [-0.35, 0, 0.35], Math.PI + 0.5, 'neutre', [2, 1.7, 0]],
          [GENS.grand, 'discussion', [0.35, 0, 0.45], Math.PI - 0.5, 'neutre', [-2, 1.6, 0]],
          [GENS.menue, 'debout', [-2.5, 0, 1], Math.PI, 'neutre', [-3, 1.6, -5]],
        ]);
        parler(p, grands);
        petit.exprimer(PLEURE);
        p.action((t) => {
          const u = t * 1.05 + 2.7;
          petit.objet.position.set(1.65 * Math.sin(u), 0, 0.4 + 1.5 * Math.cos(u));
          petit.objet.rotation.y = u + Math.PI / 2;
          petit.regarder([0, 1.7, 0.4], { tete: 0.9 });
        });
        p.cadrer({ de: [0.4, 1.5, -4.6], vers: [0, 0.95, 0.4], focale: 35, derive: [0.3, 0.05, 0] });
        await semerGens(p, { zone: [-22, 22, 4.2, 42], pas: 2.6, poses: BAVARDS, cylindres: true });
      },
    },
  ],
};
