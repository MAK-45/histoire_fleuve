import tasse from '../../cuisine/tasse/peinture.js';

/** Table peinte : plateau brossé dans la longueur, pieds en touches verticales, tiroir esquissé d'un trait. */
export default function tablePeinture(k, { tasse: avecTasse }) {
  const bois = '#b06c3a';
  const clair = '#dba055';
  const A = k.alea;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) k.barre([sx * 0.52, 0, sz * 0.278], [sx * 0.485, 0.69, sz * 0.25], [0.042, 0.066], [0.042, 0.066], bois, { longueur: 0.42, largeur: 0.034 });
    k.bloc(0.03, 0.1, 0.46, [sx * 0.485, 0.655, 0], bois, { largeur: 0.045 });
  }
  for (const s of [-1, 1]) k.bloc(0.94, 0.1, 0.03, [0, 0.655, s * 0.255], bois, { largeur: 0.045, longueur: 0.4 });
  k.bloc(0.36, 0.085, 0.03, [0, 0.653, 0.276], clair, { largeur: 0.04 });
  k.rond(0.02, 0.02, 0.02, [0, 0.653, 0.305], '#f0c659', { largeur: 0.016, longueur: 0.05 });
  // Traits de pinceau sec : contour du tiroir.
  for (const [a, b] of [
    [
      [-0.185, 0.698],
      [0.185, 0.698],
    ],
    [
      [-0.185, 0.606],
      [0.185, 0.606],
    ],
    [
      [-0.186, 0.7],
      [-0.184, 0.606],
    ],
    [
      [0.186, 0.7],
      [0.184, 0.606],
    ],
  ]) {
    k.coup(
      [
        [...a, 0.293],
        [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.294],
        [...b, 0.293],
      ],
      [0, 0, 1],
      0.009,
      '#6d3a2c',
      { poils: 3, leve: 0.002, varie: 0.4 },
    );
  }
  k.bloc(1.24, 0.045, 0.72, [0, 0.742, 0], clair, { largeur: 0.07, longueur: 0.5, deborde: 0.02, cachees: ['y+'] });
  k.couvrir((u, v, p) => p.set((u - 0.5) * 1.24, 0.7655, (v - 0.5) * 0.72), clair, {
    largeur: 0.075,
    longueur: 0.55,
    deborde: 0.024,
    inverser: true,
    poils: 7,
    couleurPar: (u, v) => ['#dba055', '#e4ae62', '#d1944b', '#eabb74'][Math.floor(v * 9) % 4],
  });
  // Reflets clairs et veines, posés en dernier.
  for (let i = 0; i < 11; i++) {
    const x = A.entre(-0.45, 0.4);
    const z = A.entre(-0.31, 0.31);
    const l = A.entre(0.12, 0.3);
    k.coup(
      [
        [x, 0.767, z],
        [x + l / 2, 0.767, z + A.entre(-0.006, 0.006)],
        [x + l, 0.767, z],
      ],
      [0, 1, 0],
      A.entre(0.008, 0.024),
      i % 2 ? '#f7dba0' : '#9d5b30',
      { poils: 4, leve: 0.0055 },
    );
  }
  if (avecTasse) k.en([0.3, 0.768, 0.03], [0, -0.6, 0], 1.12, () => tasse(k));
}
