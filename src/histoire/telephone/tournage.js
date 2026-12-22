/** Tourne un plan du livre pour un écran tenu debout : même décor, mêmes acteurs, autre cadrage. */
import { Plateau } from '../plateau.js';

/** Largeur sur hauteur de l'image prévue. Un écran plus long ou plus large montre un peu plus de décor autour. */
export const DEBOUT = 9 / 16;
/** Une affiche plein écran montre ce surcroît de décor : l'écran, plus long ou plus large, la recadre sans bord vide. */
export const MARGE = 1.25;

/**
 * vue : { cadre, format, ajuster, marge }. Renvoie le plateau prêt à filmer, dans l'état qu'il a à l'instant zéro :
 * c'est aussi celui de son affiche, on passe donc de l'une à l'autre sans rien voir.
 */
export async function tourner(plan, { scene, style, vue }) {
  const { cadre, format = DEBOUT, ajuster = null } = vue;
  const p = new Plateau(style, { format, scene });
  try {
    await plan.tourner(p);
    await ajuster?.(p);
    p.format = format;
    p.cadrer(cadre);
    p.camera.aspect = format;
    // Les regards et les expressions s'installent avant la première image.
    for (let i = 0; i < 4; i++) p.maj(0, 0.3);
  } catch (e) {
    p.liberer();
    throw e;
  }
  return p;
}
