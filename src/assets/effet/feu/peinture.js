import { hasard } from '../../../moteur/mouvement.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Du bord au cœur de la flamme : [hauteur, largeur, couleur]. */
const COEUR = [
  [1, 1, '#c8401d'],
  [0.84, 0.74, '#ec6f22'],
  [0.64, 0.5, '#ffab3d'],
  [0.4, 0.28, '#ffe08c'],
];

/** Feu peint : chaque langue est faite de quatre couches de touches qui se rejoignent à la pointe. */
export default function feuPeinture(k, { largeur: L, hauteur: H, buches, flammes }) {
  const A = k.alea;
  if (buches) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI + 0.3;
      const [x, z, r] = [Math.cos(a) * L * 0.58, Math.sin(a) * L * 0.46, 0.034 + 0.008 * hasard(i)];
      k.tige(
        [
          [-x, r + 0.012 * i, -z],
          [0, r + 0.03 + 0.014 * i, 0],
          [x, r + 0.012 * (4 - i), z],
        ],
        r,
        A.choix(['#4d3024', '#5b3a2b', '#3d2620']),
        { tours: 7, longueur: 0.2 },
      );
    }
    for (let i = 0; i < 90; i++) {
      const [a, d] = [A.entre(0, Math.PI * 2), Math.sqrt(A()) * L * 0.36];
      const [x, z] = [Math.cos(a) * d, Math.sin(a) * d * 0.8];
      const y = 0.03 + 0.07 * (1 - d / (L * 0.36));
      const l = A.entre(0.02, 0.06);
      k.coup(
        [
          [x - l / 2, y, z],
          [x + l / 2, y + 0.006, z + A.entre(-0.02, 0.02)],
        ],
        [0, 0.8, 0.6],
        A.entre(0.012, 0.03),
        A.choix(['#ff8a3a', '#ffb750', '#d9421f', '#8c2a1c', '#ffdc86']),
        { poils: 3, leve: A.entre(0.002, 0.02), valeur: CIEL, varie: 0.5 },
      );
    }
  }
  const langues = Array.from({ length: flammes }, (_, i) => {
    const x = ((i + 0.5) / flammes - 0.5) * L * 0.82;
    const z = (hasard(i, 2) - 0.5) * L * 0.42;
    return k.groupe(
      `flamme${i}`,
      (g) => {
        const B = g.alea;
        const h = H * B.entre(0.62, 1.02) * (1 - 0.55 * Math.abs(x / (L * 0.5)) ** 1.6);
        const w = L * B.entre(0.13, 0.2);
        const courbe = B.signe() * B.entre(0.1, 0.2);
        // Panse large près des bûches, taille qui s'affine, pointe recourbée ; peinte des deux côtés.
        const lire = (u, s, kh, kw, z) => {
          const large = s * w * kw * 0.42 * (1 - u) ** 0.8 * (0.5 + 2.1 * u * (1 - u));
          return [large + courbe * h * Math.sin(u * 3.6) * u, u * h * kh, z];
        };
        for (const face of [1, -1])
          COEUR.forEach(([kh, kw, couleur], c) => {
            const z = face * (0.003 + 0.007 * c);
            for (const s of [-1, 1, 0]) {
              const bout = s ? 0.8 : 0.9;
              g.coup(
                Array.from({ length: 7 }, (_, j) => lire((j / 6) * bout, s, kh, kw, z + face * 0.001 * (1 - Math.abs(s)))),
                [0, 0, face],
                w * kw * 0.36,
                couleur,
                {
                  poils: 3,
                  leve: 0,
                  valeur: CIEL,
                  varie: 0.3,
                },
              );
            }
            g.coup(
              [0.62, 0.8, 0.95, 1.08].map((u) => lire(u, 0, kh, kw, z + face * 0.002)),
              [0, 0, face],
              w * kw * 0.14,
              couleur,
              { poils: 2, leve: 0, valeur: CIEL, varie: 0.3 },
            );
          });
      },
      { ombre: false, pos: [x, buches ? 0.05 : 0, z] },
    );
  });
  // Les langues s'étirent et se couchent chacune à son allure ; les pointes ne battent jamais ensemble.
  return (t) =>
    langues.forEach((g, i) => {
      const f = 0.7 + 0.6 * hasard(i, 4);
      const e = Math.sin(t * 5.2 * f + i * 2.1);
      g.scale.set(1 - 0.1 * e, 0.84 + 0.2 * e + 0.09 * Math.sin(t * 9.7 * f + i), 1);
      g.rotation.z = 0.12 * Math.sin(t * 2.9 * f + i * 1.7);
    });
}
