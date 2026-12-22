import { ton } from '../../../moteur/couleurs.js';
import { boite, mix, placer } from '../../../moteur/geo.js';

const NIVEAU = 3.1;

/** Immeuble peint : grands aplats verticaux d'enduit, fenêtres posées en quelques touches franches, tuiles en rangs. */
export default function immeublePeinture(k, { largeur: L, etages, profondeur: P, mur, volets, toit }) {
  const A = k.alea;
  const H = etages * NIVEAU + 0.5;
  const pierre = ton(mur, 0.13, -0.12);
  k.fond(placer(boite(L, H, P, 0.05, { coin: 1 }), [0, H / 2, -P / 2]), mur, { force: 0.72, voile: 0.15 });
  const enduit = (fn, large) =>
    k.couvrir(fn, mur, {
      largeur: 0.5,
      longueur: 1.7,
      poils: 6,
      penche: 0.7,
      varie: 0.5,
      charge: 3,
      pas: 0.6,
      deborde: 0.02,
      inverser: true,
      couleurPar: (u, v) => ton(mur, mix(-0.05, 0.03, u) + A.entre(-0.022, 0.022) - 0.03 * Math.abs(v - 0.5) * large),
    });
  enduit((u, v, p) => p.set((v - 0.5) * L, u * H, 0), 1);
  enduit((u, v, p) => p.set(-L / 2, u * H, -(1 - v) * P), 0);
  enduit((u, v, p) => p.set(L / 2, u * H, -v * P), 0);
  enduit((u, v, p) => p.set((0.5 - v) * L, u * H, -P), 0);

  const bande = (y, l, c, z, leve = 0.03) => {
    k.coup(
      [-0.5, -0.2, 0.2, 0.5].map((u) => [u * (L + z * 2), y, z]),
      [0, 0.15, 1],
      l,
      c,
      { poils: 4, leve, varie: 0.4, franc: 0.8 },
    );
    for (const s of [-1, 1])
      k.coup(
        [0, 0.5, 1].map((u) => [s * (L / 2 + z), y, -u * P]),
        [s, 0.15, 0],
        l,
        c,
        { poils: 4, leve, varie: 0.4, franc: 0.8 },
      );
  };
  const n = Math.max(2, Math.round(L / 1.75));
  for (let e = 0; e < etages; e++) {
    const y0 = e * NIVEAU + (e ? 0.75 : 0);
    if (e) {
      bande(e * NIVEAU + 0.06, 0.2, pierre, 0.05);
      bande(e * NIVEAU - 0.06, 0.07, ton(mur, -0.2), 0.03);
    }
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * L;
      const porte = e === 0;
      const [w, h] = porte ? [1.15, 2.35] : [0.86, e === etages - 1 ? 1.35 : 1.75];
      // Le trou sombre, un reflet de ciel, le cadre de pierre.
      for (let c = 0; c < 3; c++)
        k.coup(
          [0, 0.5, 1].map((u) => [x + ((c - 1) * w) / 3, y0 + u * h, 0.01]),
          [0, 0, 1],
          w / 2.7,
          A.choix(porte ? ['#3d3230', '#4a3a34', '#2f282b'] : ['#38434f', '#44525f', '#2d3742']),
          { poils: 3, leve: 0.03, varie: 0.4 },
        );
      if (!porte && A.chance(0.7))
        k.coup(
          [
            [x - w * 0.22, y0 + h * 0.55, 0.01],
            [x + w * 0.05, y0 + h * 0.86, 0.01],
          ],
          [0, 0, 1],
          w * 0.2,
          '#9fb9c4',
          { poils: 3, leve: 0.045, varie: 0.4 },
        );
      if (!porte)
        for (const q of [
          [
            [x, y0],
            [x, y0 + h],
          ],
          [
            [x - w / 2, y0 + h * 0.62],
            [x + w / 2, y0 + h * 0.62],
          ],
        ])
          k.coup(
            q.map(([a, b]) => [a, b, 0.012]),
            [0, 0, 1],
            0.045,
            '#e9dfc8',
            { poils: 1, leve: 0.05, varie: 0.2 },
          );
      for (const s of [-1, 1])
        k.coup(
          [
            [x + (s * w) / 2, y0, 0.015],
            [x + (s * w) / 2, y0 + h, 0.015],
          ],
          [0, 0, 1],
          0.12,
          pierre,
          { poils: 3, leve: 0.05, varie: 0.4 },
        );
      if (porte)
        k.coup(
          Array.from({ length: 7 }, (_, j) => [x - Math.cos((j / 6) * Math.PI) * w * 0.52, y0 + h + Math.sin((j / 6) * Math.PI) * 0.34, 0.015]),
          [0, 0, 1],
          0.14,
          pierre,
          { poils: 3, leve: 0.055, varie: 0.4 },
        );
      else {
        k.coup(
          [
            [x - w * 0.72, y0 + h + 0.08, 0.02],
            [x + w * 0.72, y0 + h + 0.08, 0.02],
          ],
          [0, 0.3, 1],
          0.14,
          pierre,
          { poils: 3, leve: 0.06, varie: 0.4 },
        );
        k.coup(
          [
            [x - w * 0.68, y0 - 0.05, 0.04],
            [x + w * 0.68, y0 - 0.05, 0.04],
          ],
          [0, 0.4, 1],
          0.1,
          pierre,
          { poils: 3, leve: 0.07, varie: 0.4 },
        );
        // Volets : ouverts contre le mur, quelquefois tirés.
        const ferme = A.chance(0.2);
        for (const s of [-1, 1])
          for (let c = 0; c < 2; c++) {
            const vx = x + s * (ferme ? w * (0.13 + 0.24 * c) : w * (0.62 + 0.2 * c));
            k.coup(
              [
                [vx, y0 + 0.02, 0.02],
                [vx + 0.01, y0 + h * 0.5, 0.02],
                [vx, y0 + h - 0.02, 0.02],
              ],
              [0, 0, 1],
              w * 0.25,
              ton(volets, A.entre(-0.05, 0.05)),
              { poils: 4, leve: 0.07, varie: 0.5 },
            );
          }
      }
    }
  }
  bande(H - 0.05, 0.34, pierre, 0.16, 0.05);
  bande(H - 0.28, 0.1, ton(mur, -0.18), 0.08, 0.04);

  // Toit à quatre pentes, tuiles en rangs horizontaux.
  const [bx, bz, t] = [L / 2 + 0.3, P / 2 + 0.3, 1.5];
  const coins = (c) => {
    const f = 1 - 0.62 * c;
    return { x: bx - bz * (1 - f), z: bz * f, y: H + t * c };
  };
  const pans = [
    [(q) => [-q.x, q.z], (q) => [q.x, q.z]],
    [(q) => [q.x, q.z], (q) => [q.x, -q.z]],
    [(q) => [-q.x, -q.z], (q) => [-q.x, q.z]],
  ];
  k.fond(placer(boite(L + 0.5, 0.2, P + 0.5, 0.04, { coin: 1 }), [0, H + 0.04, -P / 2]), toit, { force: 0.6 });
  for (const [a, b] of pans) {
    const fn = (u, v, p) => {
      const q = coins(v);
      const [m, o] = [a(q), b(q)];
      p.set(mix(m[0], o[0], u), q.y, mix(m[1], o[1], u) - P / 2);
    };
    k.couvrir(fn, toit, {
      largeur: 0.34,
      longueur: 0.9,
      poils: 6,
      varie: 0.7,
      charge: 6,
      serre: 0.55,
      pas: 0.5,
      inverser: false,
      couleurPar: () => ton(toit, A.entre(-0.06, 0.06)),
    });
  }
  for (const x of [-0.28, 0.3]) k.bloc(0.55, 1.3, 0.55, [x * L, H + 1, -P * 0.42], ton(mur, -0.08), { largeur: 0.22, longueur: 0.6, charge: 2 });
}
