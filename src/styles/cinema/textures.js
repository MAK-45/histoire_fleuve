/**
 * Textures du style « Cinéma », calculées à l'ouverture (aucun fichier image à charger).
 * Elles sont répétées en miroir, donc sans raccord visible, et mesurées en mètres.
 */
import * as THREE from 'three';
import { bruit, fbm } from '../../moteur/bruit.js';
import { borne } from '../../moteur/geo.js';

const cache = new Map();
const une = (cle, fn) => {
  if (!cache.has(cle)) cache.set(cle, fn());
  return cache.get(cle);
};

/** fn(x, y) en mètres => valeur 0..1 ou [r, v, b] 0..1. */
function calculer(px, py, largeur, hauteur, fn, { srgb = false, miroir = true } = {}) {
  const toile = document.createElement('canvas');
  toile.width = px;
  toile.height = py;
  const ctx = toile.getContext('2d');
  const image = ctx.createImageData(px, py);
  const d = image.data;
  for (let j = 0; j < py; j++) {
    for (let i = 0; i < px; i++) {
      const v = fn(((i + 0.5) / px) * largeur, ((j + 0.5) / py) * hauteur);
      const k = (j * px + i) * 4;
      const t = Array.isArray(v) ? v : [v, v, v];
      d[k] = borne(t[0]) * 255;
      d[k + 1] = borne(t[1]) * 255;
      d[k + 2] = borne(t[2]) * 255;
      d[k + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const tex = new THREE.CanvasTexture(toile);
  tex.wrapS = tex.wrapT = miroir ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping;
  tex.repeat.set(1 / largeur, 1 / hauteur);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function veinage(x, y) {
  const onde = fbm(x * 1.3, y * 7, 3.1, 3);
  const cernes = 0.5 + 0.5 * Math.sin(Math.PI * 2 * (y * 46 + onde * 4.2 + Math.sin(x * 2.2) * 0.35));
  const fibre = fbm(x * 9, y * 260, 8.2, 2);
  const pores = borne((bruit(x * 34, y * 420, 1.7) - 0.36) * 4);
  const large = fbm(x * 0.9, y * 5, 5.5, 2);
  return { cernes: cernes ** 1.7, fibre, pores, large };
}

/** Bois : couleur (à multiplier par la teinte du matériau) et relief. */
export const bois = () =>
  une('bois', () => ({
    map: calculer(
      1024,
      384,
      1.1,
      0.32,
      (x, y) => {
        const { cernes, fibre, pores, large } = veinage(x, y);
        const v = 0.88 - cernes * 0.15 + fibre * 0.16 + large * 0.16 - pores * 0.2;
        return [v, v * (0.985 - cernes * 0.05), v * (0.955 - cernes * 0.1)];
      },
      { srgb: true },
    ),
    bump: calculer(1024, 384, 1.1, 0.32, (x, y) => {
      const { cernes, fibre, pores } = veinage(x, y);
      return 0.62 - cernes * 0.08 + fibre * 0.32 - pores * 0.4;
    }),
  }));

/** Toile tissée : fils croisés dessus-dessous. fil : largeur d'un fil en mètres. */
export const toileTissee = (fil = 0.0028) =>
  une(`toile${fil}`, () => {
    const n = 24;
    const t = fil * n;
    return calculer(
      384,
      384,
      t,
      t,
      (x, y) => {
        const i = Math.floor(x / fil);
        const j = Math.floor(y / fil);
        const u = (x / fil - i) * 2 - 1;
        const v = (y / fil - j) * 2 - 1;
        const dessus = (i + j) % 2 === 0;
        const h = dessus ? Math.sqrt(1 - v * v * 0.85) * (0.72 + 0.28 * Math.cos(u * 1.5)) : Math.sqrt(1 - u * u * 0.85) * (0.72 + 0.28 * Math.cos(v * 1.5));
        return borne(h * 0.82 + 0.16 * bruit(i * 3.1 + (dessus ? 9 : 0), j * 2.7));
      },
      { miroir: false },
    );
  });

/** Maille tricotée : rangs de V. */
export const maille = (pas = 0.012) =>
  une(`maille${pas}`, () => {
    const n = 12;
    return calculer(
      384,
      384,
      pas * n,
      pas * n,
      (x, y) => {
        const i = Math.floor(x / pas);
        const u = x / pas - i - 0.5;
        const v = ((((y / pas) * 1.25 + Math.abs(u) * 0.9) % 1) + 1) % 1;
        const brin = Math.sin(v * Math.PI) ** 0.7;
        return borne(brin * (1 - Math.abs(Math.abs(u) - 0.25) * 2.6));
      },
      { miroir: false },
    );
  });

/** Micro-relief irrégulier : cuir, plâtre, peau, peinture. */
export const grain = (echelle = 0.06, octaves = 3) =>
  une(`grain${echelle}${octaves}`, () => calculer(256, 256, echelle, echelle, (x, y) => 0.5 + 0.75 * fbm((x / echelle) * 14, (y / echelle) * 14, 2.4, octaves)));

/** Peau : pores fins, très discrets. */
export const peau = () => une('peau', () => calculer(256, 256, 0.05, 0.05, (x, y) => 0.55 + 0.4 * fbm(x * 900, y * 900, 4.4, 2)));

/** Rayures imprimées dans la couleur du tissu. */
export const rayures = (pas = 0.06, a = '#ffffff', b = '#c8d4dc') =>
  une(`ray${pas}${a}${b}`, () => {
    const ca = new THREE.Color(a).getRGB({}, THREE.SRGBColorSpace);
    const cb = new THREE.Color(b).getRGB({}, THREE.SRGBColorSpace);
    return calculer(
      128,
      8,
      pas,
      pas,
      (x) => {
        const c = x / pas < 0.32 ? cb : ca;
        return [c.r, c.g, c.b];
      },
      { srgb: true, miroir: false },
    );
  });
