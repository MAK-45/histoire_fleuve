// Fabriques de géométries courantes, complémentaires de l'atelier de sculpture.

import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  LatheGeometry,
  Matrix4,
  Quaternion,
  Euler,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Trait en volume, effilé aux bouts : sourcil, ride, cordage, branche…
 *   points  [[x, y, z], …]
 *   rayon   nombre, ou fonction (u de 0 à 1) => rayon
 */
export function trait3D(points, rayon = 0.001, { segments = 32, cotes = 6, effile = 0 } = {}) {
  const courbe = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const reperes = courbe.computeFrenetFrames(segments, false);
  const pos = [];
  const nor = [];
  const uvs = [];
  const idx = [];
  const p = new Vector3();
  const n = new Vector3();
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    courbe.getPointAt(u, p);
    let r = typeof rayon === "function" ? rayon(u) : rayon;
    if (effile) r *= Math.min(1, Math.sqrt(Math.min(u, 1 - u) / effile + 1e-4));
    for (let j = 0; j < cotes; j++) {
      const a = (j / cotes) * Math.PI * 2;
      n.set(0, 0, 0)
        .addScaledVector(reperes.normals[i], Math.cos(a))
        .addScaledVector(reperes.binormals[i], Math.sin(a));
      pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
      nor.push(n.x, n.y, n.z);
      uvs.push(u, j / cotes);
      if (i < segments) {
        const a0 = i * cotes + j;
        const a1 = i * cotes + ((j + 1) % cotes);
        idx.push(a0, a1, a0 + cotes, a1, a1 + cotes, a0 + cotes);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  g.setIndex(idx);
  return g;
}

/** Objet tourné (vase, lampe, pied de lit) : profil [[rayon, hauteur], …]. */
export const tour = (profil, segments = 32) =>
  new LatheGeometry(
    profil.map(([r, h]) => new Vector2(Math.max(r, 0.0001), h)),
    segments,
  );

const m = new Matrix4();
const q = new Quaternion();
const e = new Euler();
const vp = new Vector3();
const vs = new Vector3();

/** Matrice de placement : position, rotation [x, y, z] en radians, échelle. */
export function placement(p = [0, 0, 0], r = [0, 0, 0], s = 1) {
  return m
    .compose(vp.set(...p), q.setFromEuler(e.set(...r)), typeof s === "number" ? vs.set(s, s, s) : vs.set(...s))
    .clone();
}

/**
 * Soude plusieurs géométries en une seule, chacune avec sa couleur.
 *   pieces : [{ geo, p, r, s, couleur }]
 * À utiliser avec encre({ sommets: true }).
 */
export function souder(pieces) {
  const c = new Color();
  const geos = pieces.map(({ geo, p, r, s, couleur = 0xffffff }) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const nom of Object.keys(g.attributes)) if (nom !== "position" && nom !== "normal") g.deleteAttribute(nom);
    g.applyMatrix4(placement(p, r, s));
    c.set(couleur);
    const n = g.attributes.position.count;
    const t = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) t.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new BufferAttribute(t, 3));
    return g;
  });
  return mergeGeometries(geos);
}
