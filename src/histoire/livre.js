/** Le livre : ouvre une scène et lui rattache son texte. L'ordre de lecture est dans chapitres.js. */
import { lirePrive } from './prives.js';

export { CHAPITRES } from './chapitres.js';

const fichiers = import.meta.glob('./scenes/*.js', { import: 'default' });

/** Style de tout le livre (voir src/styles/). */
export const STYLE = 'peinture';

/** Scènes d'essai, hors récit : elles servent à juger le style. */
export const ESSAIS = ['essai-matin', 'essai-objets', 'essai-corps'];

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
