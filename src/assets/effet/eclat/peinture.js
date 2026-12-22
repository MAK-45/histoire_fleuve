import { mix } from '../../../moteur/geo.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Un battement de cœur : deux coups rapprochés, puis le repos. x : position dans le battement, de 0 à 1. */
const battre = (x) => Math.exp(-(((x - 0.1) / 0.055) ** 2)) + 0.6 * Math.exp(-(((x - 0.33) / 0.065) ** 2));

/** Éclat peint : trois couronnes de traits secs, fins vers le centre, chargés vers le bord. */
export default function eclatPeinture(k, { interieur, exterieur, nombre, largeur, couleurs, rythme }) {
  const portee = exterieur - interieur;
  const couronnes = [0, 1, 2].map((c) =>
    k.groupe(
      `couronne${c}`,
      (g) => {
        const A = g.alea;
        const n = Math.round(nombre / 3);
        for (let i = 0; i < n; i++) {
          const a = ((i + c / 3 + A.entre(-0.22, 0.22)) / n) * Math.PI * 2;
          const r0 = interieur + portee * (0.12 * c + A.entre(0, 0.2));
          const r1 = Math.min(exterieur, r0 + portee * A.entre(0.35, 0.8));
          const [x, y] = [Math.cos(a), Math.sin(a)];
          const trait = (u0, u1, l) =>
            g.coup(
              [0, 0.5, 1].map((u) => {
                const r = mix(r0, r1, mix(u0, u1, u));
                return [x * r, y * r, c * 0.008 + 0.002 * u1];
              }),
              [0, 0, 1],
              l,
              couleurs[(i + c) % couleurs.length],
              { poils: 3, leve: 0, valeur: CIEL, varie: 0.25 },
            );
          const l = largeur * A.entre(0.6, 1.3);
          trait(0, 0.75, l * 0.45);
          trait(0.35, 1, l);
        }
      },
      { ombre: false },
    ),
  );
  if (!rythme) return undefined;
  return (t) => couronnes.forEach((g, c) => g.scale.setScalar(0.9 + 0.17 * battre(((((t * rythme) / 60 - c * 0.05) % 1) + 1) % 1)));
}
