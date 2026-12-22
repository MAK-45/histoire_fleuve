/**
 * Nappe de touches : des coups de brosse posés sur une surface qui bouge (corps, vêtement, chevelure).
 * Même brosse que KitPeinture, mais chaque poil est accroché aux triangles qu'il recouvre : la peinture suit
 * la forme, ses plis et ses expressions.
 *
 * Le plan de pose (où, dans quel sens, avec quelle brosse) ne dépend pas du personnage. Il est calculé une fois
 * par pièce, puis chacun le reçoit avec ses volumes et ses couleurs.
 */
import * as THREE from 'three';
import { bruit } from '../../moteur/bruit.js';
import { mix } from '../../moteur/geo.js';

const copier = (p) => ({ t: p.t, a: p.a, b: p.b, c: p.c });

export class Nappe {
  /** surface : voir moteur/surface.js ; alea : tirage reproductible (moteur/alea.js) ; eclat : écart de lumière d'une touche à l'autre. */
  constructor(surface, alea, { eclat = 1 } = {}) {
    this.surface = surface;
    this.alea = alea;
    this.eclat = eclat;
    this.coups = [];
    this.coin = [];
    this.poids = [];
    this.leve = [];
    this.ton = [];
    this.long = [];
    this.index = [];
    /** Écarts fixes des traits rigides : sommet de touche → décalage en mètres. */
    this.ecarts = new Map();
  }

  /**
   * Pose un coup de brosse.
   * centre : point de la surface ; d : direction de départ ; champ(pos, sens, sortie) : direction à suivre ensuite.
   * leve : épaisseur de peinture ; virage : le coup s'arrête quand la forme tourne trop (cosinus) ; arret(pos) : idem.
   */
  coup(centre, d, { champ = null, largeur, longueur, poils = 5, leve = 0.002, virage = 0.7, arret = null, valeur = 0, couche = 0, franc = 0, avance = 0.5, ...infos }) {
    const { surface: S } = this;
    const { normale } = S;
    const pas = Math.max(longueur / 7, Math.min(longueur / 2, largeur));
    const k0 = centre.t * 3;
    const trace = (sens, but) => {
      const l = [];
      const pos = copier(centre);
      const dir = [d[0] * sens, d[1] * sens, d[2] * sens];
      let s = 0;
      while (s < but - 1e-5) {
        if (champ && s > 0) champ(pos, dir, dir);
        const depart = { pos: copier(pos), d: [...dir], s };
        const vise = Math.min(pas, but - s);
        const fait = S.marcher(pos, dir, vise);
        l.push({ depart, arrivee: { pos: copier(pos), d: [...dir], s: s + fait } });
        s += fait;
        const k = pos.t * 3;
        if (fait < vise * 0.98 || normale[k] * normale[k0] + normale[k + 1] * normale[k0 + 1] + normale[k + 2] * normale[k0 + 2] < virage || arret?.(pos, centre)) break;
      }
      return l;
    };
    const arriere = trace(-1, longueur * avance);
    const avant = trace(1, longueur * (1 - avance));
    // Nœuds de la ligne d'appui, du début à la fin du geste ; chacun garde la direction du tronçon qui le suit.
    const noeuds = [
      ...arriere.reverse().map(({ arrivee: a }) => ({ pos: a.pos, d: a.d.map((x) => -x), s: -a.s })),
      ...avant.map(({ depart }) => ({ pos: depart.pos, d: depart.d, s: depart.s })),
    ];
    const s0 = noeuds.length ? noeuds[0].s : 0;
    const L = (avant.at(-1)?.arrivee.s ?? 0) - s0;
    if (L < largeur * 0.3) return null;
    const K = Math.max(1, noeuds.length);
    const A = this.alea;
    const graine = A() * 100;
    const flou = Math.min(0.32, (largeur * 0.75) / L) * (1 - franc);
    const v0 = this.leve.length;
    const i0 = this.index.length;
    const lire = (x) => {
      const s = s0 + x * L;
      let i = noeuds.length - 1;
      while (i > 0 && noeuds[i].s > s) i--;
      const q = copier(noeuds[i].pos);
      const dir = [...noeuds[i].d];
      if (s > noeuds[i].s) S.marcher(q, dir, s - noeuds[i].s);
      return [q, dir];
    };
    /** Point d'appui d'un poil : à x le long du geste, e en travers (-1 à 1). */
    const appui = (x, e) => {
      const [q, dir] = lire(x);
      const k = q.t * 3;
      const [nx, ny, nz] = [normale[k], normale[k + 1], normale[k + 2]];
      const s = e < 0 ? -1 : 1;
      S.marcher(
        q,
        [(ny * dir[2] - nz * dir[1]) * s, (nz * dir[0] - nx * dir[2]) * s, (nx * dir[1] - ny * dir[0]) * s],
        Math.abs(e) * (largeur / 2) * (0.82 + 0.26 * Math.sin(x * Math.PI)),
      );
      return q;
    };
    for (let f = 0; f < poils; f++) {
      // Position du poil en travers : -1 à 1. Les poils de bord s'usent plus tôt.
      const x0 = (f / poils) * 2 - 1;
      const x1 = ((f + 1) / poils) * 2 - 1;
      const bord = Math.abs((x0 + x1) / 2);
      const h = bruit(graine, f * 1.7);
      const debut = flou * (0.55 * bord * bord + 0.35 * (0.5 + h));
      const fin = 1 - flou * (0.75 * bord * bord + 0.75 * (0.5 - h));
      const ton = 1 + 0.2 * bruit(graine + 7, f * 2.3) - 0.05 * bord;
      const releve = leve * (1 + 0.6 * bruit(graine + 3, f * 1.9));
      const n = Math.max(1, Math.round(K * (fin - debut)));
      const base = this.leve.length;
      const bords = [x0 - 0.03, x1 + 0.03];
      const precedents = [null, null];
      for (let i = 0; i <= n; i++) {
        const x = mix(debut, fin, i / n);
        let coupe = false;
        for (const [cote, e] of bords.entries()) {
          const r = appui(x, e);
          this.coin.push(S.tri[r.t * 3], S.tri[r.t * 3 + 1], S.tri[r.t * 3 + 2]);
          this.poids.push(r.a, r.b, r.c);
          this.leve.push(releve);
          this.ton.push(ton * (1 - 0.07 * x));
          this.long.push(x);
          if (!arret) continue;
          // Deux appuis de part et d'autre d'un repli (derrière l'oreille) : le poil ne saute pas par-dessus le vide.
          const ici = S.lire(S.p, 3, r);
          const la = precedents[cote];
          if (la) {
            const m = S.lire(S.p, 3, appui(mix(debut, fin, (i - 0.5) / n), e));
            const corde = Math.hypot(ici[0] - la[0], ici[1] - la[1], ici[2] - la[2]);
            const fleche = Math.hypot((ici[0] + la[0]) / 2 - m[0], (ici[1] + la[1]) / 2 - m[1], (ici[2] + la[2]) / 2 - m[2]);
            if (fleche > 0.0012 + corde * 0.3) coupe = true;
          }
          precedents[cote] = ici;
        }
        if (i > 0 && !coupe) {
          const a = base + i * 2;
          this.index.push(a - 2, a - 1, a, a - 1, a + 1, a);
        }
      }
    }
    const c = { centre: copier(centre), d: [...d], largeur, longueur: L, couche, valeur, hasard: A(), leve, v0, v1: this.leve.length, i0, i1: this.index.length, ...infos };
    this.coups.push(c);
    return { coup: c, noeuds, L };
  }

  /**
   * Un trait de pinceau fin le long d'une suite de sommets : bord d'une paupière, commissure des lèvres.
   * largeur(u) : du début (0) à la fin (1) ; decale(u) : écart à la ligne, vers la gauche du geste ; cote : -1 pour un tracé en miroir ;
   * rigide : le trait suit la ligne d'un bloc et garde son épaisseur, même si la peau voisine s'étire (cils d'une paupière qui se ferme).
   */
  trait(chemin, { largeur, decale = () => 0, cote = 1, poils = 2, leve = 0.0006, valeur = 0, couche = 5, rigide = false, ...infos }) {
    const { surface: S } = this;
    if (!S.triDe) {
      S.triDe = new Int32Array(S.p.length / 3).fill(-1);
      for (let i = 0; i < S.tri.length; i++) if (S.triDe[S.tri[i]] < 0) S.triDe[S.tri[i]] = (i / 3) | 0;
    }
    const lire = (i) => [S.p[i * 3], S.p[i * 3 + 1], S.p[i * 3 + 2]];
    const v0 = this.leve.length;
    const i0 = this.index.length;
    const n = chemin.length - 1;
    const points = chemin.map((i) => {
      const t = S.triDe[i];
      return { t, a: S.tri[t * 3] === i ? 1 : 0, b: S.tri[t * 3 + 1] === i ? 1 : 0, c: S.tri[t * 3 + 2] === i ? 1 : 0 };
    });
    for (let f = 0; f < poils; f++) {
      const base = this.leve.length;
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const [p, q] = [lire(chemin[Math.max(0, k - 1)]), lire(chemin[Math.min(n, k + 1)])];
        const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
        const i = chemin[k] * 3;
        const N = [S.n[i], S.n[i + 1], S.n[i + 2]];
        const c = [N[1] * d[2] - N[2] * d[1], N[2] * d[0] - N[0] * d[2], N[0] * d[1] - N[1] * d[0]].map((x) => x * cote);
        for (const e of [f / poils, (f + 1.06) / poils]) {
          const dist = decale(u) + (e - 0.5) * largeur(u);
          const r = copier(points[k]);
          if (rigide) {
            const l = Math.hypot(...c) || 1;
            this.ecarts.set(
              this.leve.length,
              c.map((x) => (x / l) * dist),
            );
          } else S.marcher(r, dist < 0 ? c.map((x) => -x) : [...c], Math.abs(dist));
          this.coin.push(S.tri[r.t * 3], S.tri[r.t * 3 + 1], S.tri[r.t * 3 + 2]);
          this.poids.push(r.a, r.b, r.c);
          this.leve.push(leve);
          this.ton.push(f % 2 ? 0.94 : 1.03);
          this.long.push(u);
        }
        if (k > 0) {
          const a = base + k * 2;
          this.index.push(a - 2, a - 1, a, a - 1, a + 1, a);
        }
      }
    }
    this.coups.push({
      centre: points[n >> 1],
      d: [1, 0, 0],
      largeur: largeur(0.5),
      longueur: 0,
      couche,
      valeur,
      hasard: this.alea(),
      leve: leve * 0.3,
      v0,
      v1: this.leve.length,
      i0,
      i1: this.index.length,
      trait: true,
      rigide,
      ...infos,
    });
    return this;
  }

  /** Une goutte de peinture ronde, posée d'un bloc : decale : [droite, haut] en mètres ; etire : hauteur rapportée à la largeur. */
  goutte(centre, rayon, { decale = [0, 0], etire = 1, leve = 0.002, valeur = 0, couche = 6, cotes = 8, ...infos }) {
    const { surface: S } = this;
    const k = centre.t * 3;
    const n = [S.normale[k], S.normale[k + 1], S.normale[k + 2]];
    // Repère du plan tangent : la droite reste horizontale.
    const l = Math.hypot(n[2], n[0]);
    const x = l > 0.05 ? [n[2] / l, 0, -n[0] / l] : [1, 0, 0];
    const y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]];
    const [v0, i0] = [this.leve.length, this.index.length];
    for (let i = 0; i <= cotes; i++) {
      const a = (i / cotes) * Math.PI * 2;
      const [u, v] = i ? [Math.cos(a) * rayon + decale[0], Math.sin(a) * rayon * etire + decale[1]] : decale;
      this.ecarts.set(
        this.leve.length,
        x.map((e, j) => e * u + y[j] * v),
      );
      this.coin.push(S.tri[k], S.tri[k + 1], S.tri[k + 2]);
      this.poids.push(centre.a, centre.b, centre.c);
      this.leve.push(leve);
      this.ton.push(1);
      this.long.push(0);
      if (i) this.index.push(v0, v0 + i, v0 + 1 + (i % cotes));
    }
    this.coups.push({
      centre: copier(centre),
      d: [1, 0, 0],
      largeur: rayon * 2,
      longueur: 0,
      couche,
      valeur,
      hasard: this.alea(),
      leve,
      v0,
      v1: this.leve.length,
      i0,
      i1: this.index.length,
      rigide: true,
      ...infos,
    });
    return this;
  }

  /**
   * Couvre une zone jusqu'à ce qu'il ne reste plus de vide.
   * triangles : lesquels peindre ; largeur, longueur : (pos) => mètres ; champ : direction des coups ;
   * reprises : part de coups ajoutés par-dessus, avec une brosse plus fine.
   */
  couvrir({ triangles, largeur, longueur, champ, reprises = 0, leve = () => 0.002, deviation = 0.16, poils = 5, arret = null, virage = 0.7, couche = 0, infos = {} }) {
    const { surface: S, alea: A } = this;
    const { tri, p, normale, aire } = S;
    const pts = [];
    let rayon = 0;
    const milieu = { t: 0, a: 1 / 3, b: 1 / 3, c: 1 / 3 };
    for (const t of triangles) {
      milieu.t = t;
      const w = largeur(milieu);
      const n = Math.floor(aire[t] / (0.4 * w) ** 2 + A());
      for (let i = 0; i < n; i++) {
        let [u, v] = [A(), A()];
        if (u + v > 1) [u, v] = [1 - u, 1 - v];
        const q = { t, a: 1 - u - v, b: u, c: v, couvert: false };
        const [x, y, z] = [tri[t * 3] * 3, tri[t * 3 + 1] * 3, tri[t * 3 + 2] * 3];
        q.x = p[x] * q.a + p[y] * q.b + p[z] * q.c;
        q.y = p[x + 1] * q.a + p[y + 1] * q.b + p[z + 1] * q.c;
        q.z = p[x + 2] * q.a + p[y + 2] * q.b + p[z + 2] * q.c;
        pts.push(q);
      }
      rayon = Math.max(rayon, w * 0.5);
    }
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(A() * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    const cle = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + z + 512;
    const cases = new Map();
    for (const q of pts) {
      const k = cle(Math.floor(q.x / rayon), Math.floor(q.y / rayon), Math.floor(q.z / rayon));
      if (!cases.has(k)) cases.set(k, []);
      cases.get(k).push(q);
    }
    /** Ne compte comme couvert que ce qui se trouve vraiment sous un poil : bords usés, coutures et replis restent à peindre. */
    const [A3, B3, C3] = [new Float64Array(3), new Float64Array(3), new Float64Array(3)];
    const lireV = (i, o) => {
      const [k, x, y, z] = [i * 3, this.coin[i * 3] * 3, this.coin[i * 3 + 1] * 3, this.coin[i * 3 + 2] * 3];
      const [a, b, c] = [this.poids[k], this.poids[k + 1], this.poids[k + 2]];
      for (let e = 0; e < 3; e++) o[e] = p[x + e] * a + p[y + e] * b + p[z + e] * c;
    };
    const marquer = (coup) => {
      const epais = coup.largeur * 0.35;
      for (let i = coup.i0; i < coup.i1; i += 3) {
        lireV(this.index[i], A3);
        lireV(this.index[i + 1], B3);
        lireV(this.index[i + 2], C3);
        const [ux, uy, uz, vx, vy, vz] = [B3[0] - A3[0], B3[1] - A3[1], B3[2] - A3[2], C3[0] - A3[0], C3[1] - A3[1], C3[2] - A3[2]];
        const [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
        const l2 = nx * nx + ny * ny + nz * nz;
        if (l2 < 1e-18) continue;
        const l = Math.sqrt(l2);
        const [i0, i1, j0, j1, k0, k1] = [0, 1, 2].flatMap((e) => [
          Math.floor((Math.min(A3[e], B3[e], C3[e]) - epais) / rayon),
          Math.floor((Math.max(A3[e], B3[e], C3[e]) + epais) / rayon),
        ]);
        for (let gx = i0; gx <= i1; gx++)
          for (let gy = j0; gy <= j1; gy++)
            for (let gz = k0; gz <= k1; gz++) {
              const liste = cases.get(cle(gx, gy, gz));
              if (!liste) continue;
              for (const q of liste) {
                if (q.couvert) continue;
                const [wx, wy, wz] = [q.x - A3[0], q.y - A3[1], q.z - A3[2]];
                if (Math.abs(wx * nx + wy * ny + wz * nz) / l > epais) continue;
                const g = ((uy * wz - uz * wy) * nx + (uz * wx - ux * wz) * ny + (ux * wy - uy * wx) * nz) / l2;
                const b = ((wy * vz - wz * vy) * nx + (wz * vx - wx * vz) * ny + (wx * vy - wy * vx) * nz) / l2;
                if (g < -0.04 || b < -0.04 || g + b > 1.04) continue;
                const k = q.t * 3;
                if (Math.abs(normale[k] * nx + normale[k + 1] * ny + normale[k + 2] * nz) / l > 0.4) q.couvert = true;
              }
            }
      }
    };
    const poser = (q, k) => {
      const w = largeur(q) * A.entre(0.82, 1.2) * k;
      const d = [0, 1, 0];
      if (!champ(q, [A() - 0.5, A() - 0.5, A() - 0.5], d)) return null;
      // Le poignet n'est jamais parfaitement dans l'axe.
      const a = A.entre(-deviation, deviation);
      const m = q.t * 3;
      const [nx, ny, nz] = [normale[m], normale[m + 1], normale[m + 2]];
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const e = [d[0] * c + (ny * d[2] - nz * d[1]) * s, d[1] * c + (nz * d[0] - nx * d[2]) * s, d[2] * c + (nx * d[1] - ny * d[0]) * s];
      const o = {
        champ,
        largeur: w,
        longueur: longueur(q) * A.entre(0.7, 1.25) * k,
        leve: leve(q),
        poils,
        arret,
        virage,
        couche: couche + (k < 1 ? 1 : 0),
        avance: A.entre(0.35, 0.65),
        ...infos,
      };
      // Bande étroite (col, ourlet) : on la peint dans sa longueur, avec une brosse plus fine.
      return this.coup(q, e, o) ?? this.coup(q, [ny * e[2] - nz * e[1], nz * e[0] - nx * e[2], nx * e[1] - ny * e[0]], { ...o, champ: null, largeur: w * 0.5 });
    };
    let n = 0;
    for (const q of pts) {
      if (q.couvert) continue;
      q.couvert = true;
      const r = poser(q, 1);
      if (!r) continue;
      n++;
      marquer(r.coup);
    }
    for (let i = 0; i < n * reprises && pts.length; i++) poser(pts[Math.floor(A() * pts.length)], 0.62);
    return this;
  }

  /** Fige le plan : tableaux compacts et poids de peau (os, poids : quatre par sommet de la surface). */
  figer(os = null, poids = null) {
    this.coin = Uint32Array.from(this.coin);
    this.poids = Float32Array.from(this.poids);
    this.leve = Float32Array.from(this.leve);
    this.ton = Float32Array.from(this.ton);
    this.long = Float32Array.from(this.long);
    this.index = Uint32Array.from(this.index);
    if (!os) return this;
    const n = this.leve.length;
    this.os = new Uint16Array(n * 4);
    this.pds = new Float32Array(n * 4);
    const ids = new Int32Array(12);
    const val = new Float32Array(12);
    for (let i = 0; i < n; i++) {
      let m = 0;
      for (let c = 0; c < 3; c++) {
        const w = this.poids[i * 3 + c];
        if (w < 1e-4) continue;
        const s = this.coin[i * 3 + c] * 4;
        for (let q = 0; q < 4; q++) {
          const x = poids[s + q] * w;
          if (x <= 0) continue;
          let j = 0;
          while (j < m && ids[j] !== os[s + q]) j++;
          if (j === m) {
            ids[m] = os[s + q];
            val[m++] = 0;
          }
          val[j] += x;
        }
      }
      let total = 0;
      for (let k = 0; k < 4 && k < m; k++) {
        let g = 0;
        for (let j = 1; j < m; j++) if (val[j] > val[g]) g = j;
        this.os[i * 4 + k] = ids[g];
        this.pds[i * 4 + k] = val[g];
        total += val[g];
        val[g] = -1;
      }
      for (let k = 0; k < 4; k++) this.pds[i * 4 + k] /= total || 1;
    }
    return this;
  }

  /**
   * Géométrie des touches sur une forme donnée.
   * p, n : positions et normales des sommets ; teinte(coup) : couleur ; garder(coup) : faux pour ne pas le peindre ;
   * incliner(coup, normale) : retouche la normale qui éclaire la touche (plis d'un tissu) ;
   * poil : { longueur, chute } en mètres, pour des touches qui se décollent vers la pointe (barbe) ;
   * caches : sommets recouverts (un par sommet de la surface) ; la touche s'arrête là où elle passe dessous.
   */
  geometrie({ p, n, teinte, garder = null, incliner = null, poil = null, caches = null }) {
    const dessous = (i) => {
      const q = i * 3;
      const [a, b, c] = [this.poids[q], this.poids[q + 1], this.poids[q + 2]];
      return caches[this.coin[q + (a >= b && a >= c ? 0 : b >= c ? 1 : 2)]];
    };
    const choisis = [];
    let nv = 0;
    let ni = 0;
    for (const c of this.coups) {
      if (garder && !garder(c)) continue;
      const couleur = teinte(c);
      if (!couleur) continue;
      choisis.push({ c, couleur, v: nv });
      nv += c.v1 - c.v0;
      ni += c.i1 - c.i0;
    }
    if (!nv) return null;
    const col = new Float32Array(nv * 3);
    const info = new Float32Array(nv * 2);
    let index = new Uint32Array(ni);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    let j = 0;
    for (const { c, couleur, v } of choisis) {
      const d = v - c.v0;
      for (let i = c.i0; i < c.i1; i += 3) {
        const [x, y, z] = [this.index[i], this.index[i + 1], this.index[i + 2]];
        if (caches && dessous(x) && dessous(y) && dessous(z)) continue;
        index[j++] = x + d;
        index[j++] = y + d;
        index[j++] = z + d;
      }
      const hasard = 0.5 + (c.hasard - 0.5) * this.eclat;
      for (let i = c.v0; i < c.v1; i++) {
        const k = (i + d) * 3;
        const t = this.ton[i];
        col[k] = couleur.r * t;
        col[k + 1] = couleur.g * t;
        col[k + 2] = couleur.b * t;
        info[(i + d) * 2] = hasard;
        info[(i + d) * 2 + 1] = c.valeur;
      }
    }
    if (j < ni) index = index.slice(0, j);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aCoup', new THREE.BufferAttribute(info, 2));
    if (this.os) {
      const os = new Uint16Array(nv * 4);
      const pds = new Float32Array(nv * 4);
      for (const { c, v } of choisis) {
        os.set(this.os.subarray(c.v0 * 4, c.v1 * 4), v * 4);
        pds.set(this.pds.subarray(c.v0 * 4, c.v1 * 4), v * 4);
      }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(os, 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(pds, 4));
    }
    g.setIndex(new THREE.BufferAttribute(index, 1));
    g.userData = { nappe: this, choisis, incliner, poil };
    this.suivre(g, p, n);
    return g;
  }

  /** Replace les touches après un mouvement de la forme ; seuls : n'en déplacer qu'une partie (visage). */
  suivre(g, p, n, seuls = g.userData.choisis) {
    const pos = g.attributes.position.array;
    const nor = g.attributes.normal.array;
    const { incliner, poil } = g.userData;
    const { coin, poids, leve, long, surface: S } = this;
    const m = [0, 0, 0];
    for (const { c, v } of seuls) {
      S.lire(n, 3, c.centre, m);
      let l = Math.hypot(m[0], m[1], m[2]) || 1;
      m[0] /= l;
      m[1] /= l;
      m[2] /= l;
      incliner?.(c, m);
      for (let i = c.v0; i < c.v1; i++) {
        const q = i * 3;
        const k = (i - c.v0 + v) * 3;
        const [a, b, d] = [coin[q] * 3, coin[q + 1] * 3, coin[q + 2] * 3];
        const [wa, wb, wd] = [poids[q], poids[q + 1], poids[q + 2]];
        const x = n[a] * wa + n[b] * wb + n[d] * wd;
        const y = n[a + 1] * wa + n[b + 1] * wb + n[d + 1] * wd;
        const z = n[a + 2] * wa + n[b + 2] * wb + n[d + 2] * wd;
        l = (leve[i] + (poil ? poil.longueur * (0.25 + 0.75 * long[i]) : 0)) / (Math.sqrt(x * x + y * y + z * z) || 1);
        pos[k] = p[a] * wa + p[b] * wb + p[d] * wd + x * l;
        pos[k + 1] = p[a + 1] * wa + p[b + 1] * wb + p[d + 1] * wd + y * l - (poil ? poil.chute * long[i] : 0);
        pos[k + 2] = p[a + 2] * wa + p[b + 2] * wb + p[d + 2] * wd + z * l;
        if (c.rigide) {
          const e = this.ecarts.get(i);
          pos[k] += e[0];
          pos[k + 1] += e[1];
          pos[k + 2] += e[2];
        }
        nor[k] = m[0];
        nor[k + 1] = m[1];
        nor[k + 2] = m[2];
      }
    }
    g.attributes.position.needsUpdate = true;
    g.attributes.normal.needsUpdate = true;
  }
}
