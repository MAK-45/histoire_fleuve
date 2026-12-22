/** Chapitre 1, p. 9. La terreur retombe ; il décide de sortir de là, et le vide le remet à sa place. */
import * as THREE from 'three';
import { lisse } from '../../moteur/geo.js';
import { battement, BRUME, chambre, eclairerVide, suspendre, TIGE, TOUR } from '../chambre.js';

const FORCE = ['#ffffff', '#e8f2f6', '#cfe0ea'];

export default {
  titre: 'Décider, c’était agir',
  rangs: [['calme', 'cochon'], ['quelquun'], ['agir', 'detente'], ['repousse']],
  plans: [
    {
      id: 'calme',
      nom: 'La terreur s’estompe',
      format: 1.15,
      page: 9,
      alt: 'Son visage se détend, il souffle ; à sa poitrine, de petits traits rosés battent encore, plus lents et plus pâles.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.6, 1.8, 1.4], vers: [0.55, 0, 0], rayon: 0.9 });
        p.fond(BRUME, [BRUME, 2.4, 12]);
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: () => 0, expression: 'fatigue' });
        p.action((t) => a.regarder([1.5, 3, 0.9 + 0.3 * Math.sin(t * 0.5)], { tete: 0.3 }));
        battement(p, a, 'sternum', { interieur: 0.06, exterieur: 0.17, nombre: 40, largeur: 0.0065, couleurs: ['#f7dccb', '#eeb9a4', '#fdeee0'], rythme: 58, recul: -0.2 });
        p.cadrer({ de: [0.5, 1.12, 0.92], vers: [0.62, 0.05, 0], focale: 42, repere: axe, haut: [1, 0.3, 0], derive: [0, 0.04, 0.06] });
      },
    },
    {
      id: 'cochon',
      nom: 'Un cochon à la broche',
      format: 1.5,
      page: 9,
      alt: 'Un cochon entier tourne sur sa broche, au-dessus des flammes, dans la nuit.',
      async tourner(p) {
        p.ambiance({ lumiere: '#ffc98a', ombre: '#3a2240', penombre: 0.28 });
        p.fond(['#5b3b3a', '#221626']);
        p.lumiere({ depuis: [-0.6, 1.6, 1.5], vers: [0, 0.55, 0], rayon: 1 });
        p.poser('broche', { viande: 'cochon', tour: TOUR, longueur: 1.5, hauteur: 0.74 });
        p.poser('feu', { largeur: 0.95, hauteur: 0.46, flammes: 17 });
        p.cadrer({ de: [-0.75, 0.62, 1.95], vers: [0, 0.56, 0], focale: 44, derive: [0.15, 0.04, 0] });
      },
    },
    {
      id: 'quelquun',
      nom: 'Quelqu’un à qui demander',
      format: 2.4,
      page: 9,
      alt: 'De dos, il cherche des yeux parmi les rangées ; de tous côtés, des visages clos, et personne pour répondre.',
      async tourner(p) {
        eclairerVide(p, { vers: [0.2, 0, -1.4], rayon: 3, depuis: [-1, 3.6, 2.4], carte: 2048 });
        p.fond(BRUME, [BRUME, 5, 26]);
        p.cadrer({ de: [0.4, 0.95, 2.15], vers: [0.62, -0.18, -2.6], focale: 32, derive: [0.4, 0.05, 0], periode: 18 });
        const { a } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => -0.85 + 0.12 * Math.sin(t * 0.5), expression: 'mefiance' });
        p.action((t) => a.regarder([4 * Math.sin(t * 0.7), 0.6, -4], { tete: 0.8 }));
        await chambre(p, {
          portee: 28,
          paliers: [5, 9, 15],
          sauf: [
            [0, 0, 0],
            [0, 0, 1],
            [0, 1, 1],
            [0, 1, 0],
            [1, 1, 0],
          ],
          sansTiges: [
            [0, 1],
            [-1, 1],
          ],
        });
      },
    },
    {
      id: 'agir',
      nom: 'Le regard décidé',
      format: 1.5,
      page: 9,
      alt: 'Très gros plan sur ses yeux : les sourcils se froncent, le regard se pose et ne bouge plus.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.5, 1.6, 0.9], vers: [0.78, 0.06, 0], rayon: 0.35 });
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: () => 0 });
        // La peur passe, la volonté vient : le regard se pose et ne bouge plus.
        const but = new THREE.Vector3();
        p.action((t) => {
          const v = lisse(0.4, 1.6, t % 7) - lisse(6.2, 7, t % 7);
          a.exprimer('determination', v);
          but.copy(p.camera.position).add({ x: 0.5 * (1 - v), y: 0, z: -0.5 * (1 - v) });
          a.regarder(but, { tete: 0.12 });
        });
        p.cadrer({ de: [0.8, 0.8, 0.09], vers: [0.808, 0.07, 0], focale: 150, repere: axe, haut: [1, 0, 0] });
      },
    },
    {
      id: 'detente',
      nom: 'Ramasser, détendre',
      format: 1.6,
      page: 9,
      alt: 'Il ramène ses genoux contre lui puis les détend d’un coup ; son corps avance à peine vers la tige.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.3, 2, 2.2], vers: [0.1, 0, 0], rayon: 1.4 });
        p.fond(BRUME, [BRUME, 3, 14]);
        const D = 3.4;
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'ramasse', angle: (t) => 0.35 + 0.05 * Math.sin(t), expression: 'effort' });
        // Un cycle : il se ramasse lentement, se détend d'un coup, et gagne un centimètre.
        const elan = (t) => lisse(1.9, 2.15, t % D);
        p.action((t) => {
          const v = elan(t) * (1 - lisse(3, D, t % D));
          a.melanger({ ramasse: 1 - v, detente: v });
          axe.position.x = -0.05 + 0.03 * v;
          a.regarder([3, 0.4, 0.4], { tete: 0.6 });
        });
        p.poser('tige', { pos: [TIGE[0], -2.1, 0], longueur: 4.2 });
        p.cadrer({ de: [0.35, 0.75, 3.05], vers: [0.1, 0.02, 0], focale: 40, derive: [0.2, 0.05, 0] });
        await chambre(p, {
          portee: 14,
          paliers: [4, 7, 10],
          sauf: [
            [0, 0, 0],
            [0, 0, 1],
            [0, 1, 1],
            [0, 1, 0],
          ],
          tiges: false,
        });
      },
    },
    {
      id: 'repousse',
      nom: 'Remis à sa place',
      format: 2.4,
      page: 9,
      alt: 'Il recule sans rien pouvoir faire, loin de la tige ; des filets clairs l’enveloppent et rabattent doucement ses bras et ses jambes.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.3, 2, 2.2], vers: [0, 0, 0], rayon: 1.5 });
        p.fond(BRUME, [BRUME, 3.4, 15]);
        const D = 9;
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'battreDesBras2', angle: (t) => 0.5 + 0.06 * Math.sin(t * 0.6), expression: 'surprise' });
        p.action((t) => {
          const v = lisse(0.6, 6.5, t % D) * (1 - lisse(8.2, D, t % D));
          a.melanger({ battreDesBras2: 1 - v, dormeur: v });
          axe.position.x = 0.05 * (1 - v);
          a.regarder([2, 0.6, 1.2], { tete: 0.5 });
        });
        p.poser('champ', { forme: 'cocon', rayon: 0.66, longueur: 2.6, nombre: 18, trait: 0.008, couleurs: FORCE });
        p.poser('tige', { pos: [TIGE[0], -2.1, 0], longueur: 4.2 });
        p.cadrer({ de: [-0.9, 0.7, 2.9], vers: [0.16, 0, 0], focale: 40, derive: [0.25, 0.05, 0] });
        await chambre(p, {
          portee: 15,
          paliers: [4, 7, 10],
          sauf: [
            [0, 0, 0],
            [0, 0, 1],
            [0, 1, 1],
            [0, 1, 0],
            [-1, 0, 1],
          ],
          tiges: false,
        });
      },
    },
  ],
};
