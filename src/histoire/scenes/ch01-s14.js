/** Chapitre 1, p. 10. Il pivote autour de la tige : sa propre colonne tombe derrière lui, sans fin. Un bourdonnement descend. */
import { lisse } from '../../moteur/geo.js';
import { BRUME, chambre, dresser, dresserTiges, eclairerVide, empoigner, FORCE, TIGE } from '../chambre.js';
import { pirogue } from '../pirogue.js';

export const TREMPE = { 'marques.sueur': 0.7 };
const V = 5.2;
/** La colonne qu'il occupait tombe, comme celle d'en face ; tout le reste demeure. */
export const deux = (i, k, t) => (k === 0 && (i === 0 || i === 1) ? V * t + 0.8 * i : 0);
export const colonne = (i, k) => Array.from({ length: 15 }, (_, j) => [i, j - 7, k]);

/** Il tient la tige à deux mains. tour(t) : direction de son regard autour de la tige ; 0 : dos au vide, face à +z. */
export async function agrippe(p, { tour = () => 0, regard = null, mains = [1, 0.86], ...o } = {}) {
  const s = await dresser(p, 'triestin', { pos: [TIGE[0], 0, -0.34], rot: 0, geste: 'accroche', expression: 'surprise', etat: TREMPE, ...o });
  p.action((t) => {
    const a = tour(t);
    s.axe.position.set(TIGE[0] - 0.34 * Math.sin(a), 0, -0.34 * Math.cos(a));
    s.axe.rotation.set(0.02 * Math.sin(t * 1.3), a, 0);
    if (regard) s.a.regarder(regard(t), { tete: 0.85 });
  });
  empoigner(p, s.a, 'l', { y: mains[0] });
  empoigner(p, s.a, 'r', { y: mains[1] });
  return s;
}
const traits = (p, o) => p.poser('vitesse', { rayon: 1.2, vide: 0.4, hauteur: 9, nombre: 60, vitesse: -9, trait: 0.011, pos: [0, -4.5, 0], ...o });

export default {
  titre: 'La cataracte',
  rangs: [
    ['pivote', 'trappe'],
    ['frole', 'millions'],
    ['compte', 'puits', 'barre'],
    ['glisse', 'bourdonne'],
  ],
  plans: [
    {
      id: 'pivote',
      nom: 'L’air dans son dos',
      format: 1.2,
      cadence: 60,
      page: 10,
      alt: 'De dos, trempé de sueur, il tourne autour de la tige rouge qu’il serre à deux mains ; des traits d’air filent près de lui.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.4, 2.6, -2.2], vers: [1, 0.2, 0], rayon: 1.7 });
        p.fond(BRUME, [BRUME, 4, 20]);
        const D = 7;
        await agrippe(p, {
          tour: (t) => 0.5 - 0.85 * (lisse(0.6, 2, t % D) - lisse(5.6, 6.9, t % D)),
          regard: (t) => [-0.6, 0.5 - 0.4 * Math.sin(t * 1.4), 0],
        });
        p.cadrer({ de: [2.1, 1, -2.1], vers: [0.85, 0.22, 0], focale: 36, derive: [0.12, 0.05, 0] });
        traits(p, { trait: 0.014, nombre: 80 });
        await chambre(p, {
          portee: 20,
          paliers: [4.6, 8, 13],
          chute: deux,
          sauf: [[0, 0, 0], ...colonne(1, -1), ...colonne(1, 0), ...colonne(2, 0)],
          sansTiges: [
            [1, -1],
            [0, -1],
            [1, 0],
          ],
        });
      },
    },
    {
      id: 'trappe',
      nom: 'Un à un',
      format: 0.72,
      cadence: 60,
      page: 10,
      alt: 'Par-dessus son épaule : là où il flottait tout à l’heure, les dormeurs tombent l’un après l’autre, toujours à la même distance.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.2, 2.6, -2.4], vers: [0.4, 0, 0], rayon: 2 });
        p.fond(BRUME, [BRUME, 4, 18]);
        await agrippe(p, { regard: (t) => [-0.4, -0.6 - 0.6 * Math.sin(t * 1.6), 0] });
        p.cadrer({ de: [2.35, 1.75, -1.55], vers: [0.35, -0.35, 0.05], focale: 25, derive: [0.1, 0.1, 0] });
        traits(p, { nombre: 90 });
        await chambre(p, {
          portee: 18,
          paliers: [4.6, 8, 12],
          chute: deux,
          sauf: [[0, 0, 0], ...colonne(1, 0), ...colonne(1, -1), ...colonne(2, 0), ...colonne(0, -1)],
          sansTiges: [
            [1, 0],
            [1, -1],
            [0, -1],
          ],
        });
      },
    },
    {
      id: 'frole',
      nom: 'À quelques centimètres',
      format: 1.35,
      cadence: 60,
      page: 10,
      alt: 'Son visage tendu, collé à la tige ; juste derrière lui, une tête endormie passe à toute allure, assez près pour le toucher.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.4, 1.8, 2.2], vers: [1, 0.5, -0.1], rayon: 1.3 });
        p.fond(BRUME, [BRUME, 3, 15]);
        await agrippe(p, { expression: 'peur', mains: [1.2, 1.06], regard: (t) => [0.1, 0.75 + 0.3 * Math.sin(t * 2.1), 0.35] });
        p.cadrer({ de: [1.85, 0.85, 1.5], vers: [0.84, 0.6, -0.12], focale: 54, derive: [0.05, 0.03, 0] });
        traits(p, { nombre: 80, trait: 0.009 });
        await chambre(p, {
          portee: 15,
          paliers: [4.6, 8, 11],
          chute: (i, k, t) => (k === 0 && i === 0 ? 2.8 * t + 1.3 : 0),
          sauf: [...colonne(1, 0), ...colonne(1, 1), ...colonne(0, 1)],
          sansTiges: [
            [0, 1],
            [1, 0],
            [1, 1],
          ],
        });
      },
    },
    {
      id: 'millions',
      nom: 'Des millions',
      format: 1.9,
      cadence: 60,
      page: 10,
      alt: 'De très loin : les rangées de dormeurs immobiles s’étendent à l’infini ; au milieu, une seule colonne tombe, et lui n’est qu’un point sur sa tige.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1, 6, -6], vers: [1, 0, 0], rayon: 5, carte: 2048 });
        p.fond(BRUME, [BRUME, 9, 38]);
        await agrippe(p, { regard: () => [4, 2, -6] });
        p.cadrer({ de: [4.6, 3.2, -8.4], vers: [0.6, -0.2, 1.4], focale: 25, derive: [0.6, 0.15, 0], periode: 22 });
        traits(p, { nombre: 110, trait: 0.022, hauteur: 11, pos: [0, -5.5, 0] });
        const devant = [0, 1, 2].flatMap((i) => [-1, -2].flatMap((k) => colonne(i, k)));
        await chambre(p, {
          portee: 38,
          paliers: [8, 14, 22],
          chute: deux,
          sauf: [[0, 0, 0], ...colonne(1, 0), ...devant, ...colonne(2, -3), ...colonne(1, -3)],
          sansTiges: [
            [0, -1],
            [0, -2],
            [1, -1],
            [1, -2],
            [1, -3],
            [2, -3],
          ],
        });
      },
    },
    {
      id: 'compte',
      nom: 'Trois mille et un',
      format: 0.95,
      cadence: 60,
      page: 10,
      alt: 'Son visage tout près de la tige : ses lèvres remuent, ses yeux montent et descendent de rangée en rangée ; il compte.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2, 1.6, 1.6], vers: [1.1, 0.6, -0.3], rayon: 0.9 });
        p.fond(BRUME, [BRUME, 3, 15]);
        const s = await agrippe(p, { expression: 'concentration', mains: [1.2, 1.06], regard: (t) => [2.6 + 0.5 * Math.sin(t * 0.8), 0.6 + 0.5 * Math.sin(t * 2.4), 2.2] });
        p.action((t) => s.a.exprimer(t % 9 > 7 ? 'fatigue' : Math.sin(t * 7) > 0 ? 'concentration' : 'surprise', 0.7));
        p.cadrer({ de: [1.95, 0.72, 0.92], vers: [1.12, 0.63, -0.33], focale: 50, derive: [0.04, 0.02, 0] });
        await chambre(p, {
          portee: 16,
          paliers: [4.6, 8, 11],
          chute: deux,
          sauf: [[0, 0, 0], ...colonne(1, 0), ...colonne(1, 1), ...colonne(0, 0)],
          sansTiges: [
            [0, 1],
            [1, 0],
            [0, -1],
          ],
        });
      },
    },
    {
      id: 'puits',
      nom: 'Jusqu’où ?',
      format: 0.7,
      cadence: 60,
      page: 10,
      alt: 'Vu d’en haut : accroché à sa tige, il regarde les corps disparaître l’un après l’autre dans un puits sans fond.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.4, 4, -1.6], vers: [0.6, 0, 0], rayon: 1.8 });
        p.fond(BRUME, [BRUME, 5, 26]);
        await agrippe(p, { regard: () => [0, -8, 0] });
        p.cadrer({ de: [1.55, 3, -0.95], vers: [0.3, -3.2, 0.15], focale: 25, haut: [0.2, 0, 1], derive: [0.15, 0, 0.1] });
        traits(p, { nombre: 110, trait: 0.016, vitesse: -11 });
        await chambre(p, {
          portee: 24,
          paliers: [5, 9, 14],
          chute: deux,
          sauf: [[0, 0, 0], ...colonne(1, 0), ...colonne(0, -1), ...colonne(1, -1)],
          sansTiges: [
            [0, -1],
            [1, 0],
            [1, -1],
          ],
        });
      },
    },
    {
      id: 'barre',
      nom: 'Le contact',
      format: 1,
      cadence: 60,
      page: 10,
      alt: 'Ses deux mains serrées sur la barre rouge ; autour d’elles, les lignes de la force se brisent.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2, 2.6, -1.6], vers: [1.1, 0.9, -0.1], rayon: 0.7 });
        p.fond(BRUME, [BRUME, 2.4, 11]);
        await agrippe(p, { regard: () => [1.1, 0.95, 0] });
        p.cadrer({ de: [1.95, 1.18, -0.42], vers: [1.1, 0.92, -0.02], focale: 58, derive: [0.03, 0.03, 0.03] });
        p.poser('champ', { pos: [1.1, 1.62, 0], rayon: 0.26, longueur: 0.8, couleurs: FORCE, trait: 0.005 });
        p.poser('champ', { pos: [1.1, 0.22, 0], rayon: 0.26, longueur: 0.8, couleurs: FORCE, trait: 0.005 });
        const e = p.poser('eclat', { interieur: 0.16, exterieur: 0.34, nombre: 34, largeur: 0.009, couleurs: FORCE, rythme: 50 });
        e.position.set(1.1, 0.93, 0.05);
        p.action(() => e.quaternion.copy(p.camera.quaternion));
        await chambre(p, { portee: 12, paliers: [4.6, 7, 9], chute: deux, sauf: [[0, 0, 0], ...colonne(1, 0), ...colonne(0, 0)], sansTiges: [[1, 0]] });
      },
    },
    {
      id: 'glisse',
      nom: 'Descendre',
      format: 0.75,
      cadence: 60,
      page: 10,
      alt: 'Il se laisse glisser le long de la tige, main après main, les jambes serrées contre le métal.',
      async tourner(p) {
        eclairerVide(p, { depuis: [2.6, 2.6, -1.4], vers: [1, 0, 0], rayon: 1.8 });
        p.fond(BRUME, [BRUME, 4, 18]);
        const v = (t) => 0.55 * t;
        await agrippe(p, { expression: 'effort', regard: () => [1.4, -2.5, -0.9] });
        p.cadrer({ de: [2.7, 0.75, -2.4], vers: [1.02, 0.05, -0.1], focale: 32, derive: [0.1, 0.1, 0] });
        await chambre(p, {
          portee: 18,
          paliers: [4.6, 8, 12],
          tiges: false,
          chute: (i, k, t) => deux(i, k, t) - v(t),
          sauf: [[0, 0, 0], ...[1, 2].flatMap((i) => [0, -1].flatMap((k) => Array.from({ length: 40 }, (_, j) => [i, j - 30, k])))],
        });
        dresserTiges(p, {
          portee: 18,
          defile: v,
          sauf: [
            [1, -1],
            [0, -1],
            [1, 0],
          ],
        });
      },
    },
    {
      id: 'bourdonne',
      nom: 'Au-dessus de lui',
      format: 0.85,
      cadence: 60,
      page: 10,
      alt: 'Il renverse brusquement la tête : très haut, entre les colonnes, une tache verte descend au milieu d’ondes de bruit.',
      async tourner(p) {
        eclairerVide(p, { depuis: [0, 1.5, -2.6], vers: [1.1, 0.6, -0.2], rayon: 1.4 });
        p.fond(BRUME, [BRUME, 5, 26]);
        await agrippe(p, { regard: () => [0.9, 9, 1.2] });
        p.cadrer({ de: [1.6, -0.55, -1.35], vers: [1.02, 1.75, 0.05], focale: 25, derive: [0.05, 0.05, 0] });
        await pirogue(p, { passagers: false, place: (t) => [0.75, 9.2 + 0.25 * Math.sin(t * 1.3), 1.3] });
        const e = p.poser('eclat', { interieur: 1.9, exterieur: 3.4, nombre: 46, largeur: 0.05, couleurs: ['#e6f6dd', '#ffffff', '#bfe6b4'], rythme: 170 });
        p.action(() => (e.position.set(0.75, 9.6, 1.3), e.quaternion.copy(p.camera.quaternion)));
        await chambre(p, {
          portee: 22,
          paliers: [5, 9, 14],
          chute: deux,
          sauf: [[0, 0, 0], ...colonne(1, 0), ...colonne(0, -1), ...colonne(1, -1), ...colonne(0, 1)],
          sansTiges: [
            [0, -1],
            [1, -1],
            [1, 0],
          ],
        });
      },
    },
  ],
};
