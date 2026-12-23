/** Chapitre 1, p. 10. Une pirogue verte descend entre les colonnes ; deux hommes s'y penchent pour le regarder. */
import * as THREE from 'three';
import { lisse } from '../../moteur/geo.js';
import { BRUME, chambre, dresserTiges, eclairerVide } from '../chambre.js';
import { COULOIR, pirogue } from '../pirogue.js';
import { agrippe, colonne, deux } from './ch01-s14.js';

const [X, , Z] = COULOIR;
/** Ses yeux, quand il se tient à la tige. */
const LUI = [1.1, 0.68, -0.34];
const vif = (p, o) => p.poser('vitesse', { rayon: 1.2, vide: 0.4, hauteur: 9, nombre: 60, vitesse: -9, trait: 0.011, pos: [0, -4.5, 0], ...o });

export default {
  titre: 'La pirogue',
  rangs: [
    ['plonge', 'tapis'],
    ['visage', 'tetes'],
    ['descend', 'spirale', 'parle'],
  ],
  plans: [
    {
      id: 'plonge',
      nom: 'Le vaisseau vert',
      format: 0.85,
      cadence: 60,
      page: 10,
      alt: 'Une pirogue étroite, vert vif, plonge entre une colonne de corps qui tombent et une rangée de dormeurs immobiles.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2, 5, -3], vers: [X, 1, Z], rayon: 3 });
        p.fond(BRUME, [BRUME, 6, 26]);
        const v = (t) => 3.4 * t;
        await pirogue(p, { place: () => [X, 1, Z], tangage: 0.03, regard: () => [1.4, -6, -1] });
        p.cadrer({ de: [4.1, -2.1, -2.3], vers: [0.65, 1, 0.9], focale: 31, derive: [0.2, 0.2, 0] });
        vif(p, { pos: [X, -3.6, Z], rayon: 3, vide: 1.1, vitesse: 8, nombre: 80, trait: 0.016 });
        await chambre(p, {
          portee: 24,
          paliers: [5, 9, 15],
          tiges: false,
          chute: (i, k, t) => (i === 0 && k === 0 ? 5.6 * t : 0) - v(t),
          sauf: [1, 2].flatMap((i) => [0, -1].flatMap((k) => Array.from({ length: 160 }, (_, j) => [i, j - 145, k]))),
        });
        dresserTiges(p, {
          portee: 24,
          defile: v,
          sauf: [
            [1, 0],
            [1, -1],
            [0, -1],
          ],
        });
      },
    },
    {
      id: 'tapis',
      nom: 'Les Mille et Une Nuits',
      format: 1.5,
      cadence: 60,
      page: 10,
      alt: 'Comme dans un conte : la pirogue verte vole dans un ciel de nuit, à côté d’un tapis volant.',
      async tourner(p) {
        p.ambiance({ lumiere: '#ffe2b0', ombre: '#3c3f7c', penombre: 0.42 }).fond('#26345e', ['#26345e', 20, 90]);
        p.lumiere({ depuis: [-4, 6, 5], vers: [0, 2.4, 0], rayon: 3.4, carte: 2048 });
        p.poser('lointain', { pos: [0, -11, -30], largeur: 90, hauteur: 38, horizon: 0.32, courbure: 3, temps: 'nuit', eau: false, arbres: false });
        const tapis = p.poser('tapis', { pos: [-0.9, 2.2, 1], rot: -0.35, ech: 1.1 });
        p.action((t) => {
          tapis.position.y = 2 + 0.16 * Math.sin(t * 1.2);
          tapis.rotation.set(0.16 + 0.06 * Math.sin(t * 1.5), -0.35, 0.1 * Math.sin(t * 1.1));
        });
        await pirogue(p, { passagers: false, rot: 1.25, place: (t) => [1.1, 2.9 + 0.12 * Math.sin(t * 0.9 + 2), -1.8], tangage: 0.02 });
        p.cadrer({ de: [0.4, 2.6, 6.6], vers: [0.1, 2.5, 0], focale: 36, derive: [0.5, 0.1, 0] });
      },
    },
    {
      id: 'visage',
      nom: 'Un visage',
      format: 1.1,
      cadence: 60,
      page: 10,
      alt: 'Vu d’en bas : la coque verte s’est arrêtée au-dessus de lui ; un visage brun se penche par-dessus le bord.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.6, 0.6, -3], vers: [X + 0.4, 2.9, Z], rayon: 1.6, penombre: 0.6 });
        p.fond(BRUME, [BRUME, 5, 22]);
        const { deux: second } = await pirogue(p, { place: () => [X, 2.68, Z], penche: 0.5, regard: () => [1.6, 1.7, -1.3] });
        second.objet.visible = false;
        p.cadrer({ de: [1.7, 1.75, -1.7], vers: [1.34, 3.42, 1], focale: 58, derive: [0.06, 0.06, 0] });
        await chambre(p, {
          portee: 18,
          paliers: [5, 9, 13],
          chute: deux,
          sauf: [...colonne(0, 0), ...colonne(1, 0), ...colonne(1, 1)],
          sansTiges: [
            [0, 0],
            [1, 0],
          ],
        });
      },
    },
    {
      id: 'tetes',
      nom: 'Deux têtes',
      format: 1.5,
      page: 10,
      alt: 'Deux hommes côte à côte au bord de la pirogue, les cheveux bruns et touffus ; ils l’observent sans un mot.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2, 1.6, -3], vers: [X + 0.4, 3, Z], rayon: 1.2, penombre: 0.55 });
        p.fond(BRUME, [BRUME, 5, 20]);
        await pirogue(p, { place: () => [X, 2.52, Z], regard: () => [1.3, 1.9, -1.2] });
        p.cadrer({ de: [1.35, 2.75, -1.75], vers: [1.12, 3.16, 1], focale: 52, derive: [0.08, 0.02, 0] });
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
      id: 'descend',
      nom: 'À moins de deux mètres',
      format: 1.2,
      cadence: 60,
      page: 10,
      alt: 'La pirogue descend jusqu’à lui et s’arrête, si près qu’il pourrait presque la toucher ; il reste accroché à sa tige.',
      async tourner(p) {
        eclairerVide(p, { depuis: [3, 3.6, -2.4], vers: [1, 0.6, 0.4], rayon: 2.4, carte: 2048 });
        p.fond(BRUME, [BRUME, 6, 24]);
        const D = 10;
        const y = (t) => 0.15 + 1.3 * (1 - lisse(0.8, 4, t % D) + lisse(8.6, 9.9, t % D));
        await agrippe(p, { expression: 'mefiance', regard: (t) => [X + 0.5, y(t) + 0.8, Z] });
        await pirogue(p, { place: (t) => [X - 0.2, y(t), Z + 0.1], regard: () => LUI });
        p.cadrer({ de: [4.9, 1.7, -3.2], vers: [0.75, 0.95, 0.5], focale: 31, derive: [0.2, 0.05, 0.1] });
        vif(p);
        await chambre(p, {
          portee: 22,
          paliers: [6, 10, 15],
          chute: deux,
          sauf: [[0, 0, 0], ...[1, 2].flatMap((i) => [0, -1].flatMap((k) => colonne(i, k))), ...colonne(1, 1), ...colonne(2, 1)],
          sansTiges: [
            [1, 0],
            [1, -1],
            [0, -1],
            [2, -1],
            [1, 1],
          ],
        });
      },
    },
    {
      id: 'spirale',
      nom: 'La spirale blanche',
      format: 1,
      page: 10,
      alt: 'Sur la proue vert vif, un petit dessin : une spirale blanche qui éclate en rayons vers la droite.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2, 2, -3], vers: [2.4, 0.6, 1], rayon: 0.8 });
        p.fond(BRUME, [BRUME, 3, 14]);
        await pirogue(p, { place: () => [X, 0.3, Z], passagers: false });
        p.cadrer({ de: [2.85, 0.82, -0.12], vers: [2.52, 0.66, 1], focale: 48, derive: [0.06, 0.02, 0] });
        await chambre(p, {
          portee: 12,
          paliers: [4.6, 7, 9],
          sauf: [...colonne(1, 0), ...colonne(1, 1)],
          sansTiges: [
            [0, 0],
            [1, 0],
          ],
        });
      },
    },
    {
      id: 'parle',
      nom: 'Une langue inconnue',
      format: 1,
      page: 10,
      alt: 'L’un des deux hommes se met à parler, la main ouverte, dans une langue pleine de voyelles.',
      async tourner(p) {
        eclairerVide(p, { depuis: [3, 2, -2.4], vers: [X + 0.6, 1.2, Z], rayon: 1, penombre: 0.55 });
        p.fond(BRUME, [BRUME, 4, 18]);
        const { un } = await pirogue(p, { place: () => [X, 0.72, Z], penche: 0.12, regard: () => [1.7, 1.1, -1] });
        // Une main reste au bord ; l'autre, ouverte vers le ciel, accompagne ce qu'il dit.
        const main = new THREE.Vector3();
        un.saisir('r', { point: main, doigts: [0.25, 0.35, 1], paume: [0.35, 1, -0.2], coude: [-0.6, -1, -0.2], main: 'ouverte' });
        p.action((t) => main.set(1.62, 1.44 + 0.025 * Math.sin(t * 2.1), 0.86 + 0.02 * Math.sin(t * 1.3)));
        // Des voyelles, coupées net : la bouche s'ouvre, tient, se ferme d'un coup.
        const syllabes = ['surprise', 'neutre', 'rire', 'neutre', 'surprise', 'surprise', 'neutre', 'sourire'];
        p.action((t) => un.exprimer(syllabes[Math.floor(t * 4.2) % 8], 0.55));
        p.cadrer({ de: [1.75, 1.3, -0.95], vers: [1.3, 1.36, 1], focale: 46, derive: [0.05, 0.02, 0] });
        await chambre(p, {
          portee: 16,
          paliers: [5, 8, 12],
          sauf: [...colonne(1, 0), ...colonne(0, 0), ...colonne(1, 1), ...colonne(0, 1)],
          sansTiges: [
            [0, 0],
            [1, 0],
            [0, 1],
          ],
        });
      },
    },
  ],
};
