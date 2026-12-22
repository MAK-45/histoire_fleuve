/** Banc de rendu : une page vide, pilotée par scripts/capture.js, qui photographie assets, personnages et scènes. */
import * as THREE from 'three';
import { studio } from './moteur/studio.js';
import { creerPresentoir } from './moteur/presentoir.js';
import { compterTriangles } from './moteur/geo.js';
import { STYLES } from './styles/index.js';
import { ASSETS, construireAsset } from './assets/registre.js';
import { creerAdn, decrire, retoucher } from './personnages/adn.js';
import { creerPersonnage } from './personnages/personnage.js';
import { Plateau } from './histoire/plateau.js';
import { CHAPITRES, chargerScene, ESSAIS, STYLE } from './histoire/livre.js';
import { PERSONNAGES } from './histoire/personnages.js';

const st = studio();
const scenes = [...CHAPITRES.flatMap((c) => c.scenes), ...ESSAIS];

async function asset({ asset: id, style: s, az, el = null, zoom = 1, t = 0, w, h }) {
  const style = STYLES[s];
  const fiche = ASSETS.get(id);
  if (!fiche.modeles[s]) return null;
  const objet = construireAsset(id, style, fiche.exemple);
  objet.userData.animer?.(t, 0);
  const p = creerPresentoir(style, objet, { studio: st, fond: fiche.fond, socle: !fiche.fond });
  p.cadrer((fiche.vue?.az ?? 0.6) + az, el ?? fiche.vue?.el ?? 0.3, zoom, w / h);
  return { image: st.photographier({ scene: p.scene, camera: p.camera, style, w, h, t }), titre: `${id} / ${s}`, triangles: compterTriangles(objet) };
}

const CADRES = { visage: [0.94, 0.2], buste: [0.82, 0.48], pied: [0.5, 1.12] };
async function perso({ perso: graine, age = null, geste = 'debout', expression = null, cadre = 'pied', az, el = 0.03, zoom = 1, t = 0, w, h }) {
  const style = STYLES[STYLE];
  // Quelqu'un de la troupe, ou « graine » ou « graine:genre:tranche » (voir scripts/casting.js).
  const [mot, genre, tranche] = graine.split(':');
  let adn = PERSONNAGES.find((p) => p.id === graine)?.adn ?? creerAdn(mot, { genre: genre || null, tranche: tranche || null });
  if (age) adn = retoucher(adn, { age });
  const p = await creerPersonnage(adn, { geste, style: STYLE });
  if (expression) p.exprimer(expression);
  p.geste.action.time = t;
  p.maj(t, 0.4);
  const scene = new THREE.Scene();
  scene.userData.fond = ['#9cb9b2', '#3f5d5f'];
  scene.add(p.objet);
  const [y, haut] = CADRES[cadre].map((x) => x * p.taille);
  style.eclairer(scene, { rayon: haut * 0.7, vers: [0, y, 0], depuis: [2.1, y + 1.9, 2.5] });
  const camera = new THREE.PerspectiveCamera(24, w / h, 0.05, 40);
  const d = haut / (2 * Math.tan(Math.PI / 15)) / zoom;
  camera.position.set(Math.sin(az) * Math.cos(el) * d, y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
  camera.lookAt(0, y, 0);
  p.regarder(camera.position);
  for (let i = 0; i < 6; i++) p.maj(t, 0.2);
  const r = { image: st.photographier({ scene, camera, style, w, h, t }), titre: `${graine} : ${decrire(adn, p.taille)}`, triangles: compterTriangles(p.objet) };
  p.detruire();
  return r;
}

async function plan({ scene: id, plan: nom, t = 0.5, w, h }) {
  const style = STYLES[STYLE];
  const p = (await chargerScene(id)).plans.find((x) => x.id === nom);
  const plateau = new Plateau(style, { format: p.format, scene: id });
  await p.tourner(plateau);
  // L'image garde le format prévu, centrée dans la case.
  const [l, haut] = w / h > p.format ? [Math.round(h * p.format), h] : [w, Math.round(w / p.format)];
  plateau.camera.aspect = l / haut;
  for (const x of [t - 0.2, t - 0.1, t]) plateau.maj(x, 0.1);
  const r = {
    image: st.photographier({ scene: plateau.scene, camera: plateau.camera, style, w: l, h: haut, t }),
    titre: `${id} / ${nom}`,
    triangles: compterTriangles(plateau.scene),
  };
  plateau.liberer();
  return r;
}

window.banc = {
  styles: Object.keys(STYLES),
  assets: [...ASSETS.keys()],
  scenes,
  plans: async (id) => (await chargerScene(id)).plans.map((p) => p.id),
  /** Toutes les vues demandées, en une seule image. */
  async planche({ demandes, colonnes, w, h }) {
    const vues = [];
    for (const d of demandes) {
      const v = await (d.asset ? asset : d.perso ? perso : plan)({ ...d, w, h });
      if (v) vues.push(v);
    }
    if (!vues.length) throw new Error('Rien à photographier : vérifie les noms et le style.');
    const n = Math.min(colonnes, vues.length);
    const c = document.createElement('canvas');
    c.width = n * w;
    c.height = Math.ceil(vues.length / n) * h;
    const g = c.getContext('2d');
    vues.forEach((v, i) => g.drawImage(v.image, (i % n) * w + (w - v.image.width) / 2, Math.floor(i / n) * h + (h - v.image.height) / 2));
    return { image: c.toDataURL('image/png'), infos: vues.map(({ titre, triangles }) => ({ titre, triangles })) };
  },
};
document.documentElement.dataset.pret = 'oui';
