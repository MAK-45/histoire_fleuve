/**
 * Banc de rendu : une page vide, pilotée par scripts/capture.js, qui photographie assets, personnages et scènes.
 * Chaque sujet s'installe sous la forme { scene, camera, style, w, h, jouer(t, dt), titre, triangles, ranger }.
 */
import * as THREE from 'three';
import { studio } from './moteur/studio.js';
import { creerPresentoir } from './moteur/presentoir.js';
import { compterTriangles } from './moteur/geo.js';
import { demesures } from './moteur/demesure.js';
import { STYLES } from './styles/index.js';
import { ASSETS, construireAsset } from './assets/registre.js';
import { creerAdn, decrire, retoucher } from './personnages/adn.js';
import { controler } from './personnages/controle.js';
import { creerPersonnage } from './personnages/personnage.js';
import { Plateau } from './histoire/plateau.js';
import { CHAPITRES, chargerScene, ESSAIS, STYLE } from './histoire/livre.js';
import { PERSONNAGES } from './histoire/personnages.js';
import { ouvrirVers, prisesDe, tourner } from './histoire/telephone/tournage.js';
import { h } from './vues/dom.js';
import { Rouleau } from './vues/telephone/rouleau.js';
import { Vignette } from './vues/telephone/vignette.js';
import './vues/telephone/telephone.css';

const st = studio();
const scenes = [...CHAPITRES.flatMap((c) => c.scenes), ...ESSAIS];

/** Une forme que certains téléphones dessinent mal est une erreur pour l'outil qui photographie. */
function surveiller(lieu, scene, camera) {
  for (const { nom, fois } of demesures(scene, camera))
    console.error(`${lieu} : « ${nom} » déborde de ${Math.round(fois)} fois l’image et clignoterait sur certains téléphones. Remèdes : début de src/moteur/demesure.js.`);
}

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

/** Une image de la lecture au téléphone, à l'instant où le rouleau la montre avant de l'animer, dans une case de l × h pixels. */
async function peindreDebout({ scene, plan, prise }, l, h, nette) {
  const style = STYLES[STYLE];
  const p = await tourner(plan, { scene, style, prise });
  ouvrirVers(p.camera, prise, l, h);
  surveiller(`${scene} / ${plan.id}, au téléphone`, p.scene, p.camera);
  const sujet = { scene: p.scene, camera: p.camera, style, w: l, h };
  const c = nette ? document.createElement('canvas') : st.photographier({ ...sujet, t: 0 });
  if (nette) {
    [c.width, c.height] = [l, h];
    c.getContext('2d').putImageData(epreuve(sujet, 0), 0, 0);
  }
  p.liberer();
  return c.toDataURL('image/webp', nette ? 0.8 : 0.92);
}

/** Déroule ces images dans une page de cette largeur, comme le fait la lecture. nomme : écrit au-dessus de chacune le nom de son plan. */
function derouler(vignettes, { largeur, colonnes = 1, nomme = false }) {
  const rouleau = new Rouleau(vignettes);
  const ruban = h('div.tel-ruban', { id: 'planche', 'data-nomme': nomme, style: { '--colonne': `${largeur}px`, '--colonnes': String(colonnes) } }, rouleau.bande);
  rouleau.vetir(ruban);
  rouleau.blocs.forEach((b, i) => (b.bloc.dataset.nom = vignettes[i].nom ?? vignettes[i].plan.id));
  document.body.replaceChildren(ruban);
  rouleau.mesurer();
  return rouleau;
}

/** Les affiches d'une scène : { plan: image }. Leur décor déborde du côté du texte : sur un petit écran, il prend plus de lignes. */
async function affiches({ scene: id, plans = null, largeur = 640 }) {
  await document.fonts.load('20px "Young Serif"').catch(() => {});
  const { vignettes } = await debout({ scene: id, plans });
  const { places } = derouler(vignettes, { largeur: 320 });
  const images = {};
  for (const [i, v] of vignettes.entries()) {
    const prevue = 1 / v.prise.format;
    const texte = places[i].h / 320 - prevue;
    images[v.plan.id] = await peindreDebout(v, largeur, Math.round(largeur * (prevue + texte * 1.1 + 0.02)), true);
  }
  document.body.replaceChildren();
  return images;
}

/** essais : adresse d'un module { plan: prise ou [prises à comparer] } ; sans lui, les prises de la scène. */
async function debout({ scene: id, plans = null, essais = null }) {
  const scene = await chargerScene(id);
  const prises = essais ? (await import(/* @vite-ignore */ essais)).default : await prisesDe(id, scene.plans);
  const vignettes = scene.plans
    .filter((p) => (plans ? plans.includes(p.id) : prises[p.id]))
    .flatMap((plan) =>
      [prises[plan.id]].flat().map((prise, i, l) => {
        const v = new Vignette({ st, style: STYLES[STYLE], scene: id, plan, prise });
        v.nom = l.length > 1 ? `${plan.id} ${i + 1}` : plan.id;
        return v;
      }),
    );
  return { vignettes };
}

/** Le rouleau d'une scène, texte compris, images côte à côte : ce que verra le lecteur sur un écran de cette largeur. */
async function rouleau({ largeur = 390, colonnes = 4, ...quoi }) {
  await document.fonts.load('20px "Young Serif"').catch(() => {});
  const { vignettes } = await debout(quoi);
  if (!vignettes.length) throw new Error('Rien à dérouler : vérifie la scène et les plans.');
  const r = derouler(vignettes, { largeur, colonnes: Math.min(colonnes, vignettes.length), nomme: true });
  for (const [i, v] of vignettes.entries()) v.fixe.src = await peindreDebout(v, largeur, r.places[i].h, false);
  await Promise.all(vignettes.map((v) => v.fixe.decode()));
  // Assez loin pour que tout soit peint et tout le texte écrit.
  r.places = r.places.map((q) => ({ ...q, haut: 0 }));
  r.maj(0, 1e5);
  return vignettes.map(
    (v, i) =>
      `${v.nom} : ${Math.round((r.places[i].h / largeur) * 100)} % de la largeur en hauteur, dont ${Math.round((r.places[i].h / largeur - 1 / v.prise.format) * 100)} pour le texte`,
  );
}

/** Une caméra qui regarde un point de tout près ; gros : demi-hauteur de ce qu'elle montre, en mètres. */
function loupe(de, vers, haut, gros, format, pres) {
  const c = new THREE.PerspectiveCamera(20, format, pres, 200);
  c.position.copy(de);
  c.up.copy(haut);
  c.lookAt(vers);
  c.fov = (2 * Math.atan(gros / de.distanceTo(vers)) * 180) / Math.PI;
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  return c;
}

/**
 * Gros plans des mains d'un plan, quatre vues par main : telle qu'on la voit dans la planche, au téléphone, puis de côté et de derrière.
 * toutes : aussi celles qui ne tiennent rien et n'ont pas de défaut. temps : instants contrôlés ; t : celui des images.
 */
async function mains({ scene: id, plan: nom, t = 0.5, temps = [0, 1.3, 2.9, 5.1], toutes = false, w = 400, h = 320, gros = 0.2 }) {
  const style = STYLES[STYLE];
  const plan = (await chargerScene(id)).plans.find((x) => x.id === nom);
  const monter = async (prise) => {
    const p = prise ? await tourner(plan, { scene: id, style, prise }) : new Plateau(style, { format: plan.format, scene: id });
    if (!prise) {
      await plan.tourner(p);
      p.camera.aspect = plan.format;
      for (let i = 0; i < 4; i++) p.maj(0, 0.3);
    }
    return p;
  };
  const suivre = (p, de, a) => {
    for (let x = de; x < a - 1e-6; x += 0.1) p.maj(x, 0.1);
    p.maj(a, 0.05);
    p.scene.updateMatrixWorld();
  };
  const p = await monter(null);
  // Le relevé d'abord, à tous les instants, puis les images à celui que l'on a demandé.
  const maux = new Map();
  const corps = new Set();
  const noter = (r, x) => {
    r.mains.forEach((m, i) => {
      if (!maux.has(i)) maux.set(i, new Map());
      for (const phrase of m.maux) {
        const cle = phrase.replace(/\d+/g, '#');
        if (!maux.get(i).has(cle)) maux.get(i).set(cle, `${phrase} — à ${String(x).replace('.', ',')} s`);
      }
    });
    for (const c of r.corps) corps.add(c);
  };
  let avant = 0;
  for (const x of [...new Set([...temps, t])].sort((a, b) => a - b)) {
    suivre(p, avant, x);
    avant = x;
    noter(controler(p), x);
  }
  suivre(p, t, t);
  const r = controler(p);
  const choix = r.mains.map((m, i) => ({ m, i })).filter(({ m, i }) => m.visible && (toutes ? m.taille > 0.015 : m.contact || maux.get(i).size));
  const lignes = [];
  const vues = [];
  const photo = (q, camera) => st.photographier({ scene: q.scene, camera, style, w, h, t });
  const etiquette = (c, textes, rouge = false) => {
    const g = c.getContext('2d');
    g.font = '15px sans-serif';
    textes.forEach((x, k) => {
      g.fillStyle = 'rgb(255 255 255 / 0.82)';
      g.fillRect(0, 20 * k, g.measureText(x).width + 12, 20);
      g.fillStyle = rouge && k ? '#b00000' : '#111';
      g.fillText(x, 6, 20 * k + 15);
    });
  };
  const copie = (image) => {
    const c = document.createElement('canvas');
    [c.width, c.height] = [w, h];
    c.getContext('2d').drawImage(image, 0, 0, w, h);
    return c;
  };
  for (const { m, i } of choix) {
    const cam = p.camera;
    const vers = m.lieu.clone().sub(cam.position).normalize();
    const lecteur = copie(photo(p, loupe(cam.position, m.lieu, cam.up, gros, w / h, cam.near)));
    // De côté : la caméra tourne vers le dehors du corps ; ce qui passe devant la main est coupé.
    const dehors = m.lieu.clone().sub(new THREE.Vector3().setFromMatrixPosition(m.a.os.get('spine_02').matrixWorld));
    dehors.addScaledVector(vers, -dehors.dot(vers));
    if (dehors.lengthSq() < 0.01) dehors.crossVectors(vers, cam.up);
    dehors.normalize();
    const autour = (large, devant, nom) => {
      const de = m.lieu.clone().addScaledVector(dehors, large).addScaledVector(vers, devant).addScaledVector(cam.up, 0.3);
      const c = copie(photo(p, loupe(de, m.lieu, cam.up, gros, w / h, 0.62)));
      etiquette(c, [nom]);
      return c;
    };
    // De derrière : ce que le lecteur ne voit pas, le pouce ou l'autre bord de la chose tenue.
    const cote = autour(1, -0.35, 'de côté');
    const derriere = autour(0.35, 1, 'de derrière');
    const phrases = [...maux.get(i).values()];
    const titre = `${nom} : ${m.qui}, main ${m.cote === 'l' ? 'gauche' : 'droite'}`;
    etiquette(lecteur, [titre, ...phrases], true);
    vues.push({ lecteur, cote, derriere, i });
    lignes.push(`${titre}${m.contact ? '' : ' (libre)'} : ${phrases.length ? phrases.join(' ; ') : 'rien à redire'}`);
  }
  p.liberer();
  if (vues.length) {
    const prise = (await prisesDe(id, [plan]))[nom];
    const q = await monter(prise);
    suivre(q, 0, t);
    const debout = controler(q);
    for (const v of vues) {
      const m = debout.mains[v.i];
      if (!m?.visible) continue;
      v.telephone = copie(photo(q, loupe(q.camera.position, m.lieu, q.camera.up, gros, w / h, q.camera.near)));
      etiquette(v.telephone, ['au téléphone']);
    }
    q.liberer();
  }
  return { lignes, corps: [...corps], images: vues.map((v) => [v.lecteur, v.telephone, v.cote, v.derriere]) };
}

/** Les gros plans de plusieurs plans, rangés en feuilles : une main par ligne. */
async function feuillesDeMains({ demandes, w = 400, h = 320, lignes: parFeuille = 5, ...o }) {
  const rangs = [];
  const dits = [];
  for (const d of demandes) {
    const r = await mains({ ...o, ...d, w, h });
    rangs.push(...r.images);
    dits.push(...r.lignes, ...r.corps.map((c) => `${d.plan} : ${c}`));
  }
  const feuilles = [];
  for (let k = 0; k < rangs.length; k += parFeuille) {
    const lot = rangs.slice(k, k + parFeuille);
    const c = document.createElement('canvas');
    [c.width, c.height] = [4 * w, lot.length * h];
    const g = c.getContext('2d');
    lot.forEach((l, i) => l.forEach((image, j) => image && g.drawImage(image, j * w, i * h)));
    feuilles.push(c.toDataURL('image/png'));
  }
  return { dits, feuilles };
}

window.banc = {
  affiches,
  mains: feuillesDeMains,
  rouleau,
  styles: Object.keys(STYLES),
  assets: [...ASSETS.keys()],
  scenes,
  /** Les scènes du récit, sans les planches d'essai. */
  duLivre: CHAPITRES.flatMap((c) => c.scenes),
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
        if (d.scene) surveiller(v.titre, v.scene, v.camera);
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
