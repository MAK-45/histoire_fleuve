/** Chapitre 3, p. 13. La terreur gagne Burton : il redoute la face de Dieu, et se rappelle la vision où il l'avait défié. */
import * as THREE from 'three';
import { attacher, COLLINES, FLEUVE, plaine, semerGens } from '../plaine.js';
import { TERREUR } from './ch03-s05.js';

const OR = { lumiere: '#fff0c0', ombre: '#8a6f9c', penombre: 0.5 };
/** La plaine de la vision, vide, dans une lumière d'or. */
const vision = (p, o = {}) => plaine(p, { vues: [[FLEUVE, 2.8]], disque: false, dore: 1, ...OR, ...o });

/** La clarté derrière lui : des couronnes de traits, très lentes. */
function gloire(p, pos, r, o = {}) {
  p.poser('eclat', { pos, interieur: r * 0.42, exterieur: r * 1.7, nombre: 90, largeur: r * 0.035, rythme: 0, couleurs: ['#fffbe6', '#ffeeb0', '#ffdf8a'], ...o });
}
export default {
  titre: 'Le Jugement',
  rangs: [['vague', 'face'], ['jugement', 'vision'], ['geant'], ['defi']],
  plans: [
    {
      id: 'vague',
      nom: 'La vague de terreur',
      format: 1.1,
      page: 13,
      alt: 'Burton, debout parmi les gens prosternés, fléchit, les mains jointes malgré lui.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 2.2]], vers: [0, 1, 0], rayon: 1.8 });
        const a = await p.acteur('triestin', { geste: 'aGenoux', rot: Math.PI + 0.2, expression: 'peur' });
        const [g, d] = [new THREE.Vector3(), new THREE.Vector3()];
        p.action((t) => {
          const u = 0.012 * Math.sin(t * 7);
          g.set(-0.05, 0.98 + u, -0.33);
          d.set(-0.02, 0.98 + u, -0.33);
          a.objet.rotation.z = 0.02 * Math.sin(t * 1.3);
        });
        a.saisir('l', { point: g, doigts: [0.15, 0.95, -0.2], paume: [1, 0, 0], coude: [-0.8, -0.7, 0] });
        a.saisir('r', { point: d, doigts: [-0.15, 0.95, -0.2], paume: [-1, 0, 0], coude: [0.8, -0.7, 0] });
        attacher(p, a, { vers: [-1, 0, 0.5] });
        a.regarder([0.4, 2.4, -4], { tete: 0.7 });
        p.cadrer({ de: [0.7, 1, -3.1], vers: [0, 0.82, 0], focale: 38, derive: [0.15, 0.05, 0] });
        await semerGens(p, { zone: [-22, 22, 3, 42], pas: 2.5, poses: TERREUR, cylindres: true });
      },
    },
    {
      id: 'face',
      nom: 'Plus que mille soleils',
      format: 1.25,
      cadence: 60,
      page: 13,
      alt: 'Ce qu’il craint : au-dessus des montagnes, une clarté aveuglante qui jaillit ; il se protège les yeux, tout petit.',
      async tourner(p) {
        plaine(p, { vues: [[FLEUVE, 2.8]], disque: false, dore: 0.55, vers: [0, 0.9, 0], rayon: 2.4, soleil: [-1.5, 4, -5], ...OR });
        gloire(p, [-4, 24, -51], 15, { interieur: 7, exterieur: 30, nombre: 170, largeur: 0.8 });
        gloire(p, [-4, 24, -50.6], 5, { interieur: -4, exterieur: 11, nombre: 240, largeur: 1.5, couleurs: ['#ffffff', '#fffdf0'] });
        const a = await p.acteur('triestin', { geste: 'debout', pos: [0.9, 0, 0], rot: Math.PI + 0.1, expression: 'peur' });
        a.saisir('r', { point: new THREE.Vector3(1, 1.72, -0.3), doigts: [-0.8, 0.5, 0], paume: [0, 0, -1], coude: [1, 0, 0] });
        attacher(p, a);
        a.regarder([-1, 5, -12], { tete: 0.6 });
        p.cadrer({ de: [1.8, 0.7, 4.3], vers: [-0.6, 3.3, -8], focale: 24, derive: [0.25, 0.05, 0] });
      },
    },
    {
      id: 'jugement',
      nom: 'Ne pas y penser',
      format: 0.9,
      page: 13,
      alt: 'Le visage de Burton entre ses mains, les yeux fermés, baigné d’une lumière trop vive.',
      async tourner(p) {
        plaine(p, { vues: [[COLLINES, 1.8]], vers: [0, 1.5, 0], rayon: 0.9, soleil: [-0.8, 2.4, -5] });
        const a = await p.acteur('triestin', { geste: 'debout', rot: Math.PI, expression: 'douleur', etat: { 'marques.sueur': 0.4 } });
        const JOUE = (s) => ({
          sur: s > 0 ? 'joueG' : 'joueD',
          axes: 'Head',
          ecart: [0.014 * s, 0.03, -0.02],
          doigts: [-0.1 * s, 0.95, -0.2],
          paume: [-s, 0, -0.1],
          coude: [0.8 * s, -1, 0.35],
        });
        a.saisir('l', JOUE(1));
        a.saisir('r', JOUE(-1));
        p.action((t) => a.regarder([0.5 * Math.sin(t * 0.8), 0.9, -4], { tete: 0.7 }));
        p.cadrer({ de: [0.25, 1.52, -2], vers: [0, 1.5, 0], focale: 52, derive: [0.06, 0.03, 0] });
        await semerGens(p, { zone: [-20, 20, 3.4, 40], pas: 2.6, poses: TERREUR, cylindres: true });
      },
    },
    {
      id: 'vision',
      nom: 'Seul devant Dieu',
      format: 1.35,
      cadence: 60,
      page: 13,
      alt: 'Une ancienne vision : minuscule et seul au milieu d’une plaine vide et dorée.',
      async tourner(p) {
        vision(p, { vers: [0, 0.8, 0], rayon: 3 });
        await p.acteur('triestin', { geste: 'debout', rot: Math.PI });
        gloire(p, [-3, 21, -52], 9, { interieur: -2 });
        p.cadrer({ de: [2.2, 4.2, 13], vers: [0, 4.6, -8], focale: 27, derive: [0.8, 0.2, 0], periode: 24 });
      },
    },
    {
      id: 'geant',
      nom: 'Grand comme une montagne',
      format: 1.6,
      cadence: 60,
      page: 13,
      alt: 'Un marcheur géant à la robe blanche, nimbé de lumière, plus haut que les montagnes, avance vers un homme minuscule.',
      async tourner(p) {
        vision(p, { vers: [0, 0.8, 0], rayon: 3 });
        await p.acteur('triestin', { geste: 'debout', rot: Math.PI - 0.1, pos: [1.2, 0, 0] });
        gloire(p, [-2.5, 26, -52], 12, { interieur: 3, exterieur: 24, nombre: 130 });
        const g = p.poser('apparition', { pos: [-2, 0.3, -42], ech: 14.5 });
        // Il marche : il se balance d'un pied sur l'autre et grandit à peine.
        p.action((t) => {
          g.rotation.z = 0.018 * Math.sin(t * 1.5);
          g.position.y = 0.3 + 0.35 * Math.abs(Math.sin(t * 1.5));
        });
        p.cadrer({ de: [2.8, 0.8, 7], vers: [-0.8, 7.6, -20], focale: 25, derive: [0.5, 0.1, 0], periode: 22 });
      },
    },
    {
      id: 'defi',
      nom: 'Pas un pouce',
      format: 1.6,
      page: 13,
      alt: 'Dans la même lumière d’or, Burton, campé sur ses jambes, lève la tête et le poing.',
      async tourner(p) {
        vision(p, { vues: [[COLLINES, 2.2]], vers: [0, 1.1, 0], rayon: 2, soleil: [-1.5, 5, -4] });
        const a = await p.acteur('triestin', { geste: 'defier', rot: Math.PI + 0.35, expression: 'determination' });
        a.saisir('r', { point: new THREE.Vector3(0.42, 1.86, -0.22), doigts: [-0.1, 1, -0.1], paume: [-0.6, 0, -1], coude: [1, -0.2, 0.2] });
        a.regarder([-1.6, 7, -5], { tete: 0.8 });
        p.cadrer({ de: [0.75, 0.75, -3.5], vers: [0.05, 1.2, 0], focale: 40, derive: [0.2, 0.06, 0] });
      },
    },
  ],
};
