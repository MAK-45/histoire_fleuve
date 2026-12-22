import { ton } from '../../../moteur/couleurs.js';
import { placer, tournage } from '../../../moteur/geo.js';

/** Église peinte : colonnes en longues touches, ombre franche sous le portique, coupole brossée en méridiens. */
export default function eglisePeinture(k, { pierre, dome }) {
  const A = k.alea;
  const c = (l) => ton(pierre, l);
  const gros = { largeur: 0.9, longueur: 2.8, charge: 5, varie: 0.6, deborde: 0.02, pas: 2 };
  const mur = (w, h, d, pos, couleur, o = {}) => k.bloc(w, h, d, pos, couleur, { ...gros, cachees: ['y-'], couleurPar: () => ton(couleur, A.entre(-0.035, 0.03)), ...o });
  for (let i = 0; i < 5; i++) mur(20 - i * 0.7, 0.24, 1.2, [0, 0.12 + i * 0.24, -0.6 - i * 0.55], c(-0.02 * (i % 2)), { largeur: 0.3 });
  mur(18, 12.5, 20, [0, 6.25, -15.6], c(-0.04));
  // Le fond du portique reste dans l'ombre, avec ses trois portes.
  k.couvrir((u, v, p) => p.set((v - 0.5) * 16.6, 1.2 + u * 8.6, -5.55), c(-0.24), { ...gros, inverser: true, couleurPar: () => ton(pierre, -0.27 + A.entre(-0.04, 0.04), -0.14) });
  for (const x of [-5.4, 0, 5.4])
    for (let i = 0; i < 4; i++)
      k.coup(
        [
          [x - 1 + i * 0.66, 1.2, -5.5],
          [x - 1 + i * 0.66, 3.4, -5.5],
          [x - 1 + i * 0.66, x ? 5 : 6, -5.5],
        ],
        [0, 0, 1],
        0.75,
        A.choix(['#3b2a2a', '#4a3430', '#2d2227']),
        { poils: 4, leve: 0.06 },
      );
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 2.95;
    k.tige(
      [
        [x, 1.35, -2.9],
        [x, 5.5, -2.9],
        [x, 9.4, -2.9],
      ],
      (t) => 0.62 - 0.1 * t,
      c(0.03),
      { tours: 9, longueur: 2.4, seg: 6, pas: 2, poils: 4, charge: 3, couleurPar: (u, v) => c(0.03 + 0.05 * Math.cos(v * 6.28 - 0.8) + A.entre(-0.02, 0.02)) },
    );
    mur(1.6, 0.34, 1.6, [x, 1.36, -2.9], c(0.03), { largeur: 0.3 });
    mur(1.7, 0.4, 1.4, [x, 9.6, -2.9], c(0.05), { largeur: 0.3 });
    // Une statue au-dessus de chaque colonne.
    k.tige(
      [
        [x, 13.6, -2.7],
        [x + 0.06, 14.6, -2.7],
        [x, 15.5, -2.7],
      ],
      (t) => 0.42 - 0.16 * t,
      c(0.04),
      { tours: 6, longueur: 0.9, pas: 0.5, poils: 4, charge: 2 },
    );
    k.rond(0.22, 0.27, 0.23, [x, 15.8, -2.7], c(0.05), { largeur: 0.16, longueur: 0.4, poils: 4 });
  }
  mur(18.4, 1.5, 5.4, [0, 10.5, -4.6], c(0.02), { largeur: 0.5 });
  mur(17.6, 2.2, 4.6, [0, 12.4, -4.6], c(-0.01), { largeur: 0.6 });
  for (const [y, l, z] of [
    [11.3, 0.3, -1.75],
    [9.95, 0.2, -1.82],
    [13.45, 0.26, -2.2],
  ])
    k.coup(
      [-9.2, -3, 3, 9.2].map((x) => [x, y, z]),
      [0, 0.3, 1],
      l,
      c(0.09),
      { poils: 4, leve: 0.12, franc: 0.8, varie: 0.4 },
    );

  // Tambour, coupole, lanternon, croix.
  const Z = -14;
  k.fond(
    placer(
      tournage(
        [
          [6.9, 12],
          [6.9, 15.4],
        ],
        28,
        { doux: false },
      ),
      [0, 0, Z],
    ),
    pierre,
  );
  k.couvrir((u, v, p) => p.set(Math.sin(v * 6.2832) * 7, 12.2 + u * 3.4, Z + Math.cos(v * 6.2832) * 7), c(0), {
    ...gros,
    inverser: true,
    couleurPar: () => c(A.entre(-0.05, 0.03)),
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    for (const e of [-0.05, 0.05])
      k.coup(
        [0, 0.5, 1].map((u) => [Math.sin(a + e) * 7.02, 12.9 + u * 1.7, Z + Math.cos(a + e) * 7.02]),
        [Math.sin(a), 0, Math.cos(a)],
        0.7,
        '#4a4a52',
        { poils: 3, leve: 0.1 },
      );
  }
  const R = 7.1;
  const voute = (u, v, p) => {
    const b = u * Math.PI * 0.47;
    p.set(Math.sin(v * 6.2832) * R * Math.cos(b), 15.5 + R * 1.02 * Math.sin(b), Z + Math.cos(v * 6.2832) * R * Math.cos(b));
  };
  k.fond(
    placer(
      tournage(
        Array.from({ length: 9 }, (_, i) => [R * 0.985 * Math.cos((i / 8) * 1.5), 15.45 + R * Math.sin((i / 8) * 1.5)]),
        32,
      ),
      [0, 0, Z],
    ),
    dome,
  );
  k.couvrir(voute, dome, {
    largeur: 0.85,
    longueur: 2.6,
    poils: 6,
    charge: 5,
    pas: 0.9,
    inverser: true,
    varie: 0.7,
    couleurPar: (u) => ton(dome, 0.05 * u + A.entre(-0.045, 0.045)),
  });
  k.tige(
    [
      [0, 22.3, Z],
      [0, 23.4, Z],
      [0, 24.6, Z],
    ],
    0.95,
    c(0.02),
    { tours: 8, longueur: 1.2, charge: 2 },
  );
  k.rond(1.05, 0.95, 1.05, [0, 24.9, Z], dome, { largeur: 0.4, longueur: 1 });
  k.barre([0, 25.6, Z], [0, 27, Z], 0.12, 0.12, '#c9a14a', { largeur: 0.1 });
  k.barre([-0.4, 26.5, Z], [0.4, 26.5, Z], 0.12, 0.12, '#c9a14a', { largeur: 0.1 });
}
