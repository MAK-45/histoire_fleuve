import { KitArgile } from '../../../styles/argile/kit.js';
import tasse from '../../cuisine/tasse/argile.js';

/** Table en pâte : plateau en trois gros pains collés, pieds en quilles, tiroir entrouvert et bouton pincé. */
export default function tableArgile(k, { tasse: avecTasse }) {
  const bois = '#8f5a38';
  const clair = '#a87048';
  const A = k.alea;
  for (let i = -1; i <= 1; i++) {
    k.pave(1.24 + A.entre(-0.03, 0.03), 0.075, 0.242, [A.entre(-0.01, 0.01), 0.735, i * 0.236], i ? clair : '#b07a50', {
      r: 0.032,
      plat: 6,
      rot: [0, A.entre(-0.008, 0.008), 0],
      galbe: 0.02,
      pouces: 4,
      sillons: KitArgile.veines('x', 'z', 0.066, 0.006),
    });
  }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      k.boudin(
        [
          [sx * 0.51, 0.045, sz * 0.27],
          [sx * 0.5, 0.3, sz * 0.262],
          [sx * 0.485, 0.69, sz * 0.25],
        ],
        (t) => 0.046 + 0.016 * Math.sin(t * Math.PI * 0.9 + 0.3),
        bois,
        { segL: 30, segR: 18, pouces: 4 },
      );
      k.soudure([sx * 0.515, 0.03, sz * 0.272], 0.058, bois, [1, 0.55, 1]);
    }
    k.pave(0.05, 0.1, 0.5, [sx * 0.485, 0.655, 0], bois, { r: 0.022 });
  }
  k.pave(0.98, 0.1, 0.05, [0, 0.655, -0.25], bois, { r: 0.022, plat: 5 });
  k.pave(0.3, 0.1, 0.05, [-0.33, 0.655, 0.25], bois, { r: 0.022 });
  k.pave(0.3, 0.1, 0.05, [0.33, 0.655, 0.25], bois, { r: 0.022 });
  k.pave(0.4, 0.105, 0.05, [0, 0.645, 0.315], clair, { r: 0.024, plat: 4, rot: [0, 0.02, 0.012], pouces: 3, sillons: KitArgile.veines('x', 'y', 0.03, 0.004, 'z') });
  k.soudure([0, 0.645, 0.355], 0.026, '#e3b23c', [1, 1, 0.8]);
  k.boudin(
    [
      [-0.49, 0.17, 0],
      [0, 0.155, 0.01],
      [0.49, 0.17, 0],
    ],
    0.028,
    clair,
    { segL: 30 },
  );
  for (const s of [-1, 1])
    k.boudin(
      [
        [s * 0.5, 0.17, -0.25],
        [s * 0.505, 0.16, 0],
        [s * 0.5, 0.17, 0.25],
      ],
      0.026,
      clair,
    );
  if (avecTasse) k.en([0.3, 0.772, 0.03], [0, -0.6, 0], 1.15, () => tasse(k));
}
