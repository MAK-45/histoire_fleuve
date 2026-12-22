/** Drapeau peint : dix lés articulés l'un à l'autre ; l'ondulation court de la hampe vers le bord. */
export default function drapeauPeinture(k, { bandes, largeur: L, hauteur: H, hampe, vent }) {
  k.tige(
    [
      [0, 0, 0],
      [0, hampe / 2, 0],
      [0, hampe, 0],
    ],
    0.028,
    '#8a6238',
    { tours: 6, longueur: 0.4 },
  );
  k.rond(0.05, 0.05, 0.05, [0, hampe + 0.03, 0], '#d3a94c', { largeur: 0.035, longueur: 0.08 });
  const N = 10;
  const pas = L / N;
  const y = hampe - H - 0.08;
  const les = Array.from({ length: N }, (_, i) =>
    k.groupe(
      `le${i}`,
      (g) => {
        const A = g.alea;
        const rangs = Math.max(2, Math.round((H / bandes.length / 0.11) * 1.4));
        bandes.forEach((c, b) => {
          const y1 = H - (b * H) / bandes.length;
          for (const f of [1, -1])
            for (let r = 0; r < rangs; r++) {
              const h = y1 - ((r + 0.5) * H) / bandes.length / rangs;
              g.coup(
                [
                  [-0.03, h, 0],
                  [pas / 2, h, 0],
                  [pas + 0.03, h, 0],
                ],
                [0, 0, f],
                (H / bandes.length / rangs) * 1.5,
                c,
                { poils: 4, leve: 0.004 + 0.003 * A(), varie: 0.5, franc: 0.7 },
              );
            }
        });
      },
      { pos: [0, y, 0] },
    ),
  );
  const flotter = (t) => {
    let [x, z] = [0.03, 0];
    les.forEach((g, i) => {
      const a = (0.12 + 0.5 * (i / N)) * Math.sin(t * 4.2 * vent - i * 0.75) * Math.min(1, vent);
      g.position.set(x, y - 0.012 * i, z);
      g.rotation.y = a;
      x += Math.cos(a) * pas;
      z -= Math.sin(a) * pas;
    });
  };
  flotter(0);
  return flotter;
}
