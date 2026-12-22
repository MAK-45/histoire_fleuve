/** Chapitre 1, p. 8 et 9. Ce lieu ne ressemble à rien de ce qu'on lui a raconté de l'après-vie ; et lui seul est éveillé. */
import { BRUME, chambre, eclairerVide, MAILLE, suspendre } from '../chambre.js';

const [MX, , MZ] = MAILLE;

export default {
  titre: 'Ni paradis ni enfer',
  rangs: [['livres', 'seuil'], ['moque', 'personne'], ['conscient']],
  plans: [
    {
      id: 'livres',
      nom: 'Les livres et les voyages',
      format: 1.7,
      page: 8,
      alt: 'Un grand livre ouvert sur une table : un jardin lumineux peint sur la page de gauche, un brasier sur celle de droite. Des piles de livres l’entourent ; au fond, un dromadaire sur une dune.',
      async tourner(p) {
        p.ambiance({ lumiere: '#ffdca6', ombre: '#5d4a7c', penombre: 0.42 });
        p.fond({ haut: '#8d86b5', bas: '#f3c9a4' }, ['#e9bfa6', 3, 26]);
        p.lumiere({ depuis: [-1.6, 3, 1.4], vers: [0, 0.8, 0], rayon: 1.3 });
        p.poser('dune', { pos: [0, -0.6, -11], largeur: 34, profondeur: 18, couleurs: ['#c99a86', '#b98a80', '#d8ab90', '#a97c7c', '#cfa28a'] });
        p.poser('dromadaire', { pos: [-0.3, -0.45, -9.5], rot: -1.25 });
        p.poser('table', { tasse: false });
        p.poser('livre', { pos: [0, 0.762, 0.02], rot: 0.04 });
        p.poser('pileDeLivres', { pos: [-0.44, 0.762, -0.17], rot: 0.35, nombre: 4 });
        p.poser('pileDeLivres', { pos: [0.45, 0.762, -0.15], rot: -0.3, nombre: 6, graine: 3 });
        p.cadrer({ de: [0.05, 1.22, 0.98], vers: [0.01, 0.955, -0.3], focale: 27, derive: [0.1, 0.03, 0] });
      },
    },
    {
      id: 'seuil',
      nom: 'Le seuil',
      format: 1,
      page: 8,
      alt: 'Une porte de bois se dresse seule dans le vide, ouverte sur une pièce noire ; devant elle, le jeune homme flotte, les yeux ouverts, et respire.',
      async tourner(p) {
        eclairerVide(p, { depuis: [1.2, 2.6, 2.6], vers: [0, 0.2, 0], rayon: 1.7 });
        p.poser('porte', { pos: [-0.35, -1, -0.75], rot: 0.3, angle: 1.95, gonds: 'gauche', couleur: '#6a4430', cadre: '#54372a' });
        const noir = {
          largeur: 0.98,
          profondeur: 1.5,
          hauteur: 2.16,
          murs: ['fond', 'gauche', 'droite'],
          mur: '#1b1622',
          soubassement: '#15111b',
          bois: '#1d1720',
          nuances: 'douces',
        };
        p.poser('piece', { pos: [-0.35 - Math.sin(0.3) * 0.86, -1.02, -0.75 - Math.cos(0.3) * 0.86], rot: 0.3, ...noir });
        await suspendre(p, 'triestin', { geste: 'suspendu', pos: [0.02, 0.1, 0.35], angle: (t) => 0.55 + 0.12 * Math.sin(t * 0.5), expression: 'surprise' });
        p.cadrer({ de: [1.1, 0.55, 3.9], vers: [-0.02, 0.06, 0], focale: 37, derive: [0.25, 0.05, 0] });
      },
    },
    {
      id: 'moque',
      nom: 'Il s’en était moqué',
      format: 1.2,
      page: 8,
      alt: 'Le vieil homme, en costume sombre et cravate rouge, rit aux éclats à sa table devant un livre ouvert sur des images de paradis et d’enfer.',
      async tourner(p) {
        p.ambiance({ lumiere: '#ffd9a0', ombre: '#4b4468', penombre: 0.36 });
        p.fond(['#5b4a4a', '#2f2838']);
        p.lumiere({ depuis: [-1.3, 2.3, 1.3], vers: [0, 1, 0], rayon: 1.25 });
        p.poser('piece', {
          largeur: 4.6,
          profondeur: 3.4,
          pos: [0, 0, 0.1],
          murs: ['fond', 'gauche'],
          mur: '#6b5a50',
          soubassement: '#4c3d3b',
          bois: '#6f4a33',
          nuances: 'douces',
        });
        p.poser('table', { pos: [0, 0, 0.28], tasse: false });
        p.poser('chaise', { pos: [0, 0, -0.42] });
        p.poser('livre', { pos: [0, 0.762, 0.2], rot: Math.PI });
        p.poser('pileDeLivres', { pos: [0.46, 0.762, 0.1], rot: -0.4, nombre: 5 });
        p.poser('lampe', { pos: [-0.45, 0.762, 0.12] });
        const lui = await p.acteur('triestin', { moment: 'ch01-s01', tenue: 'interieur', geste: 'attable', assise: 0.53, pos: [0, 0, -0.42] });
        // Le rire monte, retombe, repart.
        p.action((t) => {
          const v = 0.8 + 0.2 * Math.sin(t * 1.3);
          lui.exprimer('fouRire', v + 0.06 * Math.sin(t * 17) * v);
          lui.regarder([0.25, 1.35 + 0.35 * v, 1.2], { tete: 0.8 });
        });
        p.cadrer({ de: [0.4, 1.42, 1.3], vers: [0.03, 1.13, -0.2], focale: 47, derive: [0.1, 0.03, 0] });
      },
    },
    {
      id: 'personne',
      nom: 'Personne',
      format: 2,
      page: 9,
      alt: 'Il s’est redressé et regarde autour de lui, sur ses gardes : devant lui, personne ne vient, rien que le vide et, au loin, des dormeurs.',
      async tourner(p) {
        eclairerVide(p, { vers: [0, 0, 0], rayon: 1.6, depuis: [-1.5, 2.4, 2.4] });
        p.fond(BRUME, [BRUME, 3.4, 15]);
        p.cadrer({ de: [-1.75, 0.85, 2.5], vers: [-0.62, 0.12, -0.3], focale: 34, derive: [-0.25, 0.05, 0], periode: 20 });
        const { a } = await suspendre(p, 'triestin', { geste: 'seRedresser', angle: (t) => 0.42 + 0.06 * Math.sin(t * 0.5), expression: 'mefiance' });
        // Il guette d'un côté, puis de l'autre.
        p.action((t) => a.regarder([-4, 0.5 + 0.2 * Math.sin(t * 0.7), 2.6 * Math.sin(t * 0.55)], { tete: 0.8 }));
        const proches = [-2, -1, 0, 1].flatMap((i) => [0, 1].flatMap((j) => [-1, 0, 1].map((k) => [i, j, k])));
        await chambre(p, {
          portee: 17,
          paliers: [4.6, 8, 12],
          sauf: proches,
          sansTiges: [
            [-1, 0],
            [-1, 1],
            [-2, 1],
            [0, 1],
            [-2, 0],
            [-1, -1],
          ],
        });
      },
    },
    {
      id: 'conscient',
      nom: 'Seul éveillé',
      format: 2.5,
      page: 9,
      alt: 'Au premier plan, son visage aux yeux grands ouverts ; derrière lui, des rangées et des rangées de dormeurs aux yeux clos, jusqu’à se perdre dans le gris.',
      async tourner(p) {
        eclairerVide(p, { vers: [0.4, 0, -1.6], rayon: 3.2, depuis: [0.6, 3.4, 3], carte: 2048 });
        p.fond(BRUME, [BRUME, 5, 30]);
        p.cadrer({ de: [1.02, 0.42, 1.18], vers: [0.16, -0.14, -1.7], focale: 30, derive: [0.12, 0.05, 0], periode: 20 });
        const { a } = await suspendre(p, 'triestin', { geste: 'suspendu', angle: (t) => 0.95 + 0.08 * Math.sin(t * 0.5), expression: 'surprise' });
        p.action((t) => a.regarder([1.4 + 1.6 * Math.sin(t * 0.6), 0.5, 3], { tete: 0.35 }));
        await chambre(p, {
          portee: 32,
          paliers: [5, 10, 17],
          sauf: [
            [0, 0, 0],
            [1, 0, 0],
            [0, 1, 0],
            [1, 1, 0],
            [0, 1, -1],
          ],
          sansTiges: [[0, 0]],
        });
        p.poser('tige', { pos: [MX / 2 + MX, -2.1, 0], longueur: 4.2 });
        p.poser('tige', { pos: [-MX / 2, -2.1, MZ], longueur: 4.2 });
      },
    },
  ],
};
