import { grille, tube, V } from '../../../moteur/geo.js';
import { coque, largeurA, lisseDe, membrure, section } from './gabarit.js';
import pagaie from '../pagaie/encre.js';

/** Canoë à la plume : bordages tracés, bande claire, membrures apparentes, clous de cuivre. */
export default function canoeEncre(k, { pagaie: avecPagaie }) {
  const rouge = '#d8412f';
  const creme = '#fdf0d0';
  const bois = '#c98a4b';
  const clair = '#dda566';
  const NT = 56;
  // Coque extérieure en trois bandes de couleur, puis vaigrage intérieur.
  const bande = (s0, s1, retrait, couleur, inverser, cerne) => {
    for (const cote of [-1, 1]) {
      k.aplat(
        grille(NT, 6, (u, v, p) => coque(u * 2 - 1, cote * (s0 + (s1 - s0) * v), retrait, p), { inverser: inverser ? cote < 0 : cote > 0 }),
        couleur,
        { cerne, materiau: 'feuille' },
      );
    }
  };
  bande(0, 0.62, 0, rouge, false, true);
  bande(0.62, 0.8, 0, creme, false, true);
  bande(0.8, 1, 0, rouge, false, true);
  bande(0, 1, 0.014, clair, true, false);
  // Traits de bordé sur la coque.
  for (const cote of [-1, 1]) {
    for (const s of [0.36, 0.5, 0.62, 0.8]) {
      const large = s > 0.6;
      const A = k.alea;
      let t = -0.97;
      while (t < 0.95) {
        const fin = large ? 0.97 : Math.min(0.97, t + A.entre(0.35, 0.9));
        k.trait(lisseDe(cote * s, t, fin, 26, -0.001), large ? 0.006 : 0.0045, { n: 30, plume: large ? [0.6, 0.6] : [0, 0], tremble: 0.002 });
        t = fin + A.entre(0.03, 0.12);
      }
    }
    // Plat-bord.
    k.aplat(tube(lisseDe(cote, -0.985, 0.985, 30, 0.004), [0.016, 0.02], { segL: 46, segR: 7 }), clair);
    for (let i = -5; i <= 5; i++) {
      const p = coque(i * 0.16, cote * 1.0, -0.016);
      k.trait([V(p.x, p.y + 0.004, p.z), V(p.x, p.y + 0.004, p.z + 0.008)], 0.009, { couleur: '#7d4a24', n: 2, plume: [1, 1], tremble: 0 });
    }
  }
  // Étraves.
  for (const bout of [-1, 1]) {
    const pts = Array.from({ length: 12 }, (_, i) => coque(bout, i / 11, -0.004));
    k.aplat(
      tube(pts, (t) => 0.014 + 0.012 * t, { segL: 16, segR: 8 }),
      clair,
    );
    // Petit pont triangulaire.
    k.aplat(
      grille(
        6,
        8,
        (u, v, p) => {
          const t = bout * (0.8 + 0.185 * v);
          coque(t, u < 0.5 ? -1 : 1, 0.006, p);
          const { demi } = section(t);
          p.x = (u * 2 - 1) * Math.max(0.004, demi - 0.006);
          p.y += 0.012;
        },
        { inverser: bout > 0 },
      ),
      bois,
      { materiau: 'feuille' },
    );
  }
  // Membrures.
  for (let i = -8; i <= 8; i++) {
    const t = i * 0.098;
    k.aplat(tube(membrure(t, 0.02, 14, -0.98, 0.98), [0.007, 0.017], { segL: 18, segR: 6 }), bois);
  }
  // Bancs et barrot central.
  for (const [z, y, l] of [
    [-0.75, 0.27, 0.17],
    [0.95, 0.27, 0.17],
    [0.1, 0.335, 0.07],
  ]) {
    const w = largeurA(z / 2, y) * 2;
    k.planche(w, 0.022, l, [0, y, z], clair, { veines: 2 });
  }
  if (avecPagaie) k.en([0.2, 0.36, -0.72], [Math.PI / 2 - 0.02, 0, -0.2], () => pagaie(k));
}
