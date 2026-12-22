/**
 * Le livre : l'ordre de lecture, et rien d'autre. Chaque scène est un fichier de src/histoire/scenes/ ;
 * l'ajouter ici la fait paraître dans la page.
 */
const fichiers = import.meta.glob('./scenes/*.js', { import: 'default' });
// Texte du livre gardé hors de Git : livre/textes.json, { 'ch01-s01': { ensemble: '…' } }. Absent d'un clone public.
const prives = import.meta.glob('../../livre/textes.json', { import: 'default' });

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

/** Une scène avec ses légendes : le texte du livre est rattaché plan par plan. */
export async function chargerScene(id) {
  const f = fichiers[`./scenes/${id}.js`];
  if (!f) throw new Error(`Scène inconnue : ${id}.`);
  const scene = await f();
  const textes = (await Object.values(prives)[0]?.())?.[id] || {};
  return { ...scene, plans: scene.plans.map((p) => ({ ...p, texte: p.texte ?? textes[p.id] })) };
}
