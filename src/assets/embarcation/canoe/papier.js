import { deformer, grille, mix, V } from '../../../moteur/geo.js';
import { papier } from '../../../styles/papier/kit.js';
import { coque, largeurA, lisseDe, membrure, section } from './gabarit.js';
import pagaie from '../pagaie/papier.js';

/** Canoë plié : deux flancs de carton cousus aux étraves, bandes collées, membrures en lanières. */
export default function canoePapier(k, { pagaie: avecPagaie }) {
  const rouge = '#d9503f';
  const kraft = papier('#d9ab7b', { motif: 'bois', encre: '#b98150', cote: 0.3 });
  const NT = 60;
  const peau = (cote, s0, s1, retrait, mat, inv) =>
    k.poser(
      grille(NT, 10, (u, v, p) => coque(u * 2 - 1, cote * mix(s0, s1, v), retrait, p), { inverser: inv ? cote < 0 : cote > 0 }),
      mat,
    );
  for (const cote of [-1, 1]) {
    peau(cote, 0, 1, 0, papier(rouge), false);
    peau(cote, 0, 1, 0.007, kraft, true);
    // Bande crème à motif collée par-dessus, avec sa propre épaisseur.
    peau(cote, 0.63, 0.86, -0.005, papier('#fbf0d8', { motif: 'pois', encre: '#3f8f94', cote: 0.1 }), false);
    peau(cote, 0.6, 0.63, -0.006, papier('#fdf8ec'), false);
    peau(cote, 0.86, 0.89, -0.006, papier('#fdf8ec'), false);
    // Tranche blanche du bord, puis bandeau replié à cheval.
    k.bande(
      lisseDe(cote, -0.985, 0.985, 30, 0.003).map((p) => p.add(V(0, 0.004, 0))),
      0.03,
      '#fdf8ec',
      { ep: 0.012, n: 60 },
    );
    // Couture au fil aux deux bouts.
    for (const bout of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const h = 0.3 + i * 0.13;
        const a = coque(bout * 0.985, cote * h, -0.004);
        const b = coque(bout * 0.94, cote * (h + 0.04), -0.004);
        k.bande([a, b], 0.009, '#fdf8ec', { ep: 0.004, n: 2 });
      }
    }
  }
  // Étraves : pièce découpée qui dépasse en volute.
  for (const bout of [-1, 1]) {
    const pts = Array.from({ length: 10 }, (_, i) => coque(bout, i / 9));
    k.bande([...pts, V(0, 0.6, bout * 2.0), V(0, 0.64, bout * 1.94), V(0, 0.62, bout * 1.89)], 0.05, kraft, { ep: 0.01, haut: [1, 0, 0], n: 40 });
    const g = grille(
      8,
      8,
      (u, v, p) => {
        const t = bout * mix(0.8, 0.975, v);
        coque(t, 1, 0, p);
        const w = Math.max(0.004, section(t).demi + 0.004);
        p.set((u * 2 - 1) * w, p.y + 0.012 - Math.abs(u * 2 - 1) * 0.014, p.z);
      },
      { inverser: bout > 0 },
    );
    k.poser(g, papier('#3f8f94'));
    const d = g.clone();
    deformer(d, (q) => (q.y -= 0.005));
    k.poser(d, papier('#fdf8ec'), { piece: false });
  }
  for (let i = -6; i <= 6; i++) k.bande(membrure(i * 0.125, 0.012, 14, -0.96, 0.96), 0.042, i % 2 ? '#e9c79c' : '#f3dcb8', { ep: 0.004, haut: [0, 0, 1], n: 22 });
  for (const [z, y, l] of [
    [-0.75, 0.27, 0.2],
    [0.95, 0.27, 0.2],
    [0.1, 0.33, 0.07],
  ]) {
    const w = largeurA(z / 2, y) * 2;
    k.boitePliee(w, 0.03, l, kraft, { pos: [0, y - 0.01, z], ep: 0.004 });
  }
  if (avecPagaie) k.en([0.2, 0.352, -0.72], [Math.PI / 2 - 0.02, 0, -0.2], () => pagaie(k));
}
