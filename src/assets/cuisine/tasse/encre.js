import { tournage, tube } from '../../../moteur/geo.js';

/** Tasse à la plume : liseré peint, anse d'un seul trait, boisson noire. */
export default function tasseEncre(k) {
  k.aplat(
    tournage(
      [
        [0, 0],
        [0.03, 0],
        [0.037, 0.006],
        [0.043, 0.04],
        [0.044, 0.095],
        [0.0405, 0.096],
        [0.039, 0.082],
        [0.0, 0.08],
      ],
      28,
      { doux: false, angle: 0.8 },
    ),
    '#fdf6e6',
  );
  k.aplat(
    tube(
      [
        [0.041, 0.077, 0],
        [0.066, 0.078, 0],
        [0.071, 0.052, 0],
        [0.058, 0.028, 0],
        [0.041, 0.03, 0],
      ],
      0.0065,
      { segL: 14, segR: 8 },
    ),
    '#fdf6e6',
  );
  k.aplat(
    tournage(
      [
        [0, 0.083],
        [0.0385, 0.083],
        [0.0385, 0.081],
        [0, 0.081],
      ],
      24,
      { doux: false, angle: 0.8 },
    ),
    '#4a2a1f',
    { cerne: false, ombre: false },
  );
  const rond = (r, y, ep, couleur) => {
    const pts = [];
    for (let i = 0; i <= 28; i++) pts.push([Math.cos((i / 28) * Math.PI * 2) * r, y, Math.sin((i / 28) * Math.PI * 2) * r]);
    k.trait(pts, ep, { n: 28, tremble: 0.0004, plume: [1, 1], ...(couleur && { couleur }) });
  };
  rond(0.0442, 0.074, 0.008, '#2f7f8f');
  rond(0.0425, 0.0962, 0.0026);
  rond(0.0385, 0.0835, 0.0022);
}
