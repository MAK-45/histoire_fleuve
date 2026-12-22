/**
 * Outils de géométrie communs aux styles.
 *
 * Conventions : unités en mètres, Y vers le haut, les objets regardent vers +Z,
 * origine au sol. Les UV sont exprimés en mètres : une trame de tissu ou un veinage
 * garde donc la même échelle sur toutes les pièces.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const lisse = (a, b, x) => {
  const t = borne((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Cloche centrée sur 0 : 1 au centre, presque 0 au-delà de 2 largeurs. */
export const cloche = (x, largeur) => Math.exp(-((x / largeur) ** 2));

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();

/** Recalcule des normales lisses en soudant les sommets confondus (coutures, pôles, arêtes arrondies). */
export function normalesSoudees(geo, precision = 1e5) {
  const pos = geo.attributes.position;
  const n = pos.count;
  const cles = new Map();
  const groupe = new Uint32Array(n);
  let nb = 0;
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(pos.getX(i) * precision)},${Math.round(pos.getY(i) * precision)},${Math.round(pos.getZ(i) * precision)}`;
    let g = cles.get(k);
    if (g === undefined) cles.set(k, (g = nb++));
    groupe[i] = g;
  }
  const cumul = new Float32Array(nb * 3);
  const index = geo.index;
  const tris = (index ? index.count : n) / 3;
  for (let t = 0; t < tris; t++) {
    const i0 = index ? index.getX(t * 3) : t * 3;
    const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;
    _a.fromBufferAttribute(pos, i0);
    _b.fromBufferAttribute(pos, i1).sub(_a);
    _c.fromBufferAttribute(pos, i2).sub(_a);
    _b.cross(_c);
    for (const i of [i0, i1, i2]) {
      const g = groupe[i] * 3;
      cumul[g] += _b.x;
      cumul[g + 1] += _b.y;
      cumul[g + 2] += _b.z;
    }
  }
  const nor = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const g = groupe[i] * 3;
    _a.set(cumul[g], cumul[g + 1], cumul[g + 2]);
    if (_a.lengthSq() < 1e-20) _a.set(0, 1, 0);
    _a.normalize().toArray(nor, i * 3);
  }
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return geo;
}

/** Retourne les faces d'un volume fermé si elles pointent vers l'intérieur. */
export function orienter(geo) {
  const pos = geo.attributes.position;
  const index = geo.index;
  const total = index ? index.count : pos.count;
  let volume = 0;
  for (let i = 0; i < total; i += 3) {
    _a.fromBufferAttribute(pos, index ? index.getX(i) : i);
    _b.fromBufferAttribute(pos, index ? index.getX(i + 1) : i + 1);
    _c.fromBufferAttribute(pos, index ? index.getX(i + 2) : i + 2);
    volume += _a.dot(_b.cross(_c));
  }
  if (volume < 0) inverserFaces(geo);
  return geo;
}

export function inverserFaces(geo) {
  if (geo.index) {
    const t = geo.index.array;
    for (let i = 0; i < t.length; i += 3) [t[i + 1], t[i + 2]] = [t[i + 2], t[i + 1]];
  } else {
    for (const attribut of Object.values(geo.attributes)) {
      const { array, itemSize: s } = attribut;
      for (let i = 0; i < array.length; i += s * 3) {
        for (let k = 0; k < s; k++) {
          [array[i + s + k], array[i + 2 * s + k]] = [array[i + 2 * s + k], array[i + s + k]];
        }
      }
    }
  }
  return geo;
}

/**
 * Surface paramétrique : fn(u, v, sortie, i, j) écrit un point pour u et v dans [0, 1].
 * Brique de base des tubes, tournages, coussins, coques, têtes et bustes.
 */
export function grille(nu, nv, fn, { ferme = false, inverser = false } = {}) {
  const l = nu + 1;
  const pos = new Float32Array(l * (nv + 1) * 3);
  const uv = new Float32Array(l * (nv + 1) * 2);
  const p = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      fn(i / nu, j / nv, p, i, j);
      p.toArray(pos, (j * l + i) * 3);
    }
  }
  // UV en mètres : longueur réelle en U, longueur moyenne cumulée en V.
  let longueurU = 0;
  const cumulV = new Float32Array(nv + 1);
  for (let j = 0; j <= nv; j++) {
    let u = 0;
    for (let i = 1; i <= nu; i++) {
      _a.fromArray(pos, (j * l + i) * 3);
      _b.fromArray(pos, (j * l + i - 1) * 3);
      u += _a.distanceTo(_b);
    }
    longueurU = Math.max(longueurU, u);
    if (j > 0) {
      let v = 0;
      for (let i = 0; i < nu; i++) {
        _a.fromArray(pos, (j * l + i) * 3);
        _b.fromArray(pos, ((j - 1) * l + i) * 3);
        v += _a.distanceTo(_b);
      }
      cumulV[j] = cumulV[j - 1] + v / nu;
    }
  }
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      uv[(j * l + i) * 2] = (i / nu) * longueurU;
      uv[(j * l + i) * 2 + 1] = cumulV[j];
    }
  }
  const index = [];
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * l + i;
      const c = a + l;
      index.push(a, a + 1, c, a + 1, c + 1, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(index);
  if (ferme) orienter(geo);
  if (inverser) inverserFaces(geo);
  return normalesSoudees(geo);
}

/** Courbe lisse passant par les points, ou ligne brisée si doux = false. */
export function courbe(points, doux = true) {
  const pts = points.map((p) => (p.isVector3 ? p : V(...p)));
  if (pts.length === 2) return new THREE.LineCurve3(pts[0], pts[1]);
  if (doux) return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const chemin = new THREE.CurvePath();
  for (let i = 1; i < pts.length; i++) chemin.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  return chemin;
}

/** Points et repères (tangente, normale, binormale) sans torsion le long d'une courbe. */
export function reperes(c, n, haut) {
  const pts = [];
  const T = [];
  const N = [];
  const B = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(c.getPointAt(t));
    T.push(c.getTangentAt(t).normalize());
  }
  const n0 = haut ? haut.clone() : Math.abs(T[0].y) < 0.9 ? V(0, 1, 0) : V(0, 0, 1);
  n0.addScaledVector(T[0], -n0.dot(T[0])).normalize();
  N.push(n0);
  for (let i = 1; i <= n; i++) {
    const axe = _a.crossVectors(T[i - 1], T[i]);
    const s = axe.length();
    const m = N[i - 1].clone();
    if (s > 1e-6) m.applyAxisAngle(axe.divideScalar(s), Math.atan2(s, T[i - 1].dot(T[i])));
    N.push(m.addScaledVector(T[i], -m.dot(T[i])).normalize());
  }
  for (let i = 0; i <= n; i++) B.push(V().crossVectors(T[i], N[i]));
  return { pts, T, N, B };
}

/**
 * Tube fermé à rayon variable. rayon : nombre, ou t => nombre, ou t => [rayonNormale, rayonBinormale].
 * bouts : 'ronds' (boudin) ou 'plats' (pièce sciée).
 */
export function tube(points, rayon, o = {}) {
  const { segL = 14, segR = 10, doux = true, bouts = 'ronds', haut, torsion = 0, boutK = 3, phase = 0 } = o;
  const c = points.getPointAt ? points : courbe(points, doux);
  const { pts, T, N, B } = reperes(c, segL, haut);
  const lire = (t) => {
    const r = typeof rayon === 'function' ? rayon(t) : rayon;
    return Array.isArray(r) ? r : [r, r];
  };
  const anneaux = [];
  if (bouts === 'ronds') {
    const [rn, rb] = lire(0);
    const r = Math.min(rn, rb);
    for (let k = 0; k < boutK; k++) {
      const a = (k / boutK) * (Math.PI / 2);
      anneaux.push({ i: 0, d: -Math.cos(a) * r, e: Math.sin(a), rn, rb });
    }
  } else anneaux.push({ i: 0, d: 0, e: 0, ...rayons(lire(0)) });
  for (let i = 0; i <= segL; i++) anneaux.push({ i, d: 0, e: 1, ...rayons(lire(i / segL)) });
  if (bouts === 'ronds') {
    const [rn, rb] = lire(1);
    const r = Math.min(rn, rb);
    for (let k = boutK - 1; k >= 0; k--) {
      const a = (k / boutK) * (Math.PI / 2);
      anneaux.push({ i: segL, d: Math.cos(a) * r, e: Math.sin(a), rn, rb });
    }
  } else anneaux.push({ i: segL, d: 0, e: 0, ...rayons(lire(1)) });
  const geo = grille(
    segR,
    anneaux.length - 1,
    (u, v, p, i, j) => {
      const q = anneaux[j];
      const a = u * Math.PI * 2 + phase + torsion * (q.i / segL);
      p.copy(pts[q.i])
        .addScaledVector(T[q.i], q.d)
        .addScaledVector(N[q.i], Math.cos(a) * q.rn * q.e)
        .addScaledVector(B[q.i], Math.sin(a) * q.rb * q.e);
    },
    { ferme: true },
  );
  return bouts === 'plats' ? arete(geo, 0.7) : geo;
}
const rayons = ([rn, rb]) => ({ rn, rb });

/** Sépare les normales aux arêtes vives (angle en radians) sans toucher aux zones lisses. */
export function arete(geo, angle = 0.6) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const pos = g.attributes.position;
  const seuil = Math.cos(angle);
  const faces = [];
  const parSommet = new Map();
  for (let i = 0; i < pos.count; i += 3) {
    _a.fromBufferAttribute(pos, i);
    _b.fromBufferAttribute(pos, i + 1).sub(_a);
    _c.fromBufferAttribute(pos, i + 2).sub(_a);
    const f = V().crossVectors(_b, _c);
    faces.push({ n: f, u: f.clone().normalize() });
    for (let k = 0; k < 3; k++) {
      const cle = cleSommet(pos, i + k);
      if (!parSommet.has(cle)) parSommet.set(cle, []);
      parSommet.get(cle).push(i / 3);
    }
  }
  const nor = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const moi = faces[Math.floor(i / 3)];
    const s = V();
    for (const f of parSommet.get(cleSommet(pos, i))) if (faces[f].u.dot(moi.u) >= seuil) s.add(faces[f].n);
    if (s.lengthSq() < 1e-20) s.copy(moi.u);
    s.normalize().toArray(nor, i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return g;
}
const cleSommet = (pos, i) => `${Math.round(pos.getX(i) * 1e5)},${Math.round(pos.getY(i) * 1e5)},${Math.round(pos.getZ(i) * 1e5)}`;

/** Boîte aux arêtes arrondies, assez subdivisée pour être déformée ensuite. UV en mètres, fil selon le grand axe. */
export function boite(w, h, d, r = 0.01, { coin = 3, plat = 1, decalUV = 0 } = {}) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const demi = [w / 2, h / 2, d / 2];
  const interieur = demi.map((x) => x - r);
  const graduer = (axe) => {
    const I = interieur[axe];
    const D = demi[axe];
    const g = [];
    for (let k = 0; k < coin; k++) g.push(-D + (r * k) / coin);
    const nb = Math.max(1, Math.round(plat * Math.min(12, 1 + I * 8)));
    for (let k = 0; k <= nb; k++) g.push(-I + (2 * I * k) / nb);
    for (let k = 1; k <= coin; k++) g.push(I + (r * k) / coin);
    return g;
  };
  const pos = [];
  const uv = [];
  const index = [];
  const q = [0, 0, 0];
  const n = V();
  for (const [axeC, signe] of [
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [2, 1],
    [2, -1],
  ]) {
    let axeA = (axeC + 1) % 3;
    let axeB = (axeC + 2) % 3;
    // U suit toujours le plus grand côté de la face : le fil du bois court dans la longueur.
    if (demi[axeB] > demi[axeA]) [axeA, axeB] = [axeB, axeA];
    const ga = graduer(axeA);
    const gb = graduer(axeB);
    const base = pos.length / 3;
    for (const b of gb) {
      for (const a of ga) {
        q[axeA] = a;
        q[axeB] = b;
        q[axeC] = signe * demi[axeC];
        const c = q.map((x, k) => borne(x, -interieur[k], interieur[k]));
        n.set(q[0] - c[0], q[1] - c[1], q[2] - c[2]).normalize();
        pos.push(c[0] + n.x * r, c[1] + n.y * r, c[2] + n.z * r);
        uv.push(a + decalUV, b + axeC * 0.37 + signe * 0.13 + decalUV * 1.7);
      }
    }
    const L = ga.length;
    const pair = (axeA + 1) % 3 === axeB ? signe : -signe;
    for (let j = 0; j < gb.length - 1; j++) {
      for (let i = 0; i < L - 1; i++) {
        const a = base + j * L + i;
        const c = a + L;
        if (pair > 0) index.push(a, a + 1, c, a + 1, c + 1, c);
        else index.push(a, c, a + 1, a + 1, c, c + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  return normalesSoudees(geo);
}

/** Solide de révolution autour de Y. profil : [[rayon, hauteur], ...] de bas en haut. */
export function tournage(profil, seg = 24, { doux = true, sub = 6, angle = null } = {}) {
  const c = doux ? new THREE.SplineCurve(profil.map(([x, y]) => new THREE.Vector2(x, y))) : null;
  const n = doux ? (profil.length - 1) * sub : profil.length - 1;
  const geo = grille(
    seg,
    n,
    (u, v, p, i, j) => {
      const q = doux ? c.getPoint(v) : { x: profil[j][0], y: profil[j][1] };
      const a = u * Math.PI * 2;
      const r = Math.max(0, q.x);
      p.set(Math.cos(a) * r, q.y, -Math.sin(a) * r);
    },
    { ferme: true },
  );
  return angle ? arete(geo, angle) : geo;
}

/** Superellipsoïde : de la boule (e = 1) au coussin ou au pavé mou (e < 1). */
export function ellipsoide(rx, ry, rz, { e1 = 1, e2 = 1, nu = 24, nv = 16 } = {}) {
  const puis = (x, e) => Math.sign(x) * Math.abs(x) ** e;
  return grille(
    nu,
    nv,
    (u, v, p) => {
      const a = u * Math.PI * 2;
      const b = (v - 0.5) * Math.PI;
      const c = puis(Math.cos(b), e1);
      p.set(rx * c * puis(Math.cos(a), e2), ry * puis(Math.sin(b), e1), rz * c * puis(Math.sin(a), e2));
    },
    { ferme: true },
  );
}

/** Coussin : galette rectangulaire renflée au centre, coins pincés. */
export function coussin(w, h, d, { nu = 22, nv = 22, gonfle = 0.5, pince = 0.12, bas = 1 } = {}) {
  const demi = (signe) =>
    grille(
      nu,
      nv,
      (u, v, p) => {
        const x = u * 2 - 1;
        const z = v * 2 - 1;
        const bord = ((1 - x ** 4) * (1 - z ** 4)) ** gonfle;
        const pli = 1 - pince * (x * x * z * z);
        const e = signe > 0 ? bord : bord * bas;
        // Les bords droits rentrent légèrement, comme sur un vrai coussin.
        p.set((x * w * pli * (1 - 0.04 * (1 - z * z) * Math.abs(x))) / 2, (signe * e * h) / 2, (z * d * pli * (1 - 0.04 * (1 - x * x) * Math.abs(z))) / 2);
      },
      { inverser: signe > 0 },
    );
  return normalesSoudees(fusion([demi(1), demi(-1)]));
}

/** Plaque découpée dans une silhouette 2D, centrée sur l'épaisseur. */
export function plaque(forme, ep, { biseau = 0, seg = 8, segB = 1 } = {}) {
  const g = new THREE.ExtrudeGeometry(forme, {
    depth: Math.max(1e-4, ep - 2 * biseau),
    bevelEnabled: biseau > 0,
    bevelSize: biseau,
    bevelThickness: biseau,
    bevelOffset: -biseau,
    bevelSegments: segB,
    curveSegments: seg,
  });
  g.translate(0, 0, -ep / 2 + biseau);
  return g;
}

/** Silhouette 2D à partir d'une liste de points ; doux = contour arrondi. */
export function forme(points, doux = false) {
  const pts = points.map(([x, y]) => new THREE.Vector2(x, y));
  const s = new THREE.Shape();
  if (doux) {
    s.moveTo(pts[0].x, pts[0].y);
    s.splineThru([...pts.slice(1), pts[0]]);
  } else s.setFromPoints(pts);
  return s;
}

/** Rectangle à coins arrondis, centré. */
export function rectangle(w, h, r = 0.01) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Applique fn(point, normale, i) à chaque sommet puis recalcule les normales. */
export function deformer(geo, fn, { normales = true } = {}) {
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (nor) n.fromBufferAttribute(nor, i);
    fn(p, n, i);
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  pos.needsUpdate = true;
  geo.computeBoundingSphere();
  return normales ? normalesSoudees(geo) : geo;
}

/** Couleur par sommet : teinte unique ou fn(point, normale, couleur, i). */
export function teinter(geo, couleur) {
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const t = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const fixe = typeof couleur === 'function' ? null : new THREE.Color(couleur);
  for (let i = 0; i < pos.count; i++) {
    if (fixe) c.copy(fixe);
    else {
      p.fromBufferAttribute(pos, i);
      if (nor) n.fromBufferAttribute(nor, i);
      couleur(p, n, c, i);
    }
    c.toArray(t, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(t, 3));
  return geo;
}

/** Fusionne des géométries hétérogènes en gardant seulement leurs attributs communs. */
export function fusion(liste) {
  const geos = liste.flat(Infinity).filter(Boolean);
  if (geos.length === 1) return geos[0];
  const communs = Object.keys(geos[0].attributes).filter((k) => geos.every((g) => g.attributes[k]));
  const tous = geos.map((g) => {
    const s = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(s.attributes)) if (!communs.includes(k)) s.deleteAttribute(k);
    s.morphAttributes = {};
    return s;
  });
  return mergeGeometries(tous, false);
}

/** Place une géométrie : position, rotation (radians) et échelle. */
export function placer(geo, pos = [0, 0, 0], rot = [0, 0, 0], ech = [1, 1, 1]) {
  const e = typeof ech === 'number' ? [ech, ech, ech] : ech;
  const m = new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(...e));
  geo.applyMatrix4(m);
  if (e[0] * e[1] * e[2] < 0) inverserFaces(geo);
  return geo;
}

/** Compte les triangles réellement dessinés dans un objet. */
export function compterTriangles(objet) {
  let n = 0;
  objet.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    const g = o.geometry;
    const t = (g.index ? g.index.count : g.attributes.position.count) / 3;
    n += t * (o.isInstancedMesh ? o.count : 1);
  });
  return Math.round(n);
}

/** Libère la mémoire GPU d'un objet et de ses enfants (les matériaux partagés sont marqués userData.partage). */
export function liberer(objet) {
  objet.traverse((o) => {
    if (o.geometry && !o.geometry.userData.partage) o.geometry.dispose();
    if (o.skeleton) o.skeleton.dispose();
    for (const m of [o.material].flat()) if (m && !m.userData.partage) m.dispose();
  });
}

/** Repère dont l'origine est au milieu de AB, Y le long de AB et Z du côté de « avant ». */
export function repereEntre(a, b, avant = [0, 0, 1]) {
  const A = a.isVector3 ? a : V(...a);
  const B = b.isVector3 ? b : V(...b);
  const y = B.clone().sub(A).normalize();
  const z = avant.isVector3 ? avant.clone() : V(...avant);
  z.addScaledVector(y, -z.dot(y));
  if (z.lengthSq() < 1e-8) z.set(1, 0, 0).addScaledVector(y, -y.x);
  z.normalize();
  const x = V().crossVectors(y, z);
  return new THREE.Matrix4().makeBasis(x, y, z).setPosition(A.clone().add(B).multiplyScalar(0.5));
}

/**
 * Pièce droite de a vers b. l et e : largeur et épaisseur, en nombre ou [début, fin] pour un effilé.
 * Renvoie la géométrie déjà placée ; userData.repere permet d'y accrocher traits et détails.
 */
export function poutre(a, b, l, e, { r = 0.004, coin = 2, plat = 1, avant, decalUV = 0 } = {}) {
  const A = a.isVector3 ? a : V(...a);
  const B = b.isVector3 ? b : V(...b);
  const L = A.distanceTo(B);
  const [l0, l1] = Array.isArray(l) ? l : [l, l];
  const [e0, e1] = Array.isArray(e) ? e : [e, e];
  const lm = Math.max(l0, l1);
  const em = Math.max(e0, e1);
  const g = boite(lm, L, em, r, { coin, plat, decalUV });
  if (l0 !== l1 || e0 !== e1) {
    deformer(g, (p) => {
      const t = p.y / L + 0.5;
      p.x *= mix(l0, l1, t) / lm;
      p.z *= mix(e0, e1, t) / em;
    });
  }
  const repere = repereEntre(A, B, avant);
  g.applyMatrix4(repere);
  g.userData.repere = repere;
  g.userData.longueur = L;
  return g;
}

/** Subdivise les grands triangles pour qu'une plaque puisse se courber sans cassure. */
export function mailler(geo, taille) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  for (let passe = 0; passe < 6; passe++) {
    const noms = Object.keys(g.attributes);
    const src = noms.map((k) => g.attributes[k]);
    const dst = noms.map(() => []);
    const n = g.attributes.position.count;
    let coupe = false;
    const lire = (i) => src.map((a) => Array.from({ length: a.itemSize }, (_, k) => a.array[i * a.itemSize + k]));
    const milieu = (p, q) => p.map((x, k) => x.map((y, m) => (y + q[k][m]) / 2));
    const ecrire = (...sommets) => {
      for (const s of sommets) s.forEach((x, k) => dst[k].push(...x));
    };
    const pi = noms.indexOf('position');
    const dist = (p, q) => Math.hypot(p[pi][0] - q[pi][0], p[pi][1] - q[pi][1], p[pi][2] - q[pi][2]);
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [lire(i), lire(i + 1), lire(i + 2)];
      const ab = dist(a, b) > taille;
      const bc = dist(b, c) > taille;
      const ca = dist(c, a) > taille;
      if (!ab && !bc && !ca) {
        ecrire(a, b, c);
        continue;
      }
      coupe = true;
      const mab = ab && milieu(a, b);
      const mbc = bc && milieu(b, c);
      const mca = ca && milieu(c, a);
      if (ab && bc && ca) ecrire(a, mab, mca, mab, b, mbc, mca, mbc, c, mab, mbc, mca);
      else if (ab && bc) ecrire(a, mab, c, mab, mbc, c, mab, b, mbc);
      else if (bc && ca) ecrire(a, b, mbc, a, mbc, mca, mca, mbc, c);
      else if (ca && ab) ecrire(a, mab, mca, mab, b, c, mab, c, mca);
      else if (ab) ecrire(a, mab, c, mab, b, c);
      else if (bc) ecrire(a, b, mbc, a, mbc, c);
      else ecrire(a, b, mca, mca, b, c);
    }
    const suite = new THREE.BufferGeometry();
    noms.forEach((k, i) => suite.setAttribute(k, new THREE.Float32BufferAttribute(dst[i], src[i].itemSize)));
    g = suite;
    if (!coupe) break;
  }
  return g;
}
