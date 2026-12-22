import { forme, plaque, placer, tube } from '../../../moteur/geo.js';

/** Pagaie à la plume : manche bagué, pale peinte d'un chevron. */
export default function pagaieEncre(k) {
  k.aplat(
    tube(
      [
        [0, 0.36, 0],
        [0, 1.44, 0],
      ],
      0.0145,
      { segL: 6, segR: 8 },
    ),
    '#dda566',
  );
  k.aplat(
    tube(
      [
        [-0.05, 1.46, 0],
        [0, 1.472, 0],
        [0.05, 1.46, 0],
      ],
      0.019,
      { segL: 8, segR: 8 },
    ),
    '#b9794a',
  );
  const pale = forme(
    [
      [0, 0],
      [0.06, 0.02],
      [0.092, 0.12],
      [0.09, 0.3],
      [0.05, 0.42],
      [0.014, 0.47],
      [-0.014, 0.47],
      [-0.05, 0.42],
      [-0.09, 0.3],
      [-0.092, 0.12],
      [-0.06, 0.02],
    ],
    true,
  );
  k.aplat(plaque(pale, 0.02, { biseau: 0.005, seg: 5 }), '#dda566');
  const bout = forme(
    [
      [0, 0.0],
      [0.06, 0.02],
      [0.091, 0.12],
      [0.0, 0.2],
      [-0.091, 0.12],
      [-0.06, 0.02],
    ],
    false,
  );
  k.aplat(placer(plaque(bout, 0.0235, { biseau: 0.002 }), [0, 0.004, 0], [0, 0, 0], [0.96, 0.96, 1]), '#2f7f8f', { cerne: false });
  for (const z of [-0.0125, 0.0125]) {
    k.trait(
      [
        [0, 0.04, z],
        [0, 0.44, z],
      ],
      0.004,
      { plume: [0, 0.6] },
    );
    k.trait(
      [
        [-0.05, 0.24, z],
        [-0.045, 0.34, z],
      ],
      0.0028,
      { plume: [0, 0] },
    );
    k.trait(
      [
        [0.045, 0.2, z],
        [0.05, 0.33, z],
      ],
      0.0028,
      { plume: [0, 0] },
    );
  }
  for (const y of [0.52, 0.535, 1.3, 1.315]) {
    const pts = [];
    for (let i = 0; i <= 10; i++) pts.push([Math.cos(i * 0.63) * 0.0155, y, Math.sin(i * 0.63) * 0.0155]);
    k.trait(pts, 0.005, { couleur: '#a92a1c', plume: [1, 1], tremble: 0, n: 10 });
  }
}
