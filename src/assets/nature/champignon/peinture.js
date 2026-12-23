import { tournage } from '../../../moteur/geo.js';

const GRIS = ['#9a9c9e', '#8b8e92', '#a9aaa8', '#7d8187', '#b4b3ae'];
const ROUGE = ['#b0392f', '#c24a38', '#96302c'];

/** Champignon de granit : le pied, le dessous et le dessus du chapeau, puis les mouchetures rouges. */
export default function champignonPeinture(k, { finesse: f }) {
  const A = k.alea;
  const profil = [
    [0, 0],
    [2.35, 0],
    [2.2, 0.5],
    [2.15, 1.1],
    [2.5, 1.48],
    [5.2, 1.72],
    [7.1, 1.98],
    [7.46, 2.4],
    [7.05, 2.95],
    [5.3, 3.75],
    [2.8, 4.3],
    [0, 4.45],
  ];
  k.fond(tournage(profil, 48, { doux: false }), GRIS[3]);
  const lieu = (u, v) => {
    const x = Math.min(0.9999, Math.max(0, v)) * (profil.length - 2) + 1;
    const [[r0, y0], [r1, y1]] = profil.slice(Math.floor(x), Math.floor(x) + 2);
    const [r, y, a] = [r0 + (r1 - r0) * (x % 1), y0 + (y1 - y0) * (x % 1), u * Math.PI * 2];
    return [Math.cos(a) * r, y, Math.sin(a) * r, r1 - r0, y1 - y0];
  };
  // Par anneau : la taille des touches reste celle du granit, du bord au milieu.
  for (let i = 1; i < profil.length - 1; i++) {
    const [[r0, y0], [r1, y1]] = [profil[i], profil[i + 1]];
    k.couvrir((u, v, p) => p.set(Math.cos(u * Math.PI * 2) * (r0 + (r1 - r0) * v), y0 + (y1 - y0) * v, Math.sin(u * Math.PI * 2) * (r0 + (r1 - r0) * v)), GRIS[0], {
      largeur: 0.24 * f,
      longueur: 0.95 * f,
      poils: 4,
      pas: 0.3 * f,
      boucle: true,
      inverser: true,
      varie: 0.7,
      couleurPar: () => A.choix(GRIS),
    });
  }
  for (let i = 0; i < 1500 / f; i++) {
    const v = A.chance(0.5) ? A.entre(0.5, 0.95) : A.entre(0, 0.5);
    const u = A();
    const [x, y, z, dr, dy] = lieu(u, v);
    const a = u * Math.PI * 2;
    const m = Math.hypot(dr, dy);
    const n = [(Math.cos(a) * dy) / m, -dr / m, (Math.sin(a) * dy) / m];
    const l = A.entre(0.03, 0.09) * Math.sqrt(f);
    const b = a + Math.PI / 2;
    k.coup(
      [-1, 0, 1].map((s) => [x + Math.cos(b) * s * l, y, z + Math.sin(b) * s * l]),
      n,
      A.entre(0.04, 0.1) * Math.sqrt(f),
      A.choix(ROUGE),
      { poils: 2, leve: 0.028, varie: 0.6 },
    );
  }
}
