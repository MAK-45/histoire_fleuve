/**
 * Registre des assets : rien à déclarer à la main.
 * Un asset est un dossier src/assets/<catégorie>/<id>/ contenant
 *   fiche.js    la carte d'identité (nom, mots-clés, dimensions...), sans dépendance à Three.js
 *   <style>.js  le modelage dans ce style : export default (kit, params) => animation facultative
 *   gabarit.js  facultatif : formes de référence partagées entre styles (section d'une coque...)
 */
import * as THREE from 'three';

const fiches = import.meta.glob('./*/*/fiche.js', { eager: true, import: 'default' });
const modeles = import.meta.glob(['./*/*/*.js', '!./*/*/fiche.js', '!./*/*/gabarit.js'], { eager: true, import: 'default' });

export const ASSETS = new Map();
for (const [chemin, fiche] of Object.entries(fiches)) {
  const [, categorie, id] = chemin.split('/');
  ASSETS.set(id, { ...fiche, id, categorie, modeles: {} });
}
for (const [chemin, modele] of Object.entries(modeles)) {
  const [, , id, fichier] = chemin.split('/');
  ASSETS.get(id).modeles[fichier.replace('.js', '')] = modele;
}

/**
 * Construit un asset dans un style.
 * @param {string} id identifiant du dossier, par exemple 'chaise'
 * @param {object} style entrée de STYLES
 * @param {object} [params] paramètres décrits dans la fiche ; graine change les irrégularités
 * @returns {THREE.Group} userData.animer(t, dt) existe si l'asset bouge
 */
export function construireAsset(id, style, { graine = 0, ...params } = {}) {
  const asset = ASSETS.get(id);
  if (!asset) throw new Error(`Asset inconnu : ${id}. Chercher avec « npm run asset -- <mots> ».`);
  const modele = asset.modeles[style.id];
  if (!modele) throw new Error(`L’asset ${id} n’existe pas dans le style ${style.id}.`);
  const groupe = new THREE.Group();
  groupe.name = id;
  // Par où il se tient, d'après sa fiche : voir prendre() dans src/personnages/prises.js.
  if (asset.prises) groupe.userData.prises = asset.prises;
  const kit = style.kit(groupe, `${id}/${graine}`);
  const defauts = Object.fromEntries(Object.entries(asset.params || {}).map(([k, p]) => [k, p.defaut]));
  const inconnus = Object.keys(params).filter((k) => !(k in defauts));
  if (inconnus.length) console.warn(`L’asset ${id} n’a pas de paramètre ${inconnus.join(', ')}. Choix : ${Object.keys(defauts).join(', ') || 'aucun'}.`);
  const animer = modele(kit, { ...defauts, ...params });
  kit.fin();
  if (typeof animer === 'function') groupe.userData.animer = animer;
  return groupe;
}
