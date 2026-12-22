import { drape, LIT } from './gabarit.js';

/** Lit taillé : tête en éclats de bois, couverture pliée en grands triangles, oreillers comme des galets. */
export default function litFacettes(k) {
  const bois = '#9b5d3c';
  const clair = '#c4854f';
  const { p } = LIT;
  const zT = -p / 2 - 0.03;
  const zP = p / 2 + 0.05;
  for (const s of [-1, 1]) {
    k.prisme([s * 0.76, 0, zT], [s * 0.75, 1.0, zT], [0.045, 0.058, 0.05], bois, { n: 4, phase: 0.785 });
    k.prisme([s * 0.76, 0, zP], [s * 0.75, 0.56, zP], [0.045, 0.055, 0.05], bois, { n: 4, phase: 0.785 });
    k.gemme(0.062, 0.07, 0.062, [s * 0.75, 1.05, zT], '#e8bd5a', { detail: 0 });
    k.gemme(0.058, 0.066, 0.058, [s * 0.75, 0.61, zP], '#e8bd5a', { detail: 0 });
    k.bloc(0.06, 0.15, p + 0.04, [s * 0.74, 0.28, 0], bois, { chanfrein: 0.018, faces: 3 });
  }
  // Tête : cinq planches de hauteurs inégales, biseautées.
  const hauteurs = [0.86, 0.98, 1.06, 0.99, 0.85];
  hauteurs.forEach((h, i) => {
    k.bloc(0.272, h - 0.36, 0.05, [(i - 2) * 0.285, (h + 0.36) / 2, zT], i % 2 ? clair : '#d0935c', { chanfrein: 0.017, faces: 3, jeu: 0.006, rot: [0, 0, (i - 2) * -0.025] });
  });
  k.bloc(1.46, 0.09, 0.075, [0, 0.62, zT + 0.005], bois, { chanfrein: 0.02, faces: 3 });
  k.bloc(1.46, 0.21, 0.065, [0, 0.41, zP], clair, { chanfrein: 0.02, faces: 3, jeu: 0.003 });
  k.bloc(1.38, 0.22, p - 0.02, [0, 0.41, 0], '#efe9de', { chanfrein: 0.05, faces: 4, varie: 0.02 });
  for (const s of [-1, 1]) k.coussin(0.62, 0.24, 0.43, [s * 0.34, 0.635, -0.71], '#fbf6ec', { rot: [0.34, s * -0.1, s * 0.05], nu: 14, nv: 6, varie: 0.03, jeu: 0.014 });
  const couv = { r: 0.09, gonfle: 0.03, onde: 0.03, plis: 2.6 };
  k.tailler(drape({ ...couv, l: 1.62, y: 0.555, z0: -0.36, z1: p / 2 + 0.015, tombe: 0.25, tombePied: 0.1, nu: 16, nv: 12 }), '#3f7fae', {
    jeu: 0.014,
    varie: 0.06,
    degrade: 0.22,
  });
  k.tailler(drape({ ...couv, l: 1.66, y: 0.578, z0: -0.46, z1: -0.17, tombe: 0.2, pied: false, nu: 16, nv: 2 }), '#fbf6ec', { jeu: 0.008, varie: 0.03 });
  // Édredon replié au pied, en deux tons.
  k.tailler(drape({ ...couv, l: 1.68, y: 0.59, z0: 0.46, z1: 0.84, tombe: 0.16, pied: false, nu: 16, nv: 3 }), '#e8925a', { jeu: 0.012, varie: 0.06 });
}
