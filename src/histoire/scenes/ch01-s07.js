/** Chapitre 1, p. 8. Ses voisins un par un, les corps inachevés, et la question : où est-il ? */
import * as THREE from 'three';
import { battement, BRUME, chambre, eclairerVide, MAILLE, PLACES, suspendre, TOUR } from '../chambre.js';

const [MX, MY, MZ] = MAILLE;
const lieu = (qui) => PLACES[qui].map((n, i) => n * MAILLE[i]);
const brouillard = (p, pres, loin) => p.fond(BRUME, [BRUME, pres, loin]);

/** Le squelette tourne avec les autres, tout au fond. */
const SQUELETTE = [-1, -1, 6];

export default {
  titre: 'Les voisins',
  rangs: [['toscan', 'asiatique'], ['nordique'], ['rotations'], ['avantbras', 'sansvisage'], ['squelette', 'bondit'], ['mortuaire'], ['ou', 'trieste']],
  plans: [
    {
      id: 'toscan',
      nom: 'D’un côté',
      format: 1.25,
      page: 8,
      alt: 'Un homme au teint mat dort, couché dans l’air ; son profil busqué se découpe sur la brume.',
      async tourner(p) {
        const [x, y, z] = lieu('toscan');
        eclairerVide(p, { depuis: [0.7, 1.5, -1.3], vers: [x + 0.7, y, z], rayon: 0.6 });
        brouillard(p, 2, 13);
        p.cadrer({ de: [x + 0.86, y + 0.2, z - 1.15], vers: [x + 0.72, y + 0.03, z], focale: 52, derive: [0.08, 0.03, 0] });
        await suspendre(p, 'toscan', { angle: (t) => 0.06 * Math.sin(t * 0.4) });
        await chambre(p, {
          portee: 14,
          paliers: [4, 7, 10],
          sauf: [
            [0, 0, 1],
            [0, 0, 0],
            [1, 0, 1],
            [0, 1, 1],
          ],
          tiges: false,
        });
        for (const k of [1, 2]) for (let j = -1; j < 2; j++) p.poser('tige', { pos: [MX / 2, j * 4.2 - 2.1, k * MZ], longueur: 4.2 });
      },
    },
    {
      id: 'asiatique',
      nom: 'De l’autre',
      format: 1.25,
      page: 8,
      alt: 'De l’autre côté, une femme asiatique, le visage paisible, vêtue de lin clair ; une tige rouge monte derrière sa tête.',
      async tourner(p) {
        const [x, y, z] = lieu('asiatique');
        eclairerVide(p, { depuis: [0.3, 1.8, 1.3], vers: [x + 0.6, y, z], rayon: 0.7 });
        brouillard(p, 2, 13);
        p.cadrer({ de: [x + 0.12, y + 0.72, z + 1.02], vers: [x + 0.7, y + 0.02, z], focale: 48, derive: [0.08, 0.05, 0] });
        await suspendre(p, 'asiatique', { angle: (t) => 0.3 + 0.12 * Math.sin(t * 0.4) });
        await chambre(p, {
          portee: 14,
          paliers: [4, 7, 10],
          sauf: [
            [0, 0, -1],
            [0, 0, 0],
            [0, 1, 0],
            [0, 1, -1],
            [-1, 0, 0],
          ],
          tiges: false,
        });
        for (const k of [-1, -2, -3]) for (let j = -1; j < 2; j++) p.poser('tige', { pos: [MX / 2, j * 4.2 - 2.1, k * MZ], longueur: 4.2 });
      },
    },
    {
      id: 'nordique',
      nom: 'Plus loin, un géant',
      format: 2.4,
      page: 8,
      alt: 'Vu d’en bas et de tout près, un colosse au teint clair flotte entre deux tiges ; les dormeurs du rang suivant paraissent tout petits derrière lui.',
      async tourner(p) {
        const [x, y, z] = lieu('nordique');
        eclairerVide(p, { depuis: [0.6, 0.5, 2.6], vers: [x, y, z], rayon: 1.5 });
        brouillard(p, 3.4, 15);
        p.cadrer({ de: [x + 1.5, y - 0.62, z + 1.12], vers: [x + 0.16, y + 0.1, z], focale: 38, derive: [0.1, 0.05, 0.1] });
        await suspendre(p, 'nordique', { angle: (t) => 0.62 + 0.08 * Math.sin(t * 0.35) });
        await chambre(p, {
          portee: 16,
          paliers: [4.6, 8, 12],
          sauf: [
            [0, 0, -1],
            [0, 0, -2],
            [1, 0, -1],
            [1, 0, -2],
            [1, -1, -1],
            [1, -1, -2],
            [0, -1, -1],
          ],
          tiges: false,
        });
        for (const i of [-1, 1])
          for (const k of i > 0 ? [-3, -4] : [-2, -3, -4]) for (let j = -1; j < 2; j++) p.poser('tige', { pos: [(i * MX) / 2, j * 4.2 - 2.1, k * MZ], longueur: 4.2 });
      },
    },
    {
      id: 'rotations',
      nom: 'Trois tours',
      format: 2.4,
      cadence: 60,
      page: 8,
      alt: 'Par ses yeux, l’image bascule sans fin : les dormeurs défilent debout, tête en haut, et les tiges rouges passent à l’horizontale.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, 0, 0], rayon: 4, depuis: [2, 5, 3] });
        brouillard(p, 6, 26);
        const axe = new THREE.Group();
        p.scene.add(axe);
        // Le géant passe dans son champ de vision à chaque tour.
        p.action((t) => (axe.rotation.x = -Math.PI / 2 - 0.45 + (t / TOUR) * Math.PI * 2));
        p.cadrer({ de: [0.8, 0.12, 0], vers: [0.62, 1, 0], focale: 27, repere: axe, haut: [1, 0, 0] });
        await chambre(p, { portee: 28, paliers: [5.5, 11, 17] });
      },
    },
    {
      id: 'avantbras',
      nom: 'L’avant-bras',
      format: 1.6,
      page: 8,
      alt: 'L’avant-bras droit du géant est rouge vif à partir du coude, fait de longs faisceaux luisants, comme si la peau manquait.',
      async tourner(p) {
        const [x, y, z] = lieu('nordique');
        eclairerVide(p, { depuis: [-0.3, 1.5, 1.5], vers: [x + 0.15, y, z], rayon: 0.7 });
        brouillard(p, 2.2, 13);
        p.cadrer({ de: [x + 0.02, y + 0.42, z + 1.05], vers: [x + 0.14, y, z + 0.2], focale: 52, derive: [0.08, 0.02, 0] });
        await suspendre(p, 'nordique', { angle: (t) => Math.PI - 0.25 + 0.12 * Math.sin(t * 0.4) });
        await chambre(p, {
          portee: 14,
          paliers: [4, 7, 10],
          sauf: [
            [0, 0, -2],
            [0, 0, -1],
            [0, 1, -1],
            [0, 1, -2],
          ],
          tiges: false,
        });
      },
    },
    {
      id: 'sansvisage',
      nom: 'Sans visage',
      format: 1.25,
      page: 8,
      alt: 'À plusieurs rangs de là, entre deux tiges, un corps d’homme dont le visage n’a ni peau ni muscles.',
      async tourner(p) {
        const [x, y, z] = lieu('sans-visage');
        eclairerVide(p, { depuis: [0.2, 1.4, -2], vers: [x + 0.6, y, z], rayon: 0.9 });
        brouillard(p, 3, 13);
        p.cadrer({ de: [x - 0.35, y + 0.42, z - 2.5], vers: [x + 0.5, y, z], focale: 58, derive: [0.2, 0, 0] });
        await suspendre(p, 'sans-visage', { angle: (t) => -0.95 + 0.25 * Math.sin(t * 0.35) });
        await chambre(p, {
          portee: 15,
          paliers: [4, 7, 10],
          sauf: [
            [1, 1, 4],
            [1, 1, 3],
            [0, 1, 3],
            [1, 2, 3],
            [0, 2, 3],
          ],
          tiges: false,
        });
        for (const [i, k] of [
          [0, 3],
          [0, 4],
          [1, 4],
          [1, 5],
          [0, 5],
        ])
          for (let j = -1; j < 3; j++) p.poser('tige', { pos: [(i + 0.5) * MX, j * 4.2 - 2.1, k * MZ], longueur: 4.2 });
      },
    },
    {
      id: 'squelette',
      nom: 'Au fond, un squelette',
      format: 1.8,
      page: 8,
      alt: 'Loin derrière les rangées, à demi noyé dans la brume, un squelette flotte comme les autres ; un fouillis d’organes remplit sa cage thoracique.',
      async tourner(p) {
        const [x, y, z] = SQUELETTE.map((n, i) => n * MAILLE[i]);
        eclairerVide(p, { depuis: [0.4, 1.8, -2.2], vers: [x, y, z], rayon: 1.3 });
        brouillard(p, 2.4, 9);
        p.cadrer({ de: [x + 0.9, y + 1.1, z - 4], vers: [x + 0.06, y, z], focale: 62, derive: [0.25, 0, 0] });
        const axe = new THREE.Group();
        axe.position.set(x, y, z);
        p.scene.add(axe);
        p.poser('squelette', { dans: axe });
        p.action((t) => (axe.rotation.x = -0.75 + 0.25 * Math.sin(t * 0.3)));
        await chambre(p, { portee: 13, paliers: [4, 7, 9.5], sauf: [SQUELETTE, [-1, -1, 5], [-1, 0, 5], [0, 0, 5], [-1, 0, 4], [0, -1, 5]] });
      },
    },
    {
      id: 'bondit',
      nom: 'Son cœur bondit',
      format: 1.05,
      page: 8,
      alt: 'Vu d’en dessous, il jette des regards de tous côtés ; à sa poitrine, des traits rouges éclatent au rythme d’un cœur affolé.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.7, -1.2, 1.6], vers: [0.5, 0, 0], rayon: 0.9 });
        brouillard(p, 2.5, 12);
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: () => 0.5, expression: 'peur' });
        // Son regard saute d'un corps à l'autre.
        const points = [
          [3, 2, 2],
          [-1, 2.5, 3],
          [3.5, -1, 2.5],
          [1, 3, -1.5],
        ].map((v) => new THREE.Vector3(...v));
        p.action((t) => a.regarder(points[Math.floor(t / 0.9) % 4], { tete: 0.5 }));
        battement(p, a, 'sternum', {
          interieur: 0.05,
          exterieur: 0.26,
          nombre: 54,
          largeur: 0.01,
          couleurs: ['#d6323a', '#ee7a6a', '#a81f30', '#ffd9c8'],
          rythme: 128,
          recul: -0.24,
        });
        p.cadrer({ de: [0.12, 0.42, 1.25], vers: [0.55, 0.08, 0.03], focale: 46, repere: axe, haut: [0.5, 1, -0.4], derive: [0.05, 0, 0] });
        await chambre(p, {
          portee: 13,
          paliers: [4, 7, 9.5],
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
    {
      id: 'mortuaire',
      nom: 'La chambre colossale',
      format: 2.4,
      page: 8,
      alt: 'Une nef sans fin : des étages de dormeurs s’alignent de part et d’autre, et des lignes de force blanches rayonnent des tiges rouges.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, 0, 0], rayon: 6, depuis: [1.5, 6, 5] });
        brouillard(p, 7, 46);
        p.cadrer({ de: [0, MY / 2, 9.4], vers: [0, MY / 2 - 0.05, 0], focale: 25, derive: [0, 0, -1.2], periode: 26 });
        await chambre(p, {
          portee: 44,
          paliers: [5, 11, 20],
          sauf: [
            [0, 0, 3],
            [0, 1, 3],
            [0, 0, 4],
            [0, 1, 4],
          ],
        });
        await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 1.2 + 0.2 * Math.sin(t * 0.4), expression: 'surprise' });
        for (const i of [-3, -1, 1, 3])
          for (const k of [1, 2, 3]) p.poser('champ', { pos: [(i * MX) / 2, MY / 2 + (k % 2) * 0.6, k * MZ], rayon: 0.5, longueur: 2.4, nombre: 8, trait: 0.011, vitesse: 0.22 });
      },
    },
    {
      id: 'ou',
      nom: 'Où ?',
      format: 0.9,
      page: 8,
      alt: 'Vu de très haut, il n’est plus qu’un point aux bras écartés dans un quadrillage régulier de corps et de tiges.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, 0, 0], rayon: 5, depuis: [2, 6, 2.5] });
        brouillard(p, 12, 30);
        p.cadrer({ de: [0.15, 12, 0.25], vers: [0, 0, 0], focale: 40, haut: [0.18, 0, -1], derive: [0.4, 0, 0.3], periode: 24 });
        const dessus = [-3, -2, -1, 0, 1, 2, 3].flatMap((i) => [1, 2, 3, 4, 5, 6].flatMap((j) => [-3, -2, -1, 0, 1, 2, 3].map((k) => [i, j, k])));
        await chambre(p, { portee: 31, paliers: [5, 14, 20], sauf: [[0, 0, 0], ...dessus] });
        await suspendre(p, 'triestin', { geste: 'battreDesBras', angle: (t) => 0.2 * Math.sin(t * 0.5), expression: 'surprise' });
      },
    },
    {
      id: 'trieste',
      nom: 'Trieste, 1890',
      format: 1.75,
      page: 8,
      alt: 'Un port au soleil : des voiliers à quai, des façades ocre, une église à coupole, un drapeau noir et jaune ; un vieil homme en costume sombre et chapeau regarde la mer, de dos.',
      async tourner(p) {
        p.ambiance({ lumiere: '#ffe6b4', ombre: '#6f7cab', penombre: 0.44 });
        p.fond({ haut: '#8db6d3', bas: '#f2e4c2' }, ['#e3dfcb', 35, 118]);
        p.lumiere({ depuis: [16, 24, 18], vers: [-1, 0, -8], rayon: 20, carte: 2048 });
        // Un canal qui entre dans la ville, ses deux quais, et l'église au bout.
        const [G, D] = [-14.5, -1.4];
        p.poser('eau', { pos: [(G + D) / 2, -1.25, -30], largeur: D - G + 1, profondeur: 86, brosse: 6, couleurs: ['#3f7a7c', '#4f8f8b', '#35676f', '#75a89b', '#2c5560'] });
        p.poser('quai', { pos: [D, 0, -1], rot: -Math.PI / 2, largeur: 18, profondeur: 7, hauteur: 1.5, bittes: 4 });
        p.poser('quai', { pos: [D, 0, -30], rot: -Math.PI / 2, largeur: 40, profondeur: 7, hauteur: 1.5, bittes: 6, brosse: 2.6 });
        p.poser('quai', { pos: [G, 0, -30], rot: Math.PI / 2, largeur: 70, profondeur: 6, hauteur: 1.5, bittes: 9, brosse: 2.6 });
        const facades = [
          { largeur: 9, etages: 4, mur: '#d8b27c', volets: '#4f6f5e' },
          { largeur: 10, etages: 5, mur: '#cfa58d', volets: '#5a5f78' },
          { largeur: 8, etages: 4, mur: '#e0cfa6', volets: '#77543f' },
        ];
        let z = -12;
        for (const i of [1, 0]) {
          const f = facades[i];
          p.poser('immeuble', { pos: [D + 7, 0, z - f.largeur / 2], rot: -Math.PI / 2, ...f });
          z -= f.largeur + 0.1;
        }
        z = -5;
        for (const i of [2, 1, 0, 1, 2]) {
          const f = facades[i];
          p.poser('immeuble', { pos: [G - 6, 0, z - f.largeur / 2], rot: Math.PI / 2, ...f });
          z -= f.largeur + 0.1;
        }
        p.poser('eglise', { pos: [(G + D) / 2, 0, -72] });
        p.poser('voilier', { pos: [-4.4, -1.25, -17], rot: 0.04 });
        p.poser('voilier', { pos: [-11.6, -1.25, -30], rot: Math.PI, coque: '#5a2f2a' });
        p.poser('drapeau', { pos: [D + 0.9, 0, -9.5], rot: 0.5, hampe: 5.2, largeur: 2.4, hauteur: 1.6 });
        const lui = await p.acteur('triestin', { moment: 'ch01-s01', tenue: 'ville', geste: 'mainsDos', pos: [0.7, 0, 0.6], rot: Math.PI + 0.42 });
        lui.regarder(null);
        p.cadrer({ de: [2.5, 2.05, 6.4], vers: [-1.9, 2.35, -8], focale: 30, derive: [0.35, 0.08, 0], periode: 22 });
      },
    },
  ],
};
