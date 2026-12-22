/** Chapitre 1, p. 8. Il découvre son propre corps, jeune ; et la peur le prend à la gorge. */
import * as THREE from 'three';
import { lisse } from '../../moteur/geo.js';
import { positionRepere } from '../../personnages/contacts.js';
import { battement, BRUME, eclairerVide, suspendre } from '../chambre.js';

const LIN = { bas: { piece: 'calecon', couleur: '#d3d4cc' } };
const NUIT = ['#1c1a2b', '#2a2438', '#3b3048', '#15131f'];

export default {
  titre: 'Un corps tout neuf',
  rangs: [['penche', 'muscles'], ['mains'], ['vieux'], ['ages'], ['cri', 'terreur']],
  plans: [
    {
      id: 'penche',
      nom: 'Il se regarde',
      format: 1.3,
      page: 8,
      alt: 'Il penche la tête en avant et contemple, stupéfait, son torse lisse et sans un poil.',
      async tourner(p) {
        eclairerVide(p, { depuis: [-0.4, 1.8, 1.3], vers: [0.4, 0.05, 0], rayon: 0.9 });
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'pencherLaTete', angle: (t) => 0.12 * Math.sin(t * 0.4), expression: 'surprise' });
        const ventre = new THREE.Vector3();
        p.action(() => a.regarder(axe.localToWorld(ventre.set(0.05, 0.12, 0)), { tete: 0.3 }));
        p.cadrer({ de: [0.05, 0.95, 1.02], vers: [0.54, 0.17, 0.02], focale: 52, repere: axe, haut: [0.8, 1, 0], derive: [0.06, 0.04, 0] });
      },
    },
    {
      id: 'muscles',
      nom: 'Par ses yeux',
      format: 1.3,
      page: 8,
      alt: 'Par ses propres yeux : un ventre plat aux muscles dessinés, un caleçon de lin, des cuisses puissantes, et plus loin ses pieds au-dessus du vide.',
      async tourner(p) {
        eclairerVide(p, { depuis: [-0.2, 1.3, 1.7], vers: [0, 0, 0], rayon: 1.1 });
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 0.1 * Math.sin(t * 0.5) });
        // Il plie un peu les genoux : ses cuisses remontent dans son champ de vision.
        p.action((t) => a.melanger({ suspendu: 0.62 - 0.08 * Math.sin(t * 0.7), ramasse: 0.38 + 0.08 * Math.sin(t * 0.7) }));
        p.cadrer({ de: [0.77, 0.56, 0.03], vers: [0.08, 0.08, 0], focale: 25, repere: axe, haut: [0, 1, 0], derive: [0, 0.03, 0.03], pres: 0.12 });
      },
    },
    {
      id: 'mains',
      nom: 'Ses mains',
      format: 2,
      page: 8,
      alt: 'Ses deux mains levées devant lui : sur la gauche courent encore de grosses veines et des taches ; la droite est jeune et lisse.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.5, 1.2, -1.4], vers: [0, 1.32, 0.55], rayon: 0.6 });
        p.fond(BRUME, [BRUME, 0.8, 2.4]);
        // Ses deux mains levées devant ses yeux : la gauche est encore celle d'avant, la droite est celle d'aujourd'hui.
        const lever = async (cote, o) => {
          const a = await p.acteur('triestin', { geste: 'debout', pos: [0, 0, -0.16], ...o });
          const s = cote === 'l' ? 1 : -1;
          const but = new THREE.Vector3();
          p.action((t) => but.set(0.12 * s, 1.3 + 0.01 * Math.sin(t * 0.8 + s), 0.34));
          a.saisir(cote, { point: but, doigts: [-0.1 * s, 1, 0.12], paume: [0, 0.12, 1], coude: [0.8 * s, -1, 0], ecart: [0, 0, 0] });
          return a;
        };
        await lever('l', { moment: 'ch01-s01', tenue: LIN });
        await lever('r', {});
        p.cadrer({ de: [0, 1.44, -0.06], vers: [0, 1.305, 0.34], focale: 38, pres: 0.1 });
      },
    },
    {
      id: 'vieux',
      nom: 'Celui qu’il n’est plus',
      format: 2,
      page: 8,
      alt: 'Il flotte, jeune et fort. Au-dessous, comme un reflet dans une eau pâle, le corps du vieillard qu’il était, maigre et couvert de cicatrices, se dissout dans la brume.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.4, 1.8, 2.8], vers: [0, -0.1, 0], rayon: 1.6 });
        p.fond(BRUME, [BRUME, 2.5, 4.4]);
        const face = Math.PI / 2;
        await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => face - 0.5 + 0.06 * Math.sin(t * 0.4), pos: [0, 0.36, 0], expression: 'reverie' });
        const { a, axe } = await suspendre(p, 'triestin', {
          moment: 'ch01-s01',
          tenue: LIN,
          geste: 'suspendu',
          angle: (t) => face + 0.42 - 0.06 * Math.sin(t * 0.4),
          pos: [0, -0.4, 0],
          expression: 'douleur',
        });
        a.regarder(null);
        p.action((t) => {
          const u = lisse(0, 1, 0.5 - 0.5 * Math.cos((t / 12) * Math.PI * 2));
          axe.position.set(0, -0.4 - 0.05 * u, -0.9 * u);
        });
        p.cadrer({ de: [0.2, 0.06, 2.5], vers: [0.02, -0.02, 0], focale: 40, derive: [0.2, 0, 0] });
      },
    },
    {
      id: 'ages',
      nom: 'Sans âge',
      format: 2.6,
      page: 8,
      alt: 'Quatre visages endormis côte à côte, jeunes, sans cheveux ni sourcils ; on ne saurait dire leur âge.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.9, 2, 1.4], vers: [0.7, 0, 0], rayon: 1.3 });
        const visages = ['dormeuse-pale', 'dormeur-noir', 'asiatique', 'toscan'];
        for (const [i, qui] of visages.entries()) {
          const { a } = await suspendre(p, qui, { pos: [i % 2 ? -0.03 : 0.03, i % 2 ? -0.05 : 0, (1.5 - i) * 0.42], angle: (t) => 0.1 * Math.sin(t * 0.35 + i * 1.7) });
          a.regarder(null);
        }
        p.cadrer({ de: [0.6, 1.95, 0], vers: [0.71, 0, 0], focale: 72, haut: [1, 0, 0], derive: [0, 0, 0.1] });
      },
    },
    {
      id: 'cri',
      nom: 'Le cri étouffé',
      format: 0.95,
      page: 8,
      alt: 'Son visage, bouche ouverte sur un cri qui ne sort pas ; des traînées noires s’enroulent autour de sa gorge et la serrent.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.9, 1.4, 1.1], vers: [0.7, 0.05, 0], rayon: 0.5, ombre: '#5c6488' });
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 0.05 * Math.sin(t * 0.7), expression: 'cri' });
        a.regarder(null);
        // Ses deux mains à sa gorge ; derrière lui, la peur en traits sombres qui se referment.
        const gorge = new THREE.Vector3();
        p.action(() => gorge.copy(positionRepere(a, 'menton')).lerp(positionRepere(a, 'nuque'), 0.45));
        a.saisir('r', { point: gorge, doigts: [0.75, 0.45, -0.1], paume: [0.35, 0.1, -1], coude: [-1, -0.6, 0.4], ecart: [-0.045, -0.03, 0.055] });
        a.saisir('l', { point: gorge, doigts: [-0.75, 0.3, -0.1], paume: [-0.35, 0.1, -1], coude: [1, -0.6, 0.4], ecart: [0.045, -0.055, 0.06] });
        const peur = battement(p, a, 'front', { interieur: 0.2, exterieur: 0.95, nombre: 75, largeur: 0.03, couleurs: NUIT, rythme: 0, recul: 0.3 });
        p.action((t) => {
          const serre = 0.5 + 0.5 * Math.sin(t * 1.4);
          a.exprimer('cri', 0.72 + 0.25 * serre);
          peur.scale.setScalar(1 - 0.14 * serre);
        });
        p.cadrer({ de: [0.5, 1.05, 0.38], vers: [0.7, 0.07, 0.01], focale: 56, repere: axe, haut: [1, 0, 0], derive: [0, 0.03, 0.05] });
      },
    },
    {
      id: 'terreur',
      nom: 'La terreur',
      format: 1.6,
      page: 8,
      alt: 'Tout petit au bas de l’image, il lève les bras ; une masse noire faite de longs traits fond sur lui.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.4, 1.2, 2.4], vers: [0, -0.4, 0], rayon: 1.8, couleurs: ['#3c4058', '#565b76', '#7c839b', '#2b2d42', '#a3aabb'], brume: '#4a4e68' });
        const { a } = await suspendre(p, 'triestin', { angle: (t) => 0.5 + 0.2 * Math.sin(t * 0.8), pos: [0, -0.62, 0], expression: 'cri' });
        p.action((t) => a.enchainer(t, ['battreDesBras', 'chute', 'battreDesBras2'], 1.1));
        a.regarder([0.6, 3, 0.4]);
        // Trois gerbes noires qui plongent vers le même point : lui.
        for (const [x, z, r, i] of [
          [-1.05, -0.5, -0.5, 0],
          [0.15, -0.9, 0.05, 1],
          [1.2, -0.5, 0.55, 2],
        ])
          p.poser('vitesse', { pos: [x, 1.75, z], rot: [0, 0, r], rayon: 0.75, vide: 0.02, hauteur: 3.4, nombre: 60, vitesse: -2.8 - 0.5 * i, trait: 0.085, couleurs: NUIT });
        p.cadrer({ de: [0.45, -0.95, 3.1], vers: [0.05, 0.22, 0], focale: 30, derive: [0.2, 0, 0] });
      },
    },
  ],
};
