import { ton } from '../../../moteur/couleurs.js';
import { grille, mix } from '../../../moteur/geo.js';

const L = 11;

/** Voilier peint : bordages en touches qui filent de la poupe à la proue, gréement en traits secs. */
export default function voilierPeinture(k, { coque, lisse, voile, voiles, roulis }) {
  const corps = k.groupe('bateau', (g) => {
    const A = g.alea;
    const demi = (u) => 1.65 * Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.92)) ** 0.62 * (u > 0.86 ? 1 - ((u - 0.86) / 0.14) ** 2 * 0.94 : 1);
    const pontY = (u) => 0.95 + 0.75 * (2 * u - 0.86) ** 2;
    const flanc = (s) => (u, v, p) => {
      const h = v ** 0.75;
      p.set(s * demi(u) * (0.35 + 0.65 * Math.sin(h * Math.PI * 0.5)), mix(-0.7, pontY(u), v), (u - 0.5) * L + 0.5 * (u - 0.5) * v);
    };
    for (const s of [-1, 1]) {
      g.fond(grille(22, 8, flanc(s), { inverser: s < 0 }), coque, { force: 0.7 });
      g.couvrir(flanc(s), coque, {
        largeur: 0.2,
        longueur: 1.3,
        poils: 6,
        pas: 0.3,
        charge: 3,
        inverser: s < 0,
        couleurPar: (u, v) => (v > 0.86 ? ton(lisse, A.entre(-0.05, 0.04)) : v < 0.4 ? ton('#7d3a2c', A.entre(-0.05, 0.05)) : ton(coque, A.entre(-0.04, 0.05))),
      });
    }
    const pont = (u, v, p) => p.set((v - 0.5) * 2 * demi(u) * 0.96, pontY(u) - 0.16, (u - 0.5) * L * 1.02);
    g.fond(grille(16, 4, pont), '#a87c50', { force: 0.6 });
    g.couvrir(pont, '#b58a5c', { largeur: 0.16, longueur: 1.2, pas: 0.4, charge: 2, inverser: false });
    // Étambot, gouvernail, rouf.
    g.bloc(0.16, 1.7, 0.5, [0, 0.35, -L / 2 - 0.25], ton(coque, 0.04), { largeur: 0.12, longueur: 0.7, charge: 2 });
    g.bloc(1.5, 0.75, 1.7, [0, 1.35, -L * 0.3], '#c9b48a', { largeur: 0.16, longueur: 0.7, charge: 2 });
    for (const z of [-0.45, 0.45])
      g.coup(
        [
          [0.77, 1.35, -L * 0.3 + z - 0.14],
          [0.77, 1.35, -L * 0.3 + z + 0.14],
        ],
        [1, 0, 0],
        0.26,
        '#3b4650',
        { poils: 3, leve: 0.03 },
      );
    const bois = '#9a6a3c';
    g.tige(
      [
        [0, 1.45, L / 2 - 0.4],
        [0, 1.95, L / 2 + 0.9],
        [0, 2.4, L / 2 + 2],
      ],
      (t) => mix(0.13, 0.06, t),
      bois,
      { tours: 6, longueur: 0.9, charge: 2 },
    );
    const cordage = (a, b, l = 0.022, mou = 0.02) =>
      g.coup([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) - mou * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mix(a[2], b[2], 0.5)], b], [1, 0, 0.35], l, '#4b3b34', {
        poils: 1,
        leve: 0,
        varie: 0.3,
      });
    for (const [z, h] of [
      [1.5, 9.6],
      [-2.4, 8.7],
    ]) {
      g.tige(
        [
          [0, 0.6, z],
          [0, h * 0.5, z - 0.04],
          [0, h, z - 0.12],
        ],
        (t) => mix(0.14, 0.065, t),
        bois,
        { tours: 7, longueur: 1.1, charge: 2 },
      );
      g.rond(0.1, 0.1, 0.1, [0, h + 0.08, z - 0.12], '#d3a94c', { largeur: 0.07, longueur: 0.16 });
      for (const s of [-1, 1]) for (const d of [-0.55, 0, 0.55]) cordage([s * demi((z + d) / L + 0.5) * 0.98, pontY((z + d) / L + 0.5), z + d], [0, h * 0.84, z - 0.1], 0.026, 0);
      for (let i = 1; i < 9; i++)
        for (const s of [-1, 1]) {
          const u = i / 10;
          const x = s * mix(demi(z / L + 0.5) * 0.98, 0, u);
          const y = mix(pontY(z / L + 0.5), h * 0.84, u);
          g.coup(
            [
              [x, y, z - 0.55 * (1 - u) - 0.05],
              [x, y, z + 0.55 * (1 - u) - 0.05],
            ],
            [s, 0, 0],
            0.02,
            '#4b3b34',
            { poils: 1, leve: 0 },
          );
        }
      // Bôme et corne ; entre les deux, la toile.
      const [b0, b1] = [
        [0, 2.35, z - 0.15],
        [0, 2.75, z - 3.3],
      ];
      const [c0, c1] = [
        [0, h * 0.68, z - 0.16],
        [0, h * 0.9, z - 2.6],
      ];
      g.tige([b0, [0, 2.52, z - 1.7], b1], 0.075, bois, { tours: 5, longueur: 0.9, charge: 2 });
      if (voiles === 'hautes') {
        g.tige([c0, [0, h * 0.79, z - 1.4], c1], 0.06, bois, { tours: 5, longueur: 0.9, charge: 2 });
        const toile = (u, v, p) => {
          const a = [0, 1, 2].map((i) => mix(b0[i], b1[i], u));
          const c = [0, 1, 2].map((i) => mix(c0[i], c1[i], u));
          p.set(0.55 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI * 0.9) + 0.03, mix(a[1], c[1], v), mix(a[2], c[2], v));
        };
        g.fond(grille(10, 10, toile), voile, { force: 0.85, voile: 0.1 });
        for (const inverser of [false, true])
          g.couvrir((u, v, p) => toile(v, u, p), voile, {
            largeur: 0.3,
            longueur: 1.6,
            pas: 0.4,
            charge: 3,
            inverser,
            varie: 0.5,
            couleurPar: () => ton(voile, A.entre(-0.05, 0.05)),
          });
      } else {
        g.tige(
          [
            [0, 2.55, z - 0.3],
            [0.05, 2.75, z - 1.7],
            [0, 2.95, z - 3.1],
          ],
          (t) => 0.2 - 0.07 * Math.abs(2 * t - 1),
          voile,
          { tours: 8, longueur: 0.7, charge: 2, couleurPar: () => ton(voile, A.entre(-0.06, 0.05)) },
        );
        for (let i = 0; i < 6; i++)
          g.coup(
            Array.from({ length: 7 }, (_, j) => [Math.sin(j) * 0.21, mix(2.6, 2.93, i / 5) + Math.cos(j) * 0.21, z - 0.4 - i * 0.52]),
            [1, 0.3, 0],
            0.03,
            '#5d4a3c',
            { poils: 1, leve: 0.03 },
          );
      }
      cordage(b1, [0, h * 0.96, z - 0.12], 0.02, 0);
    }
    cordage([0, 9.4, 1.4], [0, 2.4, L / 2 + 1.95], 0.024, 0.01);
    cordage([0, 7.4, 1.4], [0, 1.8, L / 2 + 0.6], 0.024, 0.01);
    cordage([0, 9.3, 1.4], [0, 8.5, -2.5], 0.02, 0.03);
    cordage([0, 8.5, -2.5], [0, 1.9, -L / 2], 0.022, 0.01);
  });
  if (!roulis) return undefined;
  return (t) => {
    corps.rotation.z = 0.012 * roulis * Math.sin(t * 0.8);
    corps.rotation.x = 0.006 * roulis * Math.sin(t * 0.53 + 1);
    corps.position.y = 0.03 * roulis * Math.sin(t * 0.7 + 2);
  };
}
