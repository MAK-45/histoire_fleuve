import { mix } from '../../../moteur/geo.js';
import { hasard } from '../../../moteur/mouvement.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Vapeur peinte : quelques volutes d'un seul coup de brosse, qui montent, s'étirent et s'amincissent. */
export default function vapeurPeinture(k, { hauteur: h, couleur }) {
  const volutes = Array.from({ length: 6 }, (_, i) =>
    k.groupe(
      `volute${i}`,
      (g) => {
        const A = g.alea;
        const s = A.signe();
        const l = A.entre(0.07, 0.12);
        // Pinceau presque sec : quelques poils seulement laissent une trace.
        for (let f = 0; f < 5; f++) {
          const [d, a, b] = [(f - 2) * 0.0034 + A.entre(-0.001, 0.001), A.entre(0, 0.25), A.entre(0.7, 1)];
          const pts = Array.from({ length: 14 }, (_, j) => {
            const x = mix(a, b, j / 13);
            return [s * 0.012 * Math.sin(x * 4.4) * (0.5 + x) + d * (0.5 + 1.2 * Math.sin(x * Math.PI)), x * l, f * 0.0005];
          });
          g.coup(pts, [0, 0, 1], A.entre(0.0014, 0.0032), couleur, { poils: 1, leve: 0, valeur: CIEL, varie: 0.3 });
        }
      },
      { ombre: false },
    ),
  );
  return (t) =>
    volutes.forEach((g, i) => {
      const x = t / 2.6 + i / volutes.length;
      const c = Math.floor(x);
      const u = x - c;
      // Naît fine à la surface, gonfle, puis se défait.
      const e = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.8;
      g.position.set((hasard(i, c) - 0.5) * 0.045 + Math.sin(u * 4 + i) * 0.01 * u, u * h * 0.8, (hasard(i + 9, c) - 0.5) * 0.04);
      g.rotation.y = hasard(i + 20, c) * Math.PI;
      g.scale.set(e * (0.6 + u * 0.9), 0.5 + u * 0.9, 1);
      g.visible = e > 0.05;
    });
}
