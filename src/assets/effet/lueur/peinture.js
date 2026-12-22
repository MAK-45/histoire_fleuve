import * as THREE from 'three';
import { mix } from '../../../moteur/geo.js';
import { CIEL } from '../../../styles/peinture/kit.js';

/** Lueur peinte : de longues touches chaudes jetées depuis le seuil, serrées d'abord, puis de plus en plus rares. */
export default function lueurPeinture(k, { largeur, evasement, longueur: L, couleurs, densite }) {
  const A = k.alea;
  const chaud = new THREE.Color(couleurs.at(-1));
  const n = Math.round(150 * densite * L * 0.33);
  for (let i = 0; i < n; i++) {
    // Tirage plus dense près du seuil ; aucune touche ne sort du faisceau.
    const u0 = A() ** 1.35 * 0.86;
    const u1 = Math.min(1, u0 + A.entre(0.12, 0.34) * (1 - 0.4 * u0));
    const s = A.entre(-0.5, 0.5);
    const large = (u) => mix(largeur, evasement, u);
    const l = A.entre(0.022, 0.07) * (1 - 0.45 * u0);
    const pts = [0, 0.5, 1].map((t) => {
      const u = mix(u0, u1, t);
      return [s * (large(u) - l), 0.004, u * L];
    });
    const c = new THREE.Color(A.choix(couleurs)).lerp(chaud, u0 * 0.75);
    k.coup(pts, [0, 1, 0], l, c, { poils: 5, leve: A.entre(0.004, 0.02), valeur: CIEL, varie: 0.4, franc: 0.2 });
  }
}
