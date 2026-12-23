/** Chapitre 1, p. 10. La force revient, l'arrache à la tige et l'emporte ; il hurle, un objet de métal se lève, tout s'éteint. */
import * as THREE from 'three';
import { lisse } from '../../moteur/geo.js';
import { BRUME, chambre, dresser, eclairerVide, empoigner, FORCE, MAILLE, suspendre } from '../chambre.js';
import { braquer } from '../../personnages/prises.js';
import { COULOIR, pirogue } from '../pirogue.js';
import { agrippe, colonne, TREMPE } from './ch01-s14.js';

const [X, , Z] = COULOIR;
const ROUGE = ['#e2432c', '#ff8a3a', '#b52c30', '#ffd27a'];

/** Un cri de haine : les sourcils de la colère, la bouche du cri. */
const HAINE = {
  ...Object.fromEntries(['sourcilG.bas', 'sourcilD.bas', 'nez.leveG', 'nez.leveD'].map((n) => [n, 0.9])),
  'oeilG.plisse': 0.2,
  'oeilD.plisse': 0.2,
  'nez.fronce': 0.8,
  'bouche.ouverte': 0.56,
  'cou.tendu': 0.7,
};

/** Il flotte, libre, et tourne lentement. place(t) : milieu de son corps. */
async function flotter(p, place, { tour = (t) => t * 0.62, bascule = Math.PI, ...o }) {
  const s = await dresser(p, 'triestin', { pos: place(0), etat: TREMPE, ...o });
  s.axe.rotation.order = 'ZYX';
  p.action((t) => {
    s.axe.position.set(...place(t));
    s.axe.rotation.set(0.04 * Math.sin(t * 1.1), tour(t), bascule);
  });
  return s;
}
/** Il se débat, les bras battant l'air. */
const debattre = (p, a, duree = 0.42) => p.action((t) => a.enchainer(t, ['battreDesBras', 'battreDesBras2'], duree));

export default {
  titre: 'Je vais tuer',
  rangs: [
    ['cocon', 'souleve'],
    ['envers', 'derive', 'occupants'],
    ['crayon', 'rage'],
    ['tuer', 'oubli'],
  ],
  plans: [
    {
      id: 'cocon',
      nom: 'Tout s’arrête',
      format: 0.85,
      cadence: 60,
      page: 10,
      alt: 'La colonne de corps ralentit, puis s’immobilise ; des filets clairs se referment autour des dormeurs.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.4, 3.6, -3], vers: [0.4, 0.4, 0], rayon: 2.6 });
        p.fond(BRUME, [BRUME, 5, 22]);
        const D = 7;
        const pas = 4 * MAILLE[1];
        const d = (t) => {
          const x = Math.min(1, (t % D) / 4);
          return pas * (Math.floor(t / D) + 1 - (1 - x) ** 2);
        };
        await agrippe(p, { regard: () => [-0.4, 0.8, 0] });
        p.cadrer({ de: [2.9, 1.2, -3.2], vers: [0.45, 0.35, 0], focale: 30, derive: [0.15, 0.1, 0] });
        for (const j of [-1, 1]) {
          const c = p.poser('champ', { forme: 'cocon', pos: [0, j * MAILLE[1], 0], rayon: 0.42, longueur: 2, couleurs: FORCE, trait: 0.009 });
          p.action((t) => {
            const v = lisse(3, 4.2, t % D) * (1 - lisse(6.6, 7, t % D));
            c.visible = v > 0.02;
            c.scale.setScalar(0.6 + 0.4 * v);
          });
        }
        await chambre(p, {
          portee: 20,
          paliers: [5, 9, 13],
          chute: (i, k, t) => (k === 0 && i === 0 ? d(t) : 0),
          sauf: [...colonne(1, 0), ...colonne(0, -1), ...colonne(1, -1), ...colonne(2, -1)],
          sansTiges: [
            [0, -1],
            [1, -1],
            [1, 0],
          ],
        });
      },
    },
    {
      id: 'souleve',
      nom: 'Arraché',
      format: 1.25,
      cadence: 60,
      page: 10,
      alt: 'Ses jambes s’écartent de la tige et montent malgré lui ; il ne tient plus que par les mains, à l’horizontale.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2.4, 2.6, -1.4], vers: [1.1, 0.9, -0.8], rayon: 1.7 });
        p.fond(BRUME, [BRUME, 4, 18]);
        const s = await dresser(p, 'triestin', { pos: [1.1, 0, -0.34], rot: 0, geste: 'accroche', expression: 'effort', etat: TREMPE });
        const bras = new THREE.Vector3(0, 0.98, 0.3);
        p.action((t) => {
          const D = 6;
          const a = 0.75 + 0.7 * lisse(0, 3.4, t % D) * (1 - lisse(5, 6, t % D)) + 0.05 * Math.sin(t * 5);
          s.axe.rotation.set(a, 0.05 * Math.sin(t * 3), 0);
          s.axe.position.set(1.1, 0.93, 0).sub(bras.clone().applyEuler(s.axe.rotation));
          s.a.regarder([1.1, 1.1, 0.2], { tete: 0.5 });
        });
        empoigner(p, s.a, 'l', { y: 1 });
        empoigner(p, s.a, 'r', { y: 0.86 });
        p.cadrer({ de: [3.9, 1.5, -1.1], vers: [1.1, 0.5, -0.85], focale: 33, derive: [0, 0.08, 0.1] });
        p.poser('vitesse', { pos: [1.1, -0.9, -0.9], rayon: 0.9, vide: 0.15, hauteur: 3, nombre: 40, vitesse: 1.6, trait: 0.011, couleurs: FORCE });
        await chambre(p, {
          portee: 18,
          paliers: [4.6, 8, 12],
          sauf: [[0, 0, 0], ...[1, 2].flatMap((i) => [0, -1].flatMap((k) => colonne(i, k)))],
          sansTiges: [
            [1, 0],
            [1, -1],
          ],
        });
      },
    },
    {
      id: 'envers',
      nom: 'La tête en bas',
      format: 0.62,
      page: 10,
      alt: 'Il flotte la tête en bas, les mains vides, à un mètre de la tige rouge qu’il vient de perdre.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.6, 0.8, -2.8], vers: [0.6, 0, 0], rayon: 1.6 });
        p.fond(BRUME, [BRUME, 3.6, 16]);
        const s = await flotter(p, (t) => [0.45, 0.05 * Math.sin(t), -0.2], { tour: (t) => 0.35 * Math.sin(t * 0.5) + Math.PI + 0.5, geste: 'suspendu', expression: 'peur' });
        s.a.regarder([1.1, -0.7, -0.1], { tete: 0.6 });
        p.cadrer({ de: [0.95, -0.35, -2.9], vers: [0.66, -0.05, 0], focale: 37, derive: [0.12, 0.08, 0], roulis: -0.05 });
        await chambre(p, {
          portee: 18,
          paliers: [4.6, 8, 12],
          sauf: [...colonne(0, 0), ...colonne(0, -1), ...colonne(1, -1)],
          sansTiges: [
            [0, -1],
            [1, -1],
            [-1, -1],
          ],
        });
      },
    },
    {
      id: 'derive',
      nom: 'Vers le haut',
      format: 0.8,
      cadence: 60,
      page: 10,
      alt: 'Emporté vers le haut, tournant lentement sur lui-même, il arrive à la hauteur de la pirogue verte ; les deux hommes le suivent des yeux.',
      async tourner(p) {
        eclairerVide(p, { depuis: [3, 3.4, -3], vers: [0.8, 0.6, 0.4], rayon: 2.6, carte: 2048 });
        p.fond(BRUME, [BRUME, 6, 24]);
        const D = 12;
        const haut = (t) => -0.7 + 1.9 * lisse(0, 9, t % D) * (1 - lisse(10.4, 12, t % D));
        const place = (t) => [0.8, haut(t), -0.45];
        await flotter(p, place, { geste: 'suspendu', expression: 'peur' });
        await pirogue(p, { place: () => [X, 0, Z + 0.1], regard: place });
        p.cadrer({ de: [4.4, 1.6, -4], vers: [0.55, 0.5, 0.3], focale: 29, derive: [0.15, 0.1, 0] });
        await chambre(p, {
          portee: 22,
          paliers: [6, 10, 15],
          sauf: [...[0, 1, 2].flatMap((i) => [0, -1].flatMap((k) => colonne(i, k))), ...colonne(1, 1)],
          sansTiges: [
            [0, 0],
            [1, 0],
            [1, -1],
            [0, -1],
            [2, -1],
          ],
        });
      },
    },
    {
      id: 'occupants',
      nom: 'Les deux occupants',
      format: 1.45,
      page: 10,
      alt: 'Vus d’un peu plus haut : deux hommes bruns au torse nu, au teint cuivré, aux traits fins et droits.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2.6, 2.4, -2.4], vers: [X + 0.4, 1, Z], rayon: 1.4, penombre: 0.52 });
        p.fond(BRUME, [BRUME, 4, 18]);
        await pirogue(p, { place: () => [X, 0.32, Z], regard: () => [1.5, 1.6, -0.9], expressions: ['neutre', 'neutre'] });
        p.cadrer({ de: [1.75, 1.35, -1.6], vers: [0.92, 0.88, 1.1], focale: 46, derive: [0.12, 0.03, 0] });
        await chambre(p, {
          portee: 16,
          paliers: [5, 8, 12],
          sauf: [...colonne(0, 0), ...colonne(1, 0), ...colonne(0, 1), ...colonne(1, 1)],
          sansTiges: [
            [0, 0],
            [1, 0],
            [0, 1],
          ],
        });
      },
    },
    {
      id: 'crayon',
      nom: 'En joue',
      format: 1,
      page: 10,
      alt: 'L’un des deux lève la main et pointe droit sur lui un petit objet de métal, pas plus gros qu’un crayon.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2.4, 2, -2.4], vers: [X, 1, Z - 0.3], rayon: 1, penombre: 0.52 });
        p.fond(BRUME, [BRUME, 4, 18]);
        const cible = [1.0, 1.5, -1.9];
        const { deux } = await pirogue(p, { place: () => [X, 0.32, Z], penche: 0.15, regard: () => cible, expressions: ['neutre', 'determination'] });
        // Le bras se tend vers lui, et l'objet le prolonge.
        const arme = p.poser('crayon', { ech: 1.15 });
        p.action((t) => {
          arme.position.set(0.83, 1.13 + 0.05 * lisse(0, 0.8, Math.min(1, t)) + 0.004 * Math.sin(t * 3), 0.66);
          arme.lookAt(...cible);
        });
        deux.saisir('r', braquer({ objet: arme, p: [0, 0.008, -0.035], rayon: 0.008 }));
        p.cadrer({ de: [1.62, 1.35, -0.5], vers: [0.72, 1.12, 0.75], focale: 42, derive: [0.05, 0.02, 0] });
        await chambre(p, {
          portee: 16,
          paliers: [5, 8, 12],
          sauf: [...colonne(0, 0), ...colonne(1, 0), ...colonne(0, 1), ...colonne(-1, 1)],
          sansTiges: [
            [0, 0],
            [-1, 0],
            [0, 1],
          ],
        });
      },
    },
    {
      id: 'rage',
      nom: 'Nager vers eux',
      format: 1.3,
      cadence: 60,
      page: 10,
      alt: 'Fou de rage, il bat des bras et des jambes pour nager vers la pirogue, sans avancer d’un pouce.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2.4, 3.4, -2.6], vers: [0.6, 1.2, 0], rayon: 2.4 });
        p.fond(BRUME, [BRUME, 5, 20]);
        const { a, axe } = await suspendre(p, 'triestin', { pos: [-0.35, 1.75, -0.7], angle: () => 0, geste: 'battreDesBras', etat: TREMPE });
        p.action((t) => {
          axe.rotation.set(-2 + 0.1 * Math.sin(t * 2.2), -0.5, -0.42 + 0.05 * Math.sin(t * 3));
          a.regarder([1.4, 0.9, 1.2], { tete: 0.6 });
        });
        a.exprimer(HAINE);
        debattre(p, a);
        await pirogue(p, { place: () => [X + 0.75, 0, Z + 0.2], regard: () => [0.2, 1.7, -0.6] });
        p.cadrer({ de: [1.7, 2.1, -4], vers: [0.38, 1.3, 0.1], focale: 31, derive: [0.15, 0.05, 0] });
        await chambre(p, {
          portee: 20,
          paliers: [5.5, 9, 13],
          sauf: [...[-1, 0, 1].flatMap((i) => [0, -1].flatMap((k) => colonne(i, k))), ...colonne(1, 1), ...colonne(0, 1)],
          sansTiges: [
            [0, 0],
            [-1, 0],
            [0, -1],
            [-1, -1],
            [1, -1],
          ],
        });
      },
    },
    {
      id: 'tuer',
      nom: 'Le cri',
      format: 0.95,
      page: 10,
      alt: 'Son visage hurlant, déformé par la haine, cerné de traits rouges.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.6, 1.4, 2.4], vers: [0, 0.6, 0], rayon: 0.9, couleurs: ['#b98a88', '#a87478', '#c9a29a', '#8f6270'], brume: '#b08488', ombre: '#6b3350' });
        const s = await dresser(p, 'triestin', { pos: [0, 0, 0], rot: 0, geste: 'battreDesBras', expression: 'cri', etat: { 'marques.sueur': 1 } });
        debattre(p, s.a, 0.5);
        p.action((t) => {
          s.axe.rotation.set(0.12, 0.08 * Math.sin(t * 5), 0.05 * Math.sin(t * 4));
          s.a.exprimer(Math.sin(t * 5.4 + 1) > -0.5 ? HAINE : 'colere');
          s.a.regarder([0.2, 0.7, 3]);
        });
        p.cadrer({ de: [0.2, 0.74, 1.55], vers: [0.05, 0.77, 0], focale: 72, derive: [0.04, 0.03, 0] });
        const e = p.poser('eclat', { pos: [0, 0.72, -0.35], interieur: 0.24, exterieur: 0.6, nombre: 70, largeur: 0.022, couleurs: ROUGE, rythme: 130 });
        p.action(() => e.quaternion.copy(p.camera.quaternion));
      },
    },
    {
      id: 'oubli',
      nom: 'L’oubli',
      format: 1.25,
      page: 10,
      alt: 'Tout s’assombrit : il flotte, les yeux clos, minuscule, dans une nuit bleue où se perdent les tiges et les corps.',
      async tourner(p) {
        const NUIT = '#1a2033';
        eclairerVide(p, {
          depuis: [1, 3, 2.4],
          vers: [0, 0, 0],
          rayon: 1.7,
          couleurs: ['#1d2438', '#242c44', '#181d2f', '#2b3450'],
          brume: NUIT,
          lumiere: '#a9b7d8',
          ombre: '#1c2440',
          penombre: 0.3,
        });
        p.fond(NUIT, [NUIT, 3.5, 11]);
        const { a } = await suspendre(p, 'triestin', { pos: [0, 0, 0], geste: 'dormeur', expression: 'sommeil', etat: TREMPE });
        a.exprimer('sommeil');
        p.cadrer({ de: [0.7, 0.9, 5.2], vers: [0, 0, 0], focale: 40, derive: [0.2, 0.1, -0.6], periode: 20 });
        await chambre(p, {
          portee: 13,
          paliers: [5, 8, 10],
          sauf: [[0, 0, 0], ...[-1, 0, 1].flatMap((i) => [1, 2].flatMap((k) => colonne(i, k)))],
          sansTiges: [
            [0, 1],
            [-1, 1],
            [0, 2],
            [-1, 2],
            [1, 1],
          ],
        });
      },
    },
  ],
};
