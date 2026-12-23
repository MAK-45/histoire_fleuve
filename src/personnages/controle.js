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

/** De combien un bras entre dans un corps. Les points : [os de départ, os d'arrivée, part du chemin, rayon, nom]. */
const SONDES = [
  ['lowerarm', 'hand', 0, 0.03, 'le coude'],
  ['lowerarm', 'hand', 0.5, 0.028, 'l’avant-bras'],
  ['lowerarm', 'hand', 1, 0.018, 'le poignet'],
  ['hand', 'middle_01', 1, 0.006, 'la main'],
  ['hand', 'middle_03', 1, 0, 'les doigts'],
];
function traversees(a, c, corps) {
  let pire = null;
  for (const [de, vers, part, rayon, nom] of SONDES) {
    const p = lieu(a, `${de}_${c}`).lerp(lieu(a, `${vers}_${c}`), part);
    for (const [b, e] of corps) {
      const d = e.profondeur(p.x, p.y, p.z, rayon * a.sq.echelle);
      if (d > (pire?.d ?? 0)) pire = { d, nom, b };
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
  const noms = acteurs.map((a) => a.objet.name);
  const nomDe = (a) => (noms.filter((n) => n === a.objet.name).length > 1 ? `${a.objet.name} ${acteurs.indexOf(a) + 1}` : a.objet.name);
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
      const maux = m.maux.map((x) => `${x.ou} ${x.quoi} : ${x.valeur}° (possible : ${x.max}°)`);
      const contact = contactDe(a, c);
      const etat = contact && a.etats.get(contact)?.[c];
      if (etat?.bras.manque > 0.012) maux.unshift(`la main ${COTES[c]} n’arrive pas jusqu’à ce qu’elle tient : il manque ${cm(etat.bras.manque)}`);
      const t = traversees(a, c, volumes);
      if (t?.d > 0.028) maux.push(`${t.nom} ${c === 'l' ? 'gauche' : 'droit'} entre de ${cm(t.d)} dans ${t.b === a ? 'son propre corps' : `le corps de ${nomDe(t.b)}`}`);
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
