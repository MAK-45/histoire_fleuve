// Squelette de référence : 1,80 m, debout, face à +z, bras à 42° de la verticale.
// Le côté gauche du personnage est à +x. L'ordre de OS est celui des skinIndex.

import { rad } from "../../moteur/outils.js";

export const PENTE = [Math.sin(rad(42)), -Math.cos(rad(42)), 0];
export const HUMERUS = 0.29;
export const AVANT_BRAS = 0.262;
/** Articulation tête-cou. */
export const ATLAS = [0, 1.575, -0.005];

export const plus = (a, d, l = 1) => [a[0] + d[0] * l, a[1] + d[1] * l, a[2] + d[2] * l];

export const PARENTS = {
  bassin: null,
  ventre: "bassin",
  thorax: "ventre",
  cou: "thorax",
  tete: "cou",
  epauleG: "thorax",
  brasG: "epauleG",
  avbrasG: "brasG",
  mainG: "avbrasG",
  cuisseG: "bassin",
  jambeG: "cuisseG",
  piedG: "jambeG",
};

export const OS = [];
for (const nom of Object.keys(PARENTS)) {
  OS.push(nom);
  if (nom.endsWith("G")) OS.push(nom.slice(0, -1) + "D");
}

export function articulations(m) {
  const bras = [0.176 * m.carrure, 1.425, -0.01];
  const coude = plus(bras, PENTE, HUMERUS);
  return {
    bassin: [0, 0.97, 0],
    ventre: [0, 1.08, 0],
    thorax: [0, 1.24, -0.005],
    cou: [0, 1.475, -0.022],
    tete: ATLAS,
    epauleG: [0.03, 1.435, 0],
    brasG: bras,
    avbrasG: coude,
    mainG: plus(coude, PENTE, AVANT_BRAS),
    cuisseG: [0.084 * m.hanches, 0.925, 0],
    jambeG: [0.092, 0.505, 0.008],
    piedG: [0.096, 0.085, -0.012],
  };
}
