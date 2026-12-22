import { grille, mix, V } from '../../../moteur/geo.js';
import { coque, largeurA, lisseDe, membrure, section } from './gabarit.js';
import pagaie from '../pagaie/argile.js';

/** Canoë en pâte : coque modelée d'un seul pain creusé, colombins empilés au bordage, bourrelet au plat-bord. */
export default function canoeArgile(k, { pagaie: avecPagaie }) {
  const rouge = '#c4352b';
  const bois = '#a87048';
  const NT = 90;
  const EP = 0.05;
  // Peau extérieure et creux intérieur.
  for (const cote of [-1, 1]) {
    k.presser(
      grille(NT, 26, (u, v, p) => coque(u * 2 - 1, cote * v, 0, p), { inverser: cote > 0 }),
      rouge,
      { bosse: 0.008, freq: 5, pouces: 9, profond: 0.012, rayonPouce: 0.06 },
    );
    k.presser(
      grille(NT, 26, (u, v, p) => coque((u * 2 - 1) * 0.985, cote * v, EP, p), { inverser: cote < 0 }),
      bois,
      { bosse: 0.006, freq: 6, pouces: 7, profond: 0.01, rayonPouce: 0.05 },
    );
    // Deux colombins posés le long du bordage, le second crème.
    k.boudin(lisseDe(cote * 0.76, -0.93, 0.93, 30, -0.008), 0.02, '#f1e0bd', { segL: 90, segR: 12, pouces: 9, profond: 0.004, rayonPouce: 0.025 });
    k.boudin(lisseDe(cote * 0.55, -0.9, 0.9, 30, -0.004), 0.013, '#a92d22', { segL: 90, segR: 10, pouces: 4 });
    // Bourrelet du plat-bord, à cheval sur la coque et le creux.
    k.boudin(lisseDe(cote, -0.985, 0.985, 34, EP * 0.35), (t) => 0.036 + 0.006 * Math.abs(t - 0.5) * 2, '#b98256', { segL: 96, segR: 14, pouces: 12, profond: 0.006 });
  }
  for (const bout of [-1, 1]) {
    const pts = Array.from({ length: 12 }, (_, i) => coque(bout, 0.08 + (i / 11) * 0.92, -0.002));
    k.boudin(pts, (t) => 0.026 + 0.014 * t, '#b98256', { segL: 24, segR: 14, pouces: 3 });
    k.boule(
      0.045,
      0.042,
      0.045,
      coque(bout * 0.99, 1)
        .add(V(0, 0.018, 0))
        .toArray(),
      '#e3b23c',
      { pouces: 2 },
    );
    k.presser(
      grille(
        16,
        14,
        (u, v, p) => {
          const t = bout * mix(0.76, 0.97, v);
          coque(t, 1, 0, p);
          const w = Math.max(0.01, section(t).demi);
          const x = u * 2 - 1;
          p.set(x * w, p.y + 0.02 + (1 - x * x) * 0.02, p.z);
        },
        { inverser: bout > 0 },
      ),
      '#8f5a38',
      { pouces: 2 },
    );
  }
  for (let i = -4; i <= 4; i++) k.boudin(membrure(i * 0.165, EP + 0.004, 16, -0.94, 0.94), [0.014, 0.026], '#8f5a38', { segL: 34, segR: 10, pouces: 2 });
  for (const [z, y, l] of [
    [-0.75, 0.265, 0.2],
    [0.95, 0.265, 0.2],
  ]) {
    const w = largeurA(z / 2, y) * 2 - 0.06;
    k.pave(w, 0.05, l, [0, y, z], '#b98256', { r: 0.024, plat: 4, pouces: 3 });
  }
  if (avecPagaie) k.en([0.17, 0.375, -0.72], [Math.PI / 2 - 0.03, 0, -0.17], () => pagaie(k));
}
