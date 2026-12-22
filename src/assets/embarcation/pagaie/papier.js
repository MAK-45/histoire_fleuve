import { forme, papier } from '../../../styles/papier/kit.js';

/** Pagaie : paille de papier roulé, pale en deux feuilles collées. */
export default function pagaiePapier(k) {
  k.rouleau([0, 0.38, 0], [0, 1.45, 0], 0.012, 0.012, papier('#dba877', { motif: 'rayures', encre: '#f7ecd4', cote: 0.05 }), { ep: 0.002, n: 16 });
  const pale = (e) =>
    forme(
      [
        [0, 0],
        [0.06 * e, 0.02],
        [0.092 * e, 0.12],
        [0.09 * e, 0.3],
        [0.05 * e, 0.42],
        [0.014, 0.47],
        [-0.014, 0.47],
        [-0.05 * e, 0.42],
        [-0.09 * e, 0.3],
        [-0.092 * e, 0.12],
        [-0.06 * e, 0.02],
      ],
      true,
    );
  k.feuille(pale(1), papier('#c98f5c', { motif: 'bois', encre: '#9a6238', cote: 0.2 }), { ep: 0.006 });
  for (const s of [-1, 1])
    k.feuille(
      forme(
        [
          [-0.075, 0.12],
          [0, 0.17],
          [0.075, 0.12],
          [0.07, 0.2],
          [0, 0.25],
          [-0.07, 0.2],
        ],
        false,
      ),
      '#3f8f94',
      { ep: 0.003, pos: [0, 0, s * 0.005] },
    );
  k.feuille(
    forme(
      [
        [-0.055, 0],
        [-0.04, 0.03],
        [0.04, 0.03],
        [0.055, 0],
        [0.03, -0.012],
        [-0.03, -0.012],
      ],
      true,
    ),
    '#d9503f',
    { ep: 0.012, pos: [0, 1.455, 0] },
  );
}
