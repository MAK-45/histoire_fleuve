import * as THREE from 'three';
import { mix } from '../../../moteur/geo.js';

/** Cimeterre peint : deux longues faces d'acier froid, un biseau clair au tranchant, quelques entrelacs dorés près de la garde. */
export default function cimeterrePeinture(k, { lame, or }) {
  const A = k.alea;
  const H = 1.5;
  // Ligne du dos et du tranchant : la lame se creuse, puis s'élargit avant la pointe.
  const dos = (u) => [-0.05 - 0.16 * Math.sin(u * Math.PI * 0.92) + 0.3 * u ** 3, 0.17 + u * H];
  const tranchant = (u) => {
    const [x, y] = dos(u);
    const l = 0.105 + 0.085 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62) ** 2;
    return [x + l * (1 - u ** 7), y + 0.02 * u];
  };
  for (const f of [1, -1]) {
    const face = (u, v, p) => {
      const [a, b] = [dos(u), tranchant(u)];
      p.set(mix(a[0], b[0], v), mix(a[1], b[1], v), f * 0.011 * (1 - v ** 3));
    };
    k.couvrir(face, lame, {
      largeur: 0.034,
      longueur: 0.42,
      poils: 4,
      deborde: 0.002,
      penche: 0.1,
      charge: 0.3,
      inverser: f > 0,
      couleurPar: (u, v) => (v > 0.72 ? '#e4ecf0' : A.choix([lame, '#8f9fb1', '#bccad4', '#7f8fa3'])),
    });
    // Gouttière sombre et reflets.
    const ligne = (v, u0, u1) =>
      Array.from({ length: 9 }, (_, i) => {
        const p = new THREE.Vector3();
        face(mix(u0, u1, i / 8), v, p);
        return p;
      });
    k.coup(ligne(0.2, 0.03, 0.8), [0, 0, f], 0.014, '#5d6c82', { poils: 2, leve: 0.004 });
    k.coup(ligne(0.28, 0.05, 0.78), [0, 0, f], 0.007, '#f3f7f7', { poils: 1, leve: 0.0052, valeur: 0.2 });
    k.coup(ligne(0.95, 0.02, 0.97), [0, 0, f], 0.012, '#ffffff', { poils: 2, leve: 0.004, valeur: 0.25 });
    // Entrelacs gravés.
    for (let i = 0; i < 7; i++) {
      const u = 0.05 + i * 0.045;
      const p = new THREE.Vector3();
      face(u, 0.52, p);
      k.coup(
        Array.from({ length: 7 }, (_, j) => {
          const a = (j / 6) * Math.PI * 1.5 + (i % 2 ? Math.PI : 0);
          return [p.x + Math.cos(a) * 0.017, p.y + Math.sin(a) * 0.019, p.z];
        }),
        [0, 0, f],
        0.0055,
        or,
        { poils: 1, leve: 0.005 },
      );
    }
  }
  k.tige(
    [
      [-0.015, -0.12, 0],
      [0, 0, 0],
      [-0.01, 0.13, 0],
    ],
    (t) => 0.021 + 0.004 * Math.sin(t * Math.PI),
    '#3b1c22',
    { tours: 6, longueur: 0.07, charge: 0.4 },
  );
  for (let i = 0; i < 8; i++) {
    const y = -0.1 + i * 0.028;
    k.coup(
      Array.from({ length: 9 }, (_, j) => {
        const a = (j / 8) * Math.PI * 2;
        return [Math.cos(a) * 0.026 - 0.006, y + 0.012 * (j / 8), Math.sin(a) * 0.026];
      }),
      Array.from({ length: 9 }, (_, j) => [Math.cos((j / 8) * Math.PI * 2), 0, Math.sin((j / 8) * Math.PI * 2)]),
      0.006,
      or,
      { poils: 1, leve: 0.002 },
    );
  }
  k.tige(
    [
      [-0.17, 0.12, 0],
      [-0.07, 0.15, 0],
      [0.06, 0.155, 0],
      [0.17, 0.19, 0],
    ],
    (t) => 0.018 + 0.006 * Math.sin(t * Math.PI),
    or,
    { tours: 5, longueur: 0.08, charge: 0.4 },
  );
  for (const x of [-0.178, 0.18]) k.rond(0.028, 0.028, 0.028, [x, x < 0 ? 0.118 : 0.194, 0], or, { largeur: 0.016, longueur: 0.05, charge: 0.4 });
  k.rond(0.042, 0.036, 0.036, [-0.03, -0.145, 0], or, { largeur: 0.02, longueur: 0.06, charge: 0.4 });
}
