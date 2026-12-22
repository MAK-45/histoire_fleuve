/** Pagaie peinte : le manche en trois longs coups, la pelle en touches qui descendent vers la pointe. */
export default function pagaiePeinture(k) {
  k.tige(
    [
      [0, 0.34, 0],
      [0, 0.9, 0],
      [0, 1.42, 0],
    ],
    0.017,
    '#c98a4b',
    { tours: 4, longueur: 0.45 },
  );
  const pelle = (s) =>
    k.couvrir(
      (u, v, p) => {
        const y = 0.46 - u * 0.455;
        const w = 0.095 * Math.min(1, 0.22 + 1.5 * Math.sin(Math.min(1, u * 1.12 + 0.06) * Math.PI) ** 0.7);
        p.set((v * 2 - 1) * w, y, s * 0.009);
      },
      '#dba75f',
      {
        largeur: 0.034,
        longueur: 0.24,
        deborde: 0.004,
        inverser: s > 0,
        couleurPar: (u) => (u > 0.72 ? '#3f94a0' : u > 0.64 ? '#f4e8cc' : '#dba75f'),
      },
    );
  pelle(1);
  pelle(-1);
  k.tige(
    [
      [-0.06, 1.43, 0],
      [0, 1.445, 0],
      [0.06, 1.43, 0],
    ],
    0.021,
    '#a9683a',
    { tours: 4, longueur: 0.14 },
  );
}
