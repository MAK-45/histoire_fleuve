/**
 * Nuances de couleur partagées. Les écarts de clarté se calculent en sRGB, comme l'œil les perçoit :
 * le même écart se voit autant sur une peau foncée ou des cheveux noirs que sur un tissu clair.
 */
import * as THREE from 'three';
import { borne } from './geo.js';

const PERCU = THREE.SRGBColorSpace;

/** Éclaircit (l > 0) ou fonce (l < 0) une couleur ; s : écart de saturation ; t : écart de teinte (1 = un tour complet). */
export const ton = (couleur, l, s = 0, t = 0) => {
  const x = new THREE.Color(couleur);
  const h = x.getHSL({}, PERCU);
  return x.setHSL((h.h + t + 1) % 1, borne(h.s + s), borne(h.l + l), PERCU);
};
/** Mélange de deux couleurs. */
export const vers = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
/** Multiplie la lumière : k < 1 fonce, k > 1 éclaircit. */
export const fois = (couleur, k) => new THREE.Color(couleur).multiplyScalar(k);
export const hex = (couleur) => `#${new THREE.Color(couleur).getHexString()}`;
/** Luminance de 0 à 1. */
export const clarte = (couleur) => {
  const c = new THREE.Color(couleur);
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
};
