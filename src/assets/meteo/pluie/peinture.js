import { tomber } from '../../../moteur/mouvement.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Pluie peinte : de longs traits clairs tirés d'un seul geste, certains épais et proches, d'autres à peine posés. */
export default function pluiePeinture(k, { zone: [l, p], hauteur: h, densite, vent, couleur }) {
  const nappe = k.groupe(
    'gouttes',
    (g) => {
      const A = g.alea;
      const n = Math.round(l * p * h * 1.9 * densite);
      for (let i = 0; i < n; i++) {
        const [x, y, z] = [A.entre(-l / 2, l / 2), A.entre(0, h), A.entre(-p / 2, p / 2)];
        const t = A.entre(0.1, 0.34);
        const a = A.entre(0, Math.PI);
        g.coup(
          [
            [x - vent * t, y - t, z],
            [x, y, z],
          ],
          [Math.cos(a), 0, Math.sin(a)],
          A.entre(0.003, 0.0075),
          couleur,
          { poils: 1, leve: 0, valeur: CIEL, varie: 0.5 },
        );
      }
    },
    { ombre: false },
  );
  return tomber(k.cible, nappe, { hauteur: h, vitesse: 6.5, vent: [vent, 0] });
}
