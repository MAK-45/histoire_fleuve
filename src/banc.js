/**
 * Banc de rendu, réservé au développement : scripts/capture.js s'en sert pour photographier
 * assets, personnages et scènes sans passer par l'interface.
 */
import * as THREE from 'three';
import { studio } from './moteur/studio.js';
import { STYLES } from './styles/index.js';
import { construireAsset, ASSETS } from './assets/registre.js';
import { creerPresentoir } from './moteur/presentoir.js';
import { compterTriangles } from './moteur/geo.js';
import { compterPieces } from './moteur/etabli.js';
import { creerAdn, retoucher } from './personnages/adn.js';
import { Personnage } from './personnages/personnage.js';

const st = studio();

function photo(p, style, { w, h, az, el, zoom, t = 0, dpr = 1 }) {
  p.cadrer(az, el, zoom, w / h);
  p.objet.userData.animer?.(t, 0);
  return st.photographier({ scene: p.scene, camera: p.camera, style, w, h, dpr, t });
}

function personnage(d, style) {
  const p = new Personnage(retoucher(creerAdn(d.perso, d.adn), d.retouches || {}), style);
  p.poser(d.pose || 'debout', d.options || {}).exprimer(d.expression || 'neutre');
  p.animer(d.t || 0, 0);
  if (d.regard) p.regarder(...d.regard);
  return p.objet;
}

/** Planche-contact : chaque élément de demandes = { style, asset | perso, az, el, params }. */
function planche({ demandes, colonnes = 3, w = 640, h = 480, dpr = 1 }) {
  const lignes = Math.ceil(demandes.length / colonnes);
  const toile = document.createElement('canvas');
  toile.width = w * Math.min(colonnes, demandes.length);
  toile.height = h * lignes;
  const c = toile.getContext('2d');
  const infos = [];
  demandes.forEach((d, i) => {
    const style = STYLES[d.style];
    const objet = d.perso ? personnage(d, style) : construireAsset(d.asset, style, d.params);
    const p = creerPresentoir(style, objet, { studio: st, ...d.presentoir });
    if (d.cadre && objet.userData.personnage) p.viser(objet.userData.personnage.cadre(d.cadre));
    const image = photo(p, style, { w, h, az: 0.6, el: 0.32, zoom: 1, dpr, ...d });
    c.drawImage(image, (i % colonnes) * w, Math.floor(i / colonnes) * h);
    infos.push({ ...d, triangles: compterTriangles(objet), pieces: compterPieces(objet) });
  });
  return { image: toile.toDataURL('image/png'), infos };
}

window.banc = { planche, styles: Object.keys(STYLES), assets: [...ASSETS.keys()], THREE, st };
document.documentElement.dataset.pret = 'oui';
