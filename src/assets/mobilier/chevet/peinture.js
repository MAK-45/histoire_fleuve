import { ton } from '../../../moteur/couleurs.js';
import { tournage, placer } from '../../../moteur/geo.js';

/** Chevet peint : corps de bois sombre, filets clairs au tiroir et à la porte, marbre veiné. */
export default function chevetPeinture(k, { bois, fioles }) {
  const A = k.alea;
  const t = (dl) => ton(bois, dl);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) k.barre([x * 0.19, 0, z * 0.155], [x * 0.185, 0.14, z * 0.15], [0.032, 0.042], [0.032, 0.042], t(-0.02), { largeur: 0.03, longueur: 0.12 });
  k.bloc(0.42, 0.56, 0.35, [0, 0.41, 0], bois, { largeur: 0.045, longueur: 0.3 });
  const filet = (x0, y0, x1, y1, c) =>
    k.coup(
      [
        [x0, y0, 0.176],
        [(x0 + x1) / 2, (y0 + y1) / 2, 0.176],
        [x1, y1, 0.176],
      ],
      [0, 0, 1],
      0.01,
      c,
      { poils: 2, leve: 0.01, varie: 0.3 },
    );
  for (const [y0, y1] of [
    [0.55, 0.665],
    [0.16, 0.52],
  ]) {
    filet(-0.175, y1, 0.175, y1, t(-0.14));
    filet(-0.175, y0, -0.175, y1, t(-0.12));
    filet(-0.175, y0, 0.175, y0, t(0.12));
    filet(0.175, y0, 0.175, y1, t(0.09));
  }
  k.rond(0.014, 0.014, 0.014, [0, 0.607, 0.192], '#d9a540', { largeur: 0.01, longueur: 0.03, charge: 0.4 });
  k.rond(0.014, 0.014, 0.014, [0.14, 0.36, 0.192], '#d9a540', { largeur: 0.01, longueur: 0.03, charge: 0.4 });
  k.bloc(0.46, 0.028, 0.39, [0, 0.704, 0.004], '#d8d2cb', { largeur: 0.06, longueur: 0.26, couleurPar: () => A.choix(['#d8d2cb', '#c9c4c4', '#e6e0d6', '#bdb8bd']) });
  for (let i = 0; i < 6; i++) {
    const [x, z] = [A.entre(-0.18, 0.1), A.entre(-0.14, 0.14)];
    k.coup(
      [
        [x, 0.718, z],
        [x + 0.05, 0.718, z + A.entre(-0.02, 0.03)],
        [x + 0.11, 0.718, z + A.entre(-0.03, 0.05)],
      ],
      [0, 1, 0],
      0.006,
      '#8f8a94',
      { poils: 1, leve: 0.006 },
    );
  }
  if (!fioles) return;
  const flacon = (x, z, r, h, verre, bouchon) => {
    const g = tournage(
      [
        [0, 0],
        [r, 0.002],
        [r, h * 0.62],
        [r * 0.45, h * 0.78],
        [r * 0.42, h],
        [0, h],
      ],
      14,
      { doux: false },
    );
    k.fond(placer(g, [x, 0.719, z]), verre, { force: 0.8, voile: 0.1 });
    k.couvrir(
      (u, v, p) => {
        const a = u * Math.PI * 2;
        const q = v < 0.62 ? r : r * (0.45 + 0.55 * Math.max(0, 1 - (v - 0.62) / 0.16));
        p.set(x + Math.cos(a) * q, 0.719 + v * h, z + Math.sin(a) * q);
      },
      verre,
      { largeur: 0.016, longueur: 0.04, boucle: true, inverser: true, charge: 0.3 },
    );
    k.bloc(r * 1.5, h * 0.26, 0.002, [x, 0.719 + h * 0.32, z + r * 1.02], '#efe3c6', { largeur: 0.014, longueur: 0.03, cachees: ['z-'], charge: 0.3 });
    k.rond(r * 0.42, 0.012, r * 0.42, [x, 0.719 + h + 0.008, z], bouchon, { largeur: 0.01, longueur: 0.02, charge: 0.3 });
  };
  flacon(-0.16, 0.08, 0.026, 0.13, '#5b3a1f', '#c49a63');
  flacon(-0.1, 0.12, 0.02, 0.09, '#3f6b63', '#c49a63');
  flacon(-0.17, 0.0, 0.022, 0.16, '#7a5a2a', '#b98950');
}
