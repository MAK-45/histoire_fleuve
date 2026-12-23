import { grille } from '../../../moteur/geo.js';

/** Tapis peint : la laine en touches courtes, le dessin par bandes et losange, des franges. */
export default function tapisPeinture(k) {
  const A = k.alea;
  const [L, P] = [2.4, 1.4];
  const haut = (x, z) => 0.075 + 0.06 * Math.sin(x * 3.1 + z * 0.7) * (0.75 + 0.25 * Math.cos(z * 2));
  const surface = (u, v, p) => p.set((u - 0.5) * L, haut((u - 0.5) * L, (v - 0.5) * P), (v - 0.5) * P);
  const ton = (u, v) => {
    const bord = Math.min(u * L, (1 - u) * L, v * P, (1 - v) * P);
    if (bord < 0.07) return '#27395f';
    if (bord < 0.19) return Math.sin(u * 60) * Math.sin(v * 36) > 0 ? '#d9a13e' : '#c98a30';
    if (bord < 0.24) return '#27395f';
    const d = Math.abs(u - 0.5) * L * 0.75 + Math.abs(v - 0.5) * P;
    if (d < 0.13) return '#f0dcae';
    if (d < 0.27) return '#27395f';
    if (d < 0.36) return '#d9a13e';
    return A.choix(['#a82a2b', '#b93632', '#962328']);
  };
  for (const s of [false, true])
    k.fond(
      grille(24, 12, (u, v, p) => surface(u, v, p) && (p.y += s ? -0.008 : -0.006), { inverser: s }),
      '#7f2027',
    );
  for (const s of [false, true])
    k.couvrir((u, v, p) => (surface(u, v, p), (p.y -= s ? 0.014 : 0)), '#a82a2b', {
      largeur: 0.045,
      longueur: 0.13,
      poils: 4,
      pas: 0.05,
      inverser: !s,
      charge: 0.6,
      couleurPar: s ? () => '#7f2a2c' : ton,
    });
  for (const s of [-1, 1])
    for (let i = 0; i < 44; i++) {
      const z = (i / 43 - 0.5) * (P - 0.03);
      const x = (s * L) / 2;
      k.coup(
        [
          [x, haut(x, z), z],
          [x + s * 0.06, haut(x, z) - 0.008, z + A.entre(-0.01, 0.01)],
          [x + s * A.entre(0.1, 0.12), haut(x, z) - 0.03, z + A.entre(-0.02, 0.02)],
        ],
        [0, 1, 0],
        0.013,
        '#ead9ad',
        { poils: 2, leve: 0.002 },
      );
    }
}
