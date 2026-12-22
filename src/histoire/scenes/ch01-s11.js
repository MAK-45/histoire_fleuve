/** Chapitre 1, p. 9. Il nage dans l'air vers la tige, contre une force qui grandit, et la touche du bout des doigts. */
import { hasard } from '../../moteur/mouvement.js';
import { lisse } from '../../moteur/geo.js';
import { BRUME, chambre, eclairerVide, suspendre, tendreVers, TIGE } from '../chambre.js';

const FORCE = ['#ffffff', '#e8f2f6', '#cfe0ea'];
const SIROP = ['#e0a552', '#c8842f', '#f0c987', '#b06f28'];
const CRAWL = ['crawl1', 'crawl2', 'crawl3', 'crawl4'];
const TREMPE = { 'marques.sueur': 1 };
const autour = [
  [0, 0, 0],
  [0, 0, 1],
  [0, 1, 1],
  [0, 1, 0],
];
/** Un effort qui tremble : quelques dixièmes de millimètre, jamais deux fois les mêmes. */
const tremble = (t) => 0.0012 * Math.sin(t * 23) + 0.0008 * Math.sin(t * 37 + 1);

export default {
  titre: 'Le crawl',
  rangs: [['crawl'], ['resistance', 'renoncer'], ['sueur', 'sirop'], ['touche']],
  plans: [
    {
      id: 'crawl',
      nom: 'Nager dans l’air',
      format: 2.3,
      page: 9,
      alt: 'À plat ventre dans le vide, il nage le crawl au ralenti vers la tige rouge, un bras en avant, l’autre qui tire, le visage crispé.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.3, 2.4, 2], vers: [0.1, 0, 0], rayon: 1.5 });
        p.fond(BRUME, [BRUME, 3.2, 15]);
        const { a, axe } = await suspendre(p, 'triestin', {
          geste: 'crawl1',
          angle: (t) => Math.PI + 0.35 + 0.14 * Math.sin(t * 1.4),
          expression: 'effort',
          etat: { 'marques.sueur': 0.35 },
        });
        p.action((t) => {
          a.enchainer(t, CRAWL, 1.1);
          // Chaque traction l'avance un peu ; il glisse presque autant en arrière.
          axe.position.x = -0.42 + 0.05 * Math.sin((t / 1.1) * Math.PI);
          a.regarder([4, 0.6, 0.3], { tete: 0.7 });
        });
        p.poser('tige', { pos: [TIGE[0], -2.1, 0], longueur: 4.2 });
        p.cadrer({ de: [0.5, 0.75, 3], vers: [0.06, 0.02, 0], focale: 37, derive: [0.3, 0.06, 0], periode: 18 });
        await chambre(p, { portee: 15, paliers: [4, 7, 10], sauf: [...autour, [-1, 0, 1], [1, 0, 1]], tiges: false });
      },
    },
    {
      id: 'resistance',
      nom: 'Plus il approche',
      format: 1.4,
      page: 9,
      alt: 'Vu de derrière la tige, il avance vers nous, la main tendue ; des lignes blanches se resserrent entre ses doigts et le métal.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.3, 1.9, 1.3], vers: [0.8, 0, 0], rayon: 0.9 });
        p.fond(BRUME, [BRUME, 2.6, 13]);
        p.poser('tige', { pos: [TIGE[0], -1.05, 0], fine: true });
        p.poser('tige', { pos: [TIGE[0], 1.05, 0] });
        p.poser('tige', { pos: [TIGE[0], -3.15, 0] });
        p.poser('champ', { pos: TIGE, rayon: 0.4, longueur: 1.1, nombre: 20, trait: 0.0075, vitesse: 0.55, couleurs: FORCE });
        const { a } = await tendreVers(p, 'triestin', {
          cote: 'l',
          ecart: (t) => 0.24 - 0.09 * lisse(0.3, 2.6, t % 5) + 0.09 * lisse(3.4, 5, t % 5) + tremble(t),
          angle: () => Math.PI - 0.5,
          expression: 'effort',
          etat: { 'marques.sueur': 0.5 },
        });
        p.action(() => a.regarder([1.1, 0.02, 0.05], { tete: 0.5 }));
        p.cadrer({ de: [2.15, 0.42, 0.72], vers: [0.78, 0.02, 0.02], focale: 40, derive: [0, 0.06, 0.12] });
        await chambre(p, { portee: 14, paliers: [4, 7, 10], sauf: [...autour, [1, 0, 0], [1, 1, 0]], tiges: false });
      },
    },
    {
      id: 'renoncer',
      nom: 'Ne pas s’arrêter',
      format: 1.15,
      page: 9,
      alt: 'Gros plan sur son visage couvert de sueur : lèvres serrées, sourcils froncés, il garde les yeux braqués droit devant lui, vers la tige.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.4, 1.5, 0.9], vers: [0.72, 0, 0], rayon: 0.5 });
        p.fond(BRUME, [BRUME, 2, 11]);
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'crawl1', angle: (t) => Math.PI + 0.1 * Math.sin(t * 1.4), expression: 'determination', etat: TREMPE });
        p.action((t) => {
          // Bras gauche tendu, il force ; le droit reste en arrière et dégage le visage.
          const v = 0.5 - 0.5 * Math.cos(t * 1.1);
          a.melanger({ crawl1: 1 - 0.45 * v, crawl2: 0.45 * v });
          axe.position.x = 0.01 * Math.sin(t * 2.1) + tremble(t);
          a.regarder([1.62, 0.14, 0.3], { tete: 0.85 });
        });
        p.cadrer({ de: [1.6, 0.12, 0.42], vers: [0.72, 0.03, 0.01], focale: 62, derive: [0, 0.04, 0.05] });
        await chambre(p, { portee: 12, paliers: [4, 7, 9], sauf: [...autour, [1, 0, 0]], tiges: false });
      },
    },
    {
      id: 'sueur',
      nom: 'La sueur',
      format: 1,
      page: 9,
      alt: 'Gros plan de son visage et de sa poitrine : la peau est couverte de gouttes ; la bouche ouverte cherche l’air.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.1, 1.5, 0.8], vers: [0.72, 0, 0.05], rayon: 0.4 });
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: () => 0.1, etat: TREMPE });
        p.action((t) => {
          // Le souffle est court : la poitrine se soulève vite.
          const s = 0.5 + 0.5 * Math.sin(t * 5.2);
          a.exprimer({
            'bouche.ouverte': 0.16 + 0.2 * s,
            'sourcilG.interne': 0.6,
            'sourcilD.interne': 0.6,
            'nez.leveG': 0.3,
            'nez.leveD': 0.3,
            'oeilG.plisse': 0.4,
            'oeilD.plisse': 0.4,
          });
          axe.position.y = 0.004 * s;
        });
        p.cadrer({ de: [0.56, 0.9, 0.46], vers: [0.715, 0.05, 0.025], focale: 54, repere: axe, haut: [1, 0.2, -0.1], derive: [0.03, 0.02, 0] });
      },
    },
    {
      id: 'sirop',
      nom: 'Dans le sirop',
      format: 1.9,
      page: 9,
      alt: 'L’air s’est épaissi en un sirop couleur d’ambre : bras et jambes y tracent des filets lents, et la tige reste à la même distance.',
      async tourner(p) {
        const bain = eclairerVide(p, {
          depuis: [1.4, 2.4, 1.8],
          couleurs: ['#9a6126', '#b87b35', '#c98f45', '#8a5320', '#d8a55c'],
          brume: '#a86d2c',
          lumiere: '#ffe2ac',
          ombre: '#7a4a2a',
          penombre: 0.5,
        });
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'crawl1', angle: (t) => Math.PI + 0.4 + 0.1 * Math.sin(t * 0.7), expression: 'effort', etat: TREMPE });
        p.action((t) => {
          a.enchainer(t, CRAWL, 2.6);
          axe.position.x = -0.34 + 0.012 * Math.sin(t * 1.2);
          a.regarder([4, 0.6, 0.3], { tete: 0.7 });
          bain.rotation.x = 0.03 * t;
        });
        // Les filets s'étirent dans le sens de la nage et reviennent, sans le laisser passer.
        [0.42, 0.62, 0.86].forEach((r, i) => {
          const g = p.poser('sillage', { rayon: r, longueur: 2.5, nombre: 17 + 6 * i, trait: 0.011 + 0.005 * i, tour: 1.7 - 0.2 * i, couleurs: SIROP });
          p.action((t) => {
            g.position.x = -0.1 - 0.05 * i + 0.05 * Math.sin(t * 0.6 + i);
            g.rotation.x = i * 1.7 + hasard(i, 3) + 0.12 * Math.sin(t * 0.4 + i * 2);
          });
        });
        p.poser('tige', { pos: [TIGE[0], -2.1, 0], longueur: 4.2, couleur: '#c22a1c' });
        p.cadrer({ de: [-0.35, 1.25, 2.65], vers: [0.1, 0, 0], focale: 40, derive: [0.25, 0.05, 0] });
      },
    },
    {
      id: 'touche',
      nom: 'Du bout des doigts',
      format: 2.3,
      page: 9,
      alt: 'Très gros plan : le bout des doigts de sa main gauche se pose enfin sur la tige rouge ; une lueur chaude s’étend autour du contact.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.6, 1.5, 1.2], vers: [1.02, 0, 0], rayon: 0.4 });
        p.fond(BRUME, [BRUME, 1.6, 9]);
        p.poser('tige', { pos: [TIGE[0], -1.05, 0], fine: true });
        const D = 8;
        const contact = (t) => lisse(2.6, 3.2, t % D) * (1 - lisse(7.4, D, t % D));
        await tendreVers(p, 'triestin', {
          cote: 'l',
          ecart: (t) => 0.05 * (1 - contact(t)) + tremble(t) * (1 - contact(t)),
          angle: () => Math.PI - 0.35,
          expression: 'effort',
          etat: TREMPE,
        });
        const lueur = p.poser('eclat', { interieur: 0.022, exterieur: 0.12, nombre: 46, largeur: 0.0042, couleurs: ['#ffd27a', '#ff9d4a', '#fff0c4'], rythme: 40 });
        p.action(
          (t) => {
            lueur.quaternion.copy(p.camera.quaternion);
            lueur.position.set(TIGE[0] - 0.02, 0, 0);
            lueur.scale.setScalar(Math.max(0.001, contact(t)));
          },
          { apres: true },
        );
        p.cadrer({ de: [0.9, 0.24, 0.62], vers: [1.005, 0, 0], focale: 58, derive: [0.05, 0.02, 0] });
        await chambre(p, { portee: 9, paliers: [3, 5, 7], sauf: [...autour, [0, -1, 0], [1, 0, 0]], tiges: false });
      },
    },
  ],
};
