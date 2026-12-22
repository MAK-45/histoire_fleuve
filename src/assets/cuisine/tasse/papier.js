import { forme, papier } from '../../../styles/papier/kit.js';
import { placer, tournage } from '../../../moteur/geo.js';

/** Gobelet roulé dans une bande de papier, anse découpée, disque de café collé au fond. */
export default function tassePapier(k) {
  k.rouleau([0, 0, 0], [0, 0.095, 0], 0.037, 0.045, '#fdf6e6', { ep: 0.0022 });
  k.rouleau([0, 0.05, 0], [0, 0.072, 0], 0.0432, 0.0452, papier('#3f8f94', { motif: 'pois', encre: '#fdf6e6', cote: 0.03 }), { ep: 0.0014 });
  k.poser(
    placer(
      tournage(
        [
          [0, 0.001],
          [0.041, 0.001],
          [0.041, 0],
          [0, 0],
        ],
        28,
        { doux: false, angle: 0.6 },
      ),
      [0, 0.078, 0],
    ),
    papier('#6b3f28'),
  );
  const anse = forme(
    [
      [0.036, 0.082],
      [0.06, 0.088],
      [0.078, 0.07],
      [0.076, 0.042],
      [0.058, 0.024],
      [0.034, 0.022],
      [0.036, 0.034],
      [0.054, 0.036],
      [0.064, 0.05],
      [0.062, 0.068],
      [0.054, 0.074],
      [0.038, 0.07],
    ],
    true,
  );
  k.feuille(anse, '#fdf6e6', { ep: 0.004 });
}
