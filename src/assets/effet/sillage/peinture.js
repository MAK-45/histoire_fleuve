import { ton } from '../../../moteur/couleurs.js';

/** Sillage peint : des coups de brosse courbes, à toutes les distances de l'axe, comme les veines d'un liquide que l'on remue. */
export default function sillagePeinture(k, { rayon, longueur, nombre, trait, tour, couleurs }) {
  const A = k.alea;
  k.groupe(
    'sillage',
    (g) => {
      for (let i = 0; i < nombre; i++) {
        const x0 = ((i + A.entre(0.1, 0.9)) / nombre - 0.5) * longueur;
        const a0 = i * 2.4 + A.entre(-0.6, 0.6);
        const da = tour * A.entre(0.4, 1.2);
        const r0 = rayon * A.entre(0.7, 1.35);
        const ouvre = A.entre(0.02, 0.3) * rayon;
        const glisse = A.entre(-0.12, 0.12) * longueur;
        const penche = A.entre(-0.5, 1.4);
        const c = couleurs[Math.min(couleurs.length - 1, Math.floor(A() * couleurs.length))];
        const us = Array.from({ length: 11 }, (_, j) => j / 10);
        const veine = (dx, dr, l, couleur, o) => {
          const angles = us.map((u) => a0 + u * da);
          const pts = us.map((u, j) => {
            const r = r0 + ouvre * u * u + dr;
            return [x0 + dx + glisse * u * u, Math.cos(angles[j]) * r, Math.sin(angles[j]) * r];
          });
          for (const s of [1, -1])
            g.coup(
              pts,
              angles.map((a) => [penche * s, Math.cos(a) * s, Math.sin(a) * s]),
              l,
              couleur,
              { leve: 0.0012, ...o },
            );
        };
        const l = trait * A.entre(0.4, 1.5);
        veine(0, 0, l, c, { poils: 5, varie: 0.5 });
        // Une veine plus claire ou plus sombre l'accompagne.
        if (i % 3) veine(l * A.entre(0.7, 1.1), l * A.entre(-0.3, 0.3), l * 0.45, ton(c, A.entre(-0.1, 0.14)), { poils: 3, varie: 0.4 });
      }
    },
    { ombre: false },
  );
}
