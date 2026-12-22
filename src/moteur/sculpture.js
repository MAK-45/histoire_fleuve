// Atelier de sculpture : on empile des volumes simples (boules, capsules,
// ellipsoïdes…) fondus les uns dans les autres, puis on en tire un maillage
// lisse. Sert aux corps, visages, animaux, nuages, tissus, oreillers…
//
//   const s = new Sculpture({ symetrique: true });
//   s.ellipsoide([0, 1, 0], [0.2, 0.3, 0.15], { os: "thorax", fondu: 0.04 });
//   s.capsule([0.2, 1.2, 0], [0.4, 0.9, 0], 0.05, 0.04, { os: "brasG" });
//   s.boule([0.03, 1.5, 0.1], 0.01, { creux: true });
//   const geometrie = s.mailler({ pas: 0.01 });
//
// Unités : mètres. Chaque volume accepte :
//   fondu   rayon de raccord avec ce qui précède (0 = arête nette)
//   creux   true pour retirer la matière au lieu d'en ajouter
//   os      nom de l'os qui entraîne ce volume (peau articulée)
//   teinte  couleur [r, g, b] (sinon la couleur de la matière)
//   rot     rotation [x, y, z] en radians (ellipsoïde, tore, boîte)
// Avec symetrique, on ne décrit que le côté gauche du sujet (x > 0) ; les os
// terminés par G sont recopiés en D de l'autre côté.

import { BufferAttribute, BufferGeometry, Euler, Matrix3, Matrix4 } from "three";

const BOULE = 0;
const ELLIPSOIDE = 1;
const CAPSULE = 2;
const TORE = 3;
const BOITE = 4;

/** Grossit la maille de toutes les sculptures : contrôles rapides, appareils modestes. */
export const finesse = { facteur: 1 };

const eulerTmp = new Euler();
const m4 = new Matrix4();
const m3 = new Matrix3();

function rotationInverse(rot) {
  if (!rot) return null;
  m3.setFromMatrix4(m4.makeRotationFromEuler(eulerTmp.set(...rot))).transpose();
  return Float64Array.from(m3.elements); // rangée par colonnes
}

function distancePrimitive(p, x, y, z) {
  const a = p.a;
  if (p.type === CAPSULE) {
    // Cône à bouts ronds (Inigo Quilez, sdRoundCone)
    const px = x - a[0];
    const py = y - a[1];
    const pz = z - a[2];
    const yy = px * a[3] + py * a[4] + pz * a[5];
    const zz = yy - a[6];
    const wx = px * a[6] - a[3] * yy;
    const wy = py * a[6] - a[4] * yy;
    const wz = pz * a[6] - a[5] * yy;
    const x2 = wx * wx + wy * wy + wz * wz;
    const y2 = yy * yy * a[6];
    const z2 = zz * zz * a[6];
    const k = Math.sign(a[9]) * a[9] * a[9] * x2;
    if (Math.sign(zz) * a[7] * z2 > k) return Math.sqrt(x2 + z2) * a[8] - a[11];
    if (Math.sign(yy) * a[7] * y2 < k) return Math.sqrt(x2 + y2) * a[8] - a[10];
    return (Math.sqrt(x2 * a[7] * a[8]) + yy * a[9]) * a[8] - a[10];
  }
  let px = x - a[0];
  let py = y - a[1];
  let pz = z - a[2];
  if (p.type === BOULE) return Math.sqrt(px * px + py * py + pz * pz) - a[3];
  const r = p.rot;
  if (r) {
    const tx = r[0] * px + r[3] * py + r[6] * pz;
    const ty = r[1] * px + r[4] * py + r[7] * pz;
    pz = r[2] * px + r[5] * py + r[8] * pz;
    px = tx;
    py = ty;
  }
  if (p.type === ELLIPSOIDE) {
    const ux = px * a[3];
    const uy = py * a[4];
    const uz = pz * a[5];
    const k0 = Math.sqrt(ux * ux + uy * uy + uz * uz);
    if (k0 < 1e-6) return -a[6];
    const vx = ux * a[3];
    const vy = uy * a[4];
    const vz = uz * a[5];
    return (k0 * (k0 - 1)) / Math.sqrt(vx * vx + vy * vy + vz * vz);
  }
  if (p.type === TORE) {
    const q = Math.sqrt(px * px + pz * pz) - a[3];
    return Math.sqrt(q * q + py * py) - a[4];
  }
  // Boîte aux arêtes arrondies
  const qx = Math.abs(px) - a[3] + a[6];
  const qy = Math.abs(py) - a[4] + a[6];
  const qz = Math.abs(pz) - a[5] + a[6];
  const mx = Math.max(qx, 0);
  const my = Math.max(qy, 0);
  const mz = Math.max(qz, 0);
  return Math.sqrt(mx * mx + my * my + mz * mz) + Math.min(Math.max(qx, qy, qz), 0) - a[6];
}

function fondre(d1, d2, k) {
  if (k <= 0) return Math.min(d1, d2);
  const h = Math.max(k - Math.abs(d1 - d2), 0) / k;
  return Math.min(d1, d2) - h * h * k * 0.25;
}

export class Sculpture {
  constructor({ symetrique = false } = {}) {
    this.symetrique = symetrique;
    this.volumes = [];
  }

  #ajouter(type, a, centre, portee, o = {}) {
    this.volumes.push({
      type,
      a: Float64Array.from(a),
      rot: rotationInverse(o.rot),
      k: o.fondu ?? 0.02,
      creux: !!o.creux,
      os: o.os ?? null,
      teinte: o.teinte ?? null,
      centre,
      portee,
    });
    return this;
  }

  boule(c, r, o) {
    return this.#ajouter(BOULE, [...c, r], c, r, o);
  }

  ellipsoide(c, [rx, ry, rz], o) {
    const m = Math.max(rx, ry, rz);
    return this.#ajouter(ELLIPSOIDE, [...c, 1 / rx, 1 / ry, 1 / rz, Math.min(rx, ry, rz)], c, m, o);
  }

  capsule(a, b, r1, r2 = r1, o) {
    if (typeof r2 === "object") [o, r2] = [r2, r1];
    const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l2 = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2;
    if (l2 < 1e-10) return this.boule(a, Math.max(r1, r2), o);
    const rr = r1 - r2;
    const a2 = l2 - rr * rr;
    if (a2 <= 0) return r1 > r2 ? this.boule(a, r1, o) : this.boule(b, r2, o);
    return this.#ajouter(
      CAPSULE,
      [...a, ...ba, l2, a2, 1 / l2, rr, r1, r2],
      [a[0] + ba[0] / 2, a[1] + ba[1] / 2, a[2] + ba[2] / 2],
      Math.sqrt(l2) / 2 + Math.max(r1, r2),
      o,
    );
  }

  tore(c, grand, petit, o) {
    return this.#ajouter(TORE, [...c, grand, petit], c, grand + petit, o);
  }

  boite(c, [dx, dy, dz], arrondi = 0.01, o) {
    return this.#ajouter(BOITE, [...c, dx, dy, dz, Math.min(arrondi, dx, dy, dz)], c, Math.hypot(dx, dy, dz), o);
  }

  /** Chaîne de capsules : points [[x, y, z, rayon], …]. */
  cordon(points, o) {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay, az, ar] = points[i - 1];
      const [bx, by, bz, br] = points[i];
      this.capsule([ax, ay, az], [bx, by, bz], ar, br, o);
    }
    return this;
  }

  distance(x, y, z, liste = null) {
    if (this.symetrique && x < 0) x = -x;
    const v = this.volumes;
    let d = 1e9;
    const n = liste ? liste.length : v.length;
    for (let i = 0; i < n; i++) {
      const p = v[liste ? liste[i] : i];
      const di = distancePrimitive(p, x, y, z);
      d = p.creux ? -fondre(-d, di, p.k) : fondre(d, di, p.k);
    }
    return d;
  }

  bornes(marge) {
    const min = [1e9, 1e9, 1e9];
    const max = [-1e9, -1e9, -1e9];
    for (const p of this.volumes) {
      if (p.creux) continue;
      for (let i = 0; i < 3; i++) {
        min[i] = Math.min(min[i], p.centre[i] - p.portee - marge);
        max[i] = Math.max(max[i], p.centre[i] + p.portee + marge);
      }
    }
    if (this.symetrique) {
      max[0] = Math.max(max[0], -min[0]);
      min[0] = -max[0];
    }
    return { min, max };
  }

  /**
   * Transforme la sculpture en BufferGeometry.
   *   pas      finesse en mètres (0.01 pour un corps, 0.003 pour un visage)
   *   os       tableau des noms d'os : ajoute skinIndex et skinWeight
   *   souplesse largeur de pliure aux articulations, en mètres
   *   teinte   couleur par défaut : ajoute l'attribut color
   *   peindre  (x, y, z, nx, ny, nz, couleur) => couleur, retouche par point
   *   nettete  finesse des limites de couleur, en mètres
   *   lissage  adoucit les normales sur cette distance (m) : ombres plus franches
   */
  mailler({
    pas = 0.01,
    os = null,
    souplesse = 0.022,
    teinte = null,
    peindre = null,
    nettete = 0.003,
    lissage = 0,
  } = {}) {
    pas *= finesse.facteur;
    const B = 8;
    const v = this.volumes;
    const kMax = v.reduce((m, p) => Math.max(m, p.k), 0);
    const { min, max } = this.bornes(pas * 2 + kMax * 0.3);
    // Grille centrée sur x = 0 pour que la symétrie soit exacte.
    const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / pas / B) * B + 1);
    if (this.symetrique) min[0] = -((n[0] - 1) / 2) * pas;
    const [nx, ny, nz] = n;
    const nxy = nx * ny;
    const valeurs = new Float32Array(nxy * nz).fill(NaN);
    const milieu = (nx - 1) / 2;
    const demi = (Math.sqrt(3) * B * pas) / 2;

    const actifs = [];
    const dists = new Float64Array(v.length);
    for (let bz = 0; bz < nz - 1; bz += B)
      for (let by = 0; by < ny - 1; by += B)
        for (let bx = 0; bx < nx - 1; bx += B) {
          const cx = min[0] + (bx + B / 2) * pas;
          const cy = min[1] + (by + B / 2) * pas;
          const cz = min[2] + (bz + B / 2) * pas;
          const sx = this.symetrique ? Math.abs(cx) : cx;
          let plein = 1e9;
          let d = 1e9;
          for (let i = 0; i < v.length; i++) {
            const p = v[i];
            const di = (dists[i] = distancePrimitive(p, sx, cy, cz));
            if (p.creux) d = -fondre(-d, di, p.k);
            else {
              plein = Math.min(plein, di);
              d = fondre(d, di, p.k);
            }
          }
          if (Math.abs(d) > demi * 1.6 + kMax * 0.25) continue;
          const liste = [];
          for (let i = 0; i < v.length; i++) {
            const p = v[i];
            const limite = p.creux ? demi * 1.5 + p.k : plein + demi * 2.6 + p.k + kMax * 0.5;
            if (dists[i] < limite) liste.push(i);
          }
          const l = Int32Array.from(liste);
          actifs.push([bx, by, bz, l]);
          for (let z = bz; z <= bz + B; z++)
            for (let y = by; y <= by + B; y++)
              for (let x = bx; x <= bx + B; x++) {
                const i = x + y * nx + z * nxy;
                if (valeurs[i] === valeurs[i]) continue;
                const val = this.distance(min[0] + x * pas, min[1] + y * pas, min[2] + z * pas, l);
                valeurs[i] = val;
                if (this.symetrique) valeurs[2 * milieu - x + y * nx + z * nxy] = val;
              }
        }

    // Un sommet par cellule traversée par la surface (« surface nets »).
    const sommets = new Int32Array(nxy * nz).fill(-1);
    const positions = [];
    const normales = [];
    const couleurs = teinte ? [] : null;
    const indicesOs = os ? [] : null;
    const poidsOs = os ? [] : null;
    const rangOs = os ? new Map(os.map((nom, i) => [nom, i])) : null;
    const coins = [0, 1, nx, nx + 1, nxy, nxy + 1, nxy + nx, nxy + nx + 1];
    const e = pas * 0.35;
    let total = 0;

    for (const [bx, by, bz, l] of actifs)
      for (let z = bz; z < bz + B; z++)
        for (let y = by; y < by + B; y++)
          for (let x = bx; x < bx + B; x++) {
            const i = x + y * nx + z * nxy;
            let masque = 0;
            for (let c = 0; c < 8; c++) if (valeurs[i + coins[c]] < 0) masque |= 1 << c;
            if (masque === 0 || masque === 255) continue;
            let sx = 0;
            let sy = 0;
            let sz = 0;
            let nb = 0;
            for (let axe = 0; axe < 3; axe++) {
              const bit = 1 << axe;
              for (let c = 0; c < 8; c++) {
                if (c & bit) continue;
                const c2 = c | bit;
                if (((masque >> c) & 1) === ((masque >> c2) & 1)) continue;
                const v1 = valeurs[i + coins[c]];
                const v2 = valeurs[i + coins[c2]];
                const f = v1 / (v1 - v2);
                sx += (c & 1) + (axe === 0 ? f : 0);
                sy += ((c >> 1) & 1) + (axe === 1 ? f : 0);
                sz += ((c >> 2) & 1) + (axe === 2 ? f : 0);
                nb++;
              }
            }
            let px = min[0] + (x + sx / nb) * pas;
            let py = min[1] + (y + sy / nb) * pas;
            let pz = min[2] + (z + sz / nb) * pas;
            let gx = 0;
            let gy = 0;
            let gz = 0;
            for (let tour = 0; tour < 2; tour++) {
              gx = this.distance(px + e, py, pz, l) - this.distance(px - e, py, pz, l);
              gy = this.distance(px, py + e, pz, l) - this.distance(px, py - e, pz, l);
              gz = this.distance(px, py, pz + e, l) - this.distance(px, py, pz - e, l);
              const g = Math.hypot(gx, gy, gz) || 1;
              gx /= g;
              gy /= g;
              gz /= g;
              if (tour === 0) {
                const d = this.distance(px, py, pz, l);
                const r = Math.max(-pas * 0.5, Math.min(pas * 0.5, d));
                px -= gx * r;
                py -= gy * r;
                pz -= gz * r;
              }
            }
            if (lissage) {
              const f = lissage;
              let hx = this.distance(px + f, py, pz, l) - this.distance(px - f, py, pz, l);
              let hy = this.distance(px, py + f, pz, l) - this.distance(px, py - f, pz, l);
              let hz = this.distance(px, py, pz + f, l) - this.distance(px, py, pz - f, l);
              const h = Math.hypot(hx, hy, hz) || 1;
              hx = gx * 0.35 + (hx / h) * 0.65;
              hy = gy * 0.35 + (hy / h) * 0.65;
              hz = gz * 0.35 + (hz / h) * 0.65;
              const g = Math.hypot(hx, hy, hz) || 1;
              gx = hx / g;
              gy = hy / g;
              gz = hz / g;
            }
            // Le sommet reste dans sa cellule, sinon des triangles se retournent.
            px = Math.min(Math.max(px, min[0] + x * pas), min[0] + (x + 1) * pas);
            py = Math.min(Math.max(py, min[1] + y * pas), min[1] + (y + 1) * pas);
            pz = Math.min(Math.max(pz, min[2] + z * pas), min[2] + (z + 1) * pas);
            sommets[i] = total++;
            positions.push(px, py, pz);
            normales.push(gx, gy, gz);
            if (couleurs || os) {
              const ax = this.symetrique ? Math.abs(px) : px;
              let sommeC = 0;
              let r = 0;
              let g = 0;
              let b = 0;
              const cumul = new Map();
              let proche = 1e9;
              for (let j = 0; j < l.length; j++) {
                if (v[l[j]].creux) continue;
                dists[j] = distancePrimitive(v[l[j]], ax, py, pz);
                if (dists[j] < proche) proche = dists[j];
              }
              for (let j = 0; j < l.length; j++) {
                const p = v[l[j]];
                if (p.creux) {
                  if (!couleurs || !p.teinte) continue;
                  // Un creux teinté colore sa paroi.
                  const dc = Math.abs(distancePrimitive(p, ax, py, pz));
                  const w = Math.exp(-((dc / (nettete * 0.42)) ** 2)) * 9;
                  sommeC += w;
                  r += p.teinte[0] * w;
                  g += p.teinte[1] * w;
                  b += p.teinte[2] * w;
                  continue;
                }
                const ecart = dists[j] - proche;
                if (couleurs) {
                  const w = Math.exp(-ecart / nettete);
                  const c = p.teinte ?? teinte;
                  sommeC += w;
                  r += c[0] * w;
                  g += c[1] * w;
                  b += c[2] * w;
                }
                if (os && p.os) {
                  const w = Math.exp(-ecart / souplesse);
                  if (w > 0.004) {
                    let nom = p.os;
                    if (this.symetrique && px < 0 && nom.endsWith("G")) nom = nom.slice(0, -1) + "D";
                    // Près de l'axe, un os pair partage son influence.
                    cumul.set(nom, Math.max(cumul.get(nom) ?? 0, w));
                  }
                }
              }
              if (couleurs) {
                let c = [r / sommeC, g / sommeC, b / sommeC];
                if (peindre) c = peindre(px, py, pz, gx, gy, gz, c) ?? c;
                couleurs.push(c[0], c[1], c[2]);
              }
              if (os) {
                const tri = [...cumul].sort((q, s) => s[1] - q[1]).slice(0, 4);
                const s = tri.reduce((acc, [, w]) => acc + w, 0) || 1;
                for (let q = 0; q < 4; q++) {
                  indicesOs.push(q < tri.length ? rangOs.get(tri[q][0]) : 0);
                  poidsOs.push(q < tri.length ? tri[q][1] / s : tri.length ? 0 : +(q === 0));
                }
              }
            }
          }

    // Une face par arête de grille traversée.
    const faces = [];
    // Accord entre une facette et les normales de ses sommets (> 0 : bien orientée).
    const accord = (a, b, c) => {
      const p = positions;
      const ux = p[b * 3] - p[a * 3];
      const uy = p[b * 3 + 1] - p[a * 3 + 1];
      const uz = p[b * 3 + 2] - p[a * 3 + 2];
      const wx = p[c * 3] - p[a * 3];
      const wy = p[c * 3 + 1] - p[a * 3 + 1];
      const wz = p[c * 3 + 2] - p[a * 3 + 2];
      const fx = uy * wz - uz * wy;
      const fy = uz * wx - ux * wz;
      const fz = ux * wy - uy * wx;
      const l = Math.hypot(fx, fy, fz) || 1;
      let pire = 1;
      for (const q of [a, b, c])
        pire = Math.min(pire, (fx * normales[q * 3] + fy * normales[q * 3 + 1] + fz * normales[q * 3 + 2]) / l);
      return pire;
    };
    // Deux façons de couper un quadrilatère : on garde la mieux orientée.
    const quadrilatere = (a, b, c, d) => {
      const un = Math.min(accord(a, b, c), accord(a, c, d));
      if (un > 0.6 || un >= Math.min(accord(b, c, d), accord(b, d, a))) faces.push(a, b, c, a, c, d);
      else faces.push(b, c, d, b, d, a);
    };
    const pasAxe = [1, nx, nxy];
    for (const [bx, by, bz] of actifs)
      for (let z = bz; z < bz + B; z++)
        for (let y = by; y < by + B; y++)
          for (let x = bx; x < bx + B; x++) {
            const i = x + y * nx + z * nxy;
            const s0 = valeurs[i] < 0;
            const c = [x, y, z];
            for (let axe = 0; axe < 3; axe++) {
              const s1 = valeurs[i + pasAxe[axe]] < 0;
              if (s0 === s1) continue;
              const u = (axe + 1) % 3;
              const w = (axe + 2) % 3;
              if (c[u] === 0 || c[w] === 0) continue;
              const a = sommets[i];
              const b = sommets[i - pasAxe[u]];
              const d = sommets[i - pasAxe[u] - pasAxe[w]];
              const f = sommets[i - pasAxe[w]];
              if (a < 0 || b < 0 || d < 0 || f < 0) continue;
              if (s0) quadrilatere(a, b, d, f);
              else quadrilatere(a, f, d, b);
            }
          }

    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
    geo.setAttribute("normal", new BufferAttribute(new Float32Array(normales), 3));
    if (couleurs) geo.setAttribute("color", new BufferAttribute(new Float32Array(couleurs), 3));
    if (os) {
      geo.setAttribute("skinIndex", new BufferAttribute(new Uint16Array(indicesOs), 4));
      geo.setAttribute("skinWeight", new BufferAttribute(new Float32Array(poidsOs), 4));
    }
    geo.setIndex(new BufferAttribute(total > 65535 ? new Uint32Array(faces) : new Uint16Array(faces), 1));
    geo.computeBoundingSphere();
    return geo;
  }
}
