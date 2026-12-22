import { ellipsoide, placer, tournage } from '../../../moteur/geo.js';
import { M } from '../../../styles/cinema/kit.js';
import tasse from '../../cuisine/tasse/cinema.js';

/** Table de ferme : plateau en lames avec alaises, pieds tournés à dé carré, tiroir en façade, bouton de laiton. */
export default function tableCinema(k, { tasse: avecTasse }) {
  const chene = M.bois('#9a7350', { vernis: 0.45 });
  const fonce = M.bois('#7d5a3c');
  const A = k.alea;
  // Plateau : cinq lames, deux alaises en bout, chevilles.
  for (let i = 0; i < 5; i++) {
    k.planche(1.04, 0.034, 0.1375, [0, 0.743 + A.entre(-0.0008, 0.0008), -0.278 + i * 0.139], chene, { r: 0.0045, usure: 0.0009, plat: 3 });
  }
  for (const s of [-1, 1]) {
    k.planche(0.085, 0.036, 0.71, [s * 0.565, 0.743, 0], chene, { r: 0.007, plat: 3 });
    for (const z of [-0.28, -0.14, 0, 0.14, 0.28])
      k.poser(
        placer(
          tournage(
            [
              [0, 0],
              [0.005, 0],
              [0.005, 0.002],
              [0, 0.0025],
            ],
            10,
            { doux: false },
          ),
          [s * 0.545, 0.7605, z],
        ),
        fonce,
        { ombre: false },
      );
  }
  // Pieds : dé carré en haut, balustre, bague, boule.
  const balustre = [
    [0.02, 0],
    [0.026, 0.02],
    [0.031, 0.05],
    [0.026, 0.085],
    [0.018, 0.11],
    [0.021, 0.13],
    [0.0235, 0.3],
    [0.031, 0.62],
    [0.035, 0.76],
    [0.03, 0.85],
    [0.021, 0.885],
    [0.03, 0.91],
    [0.03, 0.935],
    [0.022, 0.955],
    [0.032, 1],
  ];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      k.planche(0.07, 0.14, 0.07, [sx * 0.515, 0.655, sz * 0.272], chene, { r: 0.004 });
      k.tourne([sx * 0.515, 0, sz * 0.272], [sx * 0.515, 0.59, sz * 0.272], balustre, chene, { seg: 26 });
    }
    k.planche(0.022, 0.1, 0.48, [sx * 0.522, 0.67, 0], chene);
    k.cintre(
      [
        [sx * 0.534, 0.628, -0.23],
        [sx * 0.534, 0.628, 0.23],
      ],
      0.004,
      chene,
      { segL: 2 },
    );
  }
  k.planche(0.96, 0.1, 0.022, [0, 0.67, -0.28], chene);
  // Façade ouverte autour du tiroir.
  for (const s of [-1, 1]) k.planche(0.265, 0.1, 0.022, [s * 0.3475, 0.67, 0.28], chene);
  k.planche(0.435, 0.014, 0.022, [0, 0.713, 0.28], chene, { r: 0.002 });
  k.planche(0.435, 0.012, 0.022, [0, 0.626, 0.28], chene, { r: 0.002 });
  k.planche(0.425, 0.071, 0.02, [0, 0.669, 0.302], chene, { r: 0.007 });
  k.planche(0.36, 0.034, 0.006, [0, 0.669, 0.3135], chene, { r: 0.0028, usure: 0 });
  k.poser(
    placer(
      tournage(
        [
          [0, 0],
          [0.009, 0],
          [0.0095, 0.002],
          [0.005, 0.006],
          [0.0052, 0.012],
          [0.011, 0.017],
          [0.0125, 0.023],
          [0.008, 0.028],
          [0, 0.029],
        ],
        24,
        { sub: 4 },
      ),
      [0, 0.669, 0.316],
      [Math.PI / 2, 0, 0],
    ),
    M.laiton(),
  );
  k.poser(
    placer(
      tournage(
        [
          [0, 0],
          [0.016, 0],
          [0.016, 0.0014],
          [0.013, 0.002],
          [0, 0.002],
        ],
        28,
        { doux: false, angle: 0.8 },
      ),
      [0, 0.669, 0.3165],
      [Math.PI / 2, 0, 0],
    ),
    M.laiton(),
  );
  // Entretoise en H.
  const fuse = [
    [0.01, 0],
    [0.013, 0.06],
    [0.0185, 0.3],
    [0.022, 0.46],
    [0.016, 0.49],
    [0.016, 0.51],
    [0.022, 0.54],
    [0.0185, 0.7],
    [0.013, 0.94],
    [0.01, 1],
  ];
  for (const s of [-1, 1]) k.tourne([s * 0.515, 0.105, -0.262], [s * 0.515, 0.105, 0.262], fuse, chene);
  k.tourne([-0.505, 0.105, 0], [0.505, 0.105, 0], fuse, chene);
  if (avecTasse) {
    k.en([0.28, 0.7605, 0.05], [0, -0.6, 0], () => tasse(k));
    // Petite cuillère.
    k.poser(placer(ellipsoide(0.013, 0.0028, 0.019, { nu: 18, nv: 10 }), [0.17, 0.7645, 0.12], [0, 0.7, 0]), M.metal('#c9ced2'));
    k.cintre(
      [
        [0.18, 0.764, 0.133],
        [0.2, 0.768, 0.157],
        [0.232, 0.766, 0.196],
      ],
      (t) => [0.0011 + 0.0007 * t, 0.0022 + 0.002 * t],
      M.metal('#c9ced2'),
      { segL: 16, segR: 8 },
    );
  }
}
