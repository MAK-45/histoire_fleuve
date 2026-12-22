import { ton } from '../../../moteur/couleurs.js';
import { boite, placer } from '../../../moteur/geo.js';

/** Quai peint : dalles brossées en travers, joints d'un trait, bordure bloc par bloc, mur verdi à la ligne d'eau. */
export default function quaiPeinture(k, { largeur: L, profondeur: P, hauteur: H, bittes, pierre, brosse: B }) {
  const A = k.alea;
  const BORD = 0.55;
  k.fond(placer(boite(L, H, P, 0.03, { coin: 1 }), [0, -H / 2 - 0.012, -P / 2]), ton(pierre, -0.08), { force: 0.7 });

  // Dalles : une rangée après l'autre, chaque pierre dans son ton.
  const rangs = Math.max(1, Math.round((P - BORD) / 0.85));
  const pas = (P - BORD) / rangs;
  for (let r = 0; r < rangs; r++) {
    const z0 = -BORD - r * pas;
    const decale = (r % 2) * 0.6 + A.entre(-0.12, 0.12);
    const coupes = [];
    for (let x = -L / 2 + decale; x < L / 2; x += A.entre(1, 1.5)) if (x > -L / 2 + 0.15) coupes.push(x);
    const tons = [...coupes, L / 2].map(() => ton(pierre, A.entre(-0.045, 0.04), A.entre(-0.02, 0.02)));
    k.couvrir((u, v, p) => p.set((u - 0.5) * L, 0, z0 - v * pas), pierre, {
      largeur: 0.19 * B,
      longueur: 0.95 * B,
      deborde: 0.02,
      inverser: false,
      poils: 5,
      penche: 0.25,
      varie: 0.5,
      pas: 0.75,
      couleurPar: (u) =>
        tons[
          Math.max(
            0,
            [...coupes, L / 2].findIndex((x) => x >= (u - 0.5) * L),
          )
        ],
    });
    k.coup(
      [-0.5, -0.17, 0.17, 0.5].map((u) => [u * L, 0.002, z0 + A.entre(-0.008, 0.008)]),
      [0, 1, 0],
      0.022,
      ton(pierre, -0.24),
      { poils: 2, leve: 0.012, varie: 0.4 },
    );
    for (const x of coupes)
      k.coup(
        [0.05, 0.5, 0.95].map((v) => [x + A.entre(-0.006, 0.006), 0.002, z0 - v * pas]),
        [0, 1, 0],
        0.018,
        ton(pierre, -0.21),
        { poils: 2, leve: 0.012, varie: 0.4 },
      );
  }

  // Bordure : de longs blocs clairs, usés sur l'arête.
  const n = Math.max(1, Math.round(L / 1.6));
  for (let i = 0; i < n; i++) {
    const w = L / n;
    k.bloc(w - 0.02, 0.32, BORD, [-L / 2 + (i + 0.5) * w, -0.135, -BORD / 2 + 0.03], ton(pierre, A.entre(0.02, 0.09), -0.02), {
      largeur: 0.13 * B,
      longueur: 0.7 * B,
      cachees: ['y-', 'z-', 'x+', 'x-'],
      varie: 0.5,
    });
  }
  // Mur : assises sombres, puis l'algue.
  k.couvrir((u, v, p) => p.set((u - 0.5) * L, -0.3 - v * (H - 0.3), 0), pierre, {
    largeur: 0.2 * B,
    longueur: 0.9 * B,
    deborde: 0.01,
    inverser: false,
    poils: 5,
    varie: 0.6,
    couleurPar: (u, v) => (v > 0.62 ? ton('#5e6a4b', A.entre(-0.06, 0.04)) : ton(pierre, -0.16 - 0.08 * v + A.entre(-0.03, 0.03))),
  });

  // Bittes d'amarrage en fonte.
  for (let i = 0; i < bittes; i++) {
    const x = ((i + 0.5) / bittes - 0.5) * L;
    k.en([x, 0, -0.34], [0, 0, 0], () => {
      k.tige(
        [
          [0, -0.01, 0],
          [0, 0.2, 0],
          [0, 0.42, 0],
        ],
        (t) => 0.115 - 0.045 * Math.sin(Math.PI * Math.min(1, t * 1.15)),
        '#34363c',
        { tours: 8, largeur: 0.05, longueur: 0.22, seg: 8 },
      );
      k.rond(0.15, 0.075, 0.15, [0, 0.44, 0], '#3d4047', { largeur: 0.045, longueur: 0.16 });
    });
  }
}
