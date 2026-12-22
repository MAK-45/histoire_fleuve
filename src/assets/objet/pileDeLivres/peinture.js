import { ton } from '../../../moteur/couleurs.js';

/** Pile peinte : plats de cuir brossés, tranche en filets crème, nerfs dorés au dos. */
export default function pileDeLivresPeinture(k, { nombre, couleurs }) {
  const A = k.alea;
  let y = 0;
  for (let i = 0; i < nombre; i++) {
    const [w, d, e] = [A.entre(0.24, 0.32), A.entre(0.18, 0.23), A.entre(0.034, 0.058)];
    const c = couleurs[i % couleurs.length];
    k.en([A.entre(-0.018, 0.018), y, A.entre(-0.014, 0.014)], [0, A.entre(-0.24, 0.24), 0], () => {
      for (const h of [0.003, e - 0.003]) k.bloc(w, 0.006, d, [0, h, 0], c, { largeur: 0.03, longueur: 0.14, charge: 0.4 });
      k.bloc(w - 0.014, e - 0.01, d - 0.014, [0.004, e / 2, 0], '#dccba0', { largeur: 0.02, longueur: 0.2, charge: 0.3, cachees: ['y+', 'y-'] });
      for (let f = 0; f < 5; f++) {
        const h = 0.008 + ((e - 0.016) * (f + 0.5)) / 5;
        k.coup(
          [-0.48, 0, 0.48].map((u) => [0.004 + u * (w - 0.014), h, d / 2 - 0.006]),
          [0, 0, 1],
          0.0028,
          f % 2 ? '#a88f62' : '#f3e7c6',
          { poils: 1, leve: 0.002, varie: 0.4 },
        );
        k.coup(
          [-0.48, 0, 0.48].map((u) => [w / 2 - 0.002, h, u * (d - 0.014)]),
          [1, 0, 0],
          0.0028,
          f % 2 ? '#a88f62' : '#f3e7c6',
          { poils: 1, leve: 0.002, varie: 0.4 },
        );
      }
      k.bloc(0.012, e, d, [-w / 2 + 0.002, e / 2, 0], ton(c, -0.03), { largeur: 0.022, longueur: 0.1, charge: 0.4 });
      for (const u of [-0.32, -0.1, 0.12, 0.34])
        k.coup(
          [0.12, 0.5, 0.88].map((v) => [-w / 2 - 0.005, e * v, u * d]),
          [-1, 0, 0],
          0.006,
          '#d0a045',
          { poils: 2, leve: 0.002, varie: 0.3 },
        );
    });
    y += e;
  }
}
