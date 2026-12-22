/**
 * Squelette de la base « Héros » (65 os aux noms Unreal), recalé sur la morphologie de chaque personnage.
 *
 * Principe : les gestes ne transmettent que des rotations. Chaque os garde donc l'orientation de la base ;
 * on calcule seulement où il se trouve dans ce corps-ci, et de combien le corps (bras à 45°) est tourné
 * par rapport à la pose de repos de la base (bras à l'horizontale).
 */
import * as THREE from 'three';

const V = () => new THREE.Vector3();
const Q = () => new THREE.Quaternion();

// Os dont l'orientation suit l'enfant indiqué. Les autres (bassin, dos, tête) gardent la posture du corps.
const SUIT = {};
for (const c of ['l', 'r']) {
  Object.assign(SUIT, {
    [`clavicle_${c}`]: `upperarm_${c}`,
    [`upperarm_${c}`]: `lowerarm_${c}`,
    [`lowerarm_${c}`]: `hand_${c}`,
    [`thigh_${c}`]: `calf_${c}`,
    [`calf_${c}`]: `foot_${c}`,
  });
  for (const d of ['thumb', 'index', 'middle', 'ring', 'pinky']) {
    SUIT[`${d}_01_${c}`] = `${d}_02_${c}`;
    SUIT[`${d}_02_${c}`] = `${d}_03_${c}`;
    SUIT[`${d}_03_${c}`] = `${d}_04_leaf_${c}`;
  }
}

const BASE_BASSIN = 0.949;
const DROIT = new Set(['root', 'pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head']);

function centre(p, liste) {
  const v = V();
  for (const i of liste) v.add({ x: p[i * 3], y: p[i * 3 + 1], z: p[i * 3 + 2] });
  return v.divideScalar(liste.length);
}

/** Position de chaque articulation dans le corps p, au même endroit anatomique que dans la base. */
export function articulations(corps, p) {
  const j = {};
  for (const [nom, liste] of Object.entries(corps.joints)) j[nom] = centre(p, liste);
  const hanches = j.thigh_l.clone().add(j.thigh_r).multiplyScalar(0.5);
  const jambe = j.thigh_l.distanceTo(j.calf_l) + j.calf_l.distanceTo(j.foot_l);
  const k = jambe / 0.89;
  j.pelvis = hanches.clone().add(V().set(0, -0.022 * k, -0.007 * k));
  let sol = Infinity;
  const { faces } = corps;
  for (let i = 0; i < faces.length; i++) sol = Math.min(sol, p[faces[i] * 3 + 1]);
  j.root = V().set(0, sol, 0);
  return { j, sol, k };
}

/**
 * @returns {{ os: Map<string, THREE.Bone>, squelette: THREE.Skeleton, racine: THREE.Bone, echelle: number, sol: number }}
 */
export function creerSquelette(corps, p) {
  const { j, sol } = articulations(corps, p);
  const base = new Map(corps.os.map((o) => [o.nom, { ...o, p: V().fromArray(o.p), q: Q().fromArray(o.q) }]));
  const alignement = new Map();
  const pose = new Map();

  const direction = (table, a, b) => table(b).clone().sub(table(a)).normalize();
  const enBase = (n) => base.get(n).p;
  const ici = (n) => j[n];

  // Main : deux directions connues (axe du majeur, travers index → auriculaire), donc orientation complète.
  const repereMain = (table, c) => {
    const y = direction(table, `hand_${c}`, `middle_01_${c}`);
    const x = direction(table, `index_01_${c}`, `pinky_01_${c}`);
    x.addScaledVector(y, -x.dot(y)).normalize();
    return new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y));
  };

  for (const o of corps.os) {
    const parent = o.parent ? alignement.get(o.parent) : Q();
    let a;
    if (DROIT.has(o.nom)) a = Q();
    else if (/^hand_/.test(o.nom)) {
      const c = o.nom.slice(-1);
      a = Q().setFromRotationMatrix(repereMain(ici, c).multiply(repereMain(enBase, c).transpose()));
    } else if (/^foot_/.test(o.nom)) {
      // Le pied reste à plat : on ne garde que son ouverture vers l'extérieur.
      const c = o.nom.slice(-1);
      const d = direction(ici, o.nom, `ball_${c}`);
      const e = direction(enBase, o.nom, `ball_${c}`);
      a = Q().setFromAxisAngle(V().set(0, 1, 0), Math.atan2(d.x, d.z) - Math.atan2(e.x, e.z));
    } else if (SUIT[o.nom]) {
      const cible = direction(ici, o.nom, SUIT[o.nom]);
      const depart = direction(enBase, o.nom, SUIT[o.nom]).applyQuaternion(parent);
      a = Q().setFromUnitVectors(depart, cible).multiply(parent);
    } else a = parent.clone();
    alignement.set(o.nom, a);
    pose.set(o.nom, { p: j[o.nom] || V(), q: a.clone().multiply(base.get(o.nom).q) });
  }

  const os = new Map();
  const liste = [];
  const inverses = [];
  const ajouter = (nom, parent, p0, q0) => {
    const b = new THREE.Bone();
    b.name = nom;
    const pp = parent ? pose.get(parent) : null;
    const inv = pp ? pp.q.clone().invert() : Q();
    b.position
      .copy(p0)
      .sub(pp ? pp.p : V())
      .applyQuaternion(inv);
    b.quaternion.copy(inv).multiply(q0);
    b.userData.repos = { p: b.position.clone(), q: b.quaternion.clone() };
    if (parent) os.get(parent).add(b);
    os.set(nom, b);
    liste.push(b);
    pose.set(nom, { p: p0, q: q0 });
    inverses.push(new THREE.Matrix4().compose(p0, q0, V().set(1, 1, 1)).invert());
  };
  for (const o of corps.os) ajouter(o.nom, o.parent, pose.get(o.nom).p, pose.get(o.nom).q);
  // Deux os de plus que la base : les yeux, pour le regard.
  for (const c of ['l', 'r']) ajouter(`eye_${c}`, 'Head', j[`eye_${c}`], Q());

  const echelle = (j.pelvis.y - sol) / BASE_BASSIN;
  return { os, squelette: new THREE.Skeleton(liste, inverses), racine: os.get('root'), echelle, sol, joints: j, pose };
}

/** Indices d'os, pour écrire les poids de peau. */
export const indexOs = (corps) => new Map([...corps.os.map((o) => o.nom), 'eye_l', 'eye_r'].map((n, i) => [n, i]));
