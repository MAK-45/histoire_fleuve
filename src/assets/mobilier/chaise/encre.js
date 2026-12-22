import { coussin, placer, V } from '../../../moteur/geo.js';

/** Chaise de cuisine à la plume : pieds écartés, dossier chantourné, veines et chevilles tracées. */
export default function chaiseEncre(k) {
  const bois = '#c98a4b';
  const clair = '#dda566';
  // Pieds avant, évasés vers le sol.
  for (const s of [-1, 1]) {
    k.barre([s * 0.225, 0, 0.215], [s * 0.185, 0.44, 0.175], [0.03, 0.046], [0.03, 0.046], bois, { veines: 1 });
    // Pieds arrière prolongés en montants.
    k.barre([s * 0.215, 0, -0.245], [s * 0.18, 0.46, -0.175], [0.03, 0.044], [0.032, 0.044], bois, { veines: 1 });
    k.barre([s * 0.18, 0.44, -0.176], [s * 0.196, 0.875, -0.252], [0.044, 0.036], [0.04, 0.03], bois, { veines: 1 });
    // Barreaux latéraux.
    k.barre([s * 0.208, 0.17, 0.198], [s * 0.203, 0.2, -0.216], 0.022, 0.026, bois, { veines: 1, avant: [1, 0, 0] });
  }
  k.barre([-0.2, 0.25, 0.19], [0.2, 0.25, 0.19], 0.026, 0.022, bois, { veines: 1 });
  // Ceinture et assise en deux planches disjointes.
  k.planche(0.37, 0.05, 0.022, [0, 0.415, 0.178], bois, { veines: 1 });
  k.planche(0.022, 0.05, 0.34, [-0.186, 0.415, 0], bois, { veines: 1 });
  k.planche(0.022, 0.05, 0.34, [0.186, 0.415, 0], bois, { veines: 1 });
  k.planche(0.218, 0.028, 0.43, [-0.112, 0.456, 0.01], clair, { veines: 3, rot: [0, 0.012, 0] });
  k.planche(0.218, 0.028, 0.43, [0.112, 0.456, 0.01], clair, { veines: 3, rot: [0, -0.01, 0] });
  // Dossier : traverse haute cintrée en trois segments et trois fuseaux.
  k.en([0, 0.9, -0.258], [-0.16, 0, 0], () => {
    k.barre([-0.235, -0.005, 0.012], [-0.07, 0.03, -0.008], [0.075, 0.09], 0.042, clair, { veines: 2 });
    k.barre([-0.07, 0.03, -0.008], [0.07, 0.03, -0.008], 0.09, 0.042, clair, { veines: 2 });
    k.barre([0.07, 0.03, -0.008], [0.235, -0.005, 0.012], [0.09, 0.075], 0.042, clair, { veines: 2 });
  });
  k.planche(0.36, 0.045, 0.02, [0, 0.61, -0.208], bois, { rot: [-0.16, 0, 0], veines: 1 });
  for (const x of [-0.095, 0, 0.095]) {
    k.barre([x, 0.632, -0.213], [x * 1.05, 0.868, -0.253], [0.02, 0.026], [0.014, 0.014], bois, { veines: 0 });
  }
  // Chevilles : un petit rond de plume à chaque assemblage.
  for (const [x, y, z] of [
    [-0.192, 0.41, 0.203],
    [0.192, 0.41, 0.203],
    [-0.2, 0.25, 0.214],
    [0.2, 0.25, 0.214],
  ]) {
    const rond = [];
    for (let i = 0; i <= 8; i++) rond.push([x + Math.cos(i * 0.8) * 0.007, y + Math.sin(i * 0.8) * 0.007, z]);
    k.trait(rond, 0.0028, { tremble: 0 });
  }
  // Coussin rouge ficelé.
  const h = 0.075;
  const y = 0.505;
  k.mou(placer(coussin(0.4, h, 0.38, { gonfle: 0.42, pince: 0.1 }), [0, y, 0.015]), '#d8412f', {
    plis: [
      [
        [-0.17, y + 0.022, 0.165],
        [-0.11, y + 0.036, 0.11],
        [-0.07, y + 0.038, 0.06],
      ],
      [
        [0.17, y + 0.022, 0.165],
        [0.12, y + 0.036, 0.1],
        [0.08, y + 0.039, 0.07],
      ],
      [
        [-0.15, y + 0.026, -0.12],
        [-0.1, y + 0.037, -0.07],
      ],
      [
        [0.155, y + 0.026, -0.12],
        [0.11, y + 0.037, -0.08],
      ],
      [
        [0.02, y + 0.03, 0.17],
        [0.012, y + 0.038, 0.1],
      ],
    ],
  });
  const bord = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const n = (Math.abs(c) ** 7 + Math.abs(s) ** 7) ** (-1 / 7);
    bord.push([c * n * 0.187, y, 0.015 + s * n * 0.178]);
  }
  k.trait(bord, 0.005, { n: 40, tremble: 0.001 });
  for (const s of [-1, 1]) {
    k.trait([V(s * 0.17, y, -0.15), V(s * 0.2, 0.52, -0.2), V(s * 0.215, 0.47, -0.21), V(s * 0.225, 0.41, -0.2)], 0.007, {
      couleur: '#a92a1c',
      plume: [1, 0.3],
    });
    k.trait([V(s * 0.2, 0.515, -0.2), V(s * 0.235, 0.5, -0.19), V(s * 0.25, 0.44, -0.18)], 0.007, { couleur: '#a92a1c', plume: [1, 0.3] });
  }
}
