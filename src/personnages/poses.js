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
import { membre, plat, toucher } from './prises.js';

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
/** Main au repos, main ouverte, main grande ouverte (le pouce à plat sur le côté : on compte les doigts), poing, prise d'un manche, main arrondie autour d'une tasse. */
export const MAINS = {
  detendue: sym(doigts(12, 17, 22, 27)),
  ouverte: sym(doigts(2, 2, 3, 5, [0, -10, 0])),
  ecartee: sym({ ...doigts(2, 1, 2, 3, [-20, -40, 0]), index_01_l: [0, -9, -2], ring_01_l: [0, 7, -2], pinky_01_l: [0, 16, -3] }),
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
      // La main gauche se glisse sous le bras droit ; la droite, par-dessus, tient le bras gauche.
      l: { sur: 'poitrineD', ecart: [-0.05, -0.09, 0.0], doigts: [-0.9, 0.15, -0.35], paume: [0.2, 0, -1], coude: [0.7, -1, 0.1], main: 'detendue' },
      r: membre({ de: 'upperarm_l', vers: 'lowerarm_l', part: 0.76, coude: [-0.7, -1, 0.6] }),
    },
  },
  mainsDos: {
    titre: 'Mains dans le dos',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    ...sym({ clavicle_l: [0, 6, -4], upperarm_l: [24, 0, -66, -58], lowerarm_l: [0, -58, 0] }),
    vise: {
      // Le dos de la main gauche contre les reins ; la droite la tient par le poignet.
      l: { sur: 'reins', doigts: [-0.95, -0.3, 0], paume: [0, 0, -1], epaisseur: -0.016, main: 'detendue', coude: [1, -0.2, -0.6] },
      r: membre({ de: 'lowerarm_l', vers: 'hand_l', part: 0.94, coude: [-1, -0.2, -0.6] }),
    },
  },
  pensif: {
    titre: 'Pensif, main au menton',
    ...JAMBES_DEBOUT,
    ...DOS_DROIT,
    Head: [6, 0, 4],
    ...sym({ upperarm_l: [-40, 0, -68], lowerarm_l: [0, -100, 0] }),
    vise: {
      // Un bras en travers des côtes, le coude de l'autre posé sur sa main ; le menton repose au creux de la main droite, détendue.
      l: { sur: 'poitrineD', ecart: [-0.06, -0.035, 0.004], doigts: [-0.9, 0.15, -0.35], paume: [0.2, 0, -1], coude: [0.7, -1, 0.1], main: 'detendue' },
      r: { sur: 'menton', axes: 'Head', ecart: [0, -0.03, 0.045], main: 'detendue', jointures: true, doigts: [0.35, 0.9, -0.2], paume: [0, 0.2, -1], coude: [0.4, -1, 0.5] },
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
    // L'avant-bras tourne, le pouce vers le haut.
    lowerarm_r: [0, 8, 0, -50],
    hand_r: [0, 0, 0, -75],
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
      l: toucher({ sur: 'cuisseG', axes: 'root', doigts: [-0.3, -0.1, 0.95], coude: [0.9, -0.3, -0.5] }),
      r: toucher({ sur: 'cuisseD', axes: 'root', doigts: [0.3, -0.1, 0.95], coude: [-0.9, -0.3, -0.5] }),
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
  accoude: {
    titre: 'Attablé, penché en avant, à s’accouder',
    bassin: [0, 0.5, 0],
    pelvis: [6],
    spine_01: [18],
    spine_02: [14],
    spine_03: [6],
    neck_01: [-6],
    Head: [-16],
    ...sym({ thigh_l: [-88, 8, 2], calf_l: [88, 0, 0], foot_l: [0, 0, 0], clavicle_l: [0, -6, 4], upperarm_l: [-46, 0, -64], lowerarm_l: [0, -66, 0] }),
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
      l: toucher({ sur: 'genouG', axes: 'root', doigts: [0.35, -0.35, 0.8], coude: [1, 0, -0.4] }),
      r: toucher({ sur: 'genouD', axes: 'root', doigts: [-0.35, -0.35, 0.8], coude: [-1, 0, -0.4] }),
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
      l: toucher({ sur: 'genouD', axes: 'root', doigts: [-0.95, -0.1, 0.1], coude: [1, -0.3, 0.2] }),
      r: toucher({ sur: 'genouG', axes: 'root', doigts: [0.95, -0.1, 0.1], coude: [-1, -0.3, 0.2] }),
    },
  },
  aGenoux: {
    titre: 'À genoux',
    bassin: [0, 0.5, 0],
    ...DOS_DROIT,
    ...sym({ thigh_l: [-6, 0, 5], calf_l: [98, 0, 0], foot_l: [44], ball_l: [-10], upperarm_l: [-10, 0, -70], lowerarm_l: [0, -34, 0], hand_l: [0, 0, -6] }),
  },
  surSesTalons: {
    titre: 'À genoux, assis sur les talons',
    bassin: [0, 0.2, 0],
    pelvis: [6],
    ...DOS_DROIT,
    ...sym({ thigh_l: [-64, 12, 5], calf_l: [150, 0, 0], foot_l: [62, 0, 0], ball_l: [-4], upperarm_l: [-18, 0, -68], lowerarm_l: [0, -40, 0], hand_l: [0, 0, -4] }),
  },
  pencheSurSesTalons: {
    titre: 'Assis sur les talons, le buste penché en avant',
    bassin: [0, 0.2, 0],
    pelvis: [26],
    spine_01: [10],
    spine_02: [8],
    spine_03: [5],
    neck_01: [-8],
    Head: [-16],
    ...sym({
      thigh_l: [-84, 12, 5],
      calf_l: [150, 0, 0],
      foot_l: [62, 0, 0],
      ball_l: [-4],
      clavicle_l: [0, -6, 0],
      upperarm_l: [-60, 0, -62],
      lowerarm_l: [0, -40, 0],
      hand_l: [0, 0, -4],
    }),
  },
  allonge: {
    titre: 'Allongé sur le dos',
    bassin: [0, 0.12, 0],
    pelvis: [-90],
    neck_01: [6],
    Head: [2],
    ...sym({ thigh_l: [-3, 10, 5], calf_l: [5], foot_l: [24], upperarm_l: [2, 0, -62], lowerarm_l: [0, -24, 0], hand_l: [0, 0, -4] }),
  },
  surUnCoude: {
    titre: 'Couché sur le dos, dressé sur les coudes',
    bassin: [0, 0.13, 0],
    pelvis: [-66],
    spine_01: [12],
    spine_02: [12],
    spine_03: [8],
    neck_01: [10],
    Head: [4],
    ...sym({ thigh_l: [-26, 8, 5], calf_l: [10], foot_l: [22], clavicle_l: [0, 0, 8], upperarm_l: [36, 0, -58], lowerarm_l: [0, -70, 0], hand_l: [0, 0, -4] }),
  },
  viser: {
    titre: 'À genoux, la main droite fermée sur un petit objet',
    bassin: [0, 0.5, 0],
    ...DOS_DROIT,
    ...sym({ thigh_l: [-6, 0, 5], calf_l: [98, 0, 0], foot_l: [44], ball_l: [-10], upperarm_l: [-10, 0, -70], lowerarm_l: [0, -34, 0], hand_l: [0, 0, -6] }),
    mainDroite: 'prise',
  },
  defier: { titre: 'Campé debout, le poing droit fermé, à lever', ...JAMBES_DEBOUT, ...DOS_DROIT, ...BRAS_BAS, mainDroite: 'poing' },
  plainte: {
    titre: 'À genoux, tête et épaules rejetées en arrière',
    bassin: [0, 0.5, 0],
    spine_01: [-8],
    spine_02: [-12],
    spine_03: [-14],
    neck_01: [-22],
    Head: [-24],
    ...sym({ thigh_l: [-6, 0, 6], calf_l: [98, 0, 0], foot_l: [44], ball_l: [-10], clavicle_l: [0, 10, 0], upperarm_l: [24, 0, -50], lowerarm_l: [0, -22, 0], hand_l: [0, 0, 6] }),
    mains: 'ouverte',
  },
  implorer: {
    titre: 'À genoux, les bras levés au ciel',
    bassin: [0, 0.5, 0],
    spine_01: [-3],
    spine_02: [-6],
    spine_03: [-6],
    neck_01: [-14],
    Head: [-18],
    ...sym({ thigh_l: [-6, 0, 5], calf_l: [98, 0, 0], foot_l: [44], ball_l: [-10], clavicle_l: [0, 0, 20], upperarm_l: [-14, 0, 58], lowerarm_l: [0, -16, 0], hand_l: [0, 0, 6] }),
    mains: 'ouverte',
  },
  platVentre: {
    titre: 'À plat ventre, le visage dans l’herbe',
    bassin: [0, 0.13, 0],
    pelvis: [90],
    neck_01: [10],
    Head: [6],
    ...sym({ thigh_l: [2, 8, 6], calf_l: [8], foot_l: [50], clavicle_l: [0, 0, 16], upperarm_l: [-14, 0, 12], lowerarm_l: [0, -80, 0] }),
    // Les paumes dans l'herbe, de chaque côté du crâne.
    vise: {
      l: plat({ sur: 'front', axes: 'root', ecart: [0.2, 0, 0.05], doigts: [-0.25, 0, 1], coude: [1, 0, -0.3] }),
      r: plat({ sur: 'front', axes: 'root', ecart: [-0.2, 0, 0.05], doigts: [0.25, 0, 1], coude: [-1, 0, -0.3] }),
    },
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
  alite: {
    titre: 'Alité, le buste soutenu',
    bassin: [0, 0.12, 0],
    pelvis: [-44],
    spine_01: [4, 0, -2],
    spine_02: [6, 0, -3],
    spine_03: [6, 0, -4],
    neck_01: [4, -6, -8],
    Head: [-4, -8, -12],
    ...sym({ thigh_l: [-45, 6, 2], calf_l: [7], foot_l: [22], clavicle_l: [0, 0, -4], upperarm_l: [-16, 0, -64], lowerarm_l: [0, -44, 0], hand_l: [0, 0, -14] }),
  },
  bercer: {
    titre: 'Assise dans un lit, quelqu’un dans les bras',
    bassin: [0, 0.12, 0],
    pelvis: [-12],
    spine_01: [8, 0, 3],
    spine_02: [9, 0, 4],
    spine_03: [8, 0, 4],
    neck_01: [14, 6, 8],
    Head: [6, 10, 14],
    ...sym({ thigh_l: [-74, 30, 4], calf_l: [24], foot_l: [22], clavicle_l: [0, -12, 0], upperarm_l: [-52, 0, -52], lowerarm_l: [0, -74, 0] }),
  },
  glisser: {
    titre: 'Dressé, un sabre levé dans la main droite',
    spine_01: [-1],
    spine_02: [-1],
    spine_03: [-3],
    neck_01: [8],
    Head: [4],
    ...sym({ thigh_l: [0, 5, 3], calf_l: [3], foot_l: [14] }),
    thigh_r: [-8, -6, -3],
    calf_r: [12],
    clavicle_l: [0, 0, -4],
    upperarm_l: [-6, 0, -66],
    lowerarm_l: [0, -28, 0],
    clavicle_r: [0, 4, 2],
    upperarm_r: [-26, 0, 58],
    lowerarm_r: [0, 84, 0],
    mains: 'prise',
  },
  reclamer: {
    titre: 'Penché, la main gauche tendue vers quelqu’un',
    spine_01: [12, -4, 0],
    spine_02: [12, -5, 0],
    spine_03: [9, -6, 0],
    neck_01: [2],
    Head: [2],
    ...sym({ thigh_l: [-10, 6, 3], calf_l: [14], foot_l: [2] }),
    clavicle_l: [0, -16, 4],
    upperarm_l: [-80, 0, -20],
    lowerarm_l: [0, -16, 0, 70],
    hand_l: [0, 0, 8],
    clavicle_r: [0, 0, 4],
    upperarm_r: [10, 0, 52],
    lowerarm_r: [0, 46, 0],
    mains: 'ouverte',
  },
  penche: {
    titre: 'Debout, penché en avant au-dessus d’une table',
    // Le buste part des hanches, qui reculent d'autant, et les genoux cèdent un peu : sans cela, on tomberait.
    bassin: [0, 0.925, -0.12],
    pelvis: [26],
    spine_01: [8],
    spine_02: [7],
    spine_03: [4],
    neck_01: [-6],
    Head: [-14],
    thigh_l: [-37, 7, 4],
    calf_l: [15],
    foot_l: [-4, 0, -4],
    thigh_r: [-34, -11, -3],
    calf_r: [12],
    foot_r: [-4, 0, 3],
    ...sym({ clavicle_l: [0, -4, -2], upperarm_l: [-44, 0, -70], lowerarm_l: [0, -20, 0], hand_l: [0, 0, -4] }),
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

/* ---------- En suspens : le bassin reste à l'origine, rien ne touche le sol ---------- */

const flotter = (pose) => ({ flottant: true, bassin: [0, 0, 0], ...pose });
const JAMBES_JOINTES = sym({ thigh_l: [0, 3, -4], calf_l: [2], foot_l: [24, 0, 3] });
const BRAS_RAIDES = sym({ clavicle_l: [0, 0, -5], upperarm_l: [2, 0, -79], lowerarm_l: [0, -5, 0], hand_l: [0, 0, 2] });
/** Une brasse de crawl en quatre temps ; g : le bras gauche mène, sinon le droit. */
const brasse = (g, tendu) => {
  const [a, b] = g ? ['l', 'r'] : ['r', 'l'];
  const s = g ? 1 : -1;
  const bras = tendu
    ? {
        [`clavicle_${a}`]: [0, 0, 22 * s],
        [`upperarm_${a}`]: [14, 0, 84 * s],
        [`lowerarm_${a}`]: [0, -10 * s, 0],
        [`clavicle_${b}`]: [0, 0, -4 * s * -1],
        [`upperarm_${b}`]: [8, 0, 70 * s],
        [`lowerarm_${b}`]: [0, 22 * s, 0],
      }
    : {
        [`clavicle_${a}`]: [0, -10 * s, 4 * s],
        [`upperarm_${a}`]: [-76, 0, -30 * s],
        [`lowerarm_${a}`]: [0, -52 * s, 0],
        [`clavicle_${b}`]: [0, 10 * s, -14 * s],
        [`upperarm_${b}`]: [34, 0, -10 * s],
        [`lowerarm_${b}`]: [0, 74 * s, 0],
      };
  const k = tendu ? 1 : 0.35;
  return flotter({
    spine_01: [-4, 5 * s * k, 0],
    spine_02: [-4, 6 * s * k, 0],
    spine_03: [-4, 6 * s * k, 0],
    neck_01: [-14, -5 * s * k, 0],
    Head: [-16, -6 * s * k, 0],
    [`thigh_${a}`]: [18 * k - 4, 0, 2 * s],
    [`calf_${a}`]: [14 + 8 * k],
    [`foot_${a}`]: [34],
    [`thigh_${b}`]: [-26 * k - 4, 0, -2 * s],
    [`calf_${b}`]: [22 + 18 * k],
    [`foot_${b}`]: [30],
    ...bras,
    mains: 'ouverte',
  });
};

Object.assign(POSES, {
  dormeur: flotter({ titre: 'En suspens, endormi', ...JAMBES_JOINTES, ...BRAS_RAIDES, neck_01: [3], Head: [-2], expression: 'sommeil' }),
  porte: flotter({
    titre: 'Porté dans des bras, étendu sur le dos',
    pelvis: [-58],
    spine_01: [6],
    spine_02: [6],
    spine_03: [4],
    neck_01: [-6, 6, 0],
    Head: [-8, 10, 0],
    ...sym({ thigh_l: [-58, 4, 2], calf_l: [86, 0, 0], foot_l: [26] }),
    // Le bras du dessus repose sur le ventre, l'autre pend.
    upperarm_l: [-16, 0, -64],
    lowerarm_l: [0, -30, 0],
    upperarm_r: [-30, 0, 68],
    lowerarm_r: [0, 70, 0],
    vise: { r: toucher({ sur: 'ventre', doigts: [0.9, -0.3, 0], coude: [-0.8, -0.6, 0.2] }) },
  }),
  suspendu: flotter({
    titre: 'En suspens, éveillé',
    spine_03: [3],
    neck_01: [6],
    Head: [2],
    ...sym({ thigh_l: [-6, 4, 0], calf_l: [10], foot_l: [22], clavicle_l: [0, 0, -2], upperarm_l: [-8, 0, -62], lowerarm_l: [0, -20, 0], hand_l: [0, 0, 4] }),
    mains: 'ouverte',
  }),
  seRedresser: flotter({
    titre: 'En suspens, essayant de se redresser',
    spine_01: [16],
    spine_02: [15],
    spine_03: [12],
    neck_01: [14],
    Head: [2],
    ...sym({ thigh_l: [-30, 5, 1], calf_l: [26], foot_l: [16], clavicle_l: [0, 6, 2], upperarm_l: [18, 0, -52], lowerarm_l: [0, -34, 0], hand_l: [0, 0, 24] }),
    mains: 'ouverte',
  }),
  tendreLaMain: flotter({
    titre: 'En suspens, la main droite tendue au-dessus de la tête',
    spine_01: [-3, 0, 3],
    spine_02: [-4, 0, 4],
    spine_03: [-5, 0, 4],
    neck_01: [-12, -8, 0],
    Head: [-16, -10, 0],
    ...sym({ thigh_l: [2, 4, 0], calf_l: [8], foot_l: [26] }),
    clavicle_l: [0, 0, -4],
    upperarm_l: [6, 0, -58],
    lowerarm_l: [0, -26, 0],
    clavicle_r: [0, 0, -24],
    upperarm_r: [10, 0, -83],
    lowerarm_r: [0, 8, 0],
    hand_r: [0, 0, 0],
    mains: 'ouverte',
  }),
  tendreLaMainGauche: flotter({
    titre: 'En suspens, la main gauche tendue au-dessus de la tête',
    spine_01: [-3, 0, -3],
    spine_02: [-4, 0, -4],
    spine_03: [-5, 0, -4],
    neck_01: [-12, 8, 0],
    Head: [-16, 10, 0],
    ...sym({ thigh_l: [6, 4, 0], calf_l: [14], foot_l: [30] }),
    clavicle_r: [0, 0, 4],
    upperarm_r: [14, 0, 50],
    lowerarm_r: [0, 40, 0],
    clavicle_l: [0, 0, 24],
    upperarm_l: [10, 0, 83],
    lowerarm_l: [0, -8, 0],
    mains: 'ouverte',
  }),
  battreDesBras: flotter({
    titre: 'En suspens, bras affolés, premier temps',
    spine_01: [-5, -6, 4],
    spine_02: [-5, -7, 5],
    spine_03: [-6, -7, 5],
    neck_01: [-6, 8, 0],
    Head: [-10, 12, -4],
    thigh_l: [-46, 8, 6],
    calf_l: [58],
    foot_l: [22],
    thigh_r: [8, -6, -8],
    calf_r: [30],
    foot_r: [26],
    clavicle_l: [0, 6, 16],
    upperarm_l: [-10, -14, 38],
    lowerarm_l: [0, -34, 0],
    clavicle_r: [0, 10, 0],
    upperarm_r: [-38, 0, 24],
    lowerarm_r: [0, 62, 0],
    mains: 'ouverte',
  }),
  battreDesBras2: flotter({
    titre: 'En suspens, bras affolés, second temps',
    spine_01: [-3, 7, -4],
    spine_02: [-3, 8, -5],
    spine_03: [-4, 8, -5],
    neck_01: [-6, -8, 0],
    Head: [-8, -12, 4],
    thigh_l: [6, 6, 8],
    calf_l: [34],
    foot_l: [26],
    thigh_r: [-50, -8, -4],
    calf_r: [66],
    foot_r: [20],
    clavicle_l: [0, -10, 0],
    upperarm_l: [-46, 0, -18],
    lowerarm_l: [0, -58, 0],
    clavicle_r: [0, -6, -18],
    upperarm_r: [-6, 18, -44],
    lowerarm_r: [0, 28, 0],
    mains: 'ouverte',
  }),
  pencherLaTete: flotter({
    titre: 'En suspens, la tête penchée vers son propre corps',
    spine_02: [6],
    spine_03: [10],
    neck_01: [30],
    Head: [20],
    ...sym({ thigh_l: [-6, 4, 0], calf_l: [8], foot_l: [18], clavicle_l: [0, 0, -2], upperarm_l: [-12, 0, -58], lowerarm_l: [0, -30, 0], hand_l: [0, 0, 6] }),
    mains: 'ouverte',
  }),
  regarderSesMains: flotter({
    titre: 'En suspens, les deux mains levées devant les yeux',
    spine_03: [6],
    neck_01: [14],
    Head: [8],
    ...sym({ thigh_l: [-8, 4, 0], calf_l: [12], foot_l: [20], clavicle_l: [0, -8, 0], upperarm_l: [-66, 0, -56], lowerarm_l: [0, -72, 0, -60], hand_l: [0, 0, 6] }),
    mains: 'ouverte',
  }),
  ramasse: flotter({
    titre: 'En suspens, jambes ramassées',
    spine_01: [16],
    spine_02: [14],
    spine_03: [8],
    neck_01: [-4],
    Head: [-16],
    ...sym({ thigh_l: [-112, 6, 3], calf_l: [122], foot_l: [10], clavicle_l: [0, -4, 0], upperarm_l: [-34, 0, -48], lowerarm_l: [0, -78, 0], hand_l: [0, 0, 0] }),
    mains: 'poing',
  }),
  detente: flotter({
    titre: 'En suspens, jambes détendues d’un coup',
    spine_01: [-6],
    spine_02: [-6],
    spine_03: [-6],
    neck_01: [-12],
    Head: [-14],
    ...sym({ thigh_l: [12, 3, -1], calf_l: [3], foot_l: [36], clavicle_l: [0, 0, -4], upperarm_l: [20, 0, -70], lowerarm_l: [0, -12, 0] }),
    mains: 'ouverte',
  }),
  crawl1: { titre: 'Crawl, bras gauche en avant', ...brasse(true, true) },
  crawl2: { titre: 'Crawl, le bras gauche tire', ...brasse(true, false) },
  crawl3: { titre: 'Crawl, bras droit en avant', ...brasse(false, true) },
  crawl4: { titre: 'Crawl, le bras droit tire', ...brasse(false, false) },
  chute: flotter({
    titre: 'En chute, membres écartés',
    spine_01: [-8],
    spine_02: [-8],
    spine_03: [-6],
    neck_01: [-6],
    Head: [-8],
    ...sym({ thigh_l: [-20, 10, 14], calf_l: [48], foot_l: [24], clavicle_l: [0, 0, 14], upperarm_l: [-12, -10, 26], lowerarm_l: [0, -30, 0] }),
    mains: 'ouverte',
  }),
  chuteUneMain: flotter({
    titre: 'En chute, retenu par la main gauche',
    spine_01: [-4, 0, -4],
    spine_02: [-5, 0, -5],
    spine_03: [-5, 0, -5],
    neck_01: [-6, 0, 4],
    Head: [-4, 0, 4],
    thigh_l: [-14, 6, 4],
    calf_l: [30],
    foot_l: [28],
    thigh_r: [-34, -8, -8],
    calf_r: [58],
    foot_r: [22],
    clavicle_l: [0, -6, 22],
    upperarm_l: [20, 0, 72],
    lowerarm_l: [0, -30, 0],
    clavicle_r: [0, 0, -6],
    upperarm_r: [-16, 0, 10],
    lowerarm_r: [0, 46, 0],
    mainGauche: 'prise',
    mainDroite: 'ouverte',
  }),
  accroche: flotter({
    titre: 'Agrippé à une tige, les deux mains au-dessus de la tête',
    spine_01: [2],
    spine_02: [-2],
    spine_03: [-4],
    neck_01: [-8],
    Head: [-6],
    ...sym({ thigh_l: [-24, 8, 5], calf_l: [40], foot_l: [30], clavicle_l: [0, -8, 20], upperarm_l: [34, 0, 74], lowerarm_l: [0, -40, 0] }),
    mains: 'prise',
  }),
});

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
  clip.userData = { boucle: true, pose: true, flottant: !!pose.flottant };
  clips.set(cle, clip);
  return clip;
}
