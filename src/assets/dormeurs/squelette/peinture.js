import { ton } from '../../../moteur/couleurs.js';
import { mix } from '../../../moteur/geo.js';

/** Squelette peint : os en touches longues, creux sombres, organes en touches grasses serrées les unes contre les autres. */
export default function squelettePeinture(k, { os, organes }) {
  const A = k.alea;
  const clair = ton(os, 0.05);
  const creux = '#3b2a2c';
  const teintes = [os, clair, ton(os, -0.07), ton(os, -0.03, -0.05)];
  const ivoire = { couleurPar: () => A.choix(teintes), charge: 0.5 };
  /** Os long : le fût s'évase aux deux bouts. */
  const long = (pts, r, o = {}) =>
    k.tige(pts, (t) => r * (1 + 0.95 * Math.exp(-((t / 0.09) ** 2)) + 0.95 * Math.exp(-(((1 - t) / 0.09) ** 2))), os, { tours: 6, longueur: 0.14, pas: 0.05, ...ivoire, ...o });

  // Crâne, mâchoire, orbites, nez, dents.
  k.rond(0.098, 0.088, 0.074, [0.805, -0.014, 0], os, { largeur: 0.026, longueur: 0.08, ...ivoire });
  k.rond(0.055, 0.052, 0.056, [0.735, 0.034, 0], os, { largeur: 0.02, longueur: 0.05, ...ivoire });
  k.tige(
    [
      [0.745, -0.02, 0.062],
      [0.695, 0.036, 0.05],
      [0.672, 0.072, 0.018],
      [0.672, 0.072, -0.018],
      [0.695, 0.036, -0.05],
      [0.745, -0.02, -0.062],
    ],
    0.0115,
    os,
    { tours: 5, longueur: 0.05, ...ivoire },
  );
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      k.coup(
        [
          [0.795, 0.066 - i * 0.001, s * (0.018 + i * 0.008)],
          [0.775, 0.07, s * (0.016 + i * 0.009)],
          [0.757, 0.07, s * (0.02 + i * 0.007)],
        ],
        [0.1, 1, s * 0.25],
        0.013,
        i % 2 ? creux : '#2a1c22',
        { poils: 2, leve: 0.007, varie: 0.3 },
      );
    k.coup(
      [
        [0.742, 0.086, s * 0.002],
        [0.729, 0.09, s * 0.008],
      ],
      [0, 1, 0],
      0.009,
      creux,
      { poils: 2, leve: 0.006, varie: 0.2 },
    );
  }
  for (let i = -4; i <= 4; i++)
    k.coup(
      [
        [0.714, 0.083 - i * i * 0.0012, i * 0.0066],
        [0.698, 0.084 - i * i * 0.0014, i * 0.0066],
      ],
      [0, 1, i * 0.08],
      0.0055,
      '#f6eed6',
      { poils: 1, leve: 0.007, varie: 0.2 },
    );
  k.coup(
    [-0.026, 0, 0.026].map((z) => [0.706, 0.091 - z * z * 18, z]),
    [0, 1, 0],
    0.0028,
    '#31201f',
    { poils: 1, leve: 0.008, varie: 0.2 },
  );

  // Colonne : une vertèbre par touche en travers.
  const colonne = (u) => [mix(0.69, -0.02, u), -0.03 - 0.035 * Math.sin(u * Math.PI * 1.05) + 0.02 * Math.sin(u * Math.PI * 2), 0];
  k.tige(
    Array.from({ length: 9 }, (_, i) => colonne(i / 8)),
    (t) => mix(0.0125, 0.021, t),
    os,
    { tours: 6, longueur: 0.05, seg: 30, ...ivoire },
  );
  for (let i = 0; i < 24; i++) {
    const [x, y] = colonne((i + 0.5) / 24);
    const l = mix(0.021, 0.044, i / 24);
    k.coup(
      [-l, 0, l].map((z) => [x, y + 0.017 - Math.abs(z) * 0.3, z]),
      [0, 1, 0],
      0.013,
      A.choix(teintes),
      { poils: 3, leve: 0.004 },
    );
    k.coup(
      [-l, 0, l].map((z) => [x - 0.012, y + 0.014 - Math.abs(z) * 0.3, z]),
      [0, 1, 0],
      0.005,
      '#7d6550',
      { poils: 1, leve: 0.006 },
    );
  }
  // Cage thoracique : dix côtes de chaque côté, le sternum devant.
  for (let i = 0; i < 10; i++) {
    const u = i / 9;
    const x = mix(0.525, 0.235, u);
    const large = 0.075 + 0.075 * Math.sin(Math.min(1, u * 1.25 + 0.12) * Math.PI * 0.62);
    const haut = 0.062 + 0.036 * Math.sin((u * 0.8 + 0.1) * Math.PI);
    const fin = i < 7 ? 1 : 1 - (i - 6) * 0.17;
    for (const s of [-1, 1])
      k.tige(
        Array.from({ length: 7 }, (_, j) => {
          const a = mix(-1.35, 1.32, (j / 6) * fin);
          return [x - 0.055 * ((j / 6) * fin) ** 1.4, 0.004 + Math.sin(a) * haut, s * (0.018 + Math.cos(a) * large)];
        }),
        0.0068,
        os,
        { tours: 4, longueur: 0.09, seg: 14, pas: 0.03, ...ivoire },
      );
  }
  k.coup(
    [
      [0.51, 0.082, 0],
      [0.42, 0.101, 0],
      [0.315, 0.099, 0],
    ],
    [0, 1, 0],
    0.034,
    os,
    { poils: 5, leve: 0.006 },
  );
  for (const s of [-1, 1]) {
    long(
      [
        [0.545, 0.05, s * 0.022],
        [0.565, 0.055, s * 0.1],
        [0.55, 0.012, s * 0.185],
      ],
      0.0075,
    );
    // Omoplate.
    for (let i = 0; i < 4; i++)
      k.coup(
        [
          [0.535 - i * 0.03, -0.055, s * (0.17 - i * 0.012)],
          [0.48 - i * 0.022, -0.068, s * 0.1],
        ],
        [0, 1, 0],
        0.03,
        A.choix(teintes),
        { poils: 4, leve: 0.004 },
      );
    // Bras le long du corps, deux os à l'avant-bras, main ouverte.
    const [ep, co, po] = [
      [0.535, -0.01, s * 0.195],
      [0.235, -0.022, s * 0.222],
      [-0.01, 0.0, s * 0.215],
    ];
    long([ep, [0.385, -0.02, s * 0.212], co], 0.0115);
    long(
      [
        [co[0], co[1] + 0.012, co[2] - s * 0.012],
        [0.115, 0.004, s * 0.206],
        [po[0], po[1] + 0.006, po[2] - s * 0.014],
      ],
      0.0072,
    );
    long(
      [
        [co[0], co[1] - 0.01, co[2] + s * 0.01],
        [0.115, -0.018, s * 0.228],
        [po[0], po[1] - 0.004, po[2] + s * 0.014],
      ],
      0.0066,
    );
    for (let d = 0; d < 5; d++) {
      const e = (d - 2) * 0.0105;
      const l = [0.075, 0.15, 0.162, 0.152, 0.128][d];
      k.tige(
        [
          [po[0] - 0.012, po[1], po[2] - s * e * 0.7],
          [po[0] - 0.02 - l * 0.45, po[1] + 0.006, po[2] - s * e * 1.35],
          [po[0] - 0.02 - l, po[1] - 0.004, po[2] - s * (e * 1.6 + (d ? 0 : 0.012))],
        ],
        0.0046,
        os,
        {
          tours: 4,
          longueur: 0.045,
          ...ivoire,
        },
      );
    }
    // Bassin : une aile de chaque côté, en éventail.
    for (let i = 0; i < 6; i++) {
      const a = mix(-0.5, 1.15, i / 5);
      k.coup(
        [
          [-0.055, 0.006, s * 0.034],
          [-0.03 + 0.05 * Math.sin(a), 0.004 + 0.03 * Math.cos(a), s * 0.09],
          [-0.035 + 0.085 * Math.sin(a), 0.03 - 0.02 * a, s * (0.12 + 0.02 * Math.cos(a))],
        ],
        [0.1, 1, -s * 0.3],
        0.034,
        A.choix(teintes),
        { poils: 4, leve: 0.004 + i * 0.001 },
      );
    }
    k.tige(
      [
        [-0.06, 0.03, s * 0.012],
        [-0.09, 0.02, s * 0.045],
        [-0.085, -0.01, s * 0.075],
      ],
      0.012,
      os,
      { tours: 5, longueur: 0.05, ...ivoire },
    );
    // Jambe : fémur, rotule, tibia et péroné, pied dressé.
    const [ha, ge, ch] = [
      [-0.075, 0, s * 0.095],
      [-0.48, 0.006, s * 0.078],
      [-0.86, -0.02, s * 0.068],
    ];
    long([ha, [-0.28, 0.014, s * 0.09], ge], 0.0145);
    k.rond(0.022, 0.014, 0.02, [ge[0], 0.036, ge[2]], os, { largeur: 0.013, longueur: 0.03, ...ivoire });
    long([[ge[0] - 0.022, 0, ge[2] - s * 0.006], [-0.67, 0.006, s * 0.066], ch], 0.0118);
    long(
      [
        [ge[0] - 0.035, -0.014, ge[2] + s * 0.026],
        [-0.67, -0.018, s * 0.098],
        [ch[0], ch[1] - 0.006, ch[2] + s * 0.024],
      ],
      0.0056,
    );
    k.rond(0.03, 0.022, 0.022, [-0.888, -0.026, s * 0.07], os, { largeur: 0.015, longueur: 0.04, ...ivoire });
    for (let d = 0; d < 5; d++)
      k.tige(
        [
          [-0.885, -0.01, s * (0.058 + d * 0.008)],
          [-0.885, 0.05, s * (0.052 + d * 0.012)],
          [-0.872 - d * 0.001, 0.125 - d * 0.009, s * (0.046 + d * 0.0165)],
        ],
        0.0052,
        os,
        { tours: 4, longueur: 0.05, ...ivoire },
      );
  }
  if (!organes) return;

  const chair = (rx, ry, rz, pos, couleurs, o = {}) =>
    k.rond(rx, ry, rz, pos, couleurs[0], { largeur: 0.021, longueur: 0.055, charge: 0.7, couleurPar: () => A.choix(couleurs), ...o });
  for (const s of [-1, 1]) chair(0.105, 0.05, 0.05, [0.405, 0.004, s * 0.066], ['#b9707a', '#c98792', '#a35c6b', '#d59a9c'], { rot: [0, s * 0.12, 0] });
  chair(0.05, 0.036, 0.037, [0.385, 0.042, 0.024], ['#9c1f27', '#b5303a', '#7e1520', '#c8464a'], { largeur: 0.014, longueur: 0.04, rot: [0, 0.4, 0] });
  for (const [z, c] of [
    [0.004, '#b5303a'],
    [0.026, '#4f5f97'],
  ])
    k.tige(
      [
        [0.425, 0.05, z],
        [0.47, 0.052, z * 0.6],
        [0.5, 0.03, z + 0.012],
      ],
      0.009,
      c,
      { tours: 5, longueur: 0.04 },
    );
  chair(0.06, 0.042, 0.082, [0.262, 0.018, -0.046], ['#6e2a27', '#843832', '#5a1f20', '#944740'], { rot: [0, 0.2, 0] });
  chair(0.045, 0.034, 0.046, [0.245, 0.022, 0.06], ['#c79a72', '#d6ad86', '#b38259']);
  // Boyaux : un seul long tuyau qui se replie sur lui-même.
  const plis = [];
  for (let i = 0; i <= 54; i++) {
    const u = i / 54;
    const x = mix(0.2, 0.0, u) + 0.02 * Math.sin(i * 2.3);
    plis.push([x, 0.02 + 0.022 * Math.sin(i * 1.9 + 1), 0.085 * Math.sin(i * 0.86) * (0.9 - 0.25 * u)]);
  }
  k.tige(plis, 0.0155, '#cf938c', { tours: 6, longueur: 0.05, seg: 150, pas: 0.02, couleurPar: () => A.choix(['#cf938c', '#dba79c', '#b9776f', '#c4857e', '#e2b9ab']) });
}
