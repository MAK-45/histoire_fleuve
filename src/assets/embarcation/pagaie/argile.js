/** Pagaie en pâte : un boudin, une galette aplatie du plat de la main. */
export default function pagaieArgile(k) {
  k.boudin(
    [
      [0, 0.34, 0],
      [0.004, 0.9, 0],
      [0, 1.42, 0],
    ],
    0.024,
    '#a87048',
    { segL: 40, pouces: 4 },
  );
  k.boule(0.1, 0.24, 0.026, [0, 0.235, 0], '#b98256', { e2: 0.85, e1: 0.75, pouces: 4, profond: 0.005, rayonPouce: 0.04, nu: 34, nv: 28 });
  k.boule(0.098, 0.075, 0.03, [0, 0.08, 0], '#3f8f94', { e2: 0.8, e1: 0.8, pouces: 2, profond: 0.004 });
  k.boudin(
    [
      [-0.062, 1.44, 0],
      [0, 1.455, 0],
      [0.062, 1.44, 0],
    ],
    0.028,
    '#8f5a38',
    { segL: 16 },
  );
  k.boule(0.032, 0.02, 0.032, [0, 0.46, 0], '#c4352b', { pouces: 1 });
}
