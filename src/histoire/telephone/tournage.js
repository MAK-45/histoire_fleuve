/** Tourne un plan du livre pour la lecture au téléphone : même décor, mêmes acteurs, autre prise de vue. */
import { Plateau } from '../plateau.js';

const fichiers = import.meta.glob('./ch*.js', { import: 'default' });

/** Tant qu'un plan n'a pas sa prise debout, celle de la planche en tient lieu, le texte au-dessus. */
const parDefaut = (plan) => ({ format: Math.max(0.62, plan.format), texte: { haut: 8, x: 8, l: 78 } });

/** Prises de vue d'une scène, plan par plan : { etreinte: { format, cadre, texte, … } }. */
export async function prisesDe(id, plans) {
  const prises = (await fichiers[`./${id}.js`]?.()) ?? {};
  return Object.fromEntries(plans.map((p) => [p.id, prises[p.id] ?? parDefaut(p)]));
}

/**
 * prise : { format, cadre, vides, sansTiges, ajuster } (voir .claude/skills/cadrer-telephone).
 * Renvoie le plateau prêt à filmer, dans l'état qu'il a à l'instant zéro : c'est aussi celui de son affiche,
 * on passe donc de l'une à l'autre sans rien voir.
 */
export async function tourner(plan, { scene, style, prise }) {
  const { format, cadre, vides, sansTiges, ajuster = null } = prise;
  const p = new Plateau(style, { format, scene, recadrer: { ampleur: 0.07, ...cadre }, retraits: { vides, sansTiges } });
  try {
    await plan.tourner(p);
    await ajuster?.(p);
    p.camera.aspect = format;
    // Les regards et les expressions s'installent avant la première image.
    for (let i = 0; i < 4; i++) p.maj(0, 0.3);
  } catch (e) {
    p.liberer();
    throw e;
  }
  return p;
}

/**
 * Une case de l × h pixels plus haute que l'image prévue montre la suite du décor du côté du texte.
 * Le sujet garde sa place et sa taille, que le texte soit court ou long.
 */
export function ouvrirVers(camera, { format, texte }, l, h) {
  if (!l || !h) return;
  const prevue = l / format;
  camera.setViewOffset(l, prevue, 0, texte.bas === undefined ? prevue - h : 0, l, h);
}
