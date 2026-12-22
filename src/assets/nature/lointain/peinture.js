import * as THREE from 'three';
import { etager } from '../../../moteur/alea.js';
import { bruit } from '../../../moteur/bruit.js';
import { mix } from '../../../moteur/geo.js';
import { CIEL } from '../../../styles/peinture/kit.js';

const PALETTES = {
  pluie: {
    ciel: ['#aebfca', '#c3cfd3', '#98adbd', '#d3d8d4'],
    nuage: ['#8397ab', '#dfe2dd', '#768ba2'],
    loin: ['#8fa6b2', '#84a0a8'],
    proche: ['#5f8580', '#4f766f', '#6d9186'],
    arbre: ['#3f6660', '#355a58', '#527a68'],
    eau: ['#9db4bf', '#b9c9cc', '#7f9dae', '#d2dad7'],
  },
  jour: {
    ciel: ['#8ec3dc', '#a7d2e2', '#7db7d6', '#c4dfe2'],
    nuage: ['#f4efe2', '#ffffff', '#d5dde4'],
    loin: ['#8fb2bf', '#86aab0'],
    proche: ['#7fa563', '#6d9a5c', '#94b26c'],
    arbre: ['#4d7f4a', '#3f6f47', '#659350'],
    eau: ['#6fa9c0', '#8dbfcd', '#5794b0', '#b8d8d8'],
  },
  soir: {
    ciel: ['#e8a072', '#f0b885', '#cf7f78', '#f6cf98'],
    nuage: ['#a9668a', '#f8dba8', '#8c5a88'],
    loin: ['#8a6a8f', '#7a5f8a'],
    proche: ['#5c5876', '#4d4b6b', '#6a5f78'],
    arbre: ['#3a3a58', '#31314e', '#4a4562'],
    eau: ['#c98a80', '#e6ae88', '#96708f', '#f2c894'],
  },
  desert: {
    ciel: ['#efa556', '#f4b566', '#e8974b', '#f7c87e'],
    nuage: ['#fbdc9c', '#f4b264', '#e27f45'],
    loin: ['#d98a55', '#c97648'],
    proche: ['#e0a052', '#d08a43', '#ebb568'],
    arbre: ['#b86c3b', '#c67a42', '#a95f38'],
    eau: ['#e9b064', '#f3c67c', '#d99449', '#f7d28f'],
  },
  nuit: {
    ciel: ['#26345e', '#2e3f6c', '#1f2b52', '#384a78'],
    nuage: ['#465a88', '#5b6f9b', '#33426f'],
    loin: ['#22305a', '#1d2a50'],
    proche: ['#1b2a48', '#172440', '#213253'],
    arbre: ['#12203a', '#0f1b33', '#1a2a45'],
    eau: ['#2a3c6a', '#3a4f80', '#1e2c54', '#5a719f'],
  },
};

/** Lointain peint : ciel en larges touches croisées, collines en aplats, arbres tapotés, eau tirée à l'horizontale. */
export default function lointainPeinture(k, { largeur: L, hauteur: H, horizon, temps, eau, arbres, courbure }) {
  const c = PALETTES[temps];
  const A = k.alea;
  const e = H / 3;
  // Point de la toile, plate ou enroulée autour de la scène.
  const R = courbure ? L / courbure : 0;
  const place = (x, y, z = 0) => {
    if (!R) return [x, y, z];
    const a = x / R;
    return [Math.sin(a) * (R - z), y, -Math.cos(a) * (R - z) + R];
  };
  const face = (x) => (R ? [-Math.sin(x / R), 0, Math.cos(x / R)] : [0, 0, 1]);
  // Chaque plan est une tranche de 14 mm, et chaque touche y a sa propre profondeur : deux touches à la même distance
  // passeraient l'une devant l'autre au moindre mouvement de la caméra.
  let nb = 0;
  const trait = (x, y, l, pente, large, couleur, plan, o = {}) => {
    const z = plan * 0.014 + 0.0125 * etager(nb++);
    // Sur une toile courbe, une longue touche suit l'arrondi : droite, elle passerait devant celles qui la couvrent.
    const n = R ? Math.max(2, 2 * Math.ceil(l * Math.sqrt(8 / R))) : 2;
    const pas = Array.from({ length: n + 1 }, (_, i) => i / n - 0.5);
    const pts = pas.map((s) => place(x + s * l, y + s * l * pente + (s ? 0 : (o.bombe ?? 0)), z));
    k.coup(pts, R ? pas.map((s) => face(x + s * l)) : face(x), large, couleur, { poils: 6, leve: 0, valeur: CIEL, varie: 0.6, ...o });
  };
  const yh = H * horizon;
  const crete = (x, k1, h) => yh + h * H * (0.62 + 0.75 * bruit((x / L) * 3.2 + k1, k1 * 3));

  // Première couche, très large : aucun vide entre les touches.
  for (let y = 0; y < H + 0.1 * e; y += 0.2 * e)
    for (let i = 0; i < 6; i++)
      trait(((i + 0.5) / 6 - 0.5) * L, y, (L / 6) * 1.3, 0, 0.34 * e, y > yh ? c.ciel[i % c.ciel.length] : (eau ? c.eau : c.proche)[i % 3], 0, { franc: 1, varie: 0.2 });
  // Ciel.
  const pas = 0.16 * e;
  for (let y = yh - 0.1 * H; y < H + pas; y += pas * 0.62)
    for (let x = -L / 2 - A.entre(0, 0.3); x < L / 2; x += 0.38 * e) {
      const nuageux = bruit((x / L) * 4, (y / H) * 5 + 9) > 0.12;
      trait(
        x + A.entre(0, 0.2) * e,
        y + A.entre(-0.04, 0.04) * e,
        A.entre(0.4, 0.7) * e,
        A.entre(-0.25, 0.25),
        pas * A.entre(0.85, 1.35),
        A.choix(nuageux && A.chance(0.7) ? c.nuage : c.ciel),
        1,
        { bombe: 0.03 * e },
      );
    }
  // Collines, de la plus lointaine à la plus proche.
  for (const [rang, couleurs, h, brosse] of [
    [1, c.loin, 0.17, 0.12],
    [2, c.loin, 0.1, 0.11],
    [3, c.proche, 0.055, 0.085],
  ])
    for (let x = -L / 2; x < L / 2; x += brosse * 0.9 * e) {
      const haut = crete(x, rang, h);
      for (let y = yh; y < haut; y += brosse * 0.6 * e)
        trait(
          x + A.entre(-0.03, 0.03) * e,
          Math.min(y, haut - 0.02 * e),
          A.entre(0.16, 0.34) * e,
          A.entre(-0.35, 0.35),
          brosse * e * A.entre(0.8, 1.2),
          A.choix(couleurs),
          1 + rang,
        );
    }
  // Ligne d'arbres sur la rive.
  for (let x = arbres ? -L / 2 : L; x < L / 2; x += 0.055 * e) {
    const h = (0.05 + 0.13 * Math.max(0, bruit((x / L) * 16, 4) + 0.45)) * H * A.entre(0.7, 1.15);
    for (let y = yh; y < yh + h; y += 0.05 * e)
      trait(x + A.entre(-0.03, 0.03) * e, y, A.entre(0.06, 0.12) * e, A.entre(-0.8, 0.8), A.entre(0.045, 0.075) * e, A.choix(c.arbre), 5, { poils: 4 });
  }
  // Eau ou prairie, jusqu'au bas de la toile.
  const sol = eau ? c.eau : c.proche;
  for (let y = yh; y > -0.04; y -= 0.055 * e)
    for (let x = -L / 2 - A.entre(0, 0.3) * e; x < L / 2; x += 0.36 * e) {
      const reflet = eau && y > yh - 0.1 * H && A.chance(0.55);
      trait(
        x + A.entre(0, 0.2) * e,
        y - A.entre(0, 0.02) * e,
        A.entre(0.3, 0.65) * e,
        A.entre(-0.03, 0.03),
        0.07 * e * A.entre(0.7, 1.3),
        reflet ? new THREE.Color(A.choix(c.arbre)).lerp(new THREE.Color(c.eau[0]), mix(0.2, 0.6, (yh - y) / (0.1 * H))) : A.choix(sol),
        6,
      );
    }
}
