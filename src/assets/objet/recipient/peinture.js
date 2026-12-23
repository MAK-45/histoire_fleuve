import { mix, placer, plaque, rectangle, tournage } from '../../../moteur/geo.js';

const DEHORS = ['#8d959c', '#9ca4aa', '#7c858d', '#abb2b5'];
const DEDANS = ['#7b848c', '#6d767e', '#8a939a'];
const BORD = ['#d2d7d5', '#c2c8c8'];

/** Le profil tourne pour le bol et l'assiette ; le plat a quatre pans. */
export default function recipientPeinture(k, { forme }) {
  const A = k.alea;
  const o = (tons) => ({ largeur: 0.026, longueur: 0.17, poils: 3, charge: 0.35, varie: 0.5, couleurPar: () => A.choix(tons) });
  if (forme === 'anneau') {
    const cercle = Array.from({ length: 25 }, (_, i) => [Math.cos((i / 24) * Math.PI * 2) * 0.196, 0.006, Math.sin((i / 24) * Math.PI * 2) * 0.196]);
    k.tige(cercle, 0.007, DEHORS[3], { tours: 3, longueur: 0.1, seg: 28, charge: 0.3 });
    return;
  }
  if (forme === 'plat') {
    const [L, P, H, e] = [0.17, 0.11, 0.055, 0.018];
    k.fond(placer(plaque(rectangle(L * 1.8, P * 1.8, 0.02), 0.008), [0, 0.008, 0], [-Math.PI / 2, 0, 0]), DEDANS[1]);
    k.couvrir((u, v, p) => p.set(mix(-L, L, u) * 0.9, 0.016, mix(-P, P, v) * 0.9), DEDANS[0], { ...o(DEDANS), inverser: true });
    for (const [ax, s] of [
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
    ]) {
      const [long, loin] = ax ? [P, L] : [L, P];
      const pose = (q, h, d, p) => (ax ? p.set(s * d, h, q) : p.set(q, h, s * d));
      for (const dedans of [true, false])
        k.couvrir((u, v, p) => pose(mix(-long, long, u), 0.004 + H * v, loin * 0.9 + e * v + (dedans ? 0 : 0.008), p), DEHORS[0], {
          ...o(dedans ? DEDANS : DEHORS),
          inverser: dedans === (ax ? s < 0 : s > 0),
        });
      k.couvrir((u, v, p) => pose(mix(-long, long, u), H + 0.005, loin * 0.9 + e + 0.012 * v - 0.004, p), BORD[0], { ...o(BORD), largeur: 0.014, inverser: ax ? s > 0 : s < 0 });
    }
    return;
  }
  const profil =
    forme === 'bol'
      ? [
          [0.07, 0],
          [0.125, 0.025],
          [0.16, 0.055],
          [0.175, 0.08],
        ]
      : [
          [0.1, 0],
          [0.125, 0.012],
          [0.15, 0.022],
          [0.178, 0.03],
        ];
  const haut = profil.at(-1);
  const lieu = (u, v, ep, p) => {
    const x = Math.min(2.999, Math.max(0, v * 3));
    const [[r0, y0], [r1, y1]] = profil.slice(Math.floor(x), Math.floor(x) + 2);
    const r = mix(r0, r1, x % 1) - ep;
    return p.set(Math.cos(u * Math.PI * 2) * r, mix(y0, y1, x % 1) + ep, Math.sin(u * Math.PI * 2) * r);
  };
  k.fond(tournage([[0, 0], ...profil, ...profil.map(([r, y]) => [r - 0.007, y + 0.005]).reverse(), [0, 0.006]], 28, { doux: false }), DEHORS[2]);
  k.couvrir((u, v, p) => lieu(u, v, 0, p), DEHORS[0], { ...o(DEHORS), boucle: true, inverser: true });
  k.couvrir((u, v, p) => lieu(u, v, 0.009, p), DEDANS[0], { ...o(DEDANS), boucle: true });
  k.couvrir((u, v, p) => p.set(Math.cos(u * Math.PI * 2) * profil[0][0] * (1 - v), 0.011, Math.sin(u * Math.PI * 2) * profil[0][0] * (1 - v)), DEDANS[0], {
    ...o(DEDANS),
    boucle: true,
    inverser: true,
  });
  k.couvrir((u, v, p) => p.set(Math.cos(u * Math.PI * 2) * (haut[0] - 0.009 * v), haut[1] + 0.006, Math.sin(u * Math.PI * 2) * (haut[0] - 0.009 * v)), BORD[0], {
    ...o(BORD),
    largeur: 0.012,
    boucle: true,
    inverser: true,
  });
}
