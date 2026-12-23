/** Chapitre 1, p. 9. Le contact rompt le charme : il tombe, s'agrippe à la tige et freine sa chute. */
import { lisse } from '../../moteur/geo.js';
import { battement, BRUME, chambre, dresser, dresserTiges, eclairerVide, empoigner, FORCE, suspendre, TIGE } from '../chambre.js';

const FEU = ['#ff8a3a', '#ffd27a', '#e2432c', '#fff0c4'];
const TREMPE = { 'marques.sueur': 0.7 };
const autour = [
  [0, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [1, 0, 0],
  [1, 1, 0],
  [1, -1, 0],
];
/** Colonnes laissées vides pendant la chute : la sienne. */
const COLONNES = [[0, 0, 0]];

/** La caméra tombe avec lui : les dormeurs et les tiges montent. descente(t) : mètres parcourus. */
async function chute(p, descente, { portee = 20, sauf = COLONNES, sansTiges = [], ...o } = {}) {
  await chambre(p, {
    portee,
    paliers: [4, 8, 13],
    ...o,
    chute: (i, k, t) => (sauf.some(([a, , c]) => a === i && c === k) ? 0 : -descente(t)),
    sauf: sauf.flatMap(([i, , k]) => Array.from({ length: 21 }, (_, j) => [i, j - 10, k])),
    tiges: false,
  });
  dresserTiges(p, { portee, sauf: sansTiges, defile: descente });
}
/** Corps ballotté par l'air. */
const ballotter = (axe, t, f = 1) => axe.rotation.set(0.05 * f * Math.sin(t * 2.3), 0.09 * f * Math.sin(t * 1.7 + 1), 0.06 * f * Math.sin(t * 2.9 + 2));

export default {
  titre: 'La chute',
  rangs: [
    ['tombe', 'eclate'],
    ['agrippe', 'hanche'],
    ['paume', 'freine'],
  ],
  plans: [
    {
      id: 'tombe',
      nom: 'Le bas',
      format: 0.72,
      cadence: 60,
      page: 9,
      alt: 'Vu d’en haut, il tombe, bras et jambes écartés, dans le puits sans fond que forment les tiges rouges ; les rangées de dormeurs remontent autour de lui.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.4, 4, 1.6], vers: [0.5, 0, 0], rayon: 1.5 });
        p.fond(BRUME, [BRUME, 5, 30]);
        const { a, axe } = await dresser(p, 'triestin', { pos: [0.35, 0, 0], rot: 0.9, geste: 'chute', expression: 'cri', etat: TREMPE });
        p.action((t) => {
          ballotter(axe, t);
          a.regarder([0.6, -6, 1], { tete: 0.4 });
        });
        p.cadrer({ de: [0.75, 2.75, 1.25], vers: [0.32, -1.1, -0.12], focale: 29, haut: [0.3, 0, -1], derive: [0.15, 0, 0.1] });
        p.poser('vitesse', { rayon: 2.4, vide: 0.9, hauteur: 7, nombre: 70, vitesse: 7, trait: 0.011, pos: [0.35, -3.5, 0] });
        await chute(p, (t) => 5 * t, { portee: 26 });
      },
    },
    {
      id: 'eclate',
      nom: 'Le cocon éclate',
      format: 1.7,
      cadence: 60,
      page: 9,
      alt: 'Le cocon de filets clairs se brise en morceaux qui s’envolent sans bruit ; son corps bascule, les pieds vers le bas.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.3, 2, 2.4], vers: [0.1, -0.1, 0], rayon: 1.7 });
        p.fond(BRUME, [BRUME, 3.4, 16]);
        const D = 7;
        const { a, axe } = await suspendre(p, 'triestin', { geste: 'tendreLaMainGauche', angle: () => Math.PI - 0.5, expression: 'effort', etat: TREMPE });
        p.action((t) => {
          const v = lisse(1.6, 3.4, t % D) * (1 - lisse(6.3, D, t % D));
          a.melanger({ tendreLaMainGauche: 1 - v, chute: v });
          a.exprimer(v > 0.15 ? 'peur' : 'effort');
          a.regarder([1.4 - 0.6 * v, -2 * v, 1.4 * v], { tete: 0.5 });
          // Les pieds partent les premiers.
          axe.rotation.z = -0.95 * v;
          axe.position.set(-0.32 + 0.3 * v, -0.2 * v, 0);
        });
        p.poser('champ', { forme: 'cocon', rayon: 0.68, longueur: 2.7, nombre: 24, trait: 0.0105, couleurs: FORCE, rupture: 1.6, periode: D });
        p.poser('tige', { pos: [TIGE[0], -2.1, 0], longueur: 4.2 });
        p.cadrer({ de: [0.7, 0.6, 3.6], vers: [0.08, -0.1, 0], focale: 38, derive: [0.25, 0.05, 0] });
        await chambre(p, { portee: 16, paliers: [4, 8, 11], sauf: [...autour, [0, 0, 1], [0, 1, 1], [1, 0, 1]], tiges: false });
      },
    },
    {
      id: 'agrippe',
      nom: 'Une main',
      format: 1.15,
      cadence: 60,
      page: 9,
      alt: 'En pleine chute, sa main gauche se referme sur la tige rouge ; le bras se tend, le visage se crispe.',
      async tourner(p) {
        eclairerVide(p, { depuis: [-0.4, 1.8, 2], vers: [0.85, 0.7, 0], rayon: 1 });
        p.fond(BRUME, [BRUME, 2.6, 14]);
        const { a, axe } = await dresser(p, 'triestin', { pos: [0.73, 0, 0.12], geste: 'chuteUneMain', expression: 'effort', etat: TREMPE });
        p.action((t) => {
          ballotter(axe, t, 0.7);
          a.regarder([1.1, 1.4, 0], { tete: 0.7 });
        });
        empoigner(p, a, 'l', { y: (t) => 0.95 + 0.008 * Math.sin(t * 9) });
        p.cadrer({ de: [0.05, 0.92, -1.75], vers: [0.84, 0.72, 0.02], focale: 40, derive: [0.08, 0.04, 0] });
        await chute(p, (t) => 4.2 * t, { portee: 15 });
        p.poser('vitesse', { rayon: 1.6, vide: 0.75, hauteur: 4.5, nombre: 46, vitesse: 6, trait: 0.009, pos: [0.8, -1.6, 0] });
      },
    },
    {
      id: 'hanche',
      nom: 'La hanche',
      format: 1.3,
      cadence: 60,
      page: 9,
      alt: 'De face, suspendu par la main gauche, il est jeté contre la tige : sa hanche la heurte, des traits rouges éclatent au point du choc, son visage se tord de douleur.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.2, 1.6, 2.2], vers: [0.95, 0.35, 0], rayon: 1.2 });
        p.fond(BRUME, [BRUME, 2.8, 14]);
        const D = 3.2;
        const { a, axe } = await dresser(p, 'triestin', { pos: [0.9, 0, 0], rot: 0, geste: 'chuteUneMain', expression: 'douleur', etat: TREMPE });
        const choc = (t) => lisse(0.35, 0.6, t % D) * (1 - lisse(1.6, D, t % D));
        p.action((t) => {
          // Il balance au bout de son bras, et le bassin vient frapper la tige.
          const v = choc(t);
          axe.position.set(0.72 + 0.23 * v, 0, -0.1);
          axe.rotation.set(0.05 * Math.sin(t * 2), 0.3 + 0.08 * Math.sin(t * 1.3), -0.02 + 0.27 * v);
          a.exprimer('douleur', 0.35 + 0.65 * v);
        });
        empoigner(p, a, 'l', { y: 0.72 });
        const coup = battement(p, a, 'hancheG', {
          interieur: 0.05,
          exterieur: 0.24,
          nombre: 42,
          largeur: 0.0105,
          couleurs: ['#d6323a', '#fff0dc', '#ee7a6a'],
          rythme: 0,
          recul: -0.16,
        });
        p.action((t) => coup.scale.setScalar(Math.max(0.001, choc(t) * (1 - 0.6 * lisse(0.7, 1.7, t % D)))), { apres: true });
        p.cadrer({ de: [1.2, 0.35, 2.3], vers: [0.93, 0.42, 0], focale: 36, derive: [0.12, 0.05, 0] });
        await chute(p, (t) => 4.2 * t, { portee: 15 });
      },
    },
    {
      id: 'paume',
      nom: 'La brûlure',
      format: 1.55,
      cadence: 60,
      page: 9,
      alt: 'Très gros plan de sa main serrée sur la tige, qui glisse ; la peau rougit, des étincelles orange jaillissent entre les doigts.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.2, 1.4, 1.2], vers: [1.05, 0, 0], rayon: 0.4 });
        p.fond(BRUME, [BRUME, 1.4, 8]);
        const { a, axe } = await dresser(p, 'triestin', { pos: [0.75, -1, 0.1], geste: 'chuteUneMain', expression: 'douleur', etat: TREMPE });
        p.action((t) => axe.rotation.set(0, 0.03 * Math.sin(t * 7), 0.02 * Math.sin(t * 9)));
        const point = empoigner(p, a, 'l', { y: (t) => 0.004 * Math.sin(t * 21) });
        const feu = p.poser('eclat', { interieur: 0.04, exterieur: 0.17, nombre: 54, largeur: 0.0052, couleurs: FEU, rythme: 190 });
        p.action(
          () => {
            feu.quaternion.copy(p.camera.quaternion);
            feu.position.copy(point);
          },
          { apres: true },
        );
        p.cadrer({ de: [0.72, 0.18, -0.62], vers: [1.06, 0.005, 0], focale: 50, derive: [0.04, 0.03, 0] });
        await chute(p, (t) => 3.4 * t, { portee: 9 });
      },
    },
    {
      id: 'freine',
      nom: 'À deux mains',
      format: 0.72,
      cadence: 60,
      page: 9,
      alt: 'Suspendu à la tige par les deux mains, il ralentit ; autour de lui, les rangées cessent peu à peu de remonter.',
      async tourner(p) {
        eclairerVide(p, { depuis: [-0.6, 2, 2], vers: [0.85, 0.1, 0], rayon: 1.5 });
        p.fond(BRUME, [BRUME, 3, 16]);
        const { a, axe } = await dresser(p, 'triestin', { pos: [0.76, 0, 0], geste: 'accroche', expression: 'effort', etat: TREMPE });
        p.action((t) => {
          ballotter(axe, t, 0.35);
          a.regarder([1.1, 1.1, 0], { tete: 0.6 });
        });
        empoigner(p, a, 'l', { y: 1 });
        empoigner(p, a, 'r', { y: 0.86 });
        p.cadrer({ de: [-0.55, 0.75, 2.75], vers: [0.86, 0.03, 0], focale: 34, derive: [0.12, 0.1, 0] });
        // Vite, puis presque plus : la vitesse va et vient sans à-coup.
        const T = 8;
        await chute(p, (t) => 1.7 * t + (1.5 * T * Math.sin((t / T) * Math.PI * 2)) / (Math.PI * 2), { portee: 17, sauf: [...COLONNES, [0, 0, 1], [1, 0, 1], [-1, 0, 1]] });
      },
    },
  ],
};
