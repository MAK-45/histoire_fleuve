/** Chapitre 1, p. 9. En face de lui, une colonne de dormeurs se met à descendre, comme lui, en gardant ses distances. */
import { BRUME, chambre, dresser, eclairerVide, empoigner } from '../chambre.js';

const TREMPE = { 'marques.sueur': 0.7 };
/** Seule la colonne d'en face descend ; tout le reste demeure. */
const V = 5.2;
const enFace = (i, k, t) => (i === 1 && k === 0 ? V * t : 0);

/** Il se tient à la tige, les deux mains, et n'en croit pas ses yeux. */
async function agrippe(p, { regard, ...o } = {}) {
  const s = await dresser(p, 'triestin', { pos: [0.76, 0, 0.02], geste: 'accroche', expression: 'surprise', etat: TREMPE, ...o });
  p.action((t) => {
    s.axe.rotation.set(0.02 * Math.sin(t * 1.3), 0.03 * Math.sin(t * 0.9), 0);
    if (regard) s.a.regarder(regard(t), { tete: 0.7 });
  });
  empoigner(p, s.a, 'l', { y: 1 });
  empoigner(p, s.a, 'r', { y: 0.86 });
  return s;
}
const traits = (p, o) => p.poser('vitesse', { rayon: 1.25, vide: 0.5, hauteur: 9, nombre: 60, vitesse: -9, trait: 0.011, pos: [2.2, -4.5, 0], ...o });

export default {
  titre: 'Les corps descendent',
  rangs: [['face', 'vitesse'], ['colonne']],
  plans: [
    {
      id: 'face',
      nom: 'En face',
      format: 1.5,
      cadence: 60,
      page: 9,
      alt: 'Par-dessus son épaule, au-delà de la tige qu’il serre à deux mains, des dormeurs descendent l’un après l’autre.',
      async tourner(p) {
        eclairerVide(p, { depuis: [-1, 2.6, 2.2], vers: [1.3, 0.3, 0], rayon: 1.7 });
        p.fond(BRUME, [BRUME, 3.4, 17]);
        await agrippe(p, { regard: (t) => [2.6, 0.5 - 0.5 * Math.sin(t * 1.6), 0] });
        p.cadrer({ de: [-0.72, 1.5, 1.3], vers: [1.5, 0.12, -0.25], focale: 36, derive: [0.1, 0.05, 0.1] });
        traits(p);
        await chambre(p, {
          portee: 18,
          paliers: [4.6, 8, 12],
          chute: enFace,
          sauf: [
            [0, 0, 0],
            [0, 1, 0],
            [0, -1, 0],
            [0, 0, 1],
            [0, 1, 1],
          ],
        });
      },
    },
    {
      id: 'vitesse',
      nom: 'Comme une pierre',
      format: 0.7,
      cadence: 60,
      page: 9,
      alt: 'En contre-plongée, la colonne de corps fond vers nous à toute allure, striée de longs traits clairs.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.4, 1.6, 2.6], vers: [2.2, 0, 0], rayon: 2.4 });
        p.fond(BRUME, [BRUME, 4, 15]);
        p.cadrer({ de: [2.95, -2.7, 1.35], vers: [2.2, 2.6, -0.12], focale: 24, derive: [0.12, 0, 0.1] });
        traits(p, { nombre: 130, rayon: 1.45, vide: 0.42, trait: 0.021, vitesse: -12 });
        await chambre(p, {
          portee: 16,
          paliers: [5.2, 9, 12],
          chute: (i, k, t) => 1.35 * enFace(i, k, t),
          sauf: [
            [1, -2, 1],
            [1, -1, 1],
            [2, -1, 1],
            [0, -1, 1],
            [1, 0, 1],
            [2, -2, 1],
          ],
          sansTiges: [
            [1, 1],
            [0, 1],
          ],
        });
      },
    },
    {
      id: 'colonne',
      nom: 'La colonne',
      format: 2.2,
      cadence: 60,
      page: 9,
      alt: 'Vue d’ensemble : accroché à sa tige, minuscule, il regarde passer une colonne de corps qui tombent tous à la même distance les uns des autres, tournant lentement sur eux-mêmes, au milieu des rangées immobiles.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0.6, 5, 5], vers: [1.6, 0, 0], rayon: 4.2, carte: 2048 });
        p.fond(BRUME, [BRUME, 8, 32]);
        await agrippe(p, { regard: (t) => [2.4, 1.5 * Math.sin(t * 1.1), 0] });
        p.cadrer({ de: [0.9, 1.35, 8.4], vers: [1.72, 0.05, 0], focale: 41, derive: [0.6, 0.1, 0], periode: 22 });
        traits(p, { nombre: 130, rayon: 1.3, vide: 0.25, hauteur: 11, pos: [2.2, -5.5, 0], trait: 0.03 });
        const devant = [-1, 0, 1, 2, 3].flatMap((i) => [-2, -1, 0, 1, 2, 3].flatMap((j) => [1, 2, 3].map((k) => [i, j, k])));
        await chambre(p, {
          portee: 34,
          paliers: [9.5, 14, 21],
          chute: enFace,
          sauf: [[0, 0, 0], [0, 1, 0], [0, -1, 0], ...devant],
          sansTiges: [
            [0, 1],
            [0, 2],
            [0, 3],
            [1, 1],
            [1, 2],
            [1, 3],
            [-1, 2],
            [-1, 3],
          ],
        });
      },
    },
  ],
};
