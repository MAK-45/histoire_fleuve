/**
 * Le livre : l'ordre de lecture, et rien d'autre. Chaque scène est un fichier de src/histoire/scenes/ ;
 * l'ajouter ici la fait paraître dans la page.
 */
const fichiers = import.meta.glob('./scenes/*.js', { import: 'default' });

/** Style de tout le livre (voir src/styles/). */
export const STYLE = 'peinture';

/** Chapitres dans l'ordre : { titre, scenes: ['ch01-s01', ...] }. Vide tant que les pages ne sont pas arrivées. */
export const CHAPITRES = [];

/** Scènes d'essai, hors récit : elles servent à juger le style. */
export const ESSAIS = ['essai-matin'];

export function chargerScene(id) {
  const f = fichiers[`./scenes/${id}.js`];
  if (!f) throw new Error(`Scène inconnue : ${id}.`);
  return f();
}
