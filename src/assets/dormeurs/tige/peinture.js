import * as THREE from 'three';

/** Tige peinte : longues touches qui filent dans la hauteur, un filet clair du côté du jour. */
export default function tigePeinture(k, { longueur: L, rayon, couleur, fine }) {
  const A = k.alea;
  const tons = [couleur, ...[-0.05, 0.045, -0.02].map((l) => new THREE.Color(couleur).offsetHSL(0.006, 0, l))];
  // Les touches dépassent un peu aux deux bouts : le tronçon suivant s'y raccorde sans joint.
  k.tige(
    [
      [0, -0.02, 0],
      [0, L / 2, 0],
      [0, L + 0.02, 0],
    ],
    rayon,
    couleur,
    {
      tours: fine ? 9 : 5,
      longueur: fine ? 0.14 : 0.52,
      poils: fine ? 4 : 3,
      pas: fine ? 0.04 : 0.2,
      seg: fine ? 24 : 6,
      charge: 0.25,
      deborde: 0.05,
      varie: 0.12,
      couleurPar: () => A.choix(tons),
    },
  );
  // Le reflet du métal, posé en longs traits qui se relaient.
  for (let y = 0; y < L - 0.05;) {
    const l = Math.min(L - y, A.entre(0.35, 0.8) * (fine ? 0.6 : 1));
    const a = 0.75 + A.entre(-0.12, 0.12);
    const n = [Math.sin(a), 0, Math.cos(a)];
    k.coup(
      [0, 0.5, 1].map((u) => [n[0] * rayon, y + u * l, n[2] * rayon]),
      n,
      rayon * 0.42,
      '#f0705a',
      { poils: 2, leve: 0.0032, varie: 0.15, valeur: 0.15 },
    );
    y += l * A.entre(0.9, 1.15);
  }
}
