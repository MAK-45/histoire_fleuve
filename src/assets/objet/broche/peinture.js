import { mix } from '../../../moteur/geo.js';

const DORE = ['#c8782e', '#dd9443', '#ab5a22', '#d3853a', '#bd6a29'];

/** Broche peinte : peau rôtie en petites touches qui suivent la forme, plus sombre aux bouts, luisante sur le dos. */
export default function brochePeinture(k, { viande, tour, longueur: L, hauteur: H }) {
  const A = k.alea;
  for (const s of [-1, 1]) {
    const x = (s * L) / 2;
    k.tige(
      [
        [x + s * 0.03, 0, 0],
        [x, H * 0.5, 0.006],
        [x, H - 0.05, 0],
      ],
      0.017,
      '#6b4a34',
      { tours: 6, longueur: 0.16 },
    );
    for (const c of [-1, 1])
      k.tige(
        [
          [x, H - 0.06, 0],
          [x, H - 0.02, c * 0.04],
          [x, H + 0.075, c * 0.055],
        ],
        (t) => 0.013 - 0.004 * t,
        '#76523a',
        { tours: 5, longueur: 0.09 },
      );
  }
  const axe = k.groupe(
    'axe',
    (g) => {
      g.tige(
        [
          [-L / 2 - 0.1, 0, 0],
          [0, 0, 0],
          [L / 2 + 0.08, 0, 0],
        ],
        0.0095,
        '#6d727c',
        { tours: 5, longueur: 0.2 },
      );
      g.tige(
        [
          [L / 2 + 0.07, 0, 0],
          [L / 2 + 0.085, -0.06, 0],
          [L / 2 + 0.1, -0.12, 0],
          [L / 2 + 0.17, -0.125, 0],
        ],
        0.009,
        '#6d727c',
        { tours: 5, longueur: 0.1 },
      );
      g.rond(0.045, 0.019, 0.019, [L / 2 + 0.2, -0.125, 0], '#8a5a36', { largeur: 0.014, longueur: 0.05 });
      (viande === 'cochon' ? cochon : poulet)(g, A);
    },
    { pos: [0, H, 0] },
  );
  return tour ? (t) => (axe.rotation.x = (t / tour) * Math.PI * 2) : undefined;
}

/** Touches de graisse qui brillent, posées sur le dessus d'un volume rond. */
function luire(g, [x, y, z], [rx, ry, rz], n, l = 0.05) {
  const B = g.alea;
  for (let i = 0; i < n; i++) {
    const [a, b] = [B.entre(-1.1, 1.1), B.entre(-0.7, 0.7)];
    const lire = (c) => [x + rx * Math.sin(b + c), y + ry * Math.cos(b + c) * Math.cos(a), z + rz * Math.cos(b + c) * Math.sin(a)];
    const q = l / rx / 2;
    g.coup([lire(-q), lire(0), lire(q)], [Math.sin(b), Math.cos(a), Math.sin(a)], B.entre(0.006, 0.013), '#ffe0a0', { poils: 2, leve: 0.004, valeur: 0.3, varie: 0.3 });
  }
}

function poulet(g) {
  const B = g.alea;
  const peau = { largeur: 0.024, longueur: 0.075, charge: 0.6, couleurPar: () => B.choix(DORE) };
  g.rond(0.155, 0.105, 0.115, [0, 0, 0], DORE[0], { ...peau, rot: [0, 0, 0.08] });
  g.rond(0.09, 0.075, 0.1, [0.07, 0.03, 0], DORE[1], peau);
  g.rond(0.035, 0.03, 0.032, [0.165, 0.02, 0], '#a9591f', { ...peau, largeur: 0.016, longueur: 0.04 });
  for (const s of [-1, 1]) {
    // Cuisse ramenée contre le corps, pilon croisé, os nu au bout.
    g.rond(0.075, 0.05, 0.045, [-0.075, 0.018, s * 0.09], DORE[3], { ...peau, rot: [0, s * 0.35, 0.35] });
    g.tige(
      [
        [-0.095, 0.02, s * 0.098],
        [-0.15, 0.045, s * 0.07],
        [-0.205, 0.05, s * 0.036],
      ],
      (t) => mix(0.034, 0.014, t),
      DORE[2],
      { tours: 8, longueur: 0.06, couleurPar: () => B.choix(DORE) },
    );
    g.rond(0.016, 0.014, 0.014, [-0.215, 0.05, s * 0.033], '#efdfbf', { largeur: 0.009, longueur: 0.02, charge: 0.4 });
    g.tige(
      [
        [0.085, 0.02, s * 0.1],
        [0.025, -0.005, s * 0.132],
        [0.075, -0.035, s * 0.13],
        [0.12, -0.03, s * 0.108],
      ],
      (t) => mix(0.024, 0.011, t),
      DORE[4],
      { tours: 7, longueur: 0.055, couleurPar: () => B.choix(DORE) },
    );
  }
  // Ficelle de cuisine.
  for (const x of [-0.045, 0.055])
    g.coup(
      Array.from({ length: 13 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return [x + 0.012 * Math.sin(a), Math.sin(a) * 0.112, Math.cos(a) * 0.121];
      }),
      Array.from({ length: 13 }, (_, i) => [0, Math.sin((i / 12) * Math.PI * 2), Math.cos((i / 12) * Math.PI * 2)]),
      0.006,
      '#efe4cb',
      { poils: 2, leve: 0.004, varie: 0.2, franc: 1 },
    );
  luire(g, [0, 0, 0], [0.155, 0.107, 0.117], 16);
}

function cochon(g) {
  const B = g.alea;
  const cuir = ['#bf6a34', '#d2824a', '#a4552a', '#cb763d', '#b36131'];
  const peau = { largeur: 0.036, longueur: 0.12, couleurPar: () => B.choix(cuir) };
  g.rond(0.34, 0.145, 0.15, [-0.03, 0, 0], cuir[0], { ...peau, e2: 0.92 });
  g.rond(0.17, 0.15, 0.155, [0.15, 0.012, 0], cuir[1], peau);
  g.rond(0.17, 0.15, 0.16, [-0.23, 0.008, 0], cuir[3], peau);
  // Tête : front bombé, groin retroussé, oreilles rabattues, yeux clos.
  g.rond(0.125, 0.105, 0.108, [0.385, 0.012, 0], cuir[1], { ...peau, largeur: 0.03, longueur: 0.09 });
  g.rond(0.085, 0.058, 0.062, [0.49, -0.018, 0], cuir[3], { ...peau, largeur: 0.024, longueur: 0.07 });
  g.rond(0.02, 0.046, 0.05, [0.565, -0.014, 0], '#d98f63', { largeur: 0.018, longueur: 0.05 });
  for (const s of [-1, 1]) {
    g.coup(
      [
        [0.586, -0.004, s * 0.017],
        [0.587, -0.02, s * 0.02],
      ],
      [1, 0, 0],
      0.014,
      '#4a2318',
      { poils: 2, leve: 0.004, varie: 0.2 },
    );
    g.coup(
      [
        [0.42, 0.055, s * 0.088],
        [0.447, 0.045, s * 0.086],
        [0.472, 0.05, s * 0.074],
      ],
      [0.4, 0.5, s],
      0.009,
      '#3e1d15',
      { poils: 2, leve: 0.008, varie: 0.2 },
    );
    g.coup(
      [
        [0.53, -0.056, s * 0.03],
        [0.49, -0.062, s * 0.056],
        [0.44, -0.05, s * 0.08],
      ],
      [0.2, -0.6, s],
      0.008,
      '#5b2a1a',
      { poils: 2, leve: 0.008, varie: 0.2 },
    );
    for (let i = 0; i < 4; i++)
      g.coup(
        [
          [0.335 + 0.008 * i, 0.085, s * (0.05 + 0.012 * i)],
          [0.37 + 0.006 * i, 0.115 - 0.012 * i, s * (0.095 + 0.006 * i)],
          [0.415, 0.1 - 0.012 * i, s * 0.118],
        ],
        [0.3, 0.8, s * 0.6],
        0.03,
        B.choix(['#a4552a', '#8f4524', '#c4713c']),
        { poils: 4, leve: 0.004 + 0.003 * i },
      );
    // Pattes tirées vers l'avant et vers l'arrière, onglons sombres.
    for (const [a, b] of [
      [
        [0.2, -0.08, s * 0.1],
        [0.47, -0.15, s * 0.075],
      ],
      [
        [-0.26, -0.07, s * 0.105],
        [-0.55, -0.1, s * 0.07],
      ],
    ]) {
      g.tige([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) - 0.02, a[2] * 1.05], b], (t) => mix(0.052, 0.021, t), cuir[2], {
        tours: 8,
        longueur: 0.1,
        couleurPar: () => B.choix(cuir),
      });
      g.rond(0.03, 0.021, 0.022, [b[0] + Math.sign(b[0]) * 0.018, b[1], b[2]], '#3a2019', { largeur: 0.014, longueur: 0.04 });
    }
  }
  g.tige(
    Array.from({ length: 10 }, (_, i) => [-0.375 - 0.009 * i, 0.06 + 0.024 * Math.sin(i * 1.25), 0.024 * Math.cos(i * 1.25)]),
    0.0085,
    cuir[2],
    { tours: 4, longueur: 0.05, seg: 26 },
  );
  // Croisillons entaillés dans le cuir.
  for (let i = 0; i < 9; i++)
    for (const c of [-1, 1]) {
      const x0 = mix(-0.32, 0.2, i / 8);
      const lire = (u) => {
        const a = c * mix(-0.95, 0.95, u);
        return [
          x0 + 0.11 * u,
          0.152 * Math.cos(a) * Math.sqrt(Math.max(0.2, 1 - ((x0 + 0.02) / 0.42) ** 2)),
          0.157 * Math.sin(a) * Math.sqrt(Math.max(0.2, 1 - ((x0 + 0.02) / 0.42) ** 2)),
        ];
      };
      g.coup([0, 0.25, 0.5, 0.75, 1].map(lire), [0, 1, 0], 0.007, '#7a3a1e', { poils: 2, leve: 0.006, varie: 0.3 });
    }
  luire(g, [-0.03, 0.004, 0], [0.34, 0.15, 0.155], 22, 0.08);
}
