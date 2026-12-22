import * as THREE from 'three';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Vent de sable peint : de longs traits presque secs, serrés près du sol, qui ondulent en filant. */
export default function sablePeinture(k, { zone: [l, p], hauteur: h, densite, vitesse, couleur }) {
  const sourd = new THREE.Color(couleur).lerp(new THREE.Color('#c47a3c'), 0.55);
  // Deux nappes à des allures différentes ; chacune se répète tous les l mètres.
  const nappes = [0, 1].map((c) => {
    const g = k.groupe(
      `souffle${c}`,
      (g) => {
        const A = g.alea;
        const n = Math.round(l * p * h * 2.1 * densite);
        for (let i = 0; i < n; i++) {
          const [x, z] = [A.entre(-l / 2, l / 2), A.entre(-p / 2, p / 2)];
          const y = h * A() ** 1.9;
          const t = A.entre(0.25, 0.9) * (1 - 0.35 * (y / h));
          const f = A.entre(2, 4);
          const pts = [0, 0.33, 0.66, 1].map((u) => [x + u * t, y + 0.03 * Math.sin((x + u * t) * f) + 0.02 * u, z + 0.03 * Math.cos((x + u * t) * f)]);
          g.coup(pts, [0, 0.25, 1], A.entre(0.004, 0.012), i % 3 ? couleur : sourd, { poils: 1, leve: 0, valeur: CIEL, varie: 0.5 });
        }
      },
      { ombre: false },
    );
    const copie = g.clone();
    k.cible.add(copie);
    return [g, copie];
  });
  return (t) =>
    nappes.forEach((paire, c) => {
      const d = (t * vitesse * (c ? 0.62 : 1)) % l;
      paire.forEach((g, i) => (g.position.x = d - i * l));
    });
}
