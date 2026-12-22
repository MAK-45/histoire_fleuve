import { lisse, mix } from '../../../moteur/geo.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Champ peint : de longs filets clairs, à peine chargés, interrompus par endroits comme un trait tiré d'un seul souffle. */
export default function champPeinture(k, o) {
  return o.forme === 'cocon' ? cocon(k, o) : autourDeLaTige(k, o);
}

function autourDeLaTige(k, { rayon, longueur, nombre, trait, couleurs, vitesse }) {
  // Rayon et hauteur de chaque coque, de la tige vers le dehors.
  const COQUES = [
    [0.3, 0.62],
    [0.54, 0.8],
    [0.78, 0.92],
    [1, 1],
  ];
  const coques = COQUES.map(([large, haute], c) =>
    k.groupe(
      `coque${c}`,
      (g) => {
        const A = g.alea;
        for (let i = 0; i < nombre; i++) {
          const a = ((i + A.entre(-0.3, 0.3) + c * 0.5) / nombre) * Math.PI * 2;
          const [r, h] = [rayon * large * A.entre(0.92, 1.06), (longueur / 2) * haute * A.entre(0.85, 1.08)];
          const coupe = A.entre(-0.5, 0.5);
          for (const [f0, f1] of [
            [-0.98, coupe - 0.07],
            [coupe + 0.07, 0.98],
          ]) {
            const pts = Array.from({ length: 8 }, (_, j) => {
              const f = mix(f0, f1, j / 7);
              const d = r * (1 - f * f) ** 0.8;
              return [Math.cos(a) * d, h * f, Math.sin(a) * d];
            });
            g.coup(pts, [Math.cos(a), 0, Math.sin(a)], trait * A.entre(0.6, 1.5), A.choix(couleurs), { poils: 2, leve: 0, valeur: CIEL, varie: 0.15, franc: 0.5 });
          }
        }
      },
      { ombre: false },
    ),
  );
  // Une onde part de la tige et gonfle les coques l'une après l'autre : la force pousse vers le dehors, aucune ligne ne naît ni ne meurt.
  return (t) =>
    coques.forEach((g, c) => {
      const e = 1 + 0.09 * Math.sin((t * vitesse - c * 0.17) * Math.PI * 2);
      g.scale.set(e, 1, e);
    });
}

function cocon(k, { rayon: b, longueur, nombre, trait, couleurs, rupture, periode }) {
  const PANS = 16;
  const a = longueur / 2;
  const pans = Array.from({ length: PANS }, (_, p) => {
    const bout = p < PANS / 2 ? -1 : 1;
    const centre = ((p % (PANS / 2)) / (PANS / 2) + (bout > 0 ? 0.5 / (PANS / 2) : 0)) * Math.PI * 2;
    const g = k.groupe(
      `pan${p}`,
      (g) => {
        const A = g.alea;
        const n = Math.max(3, Math.round((nombre * 2) / 7));
        for (let i = 0; i < n; i++) {
          const az = centre + ((i + 0.5 + A.entre(-0.3, 0.3)) / n - 0.5) * ((Math.PI * 4) / PANS);
          const [f0, f1] = [A.entre(0, 0.35), A.entre(0.75, 1.38)];
          const pts = Array.from({ length: 8 }, (_, j) => {
            const f = bout * mix(f0, f1, j / 7);
            const c = b * Math.cos(f);
            return [a * Math.sin(f), c * Math.cos(az), c * Math.sin(az)];
          });
          g.coup(pts, [0, Math.cos(az), Math.sin(az)], trait * A.entre(0.6, 1.6), A.choix(couleurs), { poils: 2, leve: 0, valeur: CIEL, varie: 0.15, franc: 0.5 });
        }
      },
      { ombre: false },
    );
    return { g, d: [bout * 0.55, Math.cos(centre), Math.sin(centre)] };
  });
  return (t) => {
    // Il respire ; puis, à la rupture, chaque pan part de son côté en silence et s'efface.
    const x = rupture ? t % periode : 0;
    const e = rupture ? Math.max(0, x - rupture) * (1 - lisse(periode - 1, periode, x)) : 0;
    const s = 1 + 0.012 * Math.sin(t * 1.3);
    pans.forEach(({ g, d }, i) => {
      const v = e * (1.5 + 0.5 * Math.sin(i * 7));
      g.position.set(d[0] * v, d[1] * v, d[2] * v);
      g.rotation.set(e * Math.sin(i * 3) * 0.9, e * Math.cos(i * 5) * 0.6, 0);
      g.scale.setScalar(Math.max(0.001, s * (1 - lisse(0.1, 1.3, e))));
    });
  };
}
