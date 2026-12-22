/**
 * Surface triangulée sur laquelle on peut marcher : partir d'un point, suivre une direction, passer d'un triangle
 * à l'autre en épousant la forme. Sert à poser des touches de peinture qui suivent un corps, un tissu, une chevelure.
 *
 * Un point de la surface s'écrit { t, a, b, c } : un triangle et les poids de ses trois sommets.
 * Il ne dépend pas de la position des sommets : si la forme bouge, le point bouge avec elle.
 */

/** Normales lissées par sommet ; index : triangles (cotes = 3) ou quadrilatères (cotes = 4). */
export function normales(p, index, cotes = 3, n = new Float32Array(p.length)) {
  n.fill(0);
  for (let i = 0; i < index.length; i += cotes) {
    const a = index[i] * 3;
    const b = index[i + 1] * 3;
    const c = index[i + 2] * 3;
    const d = cotes === 4 ? index[i + 3] * 3 : c;
    // Produit des diagonales : normale moyenne du quadrilatère (ou du triangle), pondérée par son aire.
    const ux = p[c] - p[a];
    const uy = p[c + 1] - p[a + 1];
    const uz = p[c + 2] - p[a + 2];
    const vx = p[d] - p[b];
    const vy = p[d + 1] - p[b + 1];
    const vz = p[d + 2] - p[b + 2];
    const x = uy * vz - uz * vy;
    const y = uz * vx - ux * vz;
    const z = ux * vy - uy * vx;
    for (let k = 0; k < cotes; k++) {
      const q = index[i + k] * 3;
      n[q] += x;
      n[q + 1] += y;
      n[q + 2] += z;
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l;
    n[i + 1] /= l;
    n[i + 2] /= l;
  }
  return n;
}

export class Surface {
  /**
   * @param {Float32Array} p position des sommets
   * @param {Uint32Array} tri trois sommets par triangle ; deux triangles voisins partagent les leurs
   */
  constructor(p, tri) {
    const T = tri.length / 3;
    this.p = p;
    this.tri = tri;
    this.nombre = T;
    this.aire = new Float32Array(T);
    this.normale = new Float32Array(T * 3);
    this.cotes = new Float32Array(T * 6);
    this.inverse = new Float32Array(T * 3);
    this.voisin = new Int32Array(T * 3).fill(-1);
    const aretes = new Map();
    const N = p.length / 3;
    for (let t = 0; t < T; t++) {
      const k = t * 3;
      const [i, j, l] = [tri[k] * 3, tri[k + 1] * 3, tri[k + 2] * 3];
      const e = this.cotes;
      const q = t * 6;
      for (let c = 0; c < 3; c++) {
        e[q + c] = p[j + c] - p[i + c];
        e[q + 3 + c] = p[l + c] - p[i + c];
      }
      const nx = e[q + 1] * e[q + 5] - e[q + 2] * e[q + 4];
      const ny = e[q + 2] * e[q + 3] - e[q] * e[q + 5];
      const nz = e[q] * e[q + 4] - e[q + 1] * e[q + 3];
      const d = Math.hypot(nx, ny, nz);
      this.aire[t] = d / 2;
      if (d < 1e-14) continue;
      this.normale[k] = nx / d;
      this.normale[k + 1] = ny / d;
      this.normale[k + 2] = nz / d;
      const g11 = e[q] ** 2 + e[q + 1] ** 2 + e[q + 2] ** 2;
      const g12 = e[q] * e[q + 3] + e[q + 1] * e[q + 4] + e[q + 2] * e[q + 5];
      const g22 = e[q + 3] ** 2 + e[q + 4] ** 2 + e[q + 5] ** 2;
      const det = d * d;
      this.inverse[k] = g22 / det;
      this.inverse[k + 1] = -g12 / det;
      this.inverse[k + 2] = g11 / det;
      // L'arête numéro c fait face au sommet c.
      for (let c = 0; c < 3; c++) {
        const [u, v] = [tri[k + ((c + 1) % 3)], tri[k + ((c + 2) % 3)]];
        const cle = u < v ? u * N + v : v * N + u;
        const autre = aretes.get(cle);
        if (autre === undefined) aretes.set(cle, k + c);
        else if (this.voisin[autre] < 0) {
          this.voisin[autre] = t;
          this.voisin[k + c] = (autre / 3) | 0;
        }
      }
    }
  }

  /** Avance pos de dist mètres dans la direction d ; les deux sont modifiés. Renvoie la distance parcourue (moins si un bord arrête). */
  marcher(pos, d, dist) {
    const { tri, voisin, normale, cotes, inverse, p } = this;
    let reste = dist;
    for (let saut = 0; saut < 80; saut++) {
      const k = pos.t * 3;
      const q = pos.t * 6;
      const h = d[0] * normale[k] + d[1] * normale[k + 1] + d[2] * normale[k + 2];
      d[0] -= h * normale[k];
      d[1] -= h * normale[k + 1];
      d[2] -= h * normale[k + 2];
      const l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]);
      if (l < 1e-6) return dist - reste;
      d[0] /= l;
      d[1] /= l;
      d[2] /= l;
      const u = d[0] * cotes[q] + d[1] * cotes[q + 1] + d[2] * cotes[q + 2];
      const v = d[0] * cotes[q + 3] + d[1] * cotes[q + 4] + d[2] * cotes[q + 5];
      const vb = inverse[k] * u + inverse[k + 1] * v;
      const vc = inverse[k + 1] * u + inverse[k + 2] * v;
      const va = -vb - vc;
      let s = reste;
      let sortie = -1;
      if (va < 0 && pos.a < -va * s) {
        s = -pos.a / va;
        sortie = 0;
      }
      if (vb < 0 && pos.b < -vb * s) {
        s = -pos.b / vb;
        sortie = 1;
      }
      if (vc < 0 && pos.c < -vc * s) {
        s = -pos.c / vc;
        sortie = 2;
      }
      if (s < 0) s = 0;
      pos.a += s * va;
      pos.b += s * vb;
      pos.c += s * vc;
      if (sortie < 0) return dist;
      reste -= s;
      const autre = voisin[k + sortie];
      if (autre < 0) return dist - reste;
      const i1 = tri[k + ((sortie + 1) % 3)];
      const i2 = tri[k + ((sortie + 2) % 3)];
      const w1 = sortie === 0 ? pos.b : sortie === 1 ? pos.c : pos.a;
      const w2 = sortie === 0 ? pos.c : sortie === 1 ? pos.a : pos.b;
      // On déplie l'arête : la direction tourne avec la surface sans perdre son angle.
      let [ex, ey, ez] = [p[i2 * 3] - p[i1 * 3], p[i2 * 3 + 1] - p[i1 * 3 + 1], p[i2 * 3 + 2] - p[i1 * 3 + 2]];
      const le = Math.hypot(ex, ey, ez) || 1;
      ex /= le;
      ey /= le;
      ez /= le;
      const long = d[0] * ex + d[1] * ey + d[2] * ez;
      const travers = Math.sqrt(Math.max(0, 1 - long * long));
      const m = autre * 3;
      let o = -1;
      let [na, nb, nc] = [0, 0, 0];
      for (let j = 0; j < 3; j++) {
        const w = tri[m + j] === i1 ? w1 : tri[m + j] === i2 ? w2 : 0;
        if (tri[m + j] !== i1 && tri[m + j] !== i2) o = tri[m + j];
        if (j === 0) na = w;
        else if (j === 1) nb = w;
        else nc = w;
      }
      if (o < 0) return dist - reste;
      let [ox, oy, oz] = [p[o * 3] - p[i1 * 3], p[o * 3 + 1] - p[i1 * 3 + 1], p[o * 3 + 2] - p[i1 * 3 + 2]];
      const ho = ox * ex + oy * ey + oz * ez;
      ox -= ho * ex;
      oy -= ho * ey;
      oz -= ho * ez;
      const lo = Math.hypot(ox, oy, oz);
      if (lo < 1e-9) return dist - reste;
      d[0] = long * ex + (travers * ox) / lo;
      d[1] = long * ey + (travers * oy) / lo;
      d[2] = long * ez + (travers * oz) / lo;
      const total = na + nb + nc || 1;
      pos.t = autre;
      pos.a = na / total;
      pos.b = nb / total;
      pos.c = nc / total;
    }
    return dist - reste;
  }

  /** Valeur interpolée d'un tableau de `taille` nombres par sommet. */
  lire(tableau, taille, pos, sortie = new Array(taille)) {
    const k = pos.t * 3;
    const [i, j, l] = [this.tri[k] * taille, this.tri[k + 1] * taille, this.tri[k + 2] * taille];
    for (let c = 0; c < taille; c++) sortie[c] = tableau[i + c] * pos.a + tableau[j + c] * pos.b + tableau[l + c] * pos.c;
    return sortie;
  }

  /** Point de la surface que l'on voit de face en (x, y), parmi les triangles donnés ; null s'il n'y en a pas. */
  viser(triangles, x, y) {
    const { p, tri, normale } = this;
    let mieux = null;
    let devant = -Infinity;
    for (const t of triangles) {
      if (normale[t * 3 + 2] < 0.1) continue;
      const [a, b, c] = [0, 1, 2].map((k) => tri[t * 3 + k] * 3);
      const d = (p[b + 1] - p[c + 1]) * (p[a] - p[c]) + (p[c] - p[b]) * (p[a + 1] - p[c + 1]);
      const u = ((p[b + 1] - p[c + 1]) * (x - p[c]) + (p[c] - p[b]) * (y - p[c + 1])) / d;
      const v = ((p[c + 1] - p[a + 1]) * (x - p[c]) + (p[a] - p[c]) * (y - p[c + 1])) / d;
      if (!(u >= -1e-4 && v >= -1e-4 && u + v <= 1.0001)) continue;
      const z = p[a + 2] * u + p[b + 2] * v + p[c + 2] * (1 - u - v);
      if (z > devant) {
        devant = z;
        mieux = { t, a: u, b: v, c: 1 - u - v };
      }
    }
    return mieux;
  }

  /** Lit un champ de lignes (sens indifférent) en gardant le sens de la direction donnée. */
  suivre(champ, pos, sens, sortie) {
    const k = pos.t * 3;
    let [x, y, z] = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      const i = this.tri[k + c] * 3;
      const w = c === 0 ? pos.a : c === 1 ? pos.b : pos.c;
      const s = champ[i] * sens[0] + champ[i + 1] * sens[1] + champ[i + 2] * sens[2] < 0 ? -w : w;
      x += champ[i] * s;
      y += champ[i + 1] * s;
      z += champ[i + 2] * s;
    }
    const l = Math.hypot(x, y, z);
    if (l < 1e-4) return false;
    sortie[0] = x / l;
    sortie[1] = y / l;
    sortie[2] = z / l;
    return true;
  }
}
