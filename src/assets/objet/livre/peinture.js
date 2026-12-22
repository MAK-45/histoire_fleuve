import * as THREE from 'three';
import { boite, grille, mix, placer } from '../../../moteur/geo.js';

const [W, H, E] = [0.27, 0.36, 0.034];

/** Livre peint : tranche en fines couches, papier crème qui bombe vers la couture, enluminures peintes touche par touche. */
export default function livrePeinture(k, { gauche, droite, cuir }) {
  for (const [s, page] of [
    [-1, gauche],
    [1, droite],
  ]) {
    k.bloc(W + 0.012, 0.008, H + 0.022, [s * (W / 2 + 0.006), 0.004, 0], cuir, { largeur: 0.03, longueur: 0.12, charge: 0.4 });
    // u : de la couture au bord ; v : du haut en bas de la page.
    const lire = (u, v) =>
      new THREE.Vector3(s * (0.004 + u * (W - 0.008)), 0.009 + E * (0.35 + 0.65 * Math.sin(Math.min(1, u * 1.9 + 0.12) * Math.PI * 0.5)) - 0.012 * u, (v - 0.5) * (H - 0.012));
    k.fond(
      grille(12, 3, (u, v, p) => p.copy(lire(u, v)).add({ x: 0, y: -0.0015, z: 0 }), { inverser: s < 0 }),
      '#cdb98c',
      { force: 0.95, voile: 0.05 },
    );
    k.fond(placer(boite(W - 0.01, E * 0.5, H - 0.014, 0.003, { coin: 1 }), [s * (W / 2), 0.009 + E * 0.25, 0]), '#d9c79c', { force: 0.9, voile: 0.05 });
    // Tranche : les feuillets.
    for (let i = 0; i < 9; i++) {
      const y = 0.011 + (E * 0.78 * i) / 9;
      for (const z of [-1, 1])
        k.coup(
          [0.02, 0.5, 0.98].map((u) => [s * u * W, y, (z * (H - 0.01)) / 2]),
          [0, 0, z],
          0.0035,
          i % 2 ? '#efe2bf' : '#b9a273',
          { poils: 1, leve: 0.001, varie: 0.4 },
        );
      k.coup(
        [-0.48, 0, 0.48].map((v) => [s * (W - 0.004), y * 0.9, v * H]),
        [s, 0, 0],
        0.0035,
        i % 2 ? '#efe2bf' : '#b9a273',
        { poils: 1, leve: 0.001, varie: 0.4 },
      );
    }
    const papier = (u, v, p) => p.copy(lire(u, v));
    k.couvrir(papier, '#eee0ba', {
      largeur: 0.03,
      longueur: 0.14,
      charge: 0.12,
      pas: 0.03,
      deborde: 0,
      varie: 0.35,
      inverser: s > 0,
      couleurPar: () => k.alea.choix(['#eee0ba', '#f3e8c8', '#e6d5a8']),
    });
    // Repère de la page, lu de gauche à droite : x et y de 0 à 1.
    const place = (x, y) => lire(s > 0 ? mix(0.09, 0.93, x) : mix(0.93, 0.09, x), mix(0.93, 0.07, y));
    let rang = 0;
    const trait = (pts, l, couleur, o = {}) =>
      k.coup(
        pts.map(([x, y]) => place(x, y)),
        [0, 1, 0],
        l,
        couleur,
        { poils: 2, leve: 0.0009 + 0.000004 * rang++, varie: 0.4, ...o },
      );
    ({ texte, paradis, enfer })[page](trait, k.alea.sous(page));
  }
  k.tige(
    [
      [0, 0.006, -H / 2 - 0.008],
      [0, 0.006, 0],
      [0, 0.006, H / 2 + 0.008],
    ],
    0.0075,
    cuir,
    { tours: 6, longueur: 0.1 },
  );
}

function texte(trait, A) {
  // Lettrine, puis des lignes de mots.
  for (let i = 0; i < 4; i++)
    trait(
      [
        [0.02 + i * 0.035, 0.86],
        [0.02 + i * 0.035, 0.98],
      ],
      0.008,
      i % 2 ? '#a3282a' : '#c9963a',
      { leve: 0.002 },
    );
  for (let l = 0; l < 21; l++) {
    const y = 0.97 - l * 0.047;
    let x = l < 3 ? 0.18 : 0;
    const fin = l === 20 ? 0.45 : 1;
    while (x < fin - 0.03) {
      const m = Math.min(fin - x, A.entre(0.04, 0.13));
      trait(
        [
          [x, y],
          [x + m / 2, y + A.entre(-0.002, 0.002)],
          [x + m, y],
        ],
        0.0042,
        A.choix(['#4a3a34', '#5d4a40', '#3d302e']),
        { poils: 1 },
      );
      x += m + 0.022;
    }
  }
}

function cadre(trait, a, b) {
  for (const [l, c, e] of [
    [0.013, a, 0],
    [0.004, b, 0.012],
  ])
    for (const p of [
      [
        [e, e],
        [0.5, e],
        [1 - e, e],
      ],
      [
        [1 - e, e],
        [1 - e, 0.5],
        [1 - e, 1 - e],
      ],
      [
        [1 - e, 1 - e],
        [0.5, 1 - e],
        [e, 1 - e],
      ],
      [
        [e, 1 - e],
        [e, 0.5],
        [e, e],
      ],
    ])
      trait(p, l, c, { leve: 0.0034, poils: 3, franc: 0.8 });
}

function paradis(trait, A) {
  for (let i = 0; i < 230; i++) {
    const [x, y] = [A.entre(0.06, 0.94), 0.36 + 0.6 * ((i % 46) / 45)];
    trait(
      [
        [x - 0.07, y],
        [x, y + 0.006],
        [x + 0.07, y],
      ].map(([a, b]) => [Math.min(0.99, Math.max(0.01, a)), b]),
      0.013,
      y > 0.72 ? A.choix(['#f3c95c', '#f7d987', '#eab743']) : A.choix(['#8fc0d2', '#a9d2da', '#c6dfd4', '#f0d998']),
      { poils: 3 },
    );
  }
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    trait(
      [
        [0.5 + Math.cos(a) * 0.075, 0.8 + Math.sin(a) * 0.056],
        [0.5 + Math.cos(a) * 0.19, 0.8 + Math.sin(a) * 0.14],
      ],
      0.0045,
      i % 2 ? '#fff3c4' : '#e09a2c',
    );
  }
  for (let i = 0; i < 6; i++)
    trait(
      [
        [0.45, 0.775 + i * 0.01],
        [0.5, 0.778 + i * 0.01],
        [0.55, 0.775 + i * 0.01],
      ],
      0.008,
      '#fffbe8',
      { leve: 0.0028 },
    );
  for (const [x, y] of [
    [0.2, 0.66],
    [0.8, 0.63],
    [0.3, 0.9],
    [0.74, 0.92],
  ])
    for (let i = 0; i < 6; i++)
      trait(
        [
          [x - 0.08 + i * 0.02, y + 0.008 * Math.sin(i * 2)],
          [x - 0.03 + i * 0.02, y + 0.02],
          [x + 0.02 + i * 0.012, y],
        ],
        0.013,
        A.choix(['#fffdf2', '#f3ece0', '#dfe4e6']),
        { poils: 3, leve: 0.0028 },
      );
  // Jardin, rivière, arbres aux fruits rouges.
  for (let i = 0; i < 150; i++) {
    const [x, y] = [A.entre(0.05, 0.95), 0.03 + 0.33 * ((i % 25) / 24)];
    trait(
      [
        [x - 0.045, y],
        [x, y + 0.012],
        [x + 0.045, y],
      ].map(([a, b]) => [Math.min(0.99, Math.max(0.01, a)), b]),
      0.014,
      A.choix(['#5d9a4c', '#74ae57', '#4b8445', '#93c069']),
      { poils: 3, leve: 0.0024 },
    );
  }
  for (let i = 0; i < 5; i++)
    trait(
      [
        [0.5 + i * 0.012, 0.36],
        [0.44 + i * 0.018, 0.24],
        [0.56 + i * 0.022, 0.13],
        [0.46 + i * 0.03, 0.02],
      ],
      0.0085,
      A.choix(['#5fa8c4', '#8cc6d6', '#3f88ab']),
      { leve: 0.0032 },
    );
  for (const [x, y, r] of [
    [0.2, 0.33, 0.12],
    [0.8, 0.3, 0.13],
  ]) {
    trait(
      [
        [x, y - 0.13],
        [x + 0.008, y - 0.05],
        [x, y],
      ],
      0.009,
      '#7a4d2c',
      { leve: 0.0034 },
    );
    for (let i = 0; i < 26; i++) {
      const [a, d] = [i * 2.4, r * Math.sqrt((i + 0.5) / 26)];
      const [u, v] = [x + Math.cos(a) * d, y + 0.05 + Math.sin(a) * d * 0.72];
      trait(
        [
          [u - 0.022, v],
          [u + 0.022, v + 0.008],
        ],
        0.012,
        A.choix(['#2f7444', '#438a4c', '#5ea354']),
        { leve: 0.0038 },
      );
    }
    for (let i = 0; i < 6; i++)
      trait(
        [
          [x + Math.cos(i * 1.9) * r * 0.62, y + 0.05 + Math.sin(i * 1.9) * r * 0.45],
          [x + Math.cos(i * 1.9) * r * 0.62 + 0.014, y + 0.052 + Math.sin(i * 1.9) * r * 0.45],
        ],
        0.0075,
        '#c5302c',
        { leve: 0.0046 },
      );
  }
  cadre(trait, '#c8942f', '#2f5f93');
}

function enfer(trait, A) {
  for (let i = 0; i < 330; i++) {
    const [x, y] = [A.entre(0.06, 0.94), 0.03 + 0.94 * ((i % 66) / 65)];
    trait(
      [
        [x - 0.06, y - 0.01],
        [x, y + 0.008],
        [x + 0.06, y],
      ].map(([a, b]) => [Math.min(0.99, Math.max(0.01, a)), b]),
      0.014,
      y > 0.6 ? A.choix(['#3a141c', '#4d1a20', '#2a1018', '#651f22']) : A.choix(['#7d211f', '#98291f', '#5e1a1d', '#b23a21']),
      { poils: 3 },
    );
  }
  const flamme = (x, y, h, l) => {
    const c = A.signe() * 0.03;
    for (const [kh, kl, t] of [
      [1, 1, '#d5441f'],
      [0.72, 0.62, '#f08a2a'],
      [0.45, 0.32, '#ffd471'],
    ])
      trait(
        [
          [x, y],
          [x + c, y + h * kh * 0.4],
          [x - c * 0.6, y + h * kh * 0.75],
          [x + c * 0.5, y + h * kh],
        ],
        l * kl,
        t,
        { leve: 0.003 },
      );
  };
  for (let i = 0; i < 17; i++) flamme(0.05 + i * 0.056, 0.02, A.entre(0.14, 0.32), 0.013);
  // Un diable cornu, sa fourche ; à ses pieds, un chaudron.
  const noir = { leve: 0.0044, poils: 2 };
  trait(
    [
      [0.57, 0.36],
      [0.6, 0.48],
      [0.58, 0.61],
    ],
    0.034,
    '#170d13',
    noir,
  );
  trait(
    [
      [0.52, 0.18],
      [0.545, 0.28],
      [0.575, 0.4],
    ],
    0.014,
    '#170d13',
    noir,
  );
  trait(
    [
      [0.66, 0.18],
      [0.64, 0.28],
      [0.605, 0.4],
    ],
    0.014,
    '#170d13',
    noir,
  );
  trait(
    [
      [0.565, 0.6],
      [0.58, 0.67],
      [0.6, 0.7],
    ],
    0.024,
    '#170d13',
    noir,
  );
  for (const s of [-1, 1]) {
    trait(
      [
        [0.585 + s * 0.022, 0.69],
        [0.585 + s * 0.05, 0.735],
        [0.585 + s * 0.038, 0.79],
      ],
      0.0062,
      '#170d13',
      noir,
    );
    trait(
      [
        [0.6 + s * 0.03, 0.56],
        [0.6 + s * 0.17, 0.68],
        [0.6 + s * 0.26, 0.56],
        [0.6 + s * 0.16, 0.5],
      ],
      0.012,
      '#2c1119',
      { leve: 0.004 },
    );
    trait(
      [
        [0.585 + s * 0.012, 0.665],
        [0.585 + s * 0.02, 0.668],
      ],
      0.005,
      '#ffcf5a',
      { leve: 0.0056, poils: 1 },
    );
  }
  trait(
    [
      [0.56, 0.56],
      [0.46, 0.5],
      [0.4, 0.55],
    ],
    0.011,
    '#170d13',
    noir,
  );
  trait(
    [
      [0.4, 0.3],
      [0.4, 0.55],
      [0.4, 0.82],
    ],
    0.0052,
    '#c99a4b',
    { leve: 0.005 },
  );
  for (const d of [-0.035, 0, 0.035])
    trait(
      [
        [0.4 + d * 0.6, 0.8],
        [0.4 + d, 0.84],
        [0.4 + d, 0.9],
      ],
      0.0046,
      '#c99a4b',
      { leve: 0.005 },
    );
  for (let i = 0; i < 6; i++)
    trait(
      [
        [0.14 + i * 0.006, 0.31 - i * 0.022],
        [0.25, 0.295 - i * 0.024],
        [0.36 - i * 0.006, 0.31 - i * 0.022],
      ],
      0.01,
      i ? '#1b1218' : '#e0a23c',
      { leve: 0.0046 + i * 0.0002 },
    );
  for (const x of [0.19, 0.25, 0.31]) {
    trait(
      [
        [x, 0.32],
        [x + 0.004, 0.36],
      ],
      0.012,
      '#e9c7a4',
      { leve: 0.0044 },
    );
    for (const s of [-1, 1])
      trait(
        [
          [x + s * 0.008, 0.33],
          [x + s * 0.026, 0.385],
          [x + s * 0.016, 0.42],
        ],
        0.0042,
        '#e9c7a4',
        { leve: 0.0044, poils: 1 },
      );
  }
  for (let i = 0; i < 6; i++) flamme(0.13 + i * 0.05, 0.05, 0.15, 0.01);
  cadre(trait, '#2b1216', '#c8942f');
}
