import { lisse } from '../../../moteur/geo.js';
import { hasard } from '../../../moteur/mouvement.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Découpe un rectangle en n morceaux : chacun garde ce qui est plus près de son germe que des autres. */
function morceaux(l, h, n, [cx, cy], A) {
  const germes = Array.from({ length: n }, (_, i) => {
    // Plus serrés autour du point de choc, comme une vraie vitre.
    const r = ((i + 0.6) / n) ** 0.85;
    const a = i * 2.39996 + A.entre(-0.4, 0.4);
    return [cx + Math.cos(a) * r * l * 0.72, cy + Math.sin(a) * r * h * 0.78];
  });
  return germes
    .map((g, i) => {
      let p = [
        [-l / 2, -h / 2],
        [l / 2, -h / 2],
        [l / 2, h / 2],
        [-l / 2, h / 2],
      ];
      for (let j = 0; j < n && p.length; j++) {
        if (j === i) continue;
        const [nx, ny] = [germes[j][0] - g[0], germes[j][1] - g[1]];
        const d = (nx * (germes[j][0] + g[0]) + ny * (germes[j][1] + g[1])) / 2;
        const cote = p.map(([x, y]) => x * nx + y * ny - d);
        const q = [];
        for (let a = 0; a < p.length; a++) {
          const b = (a + 1) % p.length;
          if (cote[a] <= 0) q.push(p[a]);
          if (cote[a] * cote[b] < 0) {
            const u = cote[a] / (cote[a] - cote[b]);
            q.push([p[a][0] + (p[b][0] - p[a][0]) * u, p[a][1] + (p[b][1] - p[a][1]) * u]);
          }
        }
        p = q;
      }
      return p;
    })
    .filter((p) => p.length > 2);
}

/** Partie d'une droite (direction u, à la distance d de l'origine) contenue dans un polygone convexe. */
function traverser(p, u, d) {
  const n = [-u[1], u[0]];
  const s = [];
  for (let a = 0; a < p.length; a++) {
    const b = (a + 1) % p.length;
    const [ca, cb] = [p[a][0] * n[0] + p[a][1] * n[1] - d, p[b][0] * n[0] + p[b][1] * n[1] - d];
    if (ca * cb < 0) {
      const f = ca / (ca - cb);
      s.push((p[a][0] + (p[b][0] - p[a][0]) * f) * u[0] + (p[a][1] + (p[b][1] - p[a][1]) * f) * u[1]);
    }
  }
  return s.length < 2 ? null : [Math.min(...s), Math.max(...s)];
}

/** Vitre peinte : un voile de touches en biais, morceau par morceau, et une arête blanche doublée d'une ombre sur chaque fente. */
export default function vitrePeinture(k, { largeur: l, hauteur: h, eclats, voile, couleurs, centre, fendue, rupture, periode }) {
  const A = k.alea;
  const biais = 0.42;
  const u = [Math.cos(biais), Math.sin(biais)];
  const portee = Math.hypot(l, h) * 0.62;
  const liste = morceaux(l, h, eclats, centre, A).map((p, i) => {
    const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);
    const loin = Math.hypot(c[0] - centre[0], c[1] - centre[1]) / portee;
    const q = p.map(([x, y]) => [x - c[0], y - c[1]]);
    let bord;
    const g = k.groupe(
      `eclat${i}`,
      (g) => {
        const B = g.alea;
        const pas = 0.045;
        const [d0, d1] = [-1, 1].map((s) => s * Math.max(...q.map(([x, y]) => Math.abs(-x * u[1] + y * u[0]))));
        // Les passes se calent sur la vitre entière : entière, on ne voit pas les morceaux.
        const calage = ((-c[0] * u[1] + c[1] * u[0]) % pas) + pas;
        for (let d = d0 - (calage % pas); d < d1; d += pas) {
          if (hasard(Math.round((d + calage) / pas) + i * 3, 7) > voile) continue;
          const s = traverser(q, u, d);
          if (!s || s[1] - s[0] < 0.02) continue;
          const pts = [0, 0.5, 1].map((f) => {
            const m = s[0] + (s[1] - s[0]) * f;
            return [m * u[0] - d * u[1], m * u[1] + d * u[0], 0];
          });
          g.coup(pts, [0, 0, 1], pas * B.entre(0.7, 1.15), B.choix(couleurs), { poils: 5, leve: 0.002 * B(), valeur: CIEL, varie: 0.2, franc: 0.75 });
        }
        bord = g.groupe(
          'arete',
          (e) => {
            for (let a = 0; a < q.length; a++) {
              const [m, n] = [q[a], q[(a + 1) % q.length]];
              const milieu = [(m[0] + n[0]) / 2 + 0.004, (m[1] + n[1]) / 2 - 0.003];
              const ligne = (dx, z) => [m, milieu, n].map(([x, y]) => [x + dx, y - dx, z]);
              e.coup(ligne(0.005, 0.006), [0, 0, 1], 0.009, '#5d6c80', { poils: 2, leve: 0, valeur: CIEL, varie: 0.2 });
              e.coup(ligne(0, 0.009), [0, 0, 1], 0.007, '#ffffff', { poils: 2, leve: 0, valeur: CIEL, varie: 0.1 });
            }
          },
          { ombre: false },
        );
      },
      { ombre: false, pos: [c[0], c[1], 0] },
    );
    bord.visible = loin < fendue * 1.05;
    return { g, bord, loin, base: g.position.clone(), d: [c[0] - centre[0], c[1] - centre[1]] };
  });
  if (!rupture) return undefined;
  return (t) => {
    const x = t % periode;
    const retour = 1 - lisse(periode - 1.3, periode - 0.1, x);
    const fente = lisse(rupture - 1.3, rupture - 0.1, x) * retour;
    liste.forEach(({ g, bord, loin, base, d }, i) => {
      bord.visible = loin < fente * 1.15;
      // Le choc se propage du centre au bord ; les éclats partent vers nous, puis tombent.
      const e = Math.max(0, x - rupture - loin * 0.28) * retour;
      const v = 0.5 + 0.5 * hasard(i, 3);
      g.position.set(base.x + d[0] * e * 1.7 * v, base.y + d[1] * e * 1.7 * v - 1.5 * e * e, base.z + e * 0.9 * v + (e ? 0 : 0.004 * fente * Math.sin(t * 31 + i)));
      g.rotation.set(e * 3 * (hasard(i, 5) - 0.5), e * 4 * (hasard(i, 6) - 0.5), e * 2 * (hasard(i, 8) - 0.5));
      g.visible = e < 1.9;
    });
  };
}
