import * as THREE from 'three';
import { mix } from '../../../moteur/geo.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Demi-largeur de la robe à la hauteur y : les épaules, la taille, puis l'étoffe qui s'évase jusqu'au sol. */
const PROFIL = [
  [0, 0.4],
  [0.35, 0.34],
  [0.8, 0.25],
  [1.15, 0.2],
  [1.45, 0.25],
  [1.62, 0.2],
  [1.72, 0.07],
];
function large(y) {
  for (let i = 1; i < PROFIL.length; i++) {
    const [[y0, l0], [y1, l1]] = [PROFIL[i - 1], PROFIL[i]];
    if (y <= y1) return mix(l0, l1, (y - y0) / (y1 - y0));
  }
  return PROFIL.at(-1)[1];
}

/** Silhouette de lumière : le contour d'or d'abord, la robe à longs plis, les manches ouvertes, puis la tête, sans traits. */
export default function apparitionPeinture(k, { couleurs, ombre }) {
  const A = k.alea;
  const ton = (u, sombre = 0) => new THREE.Color(couleurs[Math.min(couleurs.length - 1, Math.floor(u * couleurs.length))]).lerp(new THREE.Color(ombre), sombre);
  const trait = (pts, l, c, z, o = {}) =>
    k.coup(
      pts.map(([x, y]) => [x, y, z]),
      [0, 0, 1],
      l,
      c,
      { poils: 4, leve: 0, valeur: CIEL, varie: 0.25, ...o },
    );
  // La robe : u va d'un bord à l'autre ; les plis tombent des épaules et s'ouvrent vers le bas.
  for (const [z, pas, sombre, marge] of [
    [0, 0.07, 0.62, 1.1],
    [0.012, 0.055, 0.12, 1],
    [0.024, 0.09, 0, 0.92],
  ])
    for (let u = -1; u <= 1; u += pas)
      for (const [y0, y1] of [
        [0.02, 0.62],
        [0.5, 1.15],
        [1.02, 1.72],
      ]) {
        const v = u + A.entre(-0.03, 0.03);
        const pli = Math.sin(v * 13 + 0.8) * 0.5 + 0.5;
        trait(
          [0, 0.33, 0.66, 1].map((s) => {
            const y = mix(y0, y1, s) + A.entre(-0.02, 0.02);
            return [v * large(y) * marge + 0.035 * Math.sin(y * 3), y];
          }),
          0.055 + 0.03 * A(),
          ton(0.25 + 0.7 * pli * A.entre(0.7, 1), sombre + 0.24 * pli * (z ? 1 : 0)),
          z,
        );
      }
  // Les manches : les bras s'ouvrent vers celui qui regarde.
  for (const s of [-1, 1])
    for (const [z, sombre, n] of [
      [0.03, 0.5, 6],
      [0.04, 0.1, 6],
    ])
      for (let i = 0; i < n; i++) {
        const e = (i / (n - 1) - 0.5) * (z > 0.035 ? 0.8 : 1);
        trait(
          [
            [s * 0.19, 1.53 + e * 0.08],
            [s * 0.36, 1.24 + e * 0.15],
            [s * 0.55, 1.05 + e * 0.3 - 0.05],
          ],
          0.05,
          ton(0.2 + 0.7 * A(), sombre + 0.12 * A()),
          z,
        );
      }
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      trait(
        [
          [s * 0.55, 1.05 + i * 0.022],
          [s * 0.62, 1.0 + i * 0.022],
        ],
        0.022,
        ton(0.1, 0.05),
        0.05,
      );
  // La tête : chevelure et longue barbe d'or pâle ; au milieu, une clarté sans visage.
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2;
    const bas = Math.max(0, -Math.sin(a));
    const [r0, r1] = [0.06, 0.16 + 0.2 * bas ** 2];
    trait(
      [r0, (r0 + r1) / 2, r1].map((r) => [Math.cos(a) * r * (0.86 - 0.2 * bas), 1.82 + Math.sin(a) * r]),
      0.042,
      ton(A.entre(0.3, 0.95), 0.35 + 0.35 * A()),
      0.05,
    );
  }
  for (let y = -0.085; y <= 0.09; y += 0.02) {
    const l = Math.sqrt(Math.max(0, 1 - (y / 0.1) ** 2)) * 0.078;
    trait(
      [
        [-l, 1.825 + y],
        [l, 1.825 + y],
      ],
      0.032,
      '#fffff6',
      0.06,
      { varie: 0.05 },
    );
  }
}
