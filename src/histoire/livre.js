/**
 * Le livre : l'ordre de lecture, et rien d'autre. Chaque scène est un fichier de src/histoire/scenes/ ;
 * l'ajouter ici la fait paraître dans la page.
 */
import { lirePrive } from './prives.js';

const fichiers = import.meta.glob('./scenes/*.js', { import: 'default' });

/** Style de tout le livre (voir src/styles/). */
export const STYLE = 'peinture';

/** Chapitres dans l'ordre : { titre, scenes: ['ch01-s01', ...] }. */
export const CHAPITRES = [
  {
    titre: 'Chapitre 1',
    scenes: ['ch01-s01', 'ch01-s02', 'ch01-s03', 'ch01-s04', 'ch01-s05', 'ch01-s06', 'ch01-s07', 'ch01-s08', 'ch01-s09', 'ch01-s10', 'ch01-s11', 'ch01-s12', 'ch01-s13'],
  },
];

/** Scènes d'essai, hors récit : elles servent à juger le style. */
export const ESSAIS = ['essai-matin'];

/** Une scène telle que le code la décrit, sans le texte du livre : de quoi dresser un sommaire. */
export async function ouvrirScene(id) {
  const f = fichiers[`./scenes/${id}.js`];
  if (!f) throw new Error(`Scène inconnue : ${id}.`);
  return f();
}

/** Une scène avec ses légendes : le texte du livre, gardé hors de Git, est rattaché plan par plan ({ ensemble: '…' }). */
export async function chargerScene(id) {
  const [scene, textes] = await Promise.all([ouvrirScene(id), lirePrive(`livre/legendes/${id}.json`, { cache: 'no-cache' })]);
  return { ...scene, plans: scene.plans.map((p) => ({ ...p, texte: p.texte ?? textes?.[p.id] })) };
}
