/**
 * La peau d'un corps, là où on la touche : où elle est, vers où elle regarde, ce que le vêtement y ajoute, et le relief alentour,
 * que les doigts épousent.
 */
import * as THREE from 'three';
import { normales } from './corps.js';
import { poidsPiece, sensPiece } from './habillage.js';

const V = (...a) => new THREE.Vector3(...a);

/** Points du corps utilisables comme cible (mètres, sur le corps moyen) ; suffixes G et D pour les côtés. */
export const REPERES = {
  menton: [0, 0.613, 0.127],
  bouche: [0, 0.661, 0.16],
  nez: [0, 0.69, 0.168],
  front: [0, 0.785, 0.14],
  crane: [0, 0.838, 0],
  gorge: [0, 0.578, 0.069],
  nuque: [0, 0.6, -0.055],
  sternum: [0, 0.4, 0.145],
  ventre: [0, 0.2, 0.143],
  dos: [0, 0.425, -0.041],
  reins: [0, 0.14, -0.075],
  joueG: [0.058, 0.655, 0.105],
  tempeG: [0.073, 0.781, 0.069],
  oreilleG: [0.079, 0.699, 0.041],
  couG: [0.047, 0.641, 0.01],
  gorgeG: [0.037, 0.587, 0.052],
  epauleG: [0.17, 0.57, 0.02],
  omoplateG: [0.086, 0.439, -0.048],
  cotesG: [0.112, 0.36, -0.004],
  poitrineG: [0.084, 0.37, 0.157],
  brasG: [0.275, 0.46, 0.02],
  coudeG: [0.33, 0.35, -0.03],
  avantBrasG: [0.373, 0.338, 0.069],
  poignetG: [0.432, 0.259, 0.168],
  mainG: [0.461, 0.22, 0.225],
  flancG: [0.147, 0.183, 0.034],
  hancheG: [0.165, 0.105, 0.045],
  cuisseG: [0.15, -0.16, 0.1],
  genouG: [0.16, -0.36, 0.095],
  tibiaG: [0.181, -0.518, 0.044],
  molletG: [0.19, -0.476, -0.063],
  chevilleG: [0.26, -0.749, -0.008],
  piedG: [0.219, -0.746, 0.068],
};

/** Vers où regarde la peau, pour une paume entière, là où le relief est trop petit pour elle : le visage. */
const SENS_LARGE = { menton: [0, -0.62, 0.78], bouche: [0, -0.1, 1], nez: [0, 0, 1], joueG: [0.9, -0.16, 0.4], oreilleG: [0.97, -0.05, 0] };

/** Sommets que l'on voit, une fois chacun. */
const visibles = (corps) => (corps.visibles ??= Uint32Array.from(new Set(corps.affichage.de)));

/** Le sommet de la peau le plus proche de chaque repère. */
function reperes(corps) {
  if (corps.reperes) return corps.reperes;
  const m = new Map();
  const p = corps.sommets;
  for (const [nom, c] of Object.entries(REPERES)) {
    const cotes = nom.endsWith('G')
      ? [
          [nom, 1],
          [`${nom.slice(0, -1)}D`, -1],
        ]
      : [[nom, 1]];
    for (const [n, s] of cotes) {
      let mieux = Infinity;
      let k = 0;
      for (const i of visibles(corps)) {
        const d = (p[i * 3] - c[0] * s) ** 2 + (p[i * 3 + 1] - c[1]) ** 2 + (p[i * 3 + 2] - c[2]) ** 2;
        if (d < mieux) {
          mieux = d;
          k = i;
        }
      }
      m.set(n, k);
    }
  }
  corps.reperes = m;
  return m;
}
function sommetDe(perso, nom) {
  const m = reperes(perso.paquet.corps);
  if (!m.has(nom)) throw new Error(`Repère inconnu : ${nom}. Choix : ${[...m.keys()].join(', ')}`);
  return m.get(nom);
}

/** Sens de la peau en chaque sommet, dans le corps au repos. Les doublures partagent le même corps. */
const SENS = new WeakMap();
function sensPeau({ neutre, paquet }) {
  if (!SENS.has(neutre)) SENS.set(neutre, normales(neutre, paquet.corps.faces, 4));
  return SENS.get(neutre);
}

/**
 * Autour d'un repère, dans le corps au repos : n, le sens de la peau sur la largeur d'une paume ; etoffe, l'épaisseur de ce
 * qui la couvre. perso.habits : { portees, caches }, les vêtements ajustés et la peau qu'ils cachent.
 */
function lireLieu(perso, nom) {
  perso.lieux ??= new Map();
  if (perso.lieux.has(nom)) return perso.lieux.get(nom);
  const i = sommetDe(perso, nom);
  const p = perso.neutre;
  const sens = sensPeau(perso);
  const [x, y, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
  const propre = V().fromArray(sens, i * 3);
  const n = V();
  for (const v of visibles(perso.paquet.corps)) {
    if (Math.abs(p[v * 3] - x) > 0.035 || Math.hypot(p[v * 3] - x, p[v * 3 + 1] - y, p[v * 3 + 2] - z) > 0.035) continue;
    // Un pli voisin (dessous du menton, creux du coude) regarde ailleurs : il ne compte pas.
    if (propre.x * sens[v * 3] + propre.y * sens[v * 3 + 1] + propre.z * sens[v * 3 + 2] > 0.3) n.add({ x: sens[v * 3], y: sens[v * 3 + 1], z: sens[v * 3 + 2] });
  }
  const large = SENS_LARGE[nom.replace(/D$/, 'G')];
  if (large) n.set(nom.endsWith('D') ? -large[0] : large[0], large[1], large[2]);
  n.normalize();
  const couches = [];
  for (const { q } of perso.habits?.portees ?? [])
    for (let k = 0; k < q.length; k += 3) {
      const [a, b, c] = [q[k] - x, q[k + 1] - y, q[k + 2] - z];
      if (Math.abs(a) > 0.07 || Math.abs(b) > 0.07) continue;
      const h = a * n.x + b * n.y + c * n.z;
      if (h > 0 && h < 0.06 && a * a + b * b + c * c - h * h < 0.03 ** 2) couches.push(h);
    }
  couches.sort((a, b) => a - b);
  const lieu = { n, etoffe: couches.length > 3 ? couches[Math.floor(couches.length * 0.8)] : 0 };
  perso.lieux.set(nom, lieu);
  return lieu;
}

/** Un repère du corps dans la pose courante, dans le monde : p, sa place ; n, vers où regarde la peau ; etoffe, l'épaisseur du vêtement. */
export function lireRepere(perso, nom) {
  const { corps } = perso.paquet;
  const i = sommetDe(perso, nom);
  const { n: sens, etoffe } = lireLieu(perso, nom);
  const [v, p, n, a] = [V().fromArray(perso.neutre, i * 3), V(), V(), V()];
  const m = new THREE.Matrix4();
  const { bones, boneInverses } = perso.sq.squelette;
  for (let k = 0; k < 4; k++) {
    const w = corps.peau.poids[i * 4 + k] / 255;
    if (!w) continue;
    const o = corps.peau.os[i * 4 + k];
    m.multiplyMatrices(bones[o].matrixWorld, boneInverses[o]);
    p.addScaledVector(a.copy(v).applyMatrix4(m), w);
    n.addScaledVector(a.copy(sens).transformDirection(m), w);
  }
  return { p, n: n.normalize(), etoffe };
}

/** Position, dans le monde, d'un repère du corps dans la pose courante. */
export const positionRepere = (perso, nom) => lireRepere(perso, nom).p;

/**
 * Relief de la peau habillée autour d'un repère, dans la pose courante : une fonction qui donne la distance d'un point à cette peau,
 * négative dedans. vers : matrice du monde vers le repère de la main ; sauf : (nom d'os) => vrai pour ce qui ne compte pas.
 */
export function releverPeau(perso, nom, vers, sauf = () => false) {
  const { corps } = perso.paquet;
  const i = sommetDe(perso, nom);
  const p = perso.neutre;
  const { bones, boneInverses } = perso.sq.squelette;
  const m = bones.map((b, k) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, boneInverses[k]).premultiply(vers));
  const exclus = bones.map((b) => sauf(b.name));
  const [v, q, n, a] = [V(), V(), V(), V()];
  const cases = new Set();
  const points = [];
  /** Les points d'une couche, peau ou tissu : lieux, sens, os et poids de chacun. */
  const relever = (lieux, sens, os, poids, part, sommets) => {
    for (const s of sommets) {
      if (Math.abs(lieux[s * 3] - p[i * 3]) > 0.32 || Math.abs(lieux[s * 3 + 1] - p[i * 3 + 1]) > 0.32 || exclus[os[s * 4]]) continue;
      q.set(0, 0, 0);
      n.set(0, 0, 0);
      v.fromArray(lieux, s * 3);
      for (let k = 0; k < 4; k++) {
        const w = poids[s * 4 + k] * part;
        if (!w) continue;
        const o = os[s * 4 + k];
        q.addScaledVector(a.copy(v).applyMatrix4(m[o]), w);
        n.addScaledVector(a.fromArray(sens, s * 3).transformDirection(m[o]), w);
      }
      if (q.lengthSq() > 0.27 ** 2) continue;
      // Une main se contente d'un point tous les sept millimètres.
      const c = `${Math.round(q.x / 0.007)},${Math.round(q.y / 0.007)},${Math.round(q.z / 0.007)}`;
      if (cases.has(c)) continue;
      cases.add(c);
      n.normalize();
      points.push(q.x, q.y, q.z, n.x, n.y, n.z);
    }
  };
  const { portees = [], caches = null } = perso.habits ?? {};
  for (const { place, piece, q: lieux } of portees) {
    if (place === 'chaussures') continue;
    const { os, poids } = poidsPiece(piece, corps.peau);
    relever(
      lieux,
      sensPiece(piece, lieux),
      os,
      poids,
      1,
      Array.from({ length: lieux.length / 3 }, (_, k) => k),
    );
  }
  relever(p, sensPeau(perso), corps.peau.os, corps.peau.poids, 1 / 255, caches ? visibles(corps).filter((s) => !caches.has(s)) : visibles(corps));
  const l = Float32Array.from(points);
  return (x) => {
    let mieux = Infinity;
    let k = -1;
    for (let j = 0; j < l.length; j += 6) {
      const [dx, dy, dz] = [x.x - l[j], x.y - l[j + 1], x.z - l[j + 2]];
      const d = dx * dx + dy * dy + dz * dz;
      if (d < mieux) {
        mieux = d;
        k = j;
      }
    }
    return k < 0 ? 1 : (x.x - l[k]) * l[k + 3] + (x.y - l[k + 1]) * l[k + 4] + (x.z - l[k + 2]) * l[k + 5];
  };
}

/** Grosseur d'un membre, vêtement compris, à une part du chemin entre deux articulations : de quoi refermer une main dessus. */
export function grosseur(perso, de, vers, part) {
  const { corps } = perso.paquet;
  const { joints: j } = perso.sq;
  const axe = j[vers].clone().sub(j[de]);
  const long = axe.length();
  axe.divideScalar(long);
  const v = V();
  // Rayon moyen des points d'une tranche ; os : seulement la peau qui suit cet os.
  const mesurer = (p, sommets, os) => {
    let [total, n] = [0, 0];
    for (const i of sommets) {
      if (os !== null && corps.peau.os[i * 4] !== os) continue;
      v.fromArray(p, i * 3).sub(j[de]);
      const t = v.dot(axe);
      const r = v.addScaledVector(axe, -t).length();
      if (Math.abs(t - part * long) > 0.018 || r > 0.12) continue;
      total += r;
      n++;
    }
    return n > 3 ? total / n : 0;
  };
  const os = corps.os.findIndex((o) => o.nom === de);
  const nu = mesurer(perso.neutre, visibles(corps), os);
  const vetu = (perso.habits?.portees ?? []).map(({ q }) =>
    mesurer(
      q,
      Array.from({ length: q.length / 3 }, (_, i) => i),
      null,
    ),
  );
  return Math.max(nu || 0.03, ...vetu);
}
