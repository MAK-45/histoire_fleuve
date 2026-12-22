/** Chaise taillée : pieds en prismes, assise en dalle, dossier en trois éclats, coussin gemme. */
export default function chaiseFacettes(k) {
  const bois = '#b06f43';
  const clair = '#cf9258';
  for (const s of [-1, 1]) {
    k.prisme([s * 0.215, 0, 0.2], [s * 0.178, 0.44, 0.165], [0.02, 0.031], bois, { n: 4, phase: 0.785 });
    k.prisme([s * 0.215, 0, -0.24], [s * 0.178, 0.46, -0.17], [0.02, 0.031], bois, { n: 4, phase: 0.785 });
    k.prisme([s * 0.178, 0.44, -0.17], [s * 0.2, 0.93, -0.262], [0.031, 0.021], bois, { n: 4, phase: 0.785 });
    k.prisme([s * 0.2, 0.19, 0.18], [s * 0.199, 0.22, -0.205], 0.013, clair, { n: 4 });
  }
  k.prisme([-0.19, 0.24, 0.185], [0.19, 0.24, 0.185], 0.013, clair, { n: 4 });
  k.bloc(0.46, 0.055, 0.44, [0, 0.462, 0.005], clair, { chanfrein: 0.017, faces: 2, jeu: 0.003 });
  // Traverse haute : trois éclats en éventail.
  k.bloc(0.17, 0.095, 0.034, [-0.145, 0.885, -0.25], clair, { rot: [-0.2, 0.18, 0.17], chanfrein: 0.012, faces: 2 });
  k.bloc(0.17, 0.115, 0.034, [0, 0.905, -0.268], '#d99c62', { rot: [-0.2, 0, 0], chanfrein: 0.012, faces: 2 });
  k.bloc(0.17, 0.095, 0.034, [0.145, 0.885, -0.25], clair, { rot: [-0.2, -0.18, -0.17], chanfrein: 0.012, faces: 2 });
  k.bloc(0.35, 0.05, 0.024, [0, 0.615, -0.204], clair, { rot: [-0.18, 0, 0], chanfrein: 0.009, faces: 2 });
  for (const x of [-0.088, 0, 0.088]) k.prisme([x, 0.63, -0.208], [x * 1.1, 0.87, -0.256], [0.012, 0.016], bois, { n: 4 });
  k.coussin(0.42, 0.115, 0.39, [0, 0.527, 0.018], '#e0503f', { varie: 0.05 });
  for (const s of [-1, 1])
    k.ruban(
      [
        [s * 0.17, 0.52, -0.15],
        [s * 0.222, 0.52, -0.195],
        [s * 0.228, 0.41, -0.2],
      ],
      0.0085,
      '#b5382b',
      { n: 3 },
    );
}
