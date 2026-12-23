/**
 * Volumes d'un corps, en quelques nombres : de quoi savoir si un coude entre dans des côtes ou un poignet dans une cuisse.
 *
 * Le tronc est lu sur le corps habillé : à chaque hauteur et dans chaque direction autour de son axe, jusqu'où il s'étend.
 * Les cuisses, les mollets et la tête sont des capsules. Tout suit le squelette.
 */
import * as THREE from 'three';
import { poidsPiece } from './habillage.js';

const PAS = 0.025;
const SECTEURS = 24;
const TRONC = new Set(['pelvis', 'spine_01', 'spine_02', 'spine_03', 'clavicle_l', 'clavicle_r']);

/** Capsules : [os du haut, os du bas, rayon en haut, rayon en bas, écart au premier os, écart au second], en mètres sur le corps moyen. */
const CAPSULES = [
  ['thigh_l', 'calf_l', 0.076, 0.054],
  ['thigh_r', 'calf_r', 0.076, 0.054],
  ['calf_l', 'foot_l', 0.05, 0.036],
  ['calf_r', 'foot_r', 0.05, 0.036],
  ['neck_01', 'Head', 0.052, 0.05],
  ['Head', 'Head', 0.066, 0.08, [0, 0.005, 0.03], [0, 0.068, 0.028]],
];

/** Les bras, à part : un bras contourne l'autre, mais pas lui-même. */
const BRAS = {
  l: [
    ['upperarm_l', 'lowerarm_l', 0.046, 0.041],
    ['lowerarm_l', 'hand_l', 0.041, 0.027],
  ],
  r: [
    ['upperarm_r', 'lowerarm_r', 0.046, 0.041],
    ['lowerarm_r', 'hand_r', 0.041, 0.027],
  ],
};

/** Lit le tronc d'un personnage dans son corps au repos. portees : ses vêtements ajustés, s'il en a. */
export function lireTronc(perso, portees = []) {
  const { corps } = perso.paquet;
  const { joints: j, echelle } = perso.sq;
  const noms = corps.os.map((o) => o.nom);
  const bas = j.pelvis.y - 0.14 * echelle;
  const lignes = Math.ceil((j.neck_01.y - bas) / PAS) + 1;
  const points = [];
  const bord = Math.abs(j.upperarm_l.x) - 0.015;
  const lire = (p, os, poids, sommets) => {
    for (const i of sommets) {
      let k = 0;
      for (let q = 1; q < 4; q++) if (poids[i * 4 + q] > poids[i * 4 + k]) k = q;
      if (TRONC.has(noms[os[i * 4 + k]]) && Math.abs(p[i * 3]) < bord) points.push([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]);
    }
  };
  lire(perso.neutre, corps.peau.os, corps.peau.poids, new Set(corps.affichage.de));
  for (const { place, piece, q } of portees) {
    if (place !== 'haut' && place !== 'bas') continue;
    const { os, poids } = poidsPiece(piece, corps.peau);
    lire(
      q,
      os,
      poids,
      Array.from({ length: q.length / 3 }, (_, i) => i),
    );
  }
  const centre = new Float32Array(lignes);
  const rayon = new Float32Array(lignes * SECTEURS);
  for (let l = 0; l < lignes; l++) {
    const y = bas + l * PAS;
    const pres = points.filter((p) => Math.abs(p[1] - y) < PAS * 0.9);
    const z = pres.map((p) => p[2]);
    centre[l] = z.length ? (Math.min(...z) + Math.max(...z)) / 2 : l ? centre[l - 1] : 0;
    for (const p of pres) {
      const [x, d] = [p[0], p[2] - centre[l]];
      const s = Math.floor((Math.atan2(x, d) / (2 * Math.PI) + 1) * SECTEURS + 0.5) % SECTEURS;
      rayon[l * SECTEURS + s] = Math.max(rayon[l * SECTEURS + s], Math.hypot(x, d));
    }
    // Un secteur sans sommet prend la moyenne de ses voisins : la forme reste pleine.
    for (let tour = 0; tour < 4; tour++)
      for (let s = 0; s < SECTEURS; s++) {
        const [a, b] = [(s + 1) % SECTEURS, (s + SECTEURS - 1) % SECTEURS].map((q) => rayon[l * SECTEURS + q]);
        if (!rayon[l * SECTEURS + s] && (a || b)) rayon[l * SECTEURS + s] = a && b ? (a + b) / 2 : a || b;
      }
  }
  return { bas, lignes, centre, rayon, taille: j.spine_02.y };
}

/** Profondeur d'un point sous la peau du tronc, en mètres ; négative dehors. x, y, z : dans le corps au repos. */
export function profondeurTronc({ bas, lignes, centre, rayon }, x, y, z) {
  const h = (y - bas) / PAS;
  if (h < 0 || h > lignes - 1) return -1;
  const l = Math.min(lignes - 2, Math.floor(h));
  const f = h - l;
  const d = z - (centre[l] * (1 - f) + centre[l + 1] * f);
  const a = (Math.atan2(x, d) / (2 * Math.PI) + 1) * SECTEURS;
  const s = Math.floor(a);
  const g = a - s;
  const [i, j] = [s % SECTEURS, (s + 1) % SECTEURS];
  const lire = (q) => rayon[q * SECTEURS + i] * (1 - g) + rayon[q * SECTEURS + j] * g;
  return lire(l) * (1 - f) + lire(l + 1) * f - Math.sqrt(x * x + d * d);
}

const orient = (o, q) => o.getWorldQuaternion(q);
const _q = new THREE.Quaternion();
const _r = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _e = new THREE.Vector3();

/** De combien la scène a agrandi un personnage (un géant, un enfant lointain) ; 1 d'ordinaire. */
export const tailleMonde = (perso) => _t.setFromMatrixColumn(perso.objet.matrixWorld, 1).length();
const _t = new THREE.Vector3();

/** Matrice (12 nombres : rotation puis translation) qui ramène un point du repère `depuis` dans le corps au repos, vu depuis cet os. */
function versRepos(perso, nom, depuis, m, o) {
  const os = perso.os.get(nom);
  // D : rotation de l'os depuis le repos ; un point au repos p se trouve en D (p - joint) + place.
  orient(os, _q).multiply(_r.copy(perso.base.get(nom).q).invert());
  const r = perso.sq.joints[nom];
  _v.setFromMatrixPosition(os.matrixWorld);
  _m.compose(_v, _q, _e.setScalar(tailleMonde(perso))).invert();
  _m.premultiply(_n.makeTranslation(r.x, r.y, r.z)).multiply(depuis);
  const e = _m.elements;
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) m[o + i * 4 + k] = e[k * 4 + i];
}
const _m = new THREE.Matrix4();
const _n = new THREE.Matrix4();

/** Place d'un os dans le monde, ou d'un point à côté de lui (écart dans les axes du corps au repos). */
function lieu(perso, nom, ecart, k) {
  const os = perso.os.get(nom);
  _v.setFromMatrixPosition(os.matrixWorld);
  if (!ecart) return _v;
  orient(os, _q).multiply(_r.copy(perso.base.get(nom).q).invert());
  return _v.add(
    _e
      .set(...ecart)
      .multiplyScalar(k)
      .applyQuaternion(_q),
  );
}

/**
 * Volumes d'un ou plusieurs corps, vus depuis un repère : prépare une fonction (x, y, z, rayon) → profondeur la plus forte.
 * On rappelle `placer(depuis)` quand les corps ont bougé ; rien n'est alloué ensuite.
 * bras : pour chaque corps, ceux de ses bras qui comptent aussi ('l', 'r', 'lr').
 */
export class Encombrement {
  constructor(corps, bras = []) {
    this.corps = corps.map((perso, i) => {
      const formes = [...CAPSULES, ...[...(bras[i] ?? '')].flatMap((c) => BRAS[c])];
      return { perso, tronc: perso.tronc, m: new Float64Array(24), formes, capsules: new Float64Array(formes.length * 8) };
    });
  }

  placer(depuis) {
    const inverse = _inv.copy(depuis).invert();
    for (const c of this.corps) {
      versRepos(c.perso, 'spine_03', depuis, c.m, 0);
      versRepos(c.perso, 'pelvis', depuis, c.m, 12);
      const k = c.perso.sq.echelle * tailleMonde(c.perso);
      const r = k / _e.setFromMatrixColumn(depuis, 0).length();
      c.formes.forEach(([a, b, ra, rb, da, db], i) => {
        lieu(c.perso, a, da, k)
          .applyMatrix4(inverse)
          .toArray(c.capsules, i * 8);
        lieu(c.perso, b, db, k)
          .applyMatrix4(inverse)
          .toArray(c.capsules, i * 8 + 4);
        c.capsules[i * 8 + 3] = ra * r;
        c.capsules[i * 8 + 7] = rb * r;
      });
    }
  }

  /** De combien une boule de ce rayon entre dans un corps, en mètres (0 : elle reste dehors). */
  profondeur(x, y, z, rayon) {
    let pire = 0;
    for (const { tronc, m, capsules: c } of this.corps) {
      for (let o = 0; o < 24; o += 12) {
        const py = m[o + 4] * x + m[o + 5] * y + m[o + 6] * z + m[o + 7];
        // Le haut du tronc suit la poitrine, le bas suit le bassin.
        if (o ? py >= tronc.taille : py < tronc.taille) continue;
        const px = m[o] * x + m[o + 1] * y + m[o + 2] * z + m[o + 3];
        const pz = m[o + 8] * x + m[o + 9] * y + m[o + 10] * z + m[o + 11];
        const p = profondeurTronc(tronc, px, py, pz) + rayon;
        if (p > pire) pire = p;
      }
      for (let i = 0; i < c.length; i += 8) {
        const [ax, ay, az] = [c[i + 4] - c[i], c[i + 5] - c[i + 1], c[i + 6] - c[i + 2]];
        const [bx, by, bz] = [x - c[i], y - c[i + 1], z - c[i + 2]];
        const t = Math.min(1, Math.max(0, (ax * bx + ay * by + az * bz) / (ax * ax + ay * ay + az * az)));
        const p = c[i + 3] + (c[i + 7] - c[i + 3]) * t + rayon - Math.hypot(bx - ax * t, by - ay * t, bz - az * t);
        if (p > pire) pire = p;
      }
    }
    return pire;
  }
}
const _inv = new THREE.Matrix4();
