import { KitArgile } from '../../../styles/argile/kit.js';
import { V } from '../../../moteur/geo.js';

/** Chaise en pâte : quatre gros boudins, une galette gravée, un coussin enfoncé au pouce. */
export default function chaiseArgile(k) {
  const bois = '#8f5a38';
  const clair = '#a87048';
  const rouge = '#c4352b';
  for (const s of [-1, 1]) {
    k.boudin(
      [
        [s * 0.2, 0.03, 0.185],
        [s * 0.185, 0.2, 0.17],
        [s * 0.17, 0.43, 0.15],
      ],
      (t) => 0.034 - 0.004 * Math.abs(t - 0.5),
      bois,
    );
    k.boudin(
      [
        [s * 0.2, 0.03, -0.215],
        [s * 0.183, 0.22, -0.185],
        [s * 0.172, 0.45, -0.165],
        [s * 0.178, 0.7, -0.195],
        [s * 0.195, 0.9, -0.25],
      ],
      (t) => 0.034 - 0.006 * t,
      bois,
      { segL: 40, pouces: 3 },
    );
    k.soudure([s * 0.172, 0.415, 0.152], 0.044, bois);
    k.soudure([s * 0.173, 0.42, -0.168], 0.044, bois);
    k.boudin(
      [
        [s * 0.192, 0.2, 0.17],
        [s * 0.196, 0.19, -0.01],
        [s * 0.19, 0.21, -0.19],
      ],
      0.017,
      clair,
    );
  }
  k.boudin(
    [
      [-0.185, 0.17, 0.175],
      [0, 0.158, 0.182],
      [0.185, 0.172, 0.175],
    ],
    0.018,
    clair,
  );
  // Assise : une galette épaisse, veinée à l'ébauchoir.
  k.pave(0.47, 0.062, 0.45, [0, 0.462, 0], clair, { r: 0.029, plat: 5, bosse: 0.006, pouces: 3, sillons: KitArgile.veines('x', 'z', 0.052, 0.006) });
  // Dossier : une traverse haute généreuse et trois barreaux pas tout à fait parallèles.
  k.boudin(
    [
      [-0.225, 0.885, -0.235],
      [-0.1, 0.94, -0.262],
      [0.03, 0.945, -0.262],
      [0.225, 0.89, -0.238],
    ],
    (t) => [0.054 - 0.012 * Math.abs(t - 0.5) * 2, 0.029],
    clair,
    { segL: 34, segR: 18, haut: V(0, 1, 0), pouces: 5, profond: 0.007 },
  );
  k.boudin(
    [
      [-0.175, 0.615, -0.185],
      [0.02, 0.608, -0.196],
      [0.175, 0.618, -0.185],
    ],
    0.022,
    clair,
  );
  for (const [x, b] of [
    [-0.1, 0.012],
    [0.004, -0.008],
    [0.1, 0.004],
  ])
    k.boudin(
      [
        [x, 0.62, -0.19],
        [x + b, 0.75, -0.215],
        [x + b * 0.4, 0.9, -0.25],
      ],
      0.0175,
      bois,
    );
  // Coussin.
  k.coussin(0.43, 0.13, 0.4, [0.005, 0.535, 0.015], rouge, { rot: [0.01, 0.05, -0.015], pouces: 5, profond: 0.009, rayonPouce: 0.04 });
  for (const [x, z] of [
    [-0.085, 0.09],
    [0.095, 0.08],
    [0, -0.07],
  ])
    k.soudure([x, 0.594, z], 0.02, '#f3d9a0', [1, 0.42, 1]);
  // Cordons : deux petits vermicelles noués à la va-vite.
  for (const s of [-1, 1]) {
    k.boudin(
      [
        [s * 0.17, 0.53, -0.15],
        [s * 0.215, 0.535, -0.18],
        [s * 0.225, 0.47, -0.195],
        [s * 0.235, 0.4, -0.19],
      ],
      0.0085,
      '#a92d22',
      { segL: 16, segR: 8, bosse: 0.001, pouces: 0 },
    );
    k.boudin(
      [
        [s * 0.2, 0.525, -0.175],
        [s * 0.245, 0.55, -0.19],
        [s * 0.25, 0.5, -0.2],
        [s * 0.215, 0.52, -0.19],
      ],
      0.0085,
      '#a92d22',
      { segL: 16, segR: 8, bosse: 0.001, pouces: 0 },
    );
  }
}
