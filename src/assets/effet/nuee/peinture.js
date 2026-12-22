import { hasard } from '../../../moteur/mouvement.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Nuée peinte : des volutes en virgule, tirées d'un seul geste, qui roulent lentement les unes sur les autres. */
export default function nueePeinture(k, { rayon: R, hauteur: h, couleurs, densite }) {
  const n = Math.round(26 * densite);
  const volutes = Array.from({ length: n }, (_, i) =>
    k.groupe(
      `volute${i}`,
      (g) => {
        const A = g.alea;
        const s = A.signe();
        const r = h * A.entre(0.55, 1.05);
        for (let c = 0; c < 5; c++) {
          const q = r * (1 - c * 0.17);
          const a0 = A.entre(-0.4, 0.3);
          const tour = A.entre(2.6, 4.2);
          const pts = Array.from({ length: 9 }, (_, j) => {
            const u = j / 8;
            const a = a0 + u * tour;
            const d = q * (1 - 0.42 * u);
            return [s * Math.cos(a) * d * 1.7, Math.max(0.01, r * 0.55 + Math.sin(a) * d * 0.62), c * 0.012];
          });
          g.coup(pts, [0, 0.2, 1], h * A.entre(0.16, 0.3), A.choix(couleurs), { poils: 5, leve: 0, valeur: CIEL, varie: 0.35 });
        }
      },
      { ombre: false },
    ),
  );
  // Chacune tourne autour du centre à sa distance, monte et retombe : la boucle n'a ni début ni fin.
  return (t) =>
    volutes.forEach((g, i) => {
      const d = R * Math.sqrt(hasard(i, 3)) * 0.95;
      const a = hasard(i, 5) * Math.PI * 2 + t * 0.16 * (0.6 + 0.8 * hasard(i, 7));
      const u = Math.sin(t * (0.5 + 0.35 * hasard(i, 9)) + i * 2.4);
      g.position.set(Math.cos(a) * d, h * 0.05 * (1 + u) - 0.02, Math.sin(a) * d * 0.78);
      g.rotation.z = 0.12 * u;
      g.scale.setScalar(0.86 + 0.16 * u);
    });
}
