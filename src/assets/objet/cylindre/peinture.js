import { tournage } from '../../../moteur/geo.js';

const GRIS = ['#8d959c', '#9ca4aa', '#7c858d', '#abb2b5'];

/** Cylindre peint : le métal en longues touches debout, le couvercle en rond, deux reflets et la boucle. */
export default function cylindrePeinture(k, { fin, ouvert }) {
  if (ouvert) return cylindreOuvert(k, ouvert);
  const A = k.alea;
  const [R, H] = [0.222, 0.75];
  const profil = [
    [0, 0],
    [R, 0],
    [R, 0.66],
    [R + 0.006, 0.665],
    [R + 0.006, 0.735],
    [R - 0.012, H],
    [0, H + 0.004],
  ];
  k.fond(tournage(profil, fin ? 28 : 12, { doux: false }), GRIS[2]);
  const paroi = (r, y0, y1, o) =>
    k.couvrir((u, v, p) => p.set(Math.cos(v * Math.PI * 2) * r, y0 + (y1 - y0) * u, Math.sin(v * Math.PI * 2) * r), GRIS[0], {
      poils: 4,
      pas: 0.06,
      varie: 0.5,
      charge: 0.5,
      couleurPar: () => A.choix(GRIS),
      ...o,
    });
  paroi(R, 0.01, 0.655, fin ? { largeur: 0.04, longueur: 0.36 } : { largeur: 0.13, longueur: 0.6, poils: 2 });
  k.couvrir((u, v, p) => p.set(Math.cos(u * Math.PI * 2) * (R + 0.007), 0.67 + 0.06 * v, Math.sin(u * Math.PI * 2) * (R + 0.007)), GRIS[3], {
    largeur: fin ? 0.026 : 0.07,
    longueur: 0.24,
    poils: fin ? 4 : 2,
    boucle: true,
    inverser: true,
    charge: 0.5,
    couleurPar: () => A.choix(['#b4babc', '#a3abb0', '#c2c6c5']),
  });
  k.couvrir((u, v, p) => p.set(Math.cos(u * Math.PI * 2) * (R - 0.01) * (1 - v), H + 0.004, Math.sin(u * Math.PI * 2) * (R - 0.01) * (1 - v)), GRIS[3], {
    largeur: fin ? 0.035 : 0.12,
    longueur: 0.2,
    poils: fin ? 4 : 2,
    boucle: true,
    inverser: true,
    couleurPar: () => A.choix(['#b9bfc0', '#a9b0b4', '#c6cac8']),
  });
  if (fin)
    for (const [a, l] of [
      [0.9, 0.014],
      [1.05, 0.006],
      [-2.3, 0.01],
    ])
      k.coup(
        [0.05, 0.35, 0.63].map((y) => [Math.cos(a) * R, y, Math.sin(a) * R]),
        [Math.cos(a), 0, Math.sin(a)],
        l,
        '#e3e8e6',
        { poils: 2, leve: 0.009, valeur: 0.2, varie: 0.3 },
      );
  // La boucle : un anneau de métal plus sombre, au bord du couvercle.
  k.tige(
    Array.from({ length: 9 }, (_, i) => [-R - 0.018 - 0.016 * Math.cos((i / 8) * Math.PI * 2), 0.738, 0.026 * Math.sin((i / 8) * Math.PI * 2)]),
    0.005,
    '#59626b',
    { tours: 3, longueur: 0.05, seg: fin ? 20 : 8 },
  );
}

/** Levé, le couvercle tourne autour d'une charnière intérieure, du côté de +X ; dedans, six anneaux l'un au-dessus de l'autre. */
function cylindreOuvert(k, angle) {
  const A = k.alea;
  const [R, H, r] = [0.222, 0.665, 0.205];
  const anneau = (x) => [Math.cos(x * Math.PI * 2), Math.sin(x * Math.PI * 2)];
  const tour = (r0, y0, r1, y1, tons, o = {}) =>
    k.couvrir(
      (u, v, p) => {
        const [c, s] = anneau(u);
        p.set(c * (r0 + (r1 - r0) * v), y0 + (y1 - y0) * v, s * (r0 + (r1 - r0) * v));
      },
      tons[0],
      { largeur: 0.03, longueur: 0.24, poils: 4, boucle: true, inverser: true, charge: 0.4, couleurPar: () => A.choix(tons), ...o },
    );
  const SOMBRE = ['#5b646c', '#66707a', '#505960'];
  k.fond(
    tournage(
      [
        [0, 0],
        [R, 0],
        [R, H],
        [r, H],
        [r, 0.02],
        [0, 0.02],
      ],
      28,
      { doux: false },
    ),
    GRIS[2],
  );
  k.couvrir((u, v, p) => p.set(anneau(v)[0] * R, 0.01 + (H - 0.02) * u, anneau(v)[1] * R), GRIS[0], {
    largeur: 0.04,
    longueur: 0.36,
    poils: 4,
    pas: 0.06,
    varie: 0.5,
    charge: 0.5,
    couleurPar: () => A.choix(GRIS),
  });
  tour(R, H + 0.004, r, H + 0.004, ['#c6cac8', '#b9bfc0'], { largeur: 0.016 });
  tour(r, 0.02, r, H, SOMBRE, { inverser: false });
  for (let i = 0; i < 6; i++) tour(r - 0.004, 0.09 + i * 0.1, r - 0.03, 0.095 + i * 0.1, ['#aeb5b8', '#c2c6c5'], { largeur: 0.014 });
  // Le couvercle, basculé en arrière.
  k.en([r, H + 0.01, 0], [0, 0, -angle], () => {
    k.en([-r, 0, 0], [0, 0, 0], () => {
      k.fond(
        tournage(
          [
            [0, 0.012],
            [R - 0.012, 0.012],
            [R + 0.006, 0],
            [R + 0.006, 0.07],
            [R - 0.012, 0.085],
            [0, 0.089],
          ],
          28,
          { doux: false },
        ),
        GRIS[2],
      );
      tour(R + 0.007, 0.004, R + 0.007, 0.07, ['#b4babc', '#a3abb0', '#c2c6c5'], { largeur: 0.026 });
      tour(R - 0.01, 0.092, 0.004, 0.092, ['#b9bfc0', '#a9b0b4', '#c6cac8'], { largeur: 0.035 });
      tour(R - 0.012, 0.006, 0.004, 0.006, ['#7f8990', '#8d959c', '#747d85'], { largeur: 0.035, inverser: false });
    });
  });
}
