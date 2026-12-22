/**
 * Banc de rendu : une page vide, pilotée par scripts/capture.js, qui photographie assets, personnages et scènes.
 * Chaque sujet s'installe sous la forme { scene, camera, style, w, h, jouer(t, dt), titre, triangles, ranger }.
 */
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
import { tourner } from './histoire/telephone/tournage.js';
import { cadragesDe, PROPOSITIONS } from './vues/telephone/lecteur.js';

const st = studio();
const scenes = [...CHAPITRES.flatMap((c) => c.scenes), ...ESSAIS];

async function asset({ asset: id, style: s, az, el = null, zoom = 1, w, h }) {
  const style = STYLES[s];
  const fiche = ASSETS.get(id);
  if (!fiche.modeles[s]) return null;
  const objet = construireAsset(id, style, fiche.exemple);
  const p = creerPresentoir(style, objet, { studio: st, fond: fiche.fond, socle: !fiche.fond });
  const jouer = (t, dt, tour = 0) => {
    objet.userData.animer?.(t, dt);
    p.cadrer((fiche.vue?.az ?? 0.6) + az + tour, el ?? fiche.vue?.el ?? 0.3, zoom, w / h);
  };
  return { scene: p.scene, camera: p.camera, style, w, h, jouer, titre: `${id} / ${s}`, triangles: compterTriangles(objet) };
}

const CADRES = { visage: [0.94, 0.2], buste: [0.82, 0.48], pied: [0.5, 1.12] };
async function perso({ perso: graine, age = null, geste = 'debout', expression = null, cadre = 'pied', az, el = 0.03, zoom = 1, w, h }) {
  const style = STYLES[STYLE];
  // Quelqu'un de la troupe, ou « graine » ou « graine:genre:tranche » (voir scripts/casting.js).
  const [mot, genre, tranche] = graine.split(':');
  let adn = PERSONNAGES.find((p) => p.id === graine)?.adn ?? creerAdn(mot, { genre: genre || null, tranche: tranche || null });
  if (age) adn = retoucher(adn, { age });
  const p = await creerPersonnage(adn, { geste, style: STYLE });
  if (expression) p.exprimer(expression);
  const scene = new THREE.Scene();
  scene.userData.fond = ['#9cb9b2', '#3f5d5f'];
  scene.add(p.objet);
  const [y, haut] = CADRES[cadre].map((x) => x * p.taille);
  style.eclairer(scene, { rayon: haut * 0.7, vers: [0, y, 0], depuis: [2.1, y + 1.9, 2.5] });
  const camera = new THREE.PerspectiveCamera(24, w / h, 0.05, 40);
  const d = haut / (2 * Math.tan(Math.PI / 15)) / zoom;
  camera.near = d * 0.1;
  camera.far = Math.max(40, d * 3);
  p.regarder(camera.position);
  let pret = false;
  const jouer = (t, dt, tour = 0) => {
    camera.position.set(Math.sin(az + tour) * Math.cos(el) * d, y + Math.sin(el) * d, Math.cos(az + tour) * Math.cos(el) * d);
    camera.lookAt(0, y, 0);
    camera.updateProjectionMatrix();
    if (pret) return p.maj(t, dt);
    // Le geste part de l'instant demandé, puis le regard et l'expression s'installent.
    p.geste.action.time = t;
    p.maj(t, 0.4);
    for (let i = 0; i < 6; i++) p.maj(t, 0.2);
    pret = true;
  };
  return { scene, camera, style, w, h, jouer, titre: `${graine} : ${decrire(adn, p.taille)}`, triangles: compterTriangles(p.objet), ranger: () => p.detruire() };
}

async function plan({ scene: id, plan: nom, w, h }) {
  const style = STYLES[STYLE];
  const p = (await chargerScene(id)).plans.find((x) => x.id === nom);
  const plateau = new Plateau(style, { format: p.format, scene: id });
  await p.tourner(plateau);
  // L'image garde le format prévu, centrée dans la case.
  const [l, haut] = w / h > p.format ? [Math.round(h * p.format), h] : [w, Math.round(w / p.format)];
  plateau.camera.aspect = l / haut;
  let pret = false;
  const jouer = (t, dt) => {
    if (!pret) for (const x of [t - 0.2, t - 0.1]) plateau.maj(x, 0.1);
    plateau.maj(t, pret ? dt : 0.1);
    pret = true;
  };
  const { scene, camera } = plateau;
  const effets = scene.children.filter((o) => ['effet', 'meteo'].includes(ASSETS.get(o.name)?.categorie));
  return { scene, camera, style, w: l, h: haut, jouer, effets, titre: `${id} / ${nom}`, triangles: compterTriangles(scene), ranger: () => plateau.liberer() };
}

/** Une image de la vue telle qu'elle est calculée, sans le fondu qui l'adoucit dans la page, ramenée à sa taille d'affichage. */
function epreuve({ scene, camera, style, w, h }, t) {
  const brute = st.photographier({ scene, camera, style, w: w * 2, h: h * 2, dpr: 2, t });
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  const g = c.getContext('2d');
  g.drawImage(brute, 0, 0, w, h);
  return g.getImageData(0, 0, w, h);
}

/**
 * Les deux défauts qui font « clignoter » une image, marqués en rouge sur une vue pâlie :
 * - tremble : rien n'est joué, seule l'heure change, et des pixels changent quand même (attendu : 0) ;
 * - clignote : la caméra glisse, et des pixels changent franchement puis reviennent. C'est la marque de deux touches à la
 *   même profondeur (des plaques) ou de détails plus fins qu'un pixel (des pointillés).
 * La pluie et la vapeur d'une scène, faites pour bouger, sont cachées.
 */
function scintillement(sujet, t) {
  const { w, h, jouer, effets = [] } = sujet;
  for (const o of effets) o.visible = false;
  const ecart = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
  const marques = new Set();
  jouer(t, 0);
  const fixe = [0, 0.17, 0.5].map((x) => epreuve(sujet, t + x).data);
  let tremble = 0;
  for (let i = 0; i < fixe[0].length; i += 4)
    if (ecart(fixe[0], fixe[1], i) > 12 || ecart(fixe[0], fixe[2], i) > 12) {
      marques.add(i / 4);
      tremble++;
    }
  const vues = [];
  for (let k = 0; k < 8; k++) {
    const x = t + k / 30;
    jouer(x, 1 / 30, (k / 30) * 0.1);
    vues.push(epreuve(sujet, x));
  }
  let clignote = 0;
  for (let k = 0; k + 2 < vues.length; k++) {
    const [a, b, c] = [vues[k].data, vues[k + 1].data, vues[k + 2].data];
    for (let i = 0; i < a.length; i += 4)
      if (ecart(a, b, i) > 45 && ecart(b, c, i) > 45 && ecart(a, c, i) < 20) {
        marques.add(i / 4);
        clignote++;
      }
  }
  const image = document.createElement('canvas');
  [image.width, image.height] = [w, h];
  const g = image.getContext('2d');
  g.putImageData(vues.at(-1), 0, 0);
  g.fillStyle = 'rgb(255 255 255 / 0.6)';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#e00000';
  for (const j of marques) g.fillRect((j % w) - 1, Math.floor(j / w) - 1, 3, 3);
  return { image, tremble, clignote: Math.round(clignote / (vues.length - 2)) };
}

/** Un plan au format téléphone, à l'instant où la lecture le montre avant de l'animer. largeur : pixels de l'image prévue, sans sa marge. */
async function affiche({ scene, plan: nom, proposition, largeur }) {
  const style = STYLES[STYLE];
  const p = (await chargerScene(scene)).plans.find((x) => x.id === nom);
  const vue = PROPOSITIONS.find((x) => x.id === proposition).vue((await cadragesDe(scene))[nom], p);
  const marge = vue.marge ?? 1;
  const plateau = await tourner(p, { scene, style, vue });
  plateau.cadrer({ ...vue.cadre, focale: vue.cadre.focale / marge });
  const w = Math.round(largeur * marge);
  const h = Math.round(w / plateau.format);
  const image = epreuve({ scene: plateau.scene, camera: plateau.camera, style, w, h }, 0);
  plateau.liberer();
  const c = document.createElement('canvas');
  [c.width, c.height] = [w, h];
  c.getContext('2d').putImageData(image, 0, 0);
  return c.toDataURL('image/webp', 0.8);
}

window.banc = {
  affiche,
  propositions: PROPOSITIONS.map((p) => p.id),
  styles: Object.keys(STYLES),
  assets: [...ASSETS.keys()],
  scenes,
  plans: async (id) => (await chargerScene(id)).plans.map((p) => p.id),
  /** Toutes les vues demandées, en une seule image ; scintille : la carte de ce qui clignote au lieu de la photo. */
  async planche({ demandes, colonnes, w, h, scintille = false }) {
    const vues = [];
    for (const d of demandes) {
      const v = await (d.asset ? asset : d.perso ? perso : plan)({ ...d, w, h });
      if (!v) continue;
      if (scintille) Object.assign(v, scintillement(v, d.t));
      else {
        v.jouer(d.t, 0);
        v.image = st.photographier({ ...v, t: d.t });
      }
      v.ranger?.();
      vues.push(v);
    }
    if (!vues.length) throw new Error('Rien à photographier : vérifie les noms et le style.');
    const n = Math.min(colonnes, vues.length);
    const c = document.createElement('canvas');
    c.width = n * w;
    c.height = Math.ceil(vues.length / n) * h;
    const g = c.getContext('2d');
    vues.forEach((v, i) => g.drawImage(v.image, (i % n) * w + (w - v.image.width) / 2, Math.floor(i / n) * h + (h - v.image.height) / 2));
    return { image: c.toDataURL('image/png'), infos: vues.map(({ titre, triangles, tremble, clignote }) => ({ titre, triangles, tremble, clignote })) };
  },
};
document.documentElement.dataset.pret = 'oui';
