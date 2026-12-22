import { ton } from '../../../moteur/couleurs.js';

/** Porte peinte : montants en longues touches, quatre panneaux creusés d'un trait sombre et d'un trait clair. */
export default function portePeinture(k, { l, h, angle, gonds, couleur, cadre }) {
  const teinte = (c, dl) => ton(c, dl);
  const e = 0.12;
  for (const s of [-1, 1]) {
    k.bloc(e, h + e, 0.16, [s * (l / 2 + e / 2), (h + e) / 2, 0], cadre, { largeur: 0.05, longueur: 0.6 });
    k.bloc(0.035, h + 0.05, 0.03, [s * (l / 2 + 0.045), (h + 0.05) / 2, 0.092], teinte(cadre, 0.07), { largeur: 0.03, longueur: 0.7, cachees: ['z-'] });
  }
  k.bloc(l + e * 2, e, 0.16, [0, h + e / 2, 0], cadre, { largeur: 0.05, longueur: 0.5 });
  k.bloc(l + e * 2 + 0.05, 0.035, 0.2, [0, h + e + 0.012, 0], teinte(cadre, 0.07), { largeur: 0.03, longueur: 0.5 });
  k.bloc(l, 0.03, 0.18, [0, 0.012, 0], teinte(cadre, -0.04), { largeur: 0.05, longueur: 0.4 });

  const battant = k.groupe('battant', (g) => {
    const A = g.alea;
    const L = l - 0.012;
    const ep = 0.045;
    const cote = gonds === 'droite' ? -1 : 1;
    const poignee = cote * (L / 2 - 0.06);
    g.en([(cote * L) / 2, h / 2 + 0.012, 0], () => {
      g.bloc(L, h - 0.02, ep, [0, 0, 0], couleur, { largeur: 0.07, longueur: 0.55 });
      const [m, w] = [0.11, (L - 0.33) / 2];
      const rangs = [
        [-h / 2 + 0.2, h * 0.34],
        [-h / 2 + 0.32 + h * 0.34, h * 0.45],
      ];
      for (const f of [1, -1])
        for (const s of [-1, 1])
          for (const [y0, hp] of rangs) {
            const [x, y] = [s * (w / 2 + m / 2), y0 + hp / 2];
            const z = f * ep * 0.5;
            // Le fond du panneau, plus sombre, puis les moulures : ombre en haut, jour en bas.
            g.couvrir((u, v, p) => p.set(x + (v - 0.5) * w * f, y + (u - 0.5) * hp, z), teinte(couleur, -0.035), {
              largeur: 0.05,
              longueur: 0.34,
              deborde: -0.004,
              poils: 6,
              inverser: true,
              charge: 1.3,
            });
            const filet = (a, b, c, large) => g.coup([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], b], [0, 0, f], large, c, { poils: 3, leve: 0.012, varie: 0.3 });
            const [gx, dx, by, hy] = [x - w / 2, x + w / 2, y - hp / 2, y + hp / 2];
            filet([gx, hy, z], [dx, hy, z], teinte(couleur, -0.12), 0.022);
            filet([gx, by, z], [gx, hy, z], teinte(couleur, -0.1), 0.02);
            filet([gx, by, z], [dx, by, z], teinte(couleur, 0.1), 0.02);
            filet([dx, by, z], [dx, hy, z], teinte(couleur, 0.07), 0.018);
            for (let i = 0; i < 3; i++) {
              const [px, py] = [x + A.entre(-w * 0.3, w * 0.3), y + A.entre(-hp * 0.3, hp * 0.3)];
              g.coup(
                [
                  [px, py - 0.12, z],
                  [px + 0.004, py, z],
                  [px, py + 0.12, z],
                ],
                [0, 0, f],
                0.022,
                teinte(couleur, A.entre(0.03, 0.08)),
                { poils: 4, leve: 0.009 },
              );
            }
          }
      for (const f of [1, -1]) {
        g.bloc(0.05, 0.2, 0.012, [poignee, -0.03, f * (ep / 2 + 0.006)], '#c9963f', { largeur: 0.02, longueur: 0.12 });
        g.rond(0.03, 0.03, 0.03, [poignee, 0, f * (ep / 2 + 0.055)], '#e2b252', { largeur: 0.018, longueur: 0.05, charge: 0.4 });
        g.barre([poignee, 0, f * (ep / 2)], [poignee, 0, f * (ep / 2 + 0.04)], 0.018, 0.018, '#b98534', { largeur: 0.012, longueur: 0.04 });
      }
    });
  });
  const s = gonds === 'droite' ? 1 : -1;
  battant.position.set(s * (l / 2 - 0.006), 0, 0.03);
  battant.rotation.y = s * angle;
}
