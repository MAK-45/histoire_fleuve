/** Gestes de la base (Universal Animation Library) convertis en clips Three.js pour un squelette donné. */
import * as THREE from 'three';
import { MAINS, rotationPose, tableBase } from './poses.js';
import { DROITS, redresser } from './redresser.js';

const clips = new Map();

// Le héros de la base serre les poings, même au repos : ici les mains se détendent quand rien ne l'exige.
const MAINS_DETENDUES = new Set(['attente', 'marche', 'marcheDigne', 'assis', 'coupTorse', 'coupTete', 'seLever', 'sAsseoir']);
const estDoigt = (o) => /^(index|middle|ring|pinky|thumb)_/.test(o) && !/leaf/.test(o);

/** Un geste image par image : rotations locales des os, places de la racine et du bassin. */
function lireImages({ nImages, rotations, translations, os }, { debut, images }) {
  return Array.from({ length: images }, (_, k) => {
    const im = debut + k;
    const quats = new Map(
      os.map((o, i) => {
        const [x, y, z] = [0, 1, 2].map((c) => rotations[(i * 3 + c) * nImages + im]);
        return [o, new THREE.Quaternion(x, y, z, Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z)))];
      }),
    );
    const [racine, bassin] = [0, 1].map((q) => new THREE.Vector3().fromArray(translations, (im * 2 + q) * 3));
    return { quats, racine, bassin };
  });
}

/**
 * Clip d'un geste. Les rotations sont communes à tous ; seules les translations du bassin et de la racine
 * dépendent de la taille du personnage.
 */
export function clipGeste(gestes, nom, echelle, base) {
  const d = gestes.clips[nom];
  if (!d) throw new Error(`Geste inconnu : ${nom}. Choix : ${Object.keys(gestes.clips).join(', ')}`);
  const cle = `${nom}|${echelle.toFixed(3)}`;
  if (clips.has(cle)) return clips.get(cle);
  const { os } = gestes;
  const n = d.images;
  const temps = new Float32Array(n);
  for (let k = 0; k < n; k++) temps[k] = n > 1 ? (k / (n - 1)) * d.duree : 0;
  const pistes = [];
  const table = tableBase(base);
  const repos = MAINS_DETENDUES.has(nom) ? table : null;
  const images = lireImages(gestes, d);
  const droit = DROITS[nom];
  if (droit) redresser(table, images, droit, { boucle: d.boucle, modele: droit.comme && lireImages(gestes, gestes.clips[droit.comme]) });
  for (const o of os) {
    if (repos && estDoigt(o)) {
      const q = rotationPose(repos, o, MAINS.detendue[o] || []).toArray();
      pistes.push(new THREE.QuaternionKeyframeTrack(`${o}.quaternion`, [0, temps[n - 1] || 1], [...q, ...q]));
      continue;
    }
    const v = new Float32Array(n * 4);
    let precedent = null;
    images.forEach(({ quats }, k) => {
      const q = quats.get(o);
      // Même hémisphère que l'image précédente, sinon l'os ferait un tour complet.
      if (precedent && precedent.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      precedent = q;
      q.toArray(v, k * 4);
    });
    pistes.push(new THREE.QuaternionKeyframeTrack(`${o}.quaternion`, temps, v));
  }
  // Un geste qui avance est joué sur place : c'est la scène qui déplace le personnage, ou le décor, à `vitesse`.
  const axes = ['x', 'y', 'z'];
  const [depart, arrivee] = [images[0].racine, images[n - 1].racine];
  const chemin = [(arrivee.x - depart.x) * echelle, (arrivee.z - depart.z) * echelle];
  const surPlace = d.boucle || Math.hypot(...chemin) > 2;
  for (const [q, o] of ['root', 'pelvis'].entries()) {
    const v = new Float32Array(n * 3);
    images.forEach(({ racine, bassin }, k) =>
      axes.forEach((c, r) => {
        const recul = q === 0 && c !== 'y' && surPlace ? racine[c] - depart[c] : 0;
        v[k * 3 + r] = ((q ? bassin : racine)[c] - recul) * echelle;
      }),
    );
    pistes.push(new THREE.VectorKeyframeTrack(`${o}.position`, temps, v));
  }
  const clip = new THREE.AnimationClip(nom, d.duree || 1, pistes);
  clip.userData = { boucle: d.boucle, vitesse: surPlace ? chemin[1] / (d.duree || 1) : 0 };
  if (clips.size > 160) clips.delete(clips.keys().next().value);
  clips.set(cle, clip);
  return clip;
}

/** Gestes rangés par usage, avec un nom lisible pour l'éditeur. */
export const FAMILLES_GESTES = {
  'Au repos': { attente: 'Attente', discussion: 'Discuter debout', attenteTorche: 'Tenir une torche', accroupi: 'Accroupi', assis: 'Assis', assisDiscussion: 'Discuter assis' },
  'Se déplacer': {
    marche: 'Marcher',
    marcheDigne: 'Marche solennelle',
    footing: 'Trottiner',
    sprint: 'Courir',
    marcheAccroupie: 'Avancer accroupi',
    nage: 'Nager',
    surPlace: 'Surnager',
  },
  Agir: {
    interagir: 'Actionner',
    ramasserTable: 'Ramasser',
    reparerAGenoux: 'Réparer à genoux',
    pousser: 'Pousser',
    conduite: 'Conduire',
    danse: 'Danser',
    sAsseoir: 'S’asseoir',
    seLever: 'Se lever',
  },
  Bondir: { saut: 'Sauter', enLAir: 'En l’air', atterrissage: 'Atterrir', roulade: 'Roulade' },
  Affronter: {
    directGauche: 'Direct gauche',
    directDroit: 'Direct droit',
    coupTorse: 'Touché au torse',
    coupTete: 'Touché à la tête',
    gardeEpee: 'Garde à l’épée',
    coupEpee: 'Coup d’épée',
    chuteFinale: 'S’effondrer',
  },
};
