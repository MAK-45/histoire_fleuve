/** Chaise peinte : une ou deux longues touches par pied, l'assise brossée en travers, le coussin en touches rondes. */
export default function chaisePeinture(k) {
  const bois = '#b9743d';
  const clair = '#d8984f';
  for (const s of [-1, 1]) {
    k.barre([s * 0.212, 0, 0.198], [s * 0.18, 0.44, 0.168], [0.03, 0.046], [0.03, 0.046], bois, { longueur: 0.36 });
    k.barre([s * 0.212, 0, -0.24], [s * 0.18, 0.46, -0.172], [0.03, 0.044], [0.03, 0.044], bois, { longueur: 0.36 });
    k.barre([s * 0.18, 0.45, -0.172], [s * 0.2, 0.94, -0.262], [0.044, 0.034], [0.04, 0.03], bois, { longueur: 0.36 });
    k.barre([s * 0.2, 0.19, 0.18], [s * 0.2, 0.215, -0.205], 0.024, 0.022, clair, { longueur: 0.3 });
  }
  k.barre([-0.19, 0.24, 0.185], [0.19, 0.24, 0.185], 0.024, 0.022, clair, { longueur: 0.3 });
  k.bloc(0.45, 0.04, 0.43, [0, 0.46, 0.005], clair, { largeur: 0.055, longueur: 0.4, deborde: 0.014 });
  k.bloc(0.36, 0.045, 0.03, [0, 0.42, 0.17], bois, { largeur: 0.04 });
  // Dossier.
  k.en([0, 0.895, -0.257], [-0.18, 0, 0], () => {
    k.couvrir(
      (u, v, p) => {
        const x = (u * 2 - 1) * 0.225;
        p.set(x, (v - 0.5) * 0.085 + 0.03 * (1 - (x / 0.225) ** 2), 0.017);
      },
      clair,
      { largeur: 0.036, longueur: 0.34, deborde: 0.016 },
    );
    k.couvrir(
      (u, v, p) => {
        const x = (u * 2 - 1) * 0.225;
        p.set(x, (v - 0.5) * 0.085 + 0.03 * (1 - (x / 0.225) ** 2), -0.017);
      },
      bois,
      { largeur: 0.036, longueur: 0.34, deborde: 0.016, inverser: true },
    );
    k.couvrir(
      (u, v, p) => {
        const x = (u * 2 - 1) * 0.225;
        p.set(x, 0.0425 + 0.03 * (1 - (x / 0.225) ** 2), 0.017 - v * 0.034);
      },
      '#e6b46e',
      { largeur: 0.034, longueur: 0.3, deborde: 0.01 },
    );
  });
  k.bloc(0.36, 0.045, 0.024, [0, 0.615, -0.205], clair, { rot: [-0.16, 0, 0], largeur: 0.036 });
  for (const x of [-0.09, 0, 0.09]) k.barre([x, 0.63, -0.21], [x * 1.06, 0.88, -0.258], 0.022, 0.016, bois, { longueur: 0.3 });
  // Coussin : rouge chaud dessus, carmin dessous, quelques éclats de lumière.
  k.rond(0.2, 0.05, 0.188, [0, 0.52, 0.018], '#cf3b2c', { e1: 0.7, e2: 0.4, largeur: 0.05, longueur: 0.17 });
  const A = k.alea;
  for (let i = 0; i < 14; i++) {
    const x = A.entre(-0.13, 0.13);
    const z = A.entre(-0.11, 0.13);
    const l = A.entre(0.05, 0.1);
    k.coup(
      [
        [x - l / 2, 0.571, z],
        [x, 0.575, z + 0.008],
        [x + l / 2, 0.571, z + 0.018],
      ],
      [0, 1, 0],
      A.entre(0.024, 0.042),
      i % 3 ? '#e2573e' : '#f08a5c',
      { leve: 0.004, varie: 0.7 },
    );
  }
  for (const s of [-1, 1]) {
    k.coup(
      [
        [s * 0.18, 0.52, -0.16],
        [s * 0.222, 0.525, -0.19],
        [s * 0.23, 0.46, -0.2],
        [s * 0.236, 0.4, -0.2],
      ],
      [s * 0.8, 0.1, 0.4],
      0.016,
      '#a92a2f',
      { franc: 0.5 },
    );
    k.coup(
      [
        [s * 0.21, 0.52, -0.185],
        [s * 0.25, 0.505, -0.19],
        [s * 0.262, 0.455, -0.19],
      ],
      [s * 0.8, 0.1, 0.4],
      0.015,
      '#c23a33',
      { franc: 0.5 },
    );
  }
}
