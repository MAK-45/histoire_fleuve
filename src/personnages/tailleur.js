/**
 * Coupe d'un vêtement à plusieurs panneaux : ce que le patron dessine et que des touches larges effaceraient.
 * Tout est repéré sur le patron (0 à 1, origine en haut à gauche), le même pour tous ceux qui portent la pièce.
 *
 * zones  : contours peints à part ; une touche commencée dans l'un ne déborde pas sur le voisin.
 * lignes : plis et coutures à marquer d'un trait sombre.
 * boutons : centres.
 */
const N = 1932;
const p = (...xy) => Array.from({ length: xy.length / 2 }, (_, i) => [xy[i * 2] / N, xy[i * 2 + 1] / N]);
const rond = (x, y, r) => Array.from({ length: 12 }, (_, i) => [(x + r * Math.cos((i * Math.PI) / 6)) / N, (y + r * Math.sin((i * Math.PI) / 6)) / N]);

export const COUPES = {
  costume: {
    zones: {
      boutonGrand: rond(317, 112, 84),
      boutonPetit: rond(546, 126, 104),
      cravate: p(731, 160, 797, 158, 799, 206, 776, 262, 706, 356, 686, 354, 709, 262, 736, 204),
      reversGauche: p(926, 196, 967, 214, 994, 322, 1015, 400, 1039, 527, 1012, 634, 975, 482, 938, 368, 961, 343, 929, 290),
      reversDroit: p(1171, 196, 1118, 196, 1127, 235, 1116, 322, 1090, 527, 1102, 657, 1141, 530, 1170, 404, 1174, 374, 1146, 336, 1172, 312),
    },
    lignes: [
      p(929, 204, 930, 290, 961, 343, 992, 323),
      p(961, 343, 938, 368, 975, 482, 1010, 596, 1013, 634),
      p(1170, 200, 1171, 312, 1146, 336, 1116, 322),
      p(1146, 336, 1173, 374, 1169, 404, 1141, 530, 1102, 656),
    ],
    boutons: p(1125, 662, 1147, 778, 1491, 788, 1487, 808, 1484, 826),
  },
};

/** Un point du patron est-il dans ce contour ? */
export function dansContour(contour, x, y) {
  let dedans = false;
  for (let i = 0, j = contour.length - 1; i < contour.length; j = i++) {
    const [a, b] = [contour[i], contour[j]];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) dedans = !dedans;
  }
  return dedans;
}

/** Nom de la zone du patron où tombe un point (coordonnées de texture), ou chaîne vide. */
export function zoneDuPatron(coupe, u, v) {
  if (coupe) for (const [nom, c] of Object.entries(coupe.zones)) if (dansContour(c, u, 1 - v)) return nom;
  return '';
}

/** Point de la surface qui porte un point du patron : { t, a, b, c }, ou null hors du patron. */
export function surLePatron(S, x, y) {
  const [u, v] = [x, 1 - y];
  for (let t = 0; t < S.nombre; t++) {
    const [i, j, k] = [S.coins[t * 3] * 2, S.coins[t * 3 + 1] * 2, S.coins[t * 3 + 2] * 2];
    const [x0, y0, x1, y1, x2, y2] = [S.uv[i], S.uv[i + 1], S.uv[j], S.uv[j + 1], S.uv[k], S.uv[k + 1]];
    const aire = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(aire) < 1e-12) continue;
    const b = ((u - x0) * (y2 - y0) - (x2 - x0) * (v - y0)) / aire;
    const c = ((x1 - x0) * (v - y0) - (u - x0) * (y1 - y0)) / aire;
    if (b >= -1e-4 && c >= -1e-4 && b + c <= 1.0002) return { t, a: Math.max(0, 1 - b - c), b: Math.max(0, b), c: Math.max(0, c) };
  }
  return null;
}
