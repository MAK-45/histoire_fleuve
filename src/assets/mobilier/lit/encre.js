import { boite, coussin, ellipsoide, placer, tube, V } from '../../../moteur/geo.js';
import { drape, LIT } from './gabarit.js';

/** Lit à la plume : tête à lattes et pommeaux, couverture à carreaux cousus, plis tracés. */
export default function litEncre(k) {
  const bois = '#a5633c';
  const clair = '#c98a4b';
  const { l, p } = LIT;
  const zT = -p / 2 - 0.03;
  const zP = p / 2 + 0.04;
  for (const s of [-1, 1]) {
    k.barre([s * 0.75, 0, zT], [s * 0.745, 1.06, zT], 0.075, 0.075, bois, { veines: 2, ep: 0.006 });
    k.barre([s * 0.75, 0, zP], [s * 0.747, 0.6, zP], 0.07, 0.07, bois, { veines: 2, ep: 0.006 });
    for (const [z, y] of [
      [zT, 1.1],
      [zP, 0.64],
    ])
      k.aplat(placer(ellipsoide(0.048, 0.05, 0.048, { nu: 18, nv: 12 }), [s * 0.747, y, z]), clair);
    k.planche(0.035, 0.15, p + 0.02, [s * 0.735, 0.27, 0], bois, { veines: 3, ep: 0.006 });
  }
  // Tête : cinq lattes entre deux traverses, la haute en arc.
  k.planche(1.42, 0.07, 0.04, [0, 0.5, zT], bois, { veines: 2 });
  k.barre([-0.72, 0.93, zT], [-0.24, 1.02, zT], [0.09, 0.1], 0.05, clair, { veines: 2, ep: 0.006 });
  k.barre([-0.24, 1.02, zT], [0.24, 1.02, zT], 0.1, 0.05, clair, { veines: 2, ep: 0.006 });
  k.barre([0.24, 1.02, zT], [0.72, 0.93, zT], [0.1, 0.09], 0.05, clair, { veines: 2, ep: 0.006 });
  for (let i = -2; i <= 2; i++) k.planche(0.17, 0.42, 0.022, [i * 0.225, 0.74, zT], clair, { veines: 2 });
  k.planche(1.42, 0.2, 0.04, [0, 0.42, zP], clair, { veines: 3, ep: 0.006 });
  // Matelas et drap.
  k.aplat(placer(boite(l - 0.02, 0.2, p - 0.04, 0.05, { coin: 4 }), [0, 0.41, 0]), '#f7efe0');
  // Oreillers.
  for (const s of [-1, 1]) {
    k.en([s * 0.34, 0.61, -0.71], [0.32, s * -0.07, s * 0.03], () => {
      k.mou(coussin(0.62, 0.2, 0.42, { gonfle: 0.4, pince: 0.12 }), '#fffaf0', {
        bosse: 0.018,
        freq: 6,
        plis: [
          [
            [-0.27, 0.03, 0.17],
            [-0.2, 0.07, 0.1],
            [-0.13, 0.085, 0.07],
          ],
          [
            [0.27, 0.03, 0.17],
            [0.19, 0.07, 0.1],
          ],
          [
            [-0.05, 0.05, 0.19],
            [-0.03, 0.09, 0.1],
            [0.01, 0.1, 0.05],
          ],
          [
            [-0.26, 0.04, -0.15],
            [-0.19, 0.075, -0.09],
          ],
        ],
      });
    });
  }
  // Couverture et rabat de drap.
  const couv = { l: l + 0.155, y: 0.545, z0: -0.36, z1: p / 2 + 0.015, tombe: 0.27, tombePied: 0.12, gonfle: 0.035, onde: 0.008, plis: 6 };
  k.aplat(drape(couv), '#2f6f8f', { materiau: 'feuille' });
  k.aplat(drape({ ...couv, y: 0.565, z0: -0.44, z1: -0.2, pied: false, tombe: 0.25, nv: 8, l: l + 0.18 }), '#fffaf0', { materiau: 'feuille' });
  k.aplat(
    placer(
      tube(
        [
          [-0.794, 0.28, -0.2],
          [-0.794, 0.49, -0.2],
          [-0.74, 0.55, -0.2],
          [-0.62, 0.587, -0.2],
          [0, 0.602, -0.2],
          [0.62, 0.587, -0.2],
          [0.74, 0.55, -0.2],
          [0.794, 0.49, -0.2],
          [0.794, 0.28, -0.2],
        ],
        0.016,
        { segL: 40, segR: 8 },
      ),
      [0, 0, 0],
    ),
    '#fffaf0',
  );
  // Coutures du couvre-lit : tirets jaunes en carreaux, puis plis d'encre qui partent des bords.
  const y = (x, z) => 0.545 + 0.035 * (1 - (x / 1.02) ** 4) + 0.004 + (Math.abs(x) > 0.66 ? -0.02 : 0) + (z > 0.94 ? -0.012 : 0);
  for (let i = 0; i < 4; i++) {
    const z = 0.02 + i * 0.28;
    if (z > 0.92) continue;
    for (let j = 0; j < 17; j++) {
      const x = -0.63 + j * 0.0785;
      k.trait([V(x, y(x, z), z), V(x + 0.045, y(x + 0.045, z), z)], 0.007, { couleur: '#f2c14e', plume: [1, 1], n: 2, tremble: 0 });
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.28;
    for (let j = 0; j < 14; j++) {
      const z = -0.15 + j * 0.0785;
      k.trait([V(x, y(x, z), z), V(x, y(x, z + 0.045), z + 0.045)], 0.007, { couleur: '#f2c14e', plume: [1, 1], n: 2, tremble: 0 });
    }
  }
  const A = k.alea;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = -0.1 + i * 0.13 + A.entre(-0.02, 0.02);
      const x = s * 0.785;
      k.trait([V(x, 0.225, z), V(x, 0.37, z + A.entre(-0.02, 0.02)), V(s * 0.774, 0.48, z + 0.01)], 0.0055, { plume: [1, 0], tremble: 0.003 });
    }
  }
}
