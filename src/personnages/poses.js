/**
 * Poses du livre : tout ce que les gestes de la base ne couvrent pas (se tenir simplement debout, dormir, lire…).
 *
 * Une pose donne, par os, [x, y, z, t] en degrés, dans les axes du personnage debout bras écartés :
 *   x : bascule d'avant en arrière   (cuisse −30 = genou levé, dos +20 = penché en avant, bras −40 = bras devant)
 *   y : pivot sur la verticale       (avant-bras gauche −90 = coude plié)
 *   z : bascule latérale             (bras gauche −75 = le long du corps)
 *   t : torsion de l'os sur lui-même, appliquée en premier
 * Les valeurs s'écrivent pour le côté gauche ; `sym` les recopie en miroir à droite.
 */
import * as THREE from 'three';

const deg = Math.PI / 180;
const miroir = ([x = 0, y = 0, z = 0, t = 0], bras) => [x, -y, -z, bras ? t : -t];
const estBras = (n) => /clavicle|arm_|hand|index|middle|ring|pinky|thumb/.test(n);

/** Recopie à droite tout ce qui est défini à gauche. */
function sym(pose) {
  const r = { ...pose };
  for (const [n, v] of Object.entries(pose)) if (n.endsWith('_l')) r[`${n.slice(0, -2)}_r`] ??= miroir(v, estBras(n));
  return r;
}

const doigts = (index, majeur, annulaire, auriculaire, pouce = [0, 8, -6]) => {
  const r = { thumb_01_l: pouce, thumb_02_l: [0, 10, 0], thumb_03_l: [0, 8, 0] };
  for (const [n, a] of Object.entries({ index, middle: majeur, ring: annulaire, pinky: auriculaire })) {
    r[`${n}_01_l`] = [0, 0, -a];
    r[`${n}_02_l`] = [0, 0, -a * 1.25];
    r[`${n}_03_l`] = [0, 0, -a * 0.7];
  }
  return r;
};
/** Main au repos, main ouverte, poing, prise d'un manche, main arrondie autour d'une tasse. */
export const MAINS = {
  detendue: sym(doigts(12, 17, 22, 27)),
  ouverte: sym(doigts(2, 2, 3, 5, [0, -10, 0])),
  poing: sym(doigts(62, 66, 68, 70, [0, 35, -20])),
  prise: sym(doigts(48, 52, 55, 58, [0, 26, -14])),
  tasse: sym(doigts(20, 22, 25, 29, [-10, -20, 25])),
  pointe: {
    ...sym(doigts(62, 66, 68, 70, [0, 35, -20])),
    index_01_r: [0, 0, 4],
    index_02_r: [0, 0, 6],
    index_03_r: [0, 0, 4],
    index_01_l: [0, 0, -4],
    index_02_l: [0, 0, -6],
    index_03_l: [0, 0, -4],
  },
};

const JAMBES_DEBOUT = {
  thigh_l: [-2, 7, 4],
  calf_l: [5],
  foot_l: [-3, 0, -4],
  thigh_r: [-1, -11, -3],
  calf_r: [3],
  foot_r: [-2, 0, 3],
};
const DOS_DROIT = { spine_01: [1], spine_02: [1], spine_03: [-1], neck_01: [4], Head: [-4] };
const BRAS_BAS = sym({ clavicle_l: [0, 0, -4], upperarm_l: [-3, 0, -72], lowerarm_l: [0, -17, 0], hand_l: [0, 0, -4] });

export const POSES = {
  debout: { titre: 'Debout, détendu', ...JAMBES_DEBOUT, ...DOS_DROIT, ...BRAS_BAS },
  mainsHanches: {
    titre: 'Mains sur les hanches',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    ...sym({ clavicle_l: [0, 0, 2], upperarm_l: [14, 0, -46, 34], lowerarm_l: [0, -98, 0] }),
    mains: 'ouverte',
    vise: {
      l: { sur: 'hancheG', axes: 'pelvis', ecart: [0.012, 0.02, 0], doigts: [-0.35, -0.35, 0.85], paume: [-0.9, -0.1, -0.4], coude: [1, 0, -0.35] },
      r: { sur: 'hancheD', axes: 'pelvis', ecart: [-0.012, 0.02, 0], doigts: [0.35, -0.35, 0.85], paume: [0.9, -0.1, -0.4], coude: [-1, 0, -0.35] },
    },
  },
  brasCroises: {
    titre: 'Bras croisés',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    ...sym({ clavicle_l: [0, -8, -2], upperarm_l: [-34, 0, -66], lowerarm_l: [0, -100, 0] }),
    vise: {
      l: { sur: 'brasD', ecart: [0.03, -0.075, 0.035], doigts: [-0.96, 0.22, -0.1], paume: [-0.1, -0.1, -1], coude: [0.75, -0.9, 0.35] },
      r: { sur: 'brasG', ecart: [0.012, -0.02, 0.005], doigts: [0.8, 0.45, -0.4], paume: [-0.4, 0, -0.9], coude: [-0.75, -0.9, 0.55] },
    },
  },
  mainsDos: {
    titre: 'Mains dans le dos',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    ...sym({ clavicle_l: [0, 6, -4], upperarm_l: [24, 0, -66, -58], lowerarm_l: [0, -58, 0] }),
    vise: {
      l: { sur: 'reins', axes: 'pelvis', ecart: [-0.02, -0.03, -0.012], doigts: [-0.9, -0.4, 0], paume: [0, 0.1, 1], coude: [0.9, -0.1, -0.6] },
      r: { sur: 'reins', axes: 'pelvis', ecart: [0.02, -0.045, -0.045], doigts: [0.9, -0.4, 0], paume: [0, 0.1, 1], coude: [-0.9, -0.1, -0.6] },
    },
  },
  pensif: {
    titre: 'Pensif, main au menton',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    Head: [6, 0, 4],
    ...sym({ upperarm_l: [-40, 0, -68], lowerarm_l: [0, -100, 0] }),
    vise: {
      l: { sur: 'coudeD', ecart: [0.03, -0.03, 0.02], doigts: [-0.95, 0.05, -0.1], paume: [0, 0.9, -0.35], coude: [0.7, -1, 0.1] },
      r: { sur: 'menton', axes: 'Head', ecart: [0, -0.03, 0.012], bout: 1.25, epaisseur: 0.02, doigts: [0.45, 0.75, -0.15], paume: [0.1, 0.35, -1], coude: [-0.35, -1, 0.35] },
    },
  },
  telephone: {
    titre: 'Au téléphone',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    ...BRAS_BAS,
    Head: [2, 0, -5],
    upperarm_r: [-38, 0, 58, 10],
    lowerarm_r: [0, 142, 0],
    mainDroite: 'prise',
    vise: { r: { sur: 'oreilleD', axes: 'Head', ecart: [-0.028, -0.03, 0.02], doigts: [0.1, 0.92, -0.25], paume: [1, -0.05, 0.1], coude: [-0.55, -1, 0.25] } },
  },
  boire: {
    titre: 'Boire une gorgée',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    ...BRAS_BAS,
    Head: [-7],
    upperarm_r: [-52, 0, 58, 20],
    lowerarm_r: [0, 118, 0],
    mainDroite: 'prise',
    vise: { r: { sur: 'bouche', axes: 'Head', ecart: [-0.052, -0.045, 0.055], doigts: [0.35, 0.1, 0.9], paume: [1, 0, -0.2], coude: [-0.8, -0.9, 0.2] } },
  },
  pointer: {
    titre: 'Montrer du doigt',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    ...BRAS_BAS,
    upperarm_r: [0, 78, 6],
    lowerarm_r: [0, 8, 0],
    hand_r: [0, 0, 0],
    mainDroite: 'pointe',
  },
  lire: {
    titre: 'Lire, debout',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    neck_01: [14],
    Head: [12],
    ...sym({ upperarm_l: [-22, 0, -66, 6], lowerarm_l: [0, -92, 0, 58], hand_l: [0, 0, 8] }),
    mains: 'prise',
  },
  porter: {
    titre: 'Porter une charge',
    ...JAMBES_DEBOUT,
    spine_01: [-4],
    spine_02: [-3],
    spine_03: [-1],
    neck_01: [6],
    Head: [-2],
    ...sym({ upperarm_l: [-14, 0, -66, 4], lowerarm_l: [0, -84, 0, 78], hand_l: [0, 0, 0] }),
    mains: 'ouverte',
  },
  assisChaise: {
    titre: 'Assis, mains sur les cuisses',
    bassin: [0, 0.5, 0],
    pelvis: [-6],
    spine_01: [4],
    spine_02: [2],
    spine_03: [2],
    neck_01: [4],
    Head: [-6],
    ...sym({ thigh_l: [-80, 7, 2], calf_l: [82, 0, 0], foot_l: [2, 0, 0], upperarm_l: [-26, 0, -66], lowerarm_l: [0, -58, 0] }),
    mains: 'ouverte',
    vise: {
      l: { sur: 'cuisseG', axes: 'root', ecart: [-0.01, 0.018, 0.02], doigts: [-0.3, -0.1, 0.95], paume: [0, -1, -0.05], coude: [0.9, -0.3, -0.5] },
      r: { sur: 'cuisseD', axes: 'root', ecart: [0.01, 0.018, 0.02], doigts: [0.3, -0.1, 0.95], paume: [0, -1, -0.05], coude: [-0.9, -0.3, -0.5] },
    },
  },
  attable: {
    titre: 'Attablé, mains arrondies',
    bassin: [0, 0.5, 0],
    pelvis: [-2],
    spine_01: [7],
    spine_02: [6],
    spine_03: [4],
    neck_01: [2],
    Head: [-8],
    ...sym({ thigh_l: [-82, 8, 2], calf_l: [84, 0, 0], foot_l: [2, 0, 0], clavicle_l: [0, -6, 0], upperarm_l: [-46, 0, -64], lowerarm_l: [0, -66, 0] }),
    mains: 'tasse',
  },
  assisSol: {
    titre: 'Assis par terre, en tailleur',
    bassin: [0, 0.12, 0],
    pelvis: [-8],
    spine_01: [12],
    spine_02: [10],
    spine_03: [6],
    neck_01: [2],
    Head: [-10],
    ...sym({ thigh_l: [-80, 52, 0], calf_l: [122, 0, 0], foot_l: [16, 0, -30], upperarm_l: [-26, 0, -62], lowerarm_l: [0, -52, 0] }),
    vise: {
      l: { sur: 'genouG', axes: 'root', ecart: [-0.02, 0.02, -0.03], doigts: [0.35, -0.35, 0.8], paume: [0, -1, -0.1], coude: [1, 0, -0.4] },
      r: { sur: 'genouD', axes: 'root', ecart: [0.02, 0.02, -0.03], doigts: [-0.35, -0.35, 0.8], paume: [0, -1, -0.1], coude: [-1, 0, -0.4] },
    },
  },
  genouxContreSoi: {
    titre: 'Assis, genoux contre soi',
    bassin: [0, 0.12, 0],
    pelvis: [-14],
    spine_01: [16],
    spine_02: [12],
    spine_03: [8],
    neck_01: [8],
    Head: [0],
    ...sym({ thigh_l: [-104, 4, 2], calf_l: [106, 0, 0], foot_l: [4], clavicle_l: [0, -10, 0], upperarm_l: [-58, 0, -62, 10], lowerarm_l: [0, -52, 0] }),
    vise: {
      l: { sur: 'genouD', axes: 'root', ecart: [0.02, -0.1, 0.05], doigts: [-0.95, -0.1, 0.1], paume: [0, 0, -1], coude: [1, -0.3, 0.2] },
      r: { sur: 'genouG', axes: 'root', ecart: [-0.02, -0.075, 0.085], doigts: [0.95, -0.1, 0.1], paume: [0, 0, -1], coude: [-1, -0.3, 0.2] },
    },
  },
  aGenoux: {
    titre: 'À genoux',
    bassin: [0, 0.5, 0],
    ...DOS_DROIT,
    ...sym({ thigh_l: [-6, 0, 5], calf_l: [98, 0, 0], foot_l: [44], ball_l: [-10], upperarm_l: [-10, 0, -70], lowerarm_l: [0, -34, 0], hand_l: [0, 0, -6] }),
  },
  allonge: {
    titre: 'Allongé sur le dos',
    bassin: [0, 0.12, 0],
    pelvis: [-90],
    neck_01: [6],
    Head: [2],
    ...sym({ thigh_l: [-3, 10, 5], calf_l: [5], foot_l: [24], upperarm_l: [2, 0, -62], lowerarm_l: [0, -24, 0], hand_l: [0, 0, -4] }),
  },
  dormirCote: {
    titre: 'Endormi sur le côté',
    bassin: [0, 0.2, 0],
    pelvis: [-90, 0, 0, 90],
    spine_01: [8],
    spine_02: [8],
    spine_03: [6],
    neck_01: [8, 0, 8],
    Head: [6, 0, 8],
    thigh_l: [-58, 0, -4],
    calf_l: [72],
    foot_l: [18],
    thigh_r: [-38, 0, 2],
    calf_r: [56],
    foot_r: [18],
    upperarm_l: [-62, 0, -40],
    lowerarm_l: [0, -70, 0],
    upperarm_r: [-70, 0, 46],
    lowerarm_r: [0, 118, 0],
    vise: {
      l: { sur: 'sternum', ecart: [-0.1, -0.02, 0.17], doigts: [-0.75, 0.3, 0.3], paume: [-0.75, 0, -0.5], coude: [0.3, -0.8, 0.6] },
      r: { sur: 'joueD', axes: 'Head', ecart: [-0.02, -0.02, 0], doigts: [0.1, 0.95, -0.15], paume: [1, 0, 0], coude: [-0.2, -0.8, 1] },
    },
    expression: 'sommeil',
  },
  assisCanoe: {
    titre: 'Pagayer',
    pelvis: [-4],
    spine_01: [8],
    spine_02: [6],
    spine_03: [4],
    neck_01: [0],
    Head: [-10],
    ...sym({ thigh_l: [-66, 10, 0], calf_l: [104, 0, 0], foot_l: [30], ball_l: [0], upperarm_l: [-40, 0, -50], lowerarm_l: [0, -40, 0], hand_l: [0, 0, 0] }),
    bassin: [0, 0.42, 0],
    mains: 'prise',
  },
};

const clips = new Map();
const e = new THREE.Euler();
const AXE = { bras: new THREE.Vector3(1, 0, 0), corps: new THREE.Vector3(0, 1, 0) };

/** Rotation locale d'un os de la base pour des angles donnés. */
export function rotationPose(base, nom, [x = 0, y = 0, z = 0, t = 0]) {
  const b = base.get(nom);
  const d = new THREE.Quaternion().setFromEuler(e.set(x * deg, y * deg, z * deg, 'XYZ'));
  if (t) d.multiply(new THREE.Quaternion().setFromAxisAngle(estBras(nom) ? AXE.bras : AXE.corps, t * deg));
  const parent = b.parent ? base.get(b.parent).q.clone().invert() : new THREE.Quaternion();
  return parent.multiply(d).multiply(b.q);
}

/** Orientations de repos de la base, par nom d'os. */
export function tableBase(os) {
  return new Map(os.map((o) => [o.nom, { parent: o.parent, p: new THREE.Vector3().fromArray(o.p), q: new THREE.Quaternion().fromArray(o.q) }]));
}

function mainsDe(pose) {
  const r = {};
  for (const [cote, cle] of [
    ['l', 'mainGauche'],
    ['r', 'mainDroite'],
  ]) {
    const m = MAINS[pose[cle] || pose.mains || 'detendue'];
    for (const [n, v] of Object.entries(m)) if (n.endsWith(`_${cote}`)) r[n] = v;
  }
  return r;
}

/** Clip Three.js d'une pose, compatible avec les gestes de la base (on peut passer de l'un à l'autre en fondu). */
export function clipPose(os, nom, echelle) {
  const cle = `${nom}|${echelle.toFixed(3)}`;
  if (clips.has(cle)) return clips.get(cle);
  const pose = POSES[nom];
  const base = tableBase(os);
  const angles = { ...mainsDe(pose), ...pose };
  const pistes = [];
  for (const o of os) {
    const q = rotationPose(base, o.nom, Array.isArray(angles[o.nom]) ? angles[o.nom] : []);
    pistes.push(new THREE.QuaternionKeyframeTrack(`${o.nom}.quaternion`, [0, 1], [...q.toArray(), ...q.toArray()]));
  }
  // Le bassin est un enfant de la racine, dont le repère est tourné : on convertit sa position.
  const racine = base.get('root');
  const p = new THREE.Vector3(...(pose.bassin || [0, 0.949, 0])).multiplyScalar(echelle).applyQuaternion(racine.q.clone().invert());
  pistes.push(new THREE.VectorKeyframeTrack('pelvis.position', [0, 1], [...p.toArray(), ...p.toArray()]));
  pistes.push(new THREE.VectorKeyframeTrack('root.position', [0, 1], [0, 0, 0, 0, 0, 0]));
  const clip = new THREE.AnimationClip(nom, 1, pistes);
  clip.userData = { boucle: true, pose: true };
  clips.set(cle, clip);
  return clip;
}
