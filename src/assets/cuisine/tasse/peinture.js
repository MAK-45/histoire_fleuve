/** Tasse peinte : la paroi tourne en touches courbes, le café est une seule tache brune avec son reflet. */
export default function tassePeinture(k) {
  const creme = '#f4e8cc';
  const tour = (r0, y0, r1, y1, couleur, o = {}) =>
    k.couvrir(
      (u, v, p) => {
        const a = u * Math.PI * 2;
        const r = r0 + (r1 - r0) * v;
        p.set(Math.cos(a) * r, y0 + (y1 - y0) * v, Math.sin(a) * r);
      },
      couleur,
      // Touches courtes et courbes finement découpées : la lumière tourne autour de la tasse, même vue de tout près.
      { largeur: 0.018, longueur: 0.062, boucle: true, inverser: true, charge: 0.28, pas: 0.0045, poils: 6, varie: 0.6, ...o },
    );
  k.tige(
    [
      [0.04, 0.076, 0],
      [0.069, 0.08, 0],
      [0.077, 0.053, 0],
      [0.062, 0.026, 0],
      [0.04, 0.027, 0],
    ],
    0.0075,
    creme,
    { tours: 4, longueur: 0.06, charge: 0.28 },
  );
  tour(0.032, 0.002, 0.046, 0.05, creme);
  tour(0.046, 0.045, 0.046, 0.097, creme);
  tour(0.0482, 0.056, 0.0482, 0.076, '#3f94a0', { largeur: 0.012, varie: 0.5, charge: 0.15 });
  tour(0.041, 0.097, 0.034, 0.074, '#e6d2ae', { inverser: true, largeur: 0.012 });
  k.couvrir((u, v, p) => p.set((u - 0.5) * 0.074 * Math.sqrt(Math.max(0.05, 1 - (v * 2 - 1) ** 2)), 0.079, (v - 0.5) * 0.074), '#6a3a22', {
    largeur: 0.018,
    longueur: 0.06,
    inverser: true,
    deborde: 0.001,
  });
  k.coup(
    [
      [-0.018, 0.0815, 0.006],
      [-0.004, 0.0815, 0.017],
      [0.014, 0.0815, 0.016],
    ],
    [0, 1, 0],
    0.006,
    '#d79b62',
    { leve: 0.001 },
  );
}
