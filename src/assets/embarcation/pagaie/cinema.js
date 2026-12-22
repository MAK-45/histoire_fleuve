import { grille, tournage, tube } from '../../../moteur/geo.js';
import { M } from '../../../styles/cinema/kit.js';

/** Pagaie de frêne verni : pale bombée à nervure, olive sculptée, ligature de cuir. */
export default function pagaieCinema(k) {
  const frene = M.bois('#b98f5e', { vernis: 0.8, rugosite: 0.4 });
  const cuir = M.cuir('#5a3320');
  k.cintre(
    [
      [0, 0.4, 0],
      [0, 0.9, 0],
      [0, 1.42, 0],
    ],
    (t) => [0.0125 + 0.003 * Math.sin(t * Math.PI), 0.0145],
    frene,
    { segL: 20 },
  );
  const demiLargeur = (v) =>
    0.09 * Math.sin(Math.min(1, v * 2.6 + 0.12) * Math.PI * 0.5) ** 0.8 * (v > 0.55 ? Math.cos(((v - 0.55) / 0.45) * Math.PI * 0.5) ** 0.9 * 0.86 + 0.14 : 1);
  k.poser(
    grille(
      28,
      44,
      (u, v, p) => {
        const a = u * Math.PI * 2;
        const w = v < 0.02 ? demiLargeur(0.02) * (v / 0.02) ** 0.5 : demiLargeur(v);
        const x = Math.cos(a) * w;
        const nervure = 0.009 * Math.exp(-((x / 0.014) ** 2)) * Math.min(1, v * 3);
        const ep = (0.0055 * (1 - (Math.abs(x) / 0.1) ** 2) + nervure) * Math.min(1, v * 12, (1.02 - v) * 40);
        p.set(x, v * 0.47, Math.sin(a) * Math.abs(Math.sin(a)) ** 0.2 * ep);
      },
      { ferme: true },
    ),
    frene,
  );
  k.poser(
    tube(
      [
        [-0.054, 1.452, 0],
        [-0.03, 1.472, 0],
        [0, 1.474, 0],
        [0.03, 1.472, 0],
        [0.054, 1.452, 0],
      ],
      (t) => [0.017 - 0.004 * Math.abs(t - 0.5) * 2, 0.0145],
      { segL: 20, segR: 14 },
    ),
    frene,
  );
  k.poser(
    tournage(
      [
        [0, 1.4],
        [0.0165, 1.405],
        [0.0175, 1.43],
        [0.021, 1.455],
        [0, 1.47],
      ],
      18,
      { sub: 4 },
    ),
    frene,
  );
  for (let i = 0; i < 9; i++)
    k.poser(
      tournage(
        [
          [0.0142, 0.5 + i * 0.0062],
          [0.0172, 0.503 + i * 0.0062],
          [0.0142, 0.506 + i * 0.0062],
        ],
        16,
        { sub: 3 },
      ),
      cuir,
      { piece: i === 0 },
    );
}
