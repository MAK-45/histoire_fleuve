/**
 * Contrôle des corps d'un plan : ce qu'un bras, une main ou un corps fait d'impossible, dit en français.
 * Sert à `npm run mains`, qui en montre des gros plans, et au test qui surveille toutes les scènes.
 */
import * as THREE from 'three';
import { lireBras } from './anatomie.js';
import { POSES } from './poses.js';
import { Encombrement, lireTronc } from './volumes.js';

const V = (...a) => new THREE.Vector3(...a);
const lieu = (a, nom) => V().setFromMatrixPosition(a.os.get(nom).matrixWorld);
const cm = (x) => `${Math.round(x * 100)} cm`;
const COTES = { l: 'gauche', r: 'droite' };

/** Ce qu'une main est censée tenir ou toucher en ce moment : demandé par la scène, ou par la pose. */
export function contactDe(a, c) {
  if (a.prises[c]) return a.prises[c];
  const g = a.geste;
  return (!a.parts && g && POSES[g.nom]?.vise?.[c]) || null;
}

/** De combien un bras entre dans un corps. Les points : [os de départ, os d'arrivée, part du chemin, rayon, ce qui entre à gauche, à droite]. */
const SONDES = [
  ['lowerarm', 'hand', 0, 0.03, 'le coude gauche entre', 'le coude droit entre'],
  ['lowerarm', 'hand', 0.5, 0.028, 'l’avant-bras gauche entre', 'l’avant-bras droit entre'],
  ['lowerarm', 'hand', 1, 0.018, 'le poignet gauche entre', 'le poignet droit entre'],
  ['hand', 'middle_01', 1, 0.006, 'la main gauche entre', 'la main droite entre'],
  ['hand', 'middle_03', 1, 0, 'les doigts de la main gauche entrent', 'les doigts de la main droite entrent'],
];
/** Les gestes filmés plient un peu plus le poignet que nos limites : sur une main libre, cela ne se voit pas. */
const LIBRE = 1.35;
function traversees(a, c, corps) {
  let pire = null;
  for (const [de, vers, part, rayon, ...noms] of SONDES) {
    const p = lieu(a, `${de}_${c}`).lerp(lieu(a, `${vers}_${c}`), part);
    for (const [b, e] of corps) {
      const d = e.profondeur(p.x, p.y, p.z, rayon * a.sq.echelle);
      if (d > (pire?.d ?? 0)) pire = { d, nom: noms[c === 'l' ? 0 : 1], b };
    }
  }
  return pire;
}

/** Points d'un corps qui n'ont rien à faire dans un autre : [os, rayon]. */
const NOYAUX = [
  ['Head', 0.06],
  ['neck_01', 0.045],
  ['spine_03', 0.09],
  ['spine_02', 0.08],
  ['pelvis', 0.09],
  ['calf_l', 0.045],
  ['calf_r', 0.045],
  ['foot_l', 0.03],
  ['foot_r', 0.03],
];

/**
 * Lit un plateau tel qu'il est en ce moment. Renvoie { mains, corps } :
 * mains : { a, qui, cote, contact, lieu, visible, taille (part de la hauteur de l'image), maux: [phrase] } pour chaque main de chaque acteur ;
 * corps : [phrase] pour chaque paire d'acteurs qui se traversent.
 */
export function controler(plateau) {
  const { camera, acteurs } = plateau;
  const vue = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const noms = acteurs.map((a) => a.qui ?? 'un figurant');
  const nomDe = (a) => {
    const i = acteurs.indexOf(a);
    const rang = noms.slice(0, i + 1).filter((n) => n === noms[i]).length;
    return noms.filter((n) => n === noms[i]).length > 1 ? `${noms[i]} (${rang})` : noms[i];
  };
  const volumes = acteurs.map((a) => {
    a.tronc ??= lireTronc(a);
    const e = new Encombrement([a]);
    e.placer(new THREE.Matrix4());
    return [a, e];
  });
  const mains = [];
  for (const a of acteurs)
    for (const c of ['l', 'r']) {
      const m = lireBras(a, c);
      const contact = contactDe(a, c);
      const maux = m.maux.filter((x) => contact || !x.ou.startsWith('poignet') || m.tension > LIBRE).map((x) => `${x.ou} ${x.quoi} : ${x.valeur}° (possible : ${x.max}°)`);
      const etat = contact && a.etats.get(contact)?.[c];
      // En l'air, quelques centimètres de moins ne se voient pas.
      if (etat?.bras.manque > (contact?.libre === 'air' ? 0.08 : 0.012))
        maux.unshift(`la main ${COTES[c]} n’arrive pas jusqu’à ce qu’elle tient : il manque ${cm(etat.bras.manque)}`);
      const t = traversees(a, c, volumes);
      if (t?.d > 0.028) maux.push(`${t.nom} de ${cm(t.d)} dans ${t.b === a ? 'son propre corps' : `le corps de ${nomDe(t.b)}`}`);
      const place = lieu(a, `middle_01_${c}`);
      const e = place.clone().applyMatrix4(vue);
      const d = place.distanceTo(camera.position);
      mains.push({
        a,
        qui: nomDe(a),
        cote: c,
        contact,
        lieu: place,
        visible: Math.abs(e.x) < 1.05 && Math.abs(e.y) < 1.05 && Math.abs(e.z) < 1,
        taille: 0.18 / (2 * d * Math.tan((camera.fov * Math.PI) / 360)),
        maux,
        mesure: m,
        manque: etat?.bras.manque ?? 0,
        fatigue: etat?.bras.cout ?? 0,
      });
    }
  const corps = [];
  for (const [i, [a]] of volumes.entries())
    for (const [j, [b, e]] of volumes.entries()) {
      if (i === j) continue;
      let pire = 0;
      for (const [nom, r] of NOYAUX) {
        const p = lieu(a, nom);
        pire = Math.max(pire, e.profondeur(p.x, p.y, p.z, r * a.sq.echelle));
      }
      if (pire > 0.06) corps.push(`le corps de ${nomDe(a)} entre de ${cm(pire)} dans celui de ${nomDe(b)}`);
    }
  return { mains, corps };
}

/** Au-delà, un bras se voit forcé, même si chacune de ses articulations tient dans ses limites. */
export const FORCE = 6;
const HAUT = V(0, 1, 0);
const TOUR = Math.PI / 12;
/** Ce que l'on essaie de changer à la place de quelqu'un : [vers sa gauche, en hauteur, en avant, tour], d'abord à grands pas. */
const PAS = [0, 1, 2, 3].flatMap((k) => [1, -1].map((s) => [0, 1, 2, 3].map((j) => (j === k ? s * (k === 3 ? TOUR : 0.08) : 0))));

/** Un souhait de la scène qui coûte plus qu'il ne rapporte : la même prise sans lui. Renvoie [ce qu'il faut ôter, effort sans lui]. */
export function alleger(plateau, a, c, t = 0) {
  const cible = a.prises[c];
  if (!cible) return null;
  const peser = (essai) => {
    a.prises[c] = essai;
    a.maj(t, 0);
    a.objet.updateWorldMatrix(true, true);
    const m = controler(plateau).mains.find((x) => x.a === a && x.cote === c);
    return m.fatigue + 8 * m.maux.length;
  };
  const avant = peser({ ...cible });
  const essais = [['doigts'], ['paume'], ['coude'], ['doigts', 'coude'], ['doigts', 'paume']].filter((l) => l.every((k) => cible[k]));
  const [mieux] = essais.map((l) => [l.join(' et '), peser({ ...cible, ...Object.fromEntries(l.map((k) => [k, undefined])) })]).sort((x, y) => x[1] - y[1]);
  peser(cible);
  return mieux && mieux[1] < 0.6 * avant ? mieux : null;
}

/** Une place qui convient mieux à quelqu'un dont une main est mal : on tâtonne autour de la sienne, vers le moindre effort. */
export function conseiller(plateau, a, t = 0) {
  const { objet } = a;
  const depart = objet.position.clone();
  const tour = objet.rotation.y;
  // Au-delà, ce ne serait plus la même scène.
  const trop = ([x, y, z, r]) => Math.hypot(x, z) > 0.3 || Math.abs(y) > 0.17 || Math.abs(r) > 4.1 * TOUR;
  const peser = ([x, y, z, r]) => {
    objet.position
      .copy(V(x, 0, z).applyAxisAngle(HAUT, tour))
      .add(depart)
      .add({ x: 0, y, z: 0 });
    objet.rotation.y = tour + r;
    // Ceux qui le touchent bougent avec lui : tout le monde se replace.
    for (const b of plateau.acteurs) {
      b.etats = new WeakMap();
      b.objet.updateWorldMatrix(true, true);
      b.maj(t, 0);
      b.objet.updateWorldMatrix(true, true);
    }
    const { mains, corps } = controler(plateau);
    const effort = mains.reduce((s, m) => s + (m.contact ? Math.min(60, m.fatigue) + 8 * m.maux.length : 0), 0) + 20 * corps.length;
    return { effort, total: effort + 12 * Math.hypot(x, y, z) + Math.abs(r / TOUR) };
  };
  let place = [0, 0, 0, 0];
  let ici = peser(place);
  const avant = ici.effort;
  for (const pas of [1, 0.5])
    for (let essai = 0; essai < 6 && ici.effort > 1; essai++) {
      let mieux = null;
      for (const d of PAS) {
        const la = place.map((x, i) => x + d[i] * pas);
        if (trop(la)) continue;
        const poids = peser(la);
        if (poids.total < (mieux?.poids.total ?? ici.total) - 0.05) mieux = { la, poids };
      }
      if (!mieux) break;
      place = mieux.la;
      ici = mieux.poids;
    }
  peser([0, 0, 0, 0]);
  const [x, y, z, r] = place;
  const dits = [
    Math.abs(z) > 0.005 && `${z > 0 ? 'avancer' : 'reculer'} de ${cm(Math.abs(z))}`,
    Math.abs(x) > 0.005 && `aller de ${cm(Math.abs(x))} vers sa ${x > 0 ? 'gauche' : 'droite'}`,
    Math.abs(r) > 0.01 && `tourner de ${Math.round(Math.abs(r) * (180 / Math.PI))}° vers sa ${r > 0 ? 'gauche' : 'droite'}`,
    Math.abs(y) > 0.005 && `${y > 0 ? 'descendre' : 'monter'} de ${cm(Math.abs(y))} ce que tient la main`,
  ].filter(Boolean);
  const arrivee = V(x, 0, z).applyAxisAngle(HAUT, tour).add(depart);
  return { avant, apres: ici.effort, dits, pos: [arrivee.x, arrivee.z], rot: tour + r };
}
