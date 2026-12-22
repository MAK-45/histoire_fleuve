import { hasard } from '../../../moteur/mouvement.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/**
 * Nuée peinte : des volutes en virgule, tirées d'un seul geste, qui roulent lentement les unes devant les autres.
 * Chacune garde sa profondeur : deux volutes qui se traverseraient échangeraient leurs touches d'une image à l'autre.
 */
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
  // Chacune va et vient à son rythme, monte et retombe : la boucle n'a ni début ni fin.
  return (t) =>
    volutes.forEach((g, i) => {
      const fond = ((i + 0.5) / n) * 2 - 1;
      const large = R * 0.95 * Math.sqrt(1 - fond * fond);
      const [u, v] = [Math.sin(t * (0.5 + 0.35 * hasard(i, 9)) + i * 2.4), Math.sin(t * (0.2 + 0.16 * hasard(i, 7)) + i * 4.1)];
      g.position.set((hasard(i, 3) * 2 - 1) * large + 0.16 * R * v, h * 0.05 * (1 + u) - 0.02, fond * R * 0.78);
      g.rotation.z = 0.12 * u;
      g.scale.setScalar(0.86 + 0.16 * u);
    });
}
