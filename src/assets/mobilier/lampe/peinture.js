import { tournage } from '../../../moteur/geo.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Lampe peinte : pied et réservoir de laiton, cheminée faite de quelques traits de verre, flamme en trois coups. */
export default function lampePeinture(k, { laiton, allumee }) {
  const A = k.alea;
  const profil = [
    [0, 0],
    [0.07, 0],
    [0.072, 0.012],
    [0.05, 0.026],
    [0.018, 0.045],
    [0.015, 0.075],
    [0.03, 0.09],
    [0.062, 0.115],
    [0.066, 0.145],
    [0.05, 0.172],
    [0.026, 0.185],
    [0.03, 0.2],
    [0.034, 0.215],
    [0, 0.216],
  ];
  k.fond(tournage(profil, 20, { doux: false }), laiton);
  const lire = (v) => {
    const x = v * (profil.length - 1);
    const i = Math.min(profil.length - 2, Math.floor(x));
    return [0, 1].map((c) => profil[i][c] + (profil[i + 1][c] - profil[i][c]) * (x - i));
  };
  k.couvrir(
    (u, v, p) => {
      const [r, y] = lire(Math.min(1, Math.max(0, v)));
      p.set(Math.cos(u * Math.PI * 2) * r, y, Math.sin(u * Math.PI * 2) * r);
    },
    laiton,
    {
      largeur: 0.018,
      longueur: 0.09,
      boucle: true,
      inverser: true,
      charge: 1.1,
      pas: 0.012,
      v0: 0.06,
      v1: 0.99,
      couleurPar: () => A.choix([laiton, '#e0b055', '#a8702c', '#d6a046']),
    },
  );
  // Cheminée : quelques filets verticaux suffisent à faire du verre.
  const verre = (y) => 0.031 + 0.017 * Math.exp(-(((y - 0.25) / 0.036) ** 2)) - 0.006 * Math.max(0, (y - 0.3) / 0.13);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    k.coup(
      Array.from({ length: 9 }, (_, j) => {
        const y = 0.216 + (j / 8) * 0.216;
        return [Math.cos(a) * verre(y), y, Math.sin(a) * verre(y)];
      }),
      [Math.cos(a), 0, Math.sin(a)],
      i % 3 ? 0.0035 : 0.007,
      i % 3 ? '#e9d9b0' : '#fff4d2',
      { poils: 1, leve: 0.001, valeur: allumee ? CIEL : 0.2, varie: 0.3 },
    );
  }
  for (const y of [0.222, 0.428]) {
    const r = verre(y) + 0.001;
    k.coup(
      Array.from({ length: 13 }, (_, j) => [Math.cos((j / 12) * Math.PI * 2) * r, y, Math.sin((j / 12) * Math.PI * 2) * r]),
      Array.from({ length: 13 }, (_, j) => [Math.cos((j / 12) * Math.PI * 2), 0, Math.sin((j / 12) * Math.PI * 2)]),
      0.006,
      '#e6cf9a',
      { poils: 1, leve: 0.0015, valeur: 0.2 },
    );
  }
  if (!allumee) return null;
  const flamme = k.groupe(
    'flamme',
    (g) => {
      // Goutte de feu : trois enveloppes, de l'orange au presque blanc.
      for (const [r, h, c, n] of [
        [0.0125, 0.072, '#ee7f24', 11],
        [0.0136, 0.05, '#ffbf4a', 9],
        [0.0146, 0.03, '#fff6d0', 8],
      ])
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const pts = Array.from({ length: 7 }, (_, j) => {
            const u = j / 6;
            const q = r * Math.sin(Math.PI * u ** 0.62) ** 0.9 * (1 - 0.25 * u);
            return [Math.cos(a) * q, u * h, Math.sin(a) * q];
          });
          g.coup(pts, [Math.cos(a), 0, Math.sin(a)], r * 0.8, c, { poils: 1, leve: 0, valeur: CIEL, varie: 0.2 });
        }
    },
    { pos: [0, 0.226, 0], ombre: false },
  );
  // Une flamme sous verre respire à peine.
  return (t) => {
    flamme.scale.set(1, 1 + 0.07 * Math.sin(t * 2.1) + 0.04 * Math.sin(t * 5.3), 1);
    flamme.rotation.z = 0.05 * Math.sin(t * 1.7);
  };
}
