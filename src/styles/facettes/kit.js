/**
 * Style « Facettes » : low poly taillé.
 * Vocabulaire : prismes à cinq ou six pans, blocs chanfreinés, gemmes. Peu de triangles, tous
 * visibles : chaque face est un choix, avec sa propre nuance selon son orientation.
 */
import * as THREE from 'three';
import { Etabli } from '../../moteur/etabli.js';
import { borne, boite, courbe, deformer, ellipsoide, placer, repereEntre, reperes, V } from '../../moteur/geo.js';
import { creerAlea } from '../../moteur/alea.js';

let mat;
export const matiere = () => {
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.82, side: THREE.DoubleSide });
    mat.userData.partage = true;
  }
  return mat;
};

export class KitFacettes extends Etabli {
  /**
   * Taille une géométrie en facettes franches et nuance chaque face.
   * jeu : décalage aléatoire des sommets en mètres ; varie : écart de clarté entre faces voisines.
   */
  tailler(geo, couleur, { jeu = 0.004, varie = 0.05, degrade = 0.1, vers = null } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const pos = g.attributes.position;
    const graine = this.alea();
    const A = creerAlea(`${this.graine}/${graine}`);
    const deplace = new Map();
    const p = V();
    // Les sommets confondus bougent ensemble : la pièce reste fermée.
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      const cle = `${Math.round(p.x * 1e4)},${Math.round(p.y * 1e4)},${Math.round(p.z * 1e4)}`;
      if (!deplace.has(cle)) deplace.set(cle, V(A.entre(-jeu, jeu), A.entre(-jeu, jeu), A.entre(-jeu, jeu)));
      p.add(deplace.get(cle));
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    const h = Math.max(1e-4, max.y - min.y);
    const base = new THREE.Color(couleur).getHSL({});
    const fin = vers ? new THREE.Color(vers) : null;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const [a, b, d] = [V(), V(), V()];
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i);
      b.fromBufferAttribute(pos, i + 1);
      d.fromBufferAttribute(pos, i + 2);
      const y = ((a.y + b.y + d.y) / 3 - min.y) / h;
      const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
      // Faces tournées vers le ciel : plus claires et plus chaudes ; vers le sol : plus froides.
      const haut = n.y;
      c.setHSL(
        (base.h + haut * 0.012 + A.entre(-0.008, 0.008) + 1) % 1,
        borne(base.s * (1 + A.entre(-0.08, 0.08) - haut * 0.03)),
        borne(base.l * (1 + A.entre(-varie, varie) * 2 + (y - 0.5) * degrade + haut * 0.05)),
      );
      if (fin) c.lerp(fin, borne(y));
      for (let k = 0; k < 3; k++) c.toArray(col, (i + k) * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    this.poser(g, matiere());
    return g;
  }

  /** Bloc chanfreiné. faces : nombre de découpes par grand côté. */
  bloc(w, h, d, pos, couleur, { rot = [0, 0, 0], chanfrein = Math.min(w, h, d) * 0.22, faces = 1, ...o } = {}) {
    const g = boite(w, h, d, chanfrein, { coin: 1, plat: faces / 3 });
    return this.tailler(placer(g, pos, rot), couleur, { jeu: Math.min(w, h, d) * 0.05, ...o });
  }

  /** Prisme effilé de a vers b, à n pans. r : rayon ou liste de rayons répartis le long de l'axe. */
  prisme(a, b, r, couleur, { n = 5, phase = 0.3, ...o } = {}) {
    const rs = Array.isArray(r) ? r : [r, r];
    const L = V(...a).distanceTo(V(...b));
    const g = new THREE.BufferGeometry();
    const P = [];
    const etage = (j, i) => {
      const ang = (i / n) * Math.PI * 2 + phase + (j % 2) * (Math.PI / n) * (rs.length > 2 ? 1 : 0);
      return [Math.cos(ang) * rs[j], (j / (rs.length - 1) - 0.5) * L, -Math.sin(ang) * rs[j]];
    };
    for (let j = 0; j < rs.length - 1; j++) {
      for (let i = 0; i < n; i++) {
        const [q0, q1, q2, q3] = [etage(j, i), etage(j, i + 1), etage(j + 1, i), etage(j + 1, i + 1)];
        if (rs.length > 2 && j % 2) P.push(...q0, ...q1, ...q3, ...q0, ...q3, ...q2);
        else P.push(...q0, ...q1, ...q2, ...q1, ...q3, ...q2);
      }
    }
    for (let i = 0; i < n; i++) {
      P.push(0, -L / 2, 0, ...etage(0, i + 1), ...etage(0, i));
      P.push(0, L / 2, 0, ...etage(rs.length - 1, i), ...etage(rs.length - 1, i + 1));
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.applyMatrix4(repereEntre(V(...a), V(...b)));
    return this.tailler(g, couleur, { jeu: Math.max(...rs) * 0.07, ...o });
  }

  /** Tube anguleux qui suit une ligne brisée. */
  ruban(points, rayon, couleur, { n = 5, seg = points.length - 1, doux = false, ...o } = {}) {
    const c = courbe(points, doux || points.length < 3);
    const { pts, N, B } = reperes(c, seg);
    const r = typeof rayon === 'function' ? rayon : () => rayon;
    const P = [];
    const q = (j, i) => {
      const a = (i / n) * Math.PI * 2 + (j % 2) * (Math.PI / n);
      const e = r(j / seg);
      return pts[j]
        .clone()
        .addScaledVector(N[j], Math.cos(a) * e)
        .addScaledVector(B[j], Math.sin(a) * e)
        .toArray();
    };
    for (let j = 0; j < seg; j++) {
      for (let i = 0; i < n; i++) {
        if (j % 2) P.push(...q(j, i), ...q(j, i + 1), ...q(j + 1, i + 1), ...q(j, i), ...q(j + 1, i + 1), ...q(j + 1, i));
        else P.push(...q(j, i), ...q(j, i + 1), ...q(j + 1, i), ...q(j, i + 1), ...q(j + 1, i + 1), ...q(j + 1, i));
      }
    }
    for (let i = 0; i < n; i++) {
      P.push(...pts[0].toArray(), ...q(0, i + 1), ...q(0, i));
      P.push(...pts[seg].toArray(), ...q(seg, i), ...q(seg, i + 1));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    return this.tailler(g, couleur, { jeu: r(0.5) * 0.06, ...o });
  }

  /** Caillou facetté : boule, coussin, pommeau. */
  gemme(rx, ry, rz, pos, couleur, { rot = [0, 0, 0], detail = 1, ...o } = {}) {
    const g = new THREE.IcosahedronGeometry(1, detail);
    g.scale(rx, ry, rz);
    return this.tailler(placer(g, pos, rot), couleur, { jeu: Math.min(rx, ry, rz) * 0.09, ...o });
  }

  /** Coussin taillé : superellipse à grandes facettes. */
  coussin(w, h, d, pos, couleur, { rot = [0, 0, 0], nu = 12, nv = 6, ...o } = {}) {
    const g = ellipsoide(w / 2, h / 2, d / 2, { e1: 0.75, e2: 0.42, nu, nv });
    deformer(g, (p) => {
      const k = ((2 * p.x) / w) ** 2 * ((2 * p.z) / d) ** 2;
      p.x *= 1 - 0.1 * k;
      p.z *= 1 - 0.1 * k;
    });
    return this.tailler(placer(g, pos, rot), couleur, { jeu: h * 0.05, ...o });
  }
}
