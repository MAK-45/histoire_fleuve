/** Gestes de la base (Universal Animation Library) convertis en clips Three.js pour un squelette donné. */
import * as THREE from 'three';
import { MAINS, rotationPose, tableBase } from './poses.js';

const clips = new Map();

// Le héros de la base serre les poings, même au repos : ici les mains se détendent quand rien ne l'exige.
const MAINS_DETENDUES = new Set(['attente', 'marche', 'marcheDigne', 'assis', 'coupTorse', 'coupTete', 'seLever', 'sAsseoir']);
const estDoigt = (o) => /^(index|middle|ring|pinky|thumb)_/.test(o) && !/leaf/.test(o);

/**
 * Clip d'un geste. Les rotations sont communes à tous ; seules les translations du bassin et de la racine
 * dépendent de la taille du personnage.
 */
export function clipGeste(gestes, nom, echelle, base) {
  const d = gestes.clips[nom];
  if (!d) throw new Error(`Geste inconnu : ${nom}. Choix : ${Object.keys(gestes.clips).join(', ')}`);
  const cle = `${nom}|${echelle.toFixed(3)}`;
  if (clips.has(cle)) return clips.get(cle);
  const { nImages, rotations, translations, os } = gestes;
  const n = d.images;
  const temps = new Float32Array(n);
  for (let k = 0; k < n; k++) temps[k] = n > 1 ? (k / (n - 1)) * d.duree : 0;
  const pistes = [];
  const repos = MAINS_DETENDUES.has(nom) ? tableBase(base) : null;
  os.forEach((o, i) => {
    if (repos && estDoigt(o)) {
      const q = rotationPose(repos, o, MAINS.detendue[o] || []).toArray();
      pistes.push(new THREE.QuaternionKeyframeTrack(`${o}.quaternion`, [0, temps[n - 1] || 1], [...q, ...q]));
      return;
    }
    const v = new Float32Array(n * 4);
    let precedent = null;
    for (let k = 0; k < n; k++) {
      const im = d.debut + k;
      const x = rotations[(i * 3 + 0) * nImages + im];
      const y = rotations[(i * 3 + 1) * nImages + im];
      const z = rotations[(i * 3 + 2) * nImages + im];
      const w = Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z));
      // Même hémisphère que l'image précédente, sinon l'os ferait un tour complet.
      const s = precedent && precedent[0] * x + precedent[1] * y + precedent[2] * z + precedent[3] * w < 0 ? -1 : 1;
      precedent = [x * s, y * s, z * s, w * s];
      v.set(precedent, k * 4);
    }
    pistes.push(new THREE.QuaternionKeyframeTrack(`${o}.quaternion`, temps, v));
  });
  // Un geste qui avance est joué sur place : c'est la scène qui déplace le personnage, ou le décor, à `vitesse`.
  const lire = (k, q, c) => translations[((d.debut + k) * 2 + q) * 3 + c] * echelle;
  const chemin = [0, 2].map((c) => lire(n - 1, 0, c) - lire(0, 0, c));
  const surPlace = d.boucle || Math.hypot(...chemin) > 2;
  for (const [q, o] of ['root', 'pelvis'].entries()) {
    const v = new Float32Array(n * 3);
    for (let k = 0; k < n; k++)
      for (let c = 0; c < 3; c++) {
        const recul = q === 0 && c !== 1 && surPlace ? lire(k, 0, c) - lire(0, 0, c) : 0;
        v[k * 3 + c] = lire(k, q, c) - recul;
      }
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
