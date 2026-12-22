import { KitArgile } from '../../../styles/argile/kit.js';
import { V, boite, deformer, placer } from '../../../moteur/geo.js';
import { drape, LIT } from './gabarit.js';

/** Lit en pâte : montants en boudins, couverture étalée au rouleau, pois collés, oreillers bien écrasés. */
export default function litArgile(k) {
  const bois = '#8f5a38';
  const clair = '#a87048';
  const { p } = LIT;
  const zT = -p / 2 - 0.02;
  const zP = p / 2 + 0.05;
  for (const s of [-1, 1]) {
    k.boudin(
      [
        [s * 0.76, 0.05, zT],
        [s * 0.755, 0.5, zT],
        [s * 0.75, 1.0, zT],
      ],
      0.06,
      bois,
      { segL: 34, segR: 18, pouces: 4 },
    );
    k.boudin(
      [
        [s * 0.76, 0.05, zP],
        [s * 0.755, 0.3, zP],
        [s * 0.75, 0.56, zP],
      ],
      0.058,
      bois,
      { segL: 26, segR: 18, pouces: 3 },
    );
    k.boule(0.078, 0.074, 0.078, [s * 0.75, 1.07, zT], '#e3b23c', { pouces: 2 });
    k.boule(0.074, 0.07, 0.074, [s * 0.75, 0.63, zP], '#e3b23c', { pouces: 2 });
    k.pave(0.075, 0.17, p + 0.04, [s * 0.74, 0.28, 0], bois, { r: 0.034, plat: 7, sillons: KitArgile.veines('z', 'y', 0.045, 0.005, 'x') });
  }
  k.boudin(
    [
      [-0.74, 0.86, zT],
      [-0.38, 0.99, zT],
      [0, 1.03, zT],
      [0.38, 0.99, zT],
      [0.74, 0.86, zT],
    ],
    [0.075, 0.045],
    clair,
    { segL: 50, segR: 20, haut: V(0, 1, 0), pouces: 7 },
  );
  for (let i = -2; i <= 2; i++)
    k.boudin(
      [
        [i * 0.25, 0.4, zT],
        [i * 0.25 + k.alea.entre(-0.02, 0.02), 0.7, zT + 0.01],
        [i * 0.245, 0.96 - Math.abs(i) * 0.025, zT],
      ],
      0.036,
      bois,
      { segL: 26 },
    );
  k.pave(1.46, 0.23, 0.075, [0, 0.4, zP], clair, { r: 0.036, plat: 7, sillons: KitArgile.veines('x', 'y', 0.05, 0.006, 'z') });
  const matelas = boite(1.38, 0.24, p - 0.02, 0.1, { coin: 6, plat: 5 });
  k.presser(placer(matelas, [0, 0.42, 0]), '#efe5d2', { bosse: 0.008, pouces: 5 });
  for (const s of [-1, 1]) {
    k.coussin(0.64, 0.27, 0.46, [s * 0.34, 0.655, -0.7], '#f6efe0', { rot: [0.3, s * -0.08, s * 0.04], pouces: 6, profond: 0.016, rayonPouce: 0.07 });
  }
  // Couverture : une galette épaisse, étalée puis rabattue.
  const galette = (o, couleur, ep) => {
    const g = drape({ nu: 70, nv: 50, r: 0.09, ...o });
    const dessous = g.clone();
    deformer(dessous, (q, n) => q.addScaledVector(n, -ep));
    k.presser(g, couleur, { bosse: 0.01, freq: 5, pouces: 7, profond: 0.012, rayonPouce: 0.06 });
    // Tranche visible de la galette.
    const bord = [];
    const pos = g.attributes.position;
    const nu = 70;
    for (let i = 0; i <= nu; i += 2) bord.push(V().fromBufferAttribute(pos, i));
    k.boudin(bord, ep * 0.55, couleur, { segL: 60, segR: 10, irreg: 0.1, bosse: 0.002, pouces: 0 });
    for (const cote of [0, nu]) {
      const l = [];
      for (let j = 0; j <= 50; j += 2) l.push(V().fromBufferAttribute(pos, j * (nu + 1) + cote));
      k.boudin(l, ep * 0.55, couleur, { segL: 50, segR: 10, irreg: 0.1, bosse: 0.002, pouces: 0 });
    }
    dessous.dispose();
  };
  galette({ l: 1.6, y: 0.565, z0: -0.34, z1: p / 2 + 0.01, tombe: 0.24, tombePied: 0.1, gonfle: 0.035, onde: 0.012, plis: 3 }, '#2f6d86', 0.045);
  galette({ l: 1.7, y: 0.6, z0: -0.45, z1: -0.16, tombe: 0.2, gonfle: 0.03, onde: 0.012, plis: 3, pied: false }, '#f6efe0', 0.045);
  // Pois collés un à un.
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 6; j++) {
      const x = -0.56 + j * 0.224 + (i % 2) * 0.1 + k.alea.entre(-0.015, 0.015);
      if (x > 0.66) continue;
      const z = 0.0 + i * 0.205 + k.alea.entre(-0.015, 0.015);
      const y = 0.6 - 0.03 * (x / 0.8) ** 4 - (z > 0.86 ? 0.02 : 0);
      k.boule(0.042, 0.011, 0.042, [x, y, z], j % 2 ? '#e3b23c' : '#e8806a', { pouces: 1, profond: 0.003, rayonPouce: 0.02, bosse: 0.002, nu: 18, nv: 10 });
    }
  }
}
