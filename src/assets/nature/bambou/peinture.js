import { tube } from '../../../moteur/geo.js';

const TIGES = ['#8fae4a', '#a3bd58', '#7a9c41', '#bcc66a', '#6b9040'];
const FEUILLES = ['#5c9a45', '#74b054', '#4b863c', '#93c266'];

/** Chaque tige monte en s'écartant du milieu ; un nœud sombre tous les quarante centimètres. */
export default function bambouPeinture(k, { nombre }) {
  const A = k.alea;
  for (let i = 0; i < nombre; i++) {
    const a = i * 2.4;
    const d = 0.13 + 0.62 * Math.sqrt(i / nombre) + A.entre(-0.06, 0.06);
    const H = A.entre(5.4, 8);
    const penche = 0.16 * d + A.entre(0, 0.07);
    const lieu = (y) => {
      const e = d + penche * y * (0.35 + (0.65 * y) / H);
      return [Math.cos(a) * e, y, Math.sin(a) * e];
    };
    const r = A.entre(0.028, 0.045);
    const ton = A.choix(TIGES);
    k.fond(
      tube(
        [0, 0.25, 0.5, 0.75, 1].map((t) => lieu(t * H)),
        (t) => r * (1 - 0.55 * t),
        { segL: 8, segR: 6, boutK: 1 },
      ),
      ton,
      { force: 0.75, voile: 0.1 },
    );
    for (let y = 0; y < H - 0.3; y += 0.42) {
      const w = r * (1 - (0.55 * y) / H);
      for (const b of [0.6, 2.7, 4.8]) {
        const n = [Math.cos(b), 0, Math.sin(b)];
        k.coup(
          [lieu(y + 0.02), lieu(y + 0.4)].map(([x, h, z]) => [x + n[0] * w, h, z + n[2] * w]),
          n,
          w * 1.7,
          A.choix([ton, ton, TIGES[1]]),
          { poils: 2, leve: 0.002, franc: 0.6 },
        );
        const [x, h, z] = lieu(y);
        k.coup(
          [-1, 0, 1].map((s) => [x + Math.cos(b + s) * w * 1.15, h, z + Math.sin(b + s) * w * 1.15]),
          n,
          0.022,
          '#56702f',
          { poils: 1, leve: 0.004 },
        );
      }
    }
    for (let j = 0; j < 26; j++) {
      const y = H * (0.42 + 0.58 * A());
      const [x, h, z] = lieu(y);
      const [b, l] = [A() * Math.PI * 2, A.entre(0.3, 0.62)];
      k.coup(
        [0, 0.5, 1].map((t) => [x + Math.cos(b) * l * t, h + 0.1 * t - 0.3 * l * t * t, z + Math.sin(b) * l * t]),
        [Math.cos(b) * 0.3, 1, Math.sin(b) * 0.3],
        A.entre(0.05, 0.085),
        A.choix(FEUILLES),
        { poils: 2, leve: 0.002 },
      );
    }
  }
}
