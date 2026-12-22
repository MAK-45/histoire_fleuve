import { grille, mix, V } from '../../../moteur/geo.js';
import { coque, largeurA, lisseDe, membrure, section } from './gabarit.js';
import pagaie from '../pagaie/facettes.js';

/** Canoë taillé : coque en douze tronçons, bande claire, bordé intérieur sombre. */
export default function canoeFacettes(k, { pagaie: avecPagaie }) {
  const NT = 12;
  const pan = (cote, s0, s1, n, retrait, couleur, inv, o) =>
    k.tailler(
      grille(NT, n, (u, v, p) => coque((u * 2 - 1) * 0.998, cote * mix(s0, s1, v), retrait, p), { inverser: inv ? cote < 0 : cote > 0 }),
      couleur,
      { jeu: 0, varie: 0.06, degrade: 0.16, ...o },
    );
  for (const cote of [-1, 1]) {
    pan(cote, 0, 0.62, 3, 0, '#d84a3c', false);
    pan(cote, 0.62, 0.8, 1, 0, '#f6ecd8', false, { varie: 0.025, degrade: 0 });
    pan(cote, 0.8, 1, 1, 0, '#d84a3c', false);
    pan(cote, 0, 1, 4, 0.022, '#b87848', true, { varie: 0.07 });
    k.ruban(lisseDe(cote, -0.985, 0.985, NT, 0.01), 0.022, '#d9a068', { n: 4, seg: NT });
  }
  for (const bout of [-1, 1]) {
    const pts = Array.from({ length: 5 }, (_, i) => coque(bout, i / 4));
    pts.push(V(0, 0.62, bout * 1.99));
    k.ruban(pts, (t) => 0.024 + 0.012 * t, '#d9a068', { n: 4, seg: 5 });
    k.tailler(
      grille(
        2,
        2,
        (u, v, p) => {
          const t = bout * mix(0.76, 0.975, v);
          coque(t, 1, 0, p);
          p.set((u * 2 - 1) * Math.max(0.008, section(t).demi), p.y + 0.018 + (1 - Math.abs(u * 2 - 1)) * 0.02, p.z);
        },
        { inverser: bout > 0 },
      ),
      '#3f8fa0',
      { jeu: 0 },
    );
  }
  for (let i = -3; i <= 3; i++) k.ruban(membrure(i * 0.2, 0.03, 6, -0.92, 0.92), 0.018, '#8f5636', { n: 4, seg: 6 });
  for (const [z, y, l] of [
    [-0.75, 0.27, 0.21],
    [0.95, 0.27, 0.21],
    [0.1, 0.33, 0.08],
  ]) {
    const w = largeurA(z / 2, y) * 2 - 0.01;
    k.bloc(w, 0.035, l, [0, y, z], '#d9a068', { chanfrein: 0.01, faces: 3 });
  }
  if (avecPagaie) k.en([0.2, 0.372, -0.72], [Math.PI / 2 - 0.02, 0, -0.2], () => pagaie(k));
}
