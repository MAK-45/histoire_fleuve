import { V, mix, grille } from '../../../moteur/geo.js';
import { coque, largeurA, lisseDe, membrure, section } from './gabarit.js';
import pagaie from '../pagaie/peinture.js';

/** Canoë peint : la coque file en longues touches de l'étrave à la poupe, le bois intérieur est brossé en travers. */
export default function canoePeinture(k, { pagaie: avecPagaie }) {
  const rouges = ['#cf3b2c', '#c2322a', '#db4b34', '#b52c30'];
  const miels = ['#d79a52', '#c98a45', '#e3ab64', '#bd7c3f'];
  const A = k.alea;
  for (const cote of [-1, 1]) {
    k.fond(
      grille(56, 14, (u, v, p) => coque((u * 2 - 1) * 0.995, cote * v, 0.006, p), { inverser: cote > 0 }),
      rouges[1],
    );
    k.fond(
      grille(56, 14, (u, v, p) => coque((u * 2 - 1) * 0.985, cote * v, 0.02, p), { inverser: cote < 0 }),
      miels[1],
    );
    k.couvrir((u, v, p) => coque(u * 2 - 1, cote * (0.04 + v * 0.95), 0, p), rouges[0], {
      largeur: 0.07,
      longueur: 0.7,
      deborde: 0.01,
      inverser: cote > 0,
      poils: 7,
      couleurPar: (u, v) => (v > 0.68 && v < 0.8 ? '#f4e6c4' : A.choix(rouges)),
    });
    k.couvrir((u, v, p) => coque((u * 2 - 1) * 0.975, cote * (0.02 + v * 0.95), 0.026, p), miels[0], {
      largeur: 0.075,
      longueur: 0.6,
      deborde: 0.004,
      inverser: cote < 0,
      poils: 7,
      couleurPar: () => A.choix(miels),
    });
    k.tige(lisseDe(cote, -0.99, 0.99, 30, 0.006), 0.021, '#a9683a', { tours: 5, longueur: 0.55, seg: 60 });
  }
  for (const bout of [-1, 1]) {
    const pts = Array.from({ length: 10 }, (_, i) => coque(bout, 0.05 + (i / 9) * 0.95, -0.004));
    k.tige(pts, (t) => 0.016 + 0.01 * t, '#a9683a', { tours: 5, longueur: 0.24, seg: 20 });
    k.couvrir(
      (u, v, p) => {
        const t = bout * mix(0.78, 0.975, v);
        coque(t, 1, 0, p);
        const w = Math.max(0.01, section(t).demi);
        const x = u * 2 - 1;
        p.set(x * w, p.y + 0.012 + (1 - x * x) * 0.012, p.z);
      },
      '#8c4f34',
      { largeur: 0.05, longueur: 0.2, inverser: bout > 0 },
    );
  }
  for (let i = -5; i <= 5; i++) {
    const m = membrure(i * 0.145, 0.03, 12, -0.95, 0.95);
    const centre = V(0, 0.42, i * 0.29);
    k.coup(
      m,
      m.map((q) => centre.clone().sub(q)),
      0.044,
      '#9a5c34',
      { leve: 0.004 },
    );
    k.coup(
      m.slice(0, 7),
      m.slice(0, 7).map((q) => centre.clone().sub(q)),
      0.014,
      '#e9bb78',
      { leve: 0.009, poils: 3 },
    );
  }
  for (const [z, y, l] of [
    [-0.75, 0.27, 0.2],
    [0.95, 0.27, 0.2],
  ])
    k.bloc(largeurA(z / 2, y) * 2 - 0.03, 0.03, l, [0, y, z], '#dba055', { largeur: 0.05, longueur: 0.34 });
  // Éclats de lumière sur le vernis.
  for (let i = 0; i < 12; i++) {
    const t = A.entre(-0.75, 0.75);
    const s = A.signe() * A.entre(0.45, 0.9);
    const L = A.entre(0.04, 0.1);
    const pts = [0, 0.5, 1].map((x) => coque(t + x * L, s, -0.006));
    k.coup(pts, [Math.sign(s), 0.25, 0], A.entre(0.012, 0.024), A.choix(['#f49a74', '#f7c9a0', '#8d2136']), { leve: 0.006, poils: 4 });
  }
  if (avecPagaie) k.en([0.17, 0.385, -0.72], [Math.PI / 2 - 0.03, 0, -0.17], () => pagaie(k));
}
