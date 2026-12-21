import { V } from '../../../moteur/geo.js';

/** Plan de formes du canoë, commun à tous les styles : chacun l'habille à sa façon. */
export const LONGUEUR = 4;

/** Demi-largeur, hauteur du plat-bord et de la quille à l'abscisse t (-1 poupe, 1 proue). */
export function section(t) {
  const a = Math.min(1, Math.abs(t));
  return {
    demi: 0.45 * Math.max(0, 1 - a ** 2.5) ** 0.72,
    bord: 0.36 + 0.19 * a ** 3.4,
    quille: 0.015 + 0.07 * a ** 6,
  };
}

/** Point de la coque. s : -1 plat-bord gauche, 0 quille, 1 plat-bord droit. retrait : vers l'intérieur. */
export function coque(t, s, retrait = 0, p = V()) {
  const { demi, bord, quille } = section(t);
  const e = Math.abs(s) * (Math.PI / 2);
  const haut = (1 - Math.cos(e)) ** 1.15;
  const w = Math.max(0, demi - retrait) * Math.sin(e) ** 0.66;
  const y = quille + retrait + (bord - quille - retrait) * haut;
  // L'étrave s'arrondit : le bas recule par rapport au haut.
  const z = Math.sign(t) * (Math.abs(t) - 0.09 * (1 - haut) ** 1.6 * Math.abs(t) ** 7) * (LONGUEUR / 2 - retrait * 1.4);
  return p.set(Math.sign(s) * w, y, z);
}

/** Ligne de points le long de la coque à s constant. */
export function lisseDe(s, t0 = -1, t1 = 1, n = 24, retrait = 0) {
  return Array.from({ length: n + 1 }, (_, i) => coque(t0 + ((t1 - t0) * i) / n, s, retrait));
}

/** Ligne de points en travers de la coque à t constant. */
export function membrure(t, retrait = 0.012, n = 14, s0 = -1, s1 = 1) {
  return Array.from({ length: n + 1 }, (_, i) => coque(t, s0 + ((s1 - s0) * i) / n, retrait));
}

/** Demi-largeur intérieure disponible à l'abscisse t et à la hauteur y, pour poser un banc. */
export function largeurA(t, y) {
  let s = 1;
  for (let i = 0; i < 40; i++) {
    if (coque(t, s, 0.012).y <= y) break;
    s -= 0.025;
  }
  return coque(t, s, 0.012).x;
}
