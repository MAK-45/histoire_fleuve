import * as THREE from 'three';

/** Turban peint : des boudins d'étoffe qui se croisent sur le front, chacun brossé dans le sens du pli. */
export default function turbanPeinture(k, { couleur, calotte, tete: [a, b] }) {
  const A = k.alea;
  const ton = (dl, dh = 0) => new THREE.Color(couleur).offsetHSL(dh, 0, dl);
  const tons = [ton(0), ton(0.05), ton(-0.05, 0.01), ton(-0.02, -0.01), ton(0.08)];
  k.rond(a * 0.8, 0.1, b * 0.8, [0, 0.15, -0.012], calotte, { largeur: 0.03, longueur: 0.08, charge: 0.5 });
  k.rond(a * 1.16, 0.085, b * 1.14, [0, 0.065, -0.012], ton(-0.14), { largeur: 0.04, longueur: 0.1, charge: 0.5 });
  // Tours successifs : le bandeau, trois gros boudins qui se croisent, puis deux plus serrés.
  const tours = [
    [1.12, 0.004, 0.02, 0.05],
    [1.3, 0.04, 0.045, 0.3],
    [1.36, 0.082, 0.046, -0.28],
    [1.26, 0.126, 0.043, 0.24],
    [1.0, 0.165, 0.036, -0.18],
    [0.72, 0.19, 0.03, 0.14],
  ];
  tours.forEach(([r, y, epais, pente], i) => {
    const N = 20;
    const pts = Array.from({ length: N + 1 }, (_, j) => {
      const t = (j / N) * Math.PI * 2 + i * 1.3;
      const [x, z] = [Math.sin(t) * a * r, Math.cos(t) * b * r];
      return [x, y + x * pente + 0.012 * Math.cos(t), z - 0.012];
    });
    k.tige(pts, (t) => epais * (0.94 + 0.1 * Math.sin(t * 12 + i * 2)), couleur, {
      tours: 11,
      longueur: 0.17,
      seg: 40,
      poils: 4,
      charge: 0.5,
      pas: 0.016,
      penche: 0.6,
      varie: 0.4,
      couleurPar: () => A.choix(tons),
    });
    // Un pli sombre sous le boudin, un pli clair sur sa rondeur.
    for (const [c, dy, dr, large] of [
      [ton(-0.24), -epais * 0.72, 0.8, 0.009],
      [ton(0.14), epais * 0.45, 0.97, 0.012],
    ])
      k.coup(
        pts.map(([x, yy, z]) => [x * (1 + (epais * dr) / (a * r)), yy + dy, (z + 0.012) * (1 + (epais * dr) / (b * r)) - 0.012]),
        pts.map(([x, , z]) => [x / a, 0.2, (z + 0.012) / b]),
        large,
        c,
        { poils: 2, leve: 0.005, varie: 0.3 },
      );
  });
}
