import * as THREE from 'three';
import { tomber } from '../../../moteur/mouvement.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Pluie peinte : de longs traits clairs tirés d'un seul geste, certains épais et proches, d'autres à peine posés. */
export default function pluiePeinture(k, { zone: [l, p], hauteur: h, densite, vent, couleur }) {
  // Des traits clairs se voient sur les arbres, des traits plus sourds sur le ciel.
  const sourd = new THREE.Color(couleur).lerp(new THREE.Color('#5f7d96'), 0.62);
  const nappe = k.groupe(
    'gouttes',
    (g) => {
      const A = g.alea;
      const n = Math.round(l * p * h * 3 * densite);
      for (let i = 0; i < n; i++) {
        const [x, y, z] = [A.entre(-l / 2, l / 2), A.entre(0, h), A.entre(-p / 2, p / 2)];
        // Assez longs pour que l'œil les suive d'une image à l'autre : la pluie file au lieu de clignoter.
        const t = A.entre(0.32, 0.8);
        const a = A.entre(0, Math.PI);
        g.coup(
          [
            [x - vent * t, y - t, z],
            [x, y, z],
          ],
          [Math.cos(a), 0, Math.sin(a)],
          A.entre(0.006, 0.0135),
          i % 5 < 2 ? sourd : couleur,
          { poils: 1, leve: 0, valeur: CIEL, varie: 0.5 },
        );
      }
    },
    { ombre: false },
  );
  return tomber(k.cible, nappe, { hauteur: h, vitesse: 6.5, vent: [vent, 0] });
}
