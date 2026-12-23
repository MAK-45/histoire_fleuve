const CLAIR = ['#e9f6f6', '#cfe9ec', '#ffffff', '#b4d9e0'];

/** Bracelet peint : seuls les bords et quelques reflets sont posés ; entre eux, on voit au travers. */
export default function braceletPeinture(k, { rayon: r }) {
  const A = k.alea;
  const trait = (pts, n, l, i) => k.coup(pts, n, l, CLAIR[i % 4], { poils: 1, leve: 0.0005, valeur: 0.3, varie: 0.15 });
  for (const [z, l] of [
    [-0.0085, 0.0028],
    [0.0085, 0.0028],
    [0.001, 0.0015],
  ])
    for (let i = 0; i < 6; i++) {
      const pts = Array.from({ length: 6 }, (_, j) => ((i + (j / 5) * (z === 0.001 ? 0.55 : 1.04)) / 6) * Math.PI * 2);
      trait(
        pts.map((a) => [Math.sin(a) * r, Math.cos(a) * r, z]),
        pts.map((a) => [Math.sin(a), Math.cos(a), 0]),
        l,
        i,
      );
    }
  // La bande, vue des deux côtés : deux bords francs, des reflets en biais.
  for (const s of [-1, 1]) {
    for (const z of [-0.0085, 0.0085])
      trait(
        [0, 0.05, 0.1, 0.15].map((y) => [0.0006 * s, -r - y, z]),
        [s, 0, 0],
        0.0028,
        z > 0 ? 0 : 1,
      );
    for (let i = 0; i < 7; i++) {
      const y = -r - 0.012 - i * 0.02;
      trait(
        [
          [0.0009 * s, y, -0.006],
          [0.0009 * s, y - A.entre(0.006, 0.014), 0.006],
        ],
        [s, 0, 0],
        0.0022,
        i,
      );
    }
  }
}
