/** Chapitre 1, p. 7. Suspendu dans le néant, il veut saisir la tige rouge ; quelque chose d'invisible le repousse. */
import * as THREE from 'three';
import { lisse } from '../../moteur/geo.js';
import { positionRepere } from '../../personnages/contacts.js';
import { eclairerVide, suspendre, tendreVers, TIGE, TOUR } from '../chambre.js';

const AMBRE = ['#c98a3a', '#b5722a', '#dba354', '#96591f'];
const FORCE = ['#ffffff', '#eaf4f8', '#cfe3ee'];
const AXE_Z = new THREE.Vector3(0, 0, 1);

/** Va-et-vient doux entre 0 et 1, sans à-coup. */
const allee = (t, periode) => 0.5 - 0.5 * Math.cos((t / periode) * Math.PI * 2);

/** Il ne distingue encore que les tiges les plus proches : celle de sa tête, celle de ses pieds. */
function deuxTiges(p, { pieds = true } = {}) {
  for (const x of pieds ? [TIGE[0], -TIGE[0]] : [TIGE[0]]) for (let j = -2; j < 3; j++) p.poser('tige', { pos: [x, j * 4.2 - 2.1, 0], longueur: 4.2 });
}

export default {
  titre: 'La tige rouge',
  rangs: [['redresser'], ['rien', 'melasse'], ['doigts', 'infini', 'resiste'], ['pivote', 'gagne'], ['souffle', 'bras']],
  plans: [
    {
      id: 'redresser',
      nom: 'Il se redresse',
      format: 2,
      page: 7,
      alt: 'Dans le vide pâle, il plie le ventre pour s’asseoir ; ses jambes et ses bras cherchent un appui qui n’existe pas.',
      async tourner(p) {
        eclairerVide(p, { vers: [0.1, 0, 0] });
        const { a } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 0.1 + 0.12 * allee(t, 6) });
        a.exprimer('peur', 0.8);
        p.action((t) => {
          const x = lisse(0.1, 0.75, allee(t, 6));
          a.melanger({ suspendu: 1 - x, seRedresser: x });
        });
        p.cadrer({ de: [0.35, 0.7, 2.75], vers: [-0.02, 0.1, 0], focale: 42, derive: [0.2, 0.05, 0] });
      },
    },
    {
      id: 'rien',
      nom: 'Sous lui',
      format: 1.15,
      page: 7,
      alt: 'Vu d’en dessous, son dos et ses jambes se découpent sur le vide gris : rien ne le porte.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1, -2.6, 1.6], vers: [0, 0, 0] });
        await suspendre(p, 'triestin', { geste: 'battreDesBras2', angle: (t) => 0.12 * Math.sin(t * 0.5), expression: 'peur' });
        p.cadrer({ de: [-0.75, -2.35, 0.95], vers: [0.02, 0, 0], focale: 34, derive: [0.25, 0, 0.1] });
      },
    },
    {
      id: 'melasse',
      nom: 'La poussée',
      format: 1.5,
      page: 7,
      alt: 'Comme plongé dans un bain couleur d’ambre, il tourne lentement sur lui-même ; les veines du liquide s’enroulent autour de lui.',
      async tourner(p) {
        const bain = eclairerVide(p, {
          depuis: [1.6, 2.4, 1.6],
          couleurs: ['#9a6126', '#b87b35', '#c98f45', '#8a5320', '#d8a55c'],
          brume: '#a86d2c',
          lumiere: '#ffe2ac',
          ombre: '#7a4a2a',
          penombre: 0.5,
        });
        await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => (t / TOUR) * Math.PI * 2, expression: 'peur' });
        // Le bain le suit avec un temps de retard : plus une veine est loin de lui, plus elle traîne.
        const nappes = [0.5, 0.74, 0.98].map((r, i) => {
          const g = p.poser('sillage', { rayon: r, longueur: 2.2 + 0.2 * i, nombre: 20 + 5 * i, trait: 0.022 + 0.008 * i, tour: 1.5 - 0.3 * i, couleurs: AMBRE });
          return [g, 0.75 - 0.2 * i, i * 1.3];
        });
        p.action((t) => {
          nappes.forEach(([g, v, d]) => (g.rotation.x = d + (t / TOUR) * Math.PI * 2 * v));
          bain.rotation.x = (t / TOUR) * Math.PI * 2 * 0.15;
        });
        p.cadrer({ de: [2.15, 1.05, 1.35], vers: [0.12, 0, 0], focale: 30, derive: [0, 0.25, 0] });
      },
    },
    {
      id: 'doigts',
      nom: 'À portée de doigts',
      format: 1.5,
      page: 7,
      alt: 'Tout près du bout de ses doigts se dresse une barre métallique d’un rouge éclatant.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.3, 1.8, 1.5], vers: [1, 0.05, 0], rayon: 0.5 });
        p.cadrer({ de: [0.74, 0.24, 0.88], vers: [1.02, 0.01, 0], focale: 62, derive: [0.05, 0, 0] });
        p.poser('tige', { pos: [TIGE[0], -1.05, 0], fine: true });
        await tendreVers(p, 'triestin', { ecart: (t) => 0.05 + 0.012 * Math.sin(t * 0.8), expression: 'surprise', angle: () => 0.25 });
      },
    },
    {
      id: 'infini',
      nom: 'De l’infini à l’infini',
      format: 0.5,
      page: 7,
      alt: 'La tige rouge monte tout droit et plonge tout droit, sans commencement ni fin, dans le gris.',
      async tourner(p) {
        eclairerVide(p, { vers: [1.1, 0, 0], rayon: 2.4 });
        p.cadrer({ de: [0.58, -0.75, 0.66], vers: [1.08, 1.35, 0], focale: 15, derive: [0.08, 0.1, 0] });
        for (let j = -4; j < 8; j++) p.poser('tige', { pos: [TIGE[0], j * 4.2 - 1, 0], longueur: 4.2 });
        await suspendre(p, 'triestin', { geste: 'tendreLaMain', angle: () => 0.3, expression: 'surprise', pos: [-0.3, 0, 0] });
      },
    },
    {
      id: 'resiste',
      nom: 'L’obstacle invisible',
      format: 1.25,
      page: 7,
      alt: 'Sa main ouverte bute contre des lignes de force qui rayonnent de la tige et la repoussent.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.2, 1.7, 1.6], vers: [0.95, 0.05, 0], rayon: 0.6 });
        p.cadrer({ de: [0.62, 0.42, 1.02], vers: [0.99, 0, 0], focale: 50, derive: [0.06, 0, 0] });
        p.poser('tige', { pos: [TIGE[0], -1.05, 0], fine: true });
        p.poser('champ', { pos: TIGE, rayon: 0.36, longueur: 0.95, nombre: 18, trait: 0.007, vitesse: 0.36, couleurs: FORCE });
        // Il avance, bute, recule.
        await tendreVers(p, 'triestin', { ecart: (t) => 0.2 - 0.035 * allee(t, 3.2), angle: () => 0.2, expression: 'effort' });
      },
    },
    {
      id: 'pivote',
      nom: 'Il pivote',
      format: 1.5,
      page: 7,
      alt: 'Il se laisse tourner de côté, le bras tendu ; entre ses doigts et la tige reste la largeur d’une main.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.4, 2.4, 1.8], vers: [0.2, 0, 0], rayon: 1.3 });
        p.cadrer({ de: [-0.05, 0.95, 2.6], vers: [0.24, 0.02, 0], focale: 38, derive: [0.12, 0, 0] });
        deuxTiges(p, { pieds: false });
        p.poser('champ', { pos: TIGE, rayon: 0.32, longueur: 1.1, nombre: 14, trait: 0.007, vitesse: 0.3, couleurs: FORCE });
        await tendreVers(p, 'triestin', { ecart: () => 0.15, angle: (t) => 0.1 + 1.35 * lisse(0, 1, allee(t, 14)), expression: 'concentration' });
      },
    },
    {
      id: 'gagne',
      nom: 'Un centimètre',
      format: 1.35,
      page: 7,
      alt: 'Très gros plan : les doigts raidis tremblent d’effort, l’écart avec la tige diminue d’un rien.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.2, 1.6, 1.2], vers: [1, 0.02, 0], rayon: 0.4 });
        p.cadrer({ de: [1.34, -0.2, 0.42], vers: [0.98, 0, 0], focale: 60, derive: [0.03, 0, 0] });
        p.poser('tige', { pos: [TIGE[0], -1.05, 0], fine: true });
        p.poser('champ', { pos: TIGE, rayon: 0.22, longueur: 0.7, nombre: 13, trait: 0.0035, vitesse: 0.5, couleurs: FORCE });
        // Il gagne deux centimètres en tremblant d'effort ; aussitôt, la rotation s'accentue.
        await tendreVers(p, 'triestin', {
          ecart: (t) => 0.13 - 0.02 * lisse(0.4, 3.6, t % 8) + 0.02 * lisse(6.6, 8, t % 8) + 0.0012 * Math.sin(t * 23),
          angle: (t) => 0.2 + 0.7 * lisse(3.2, 6.4, t % 8) - 0.7 * lisse(6.8, 8, t % 8),
          expression: 'effort',
        });
      },
    },
    {
      id: 'souffle',
      nom: 'Le souffle',
      format: 1,
      page: 7,
      alt: 'Son visage renversé, la bouche grande ouverte : l’air s’y engouffre en traits blancs.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.7, 1.7, 1], vers: [0.72, 0.05, 0], rayon: 0.5 });
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'battreDesBras', angle: () => 0, expression: 'cri' });
        p.action((t) => a.exprimer('cri', 0.55 + 0.45 * lisse(0, 1, allee(t, 2.6))));
        // L'air converge vers sa bouche, en vagues qui se relaient.
        const tour = new THREE.Quaternion();
        const vagues = [0, 1, 2].map(() => p.poser('eclat', { interieur: 0.42, exterieur: 1, nombre: 30, largeur: 0.022, couleurs: ['#ffffff', '#e4eef2', '#a9bac9'], rythme: 0 }));
        p.action(
          (t) => {
            const b = positionRepere(a, 'bouche');
            vagues.forEach((g, i) => {
              const u = (t / 2.6 + i / 3) % 1;
              g.position.copy(b);
              g.quaternion.copy(p.camera.quaternion).multiply(tour.setFromAxisAngle(AXE_Z, i * 2.1 + Math.floor(t / 2.6 + i / 3) * 1.7));
              g.scale.setScalar(Math.max(0.001, 0.75 * (1 - u) ** 1.5));
            });
          },
          { apres: true },
        );
        p.cadrer({ de: [0.52, 0.86, 0.5], vers: [0.755, 0.08, 0.02], focale: 66, repere: axe, haut: [1, 0, 0] });
      },
    },
    {
      id: 'bras',
      nom: 'Rien où se raccrocher',
      format: 2.1,
      page: 7,
      alt: 'Vu d’en haut, il bat désespérément des bras et des jambes au-dessus d’un vide où deux tiges rouges se perdent.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, 0, 0], rayon: 1.8 });
        // D'en haut : sous lui, les deux tiges filent vers un fond qui n'existe pas.
        p.cadrer({ de: [0.25, 2.55, 0.75], vers: [0, -0.1, 0.02], focale: 31, derive: [0.25, 0, 0.1], haut: [0, 0, -1] });
        deuxTiges(p);
        const { a } = await suspendre(p, 'triestin', { geste: 'battreDesBras', angle: (t) => 0.4 + 0.9 * Math.sin(t * 0.55), expression: 'peur' });
        p.action((t) => a.enchainer(t, ['battreDesBras', 'battreDesBras2'], 0.72));
      },
    },
  ],
};
