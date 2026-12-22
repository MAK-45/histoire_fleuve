import { CIEL } from '../../../styles/peinture/kit.js';

/** Vitesse peinte : des traits secs, longs et presque droits, en deux nappes qui se relaient sans raccord visible. */
export default function vitessePeinture(k, { rayon, vide, hauteur: H, nombre, vitesse, trait, couleurs }) {
  const nappe = k.groupe(
    'nappe',
    (g) => {
      const A = g.alea;
      for (let i = 0; i < nombre; i++) {
        const [a, d] = [A.entre(0, Math.PI * 2), Math.sqrt(A.entre(vide * vide, rayon * rayon))];
        const [x, z, y] = [Math.cos(a) * d, Math.sin(a) * d, A.entre(-H / 2, H / 2)];
        const l = A.entre(0.35, 1.3) * Math.min(1, H / 4);
        g.coup(
          [0, 0.33, 0.66, 1].map((u) => [x + 0.006 * Math.sin(u * 4 + i), y + (u - 0.5) * l, z]),
          [Math.cos(a), 0, Math.sin(a)],
          trait * A.entre(0.5, 1.5),
          A.choix(couleurs),
          { poils: 2, leve: 0, valeur: CIEL, varie: 0.2 },
        );
      }
    },
    { ombre: false },
  );
  const copie = nappe.clone();
  k.cible.add(copie);
  return (t) => {
    const d = (((t * vitesse) % H) + H) % H;
    nappe.position.y = d;
    copie.position.y = d - H;
  };
}
