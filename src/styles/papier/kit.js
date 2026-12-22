/**
 * Style « Papier » : livre animé en papier découpé.
 * Vocabulaire : feuilles découpées dans une silhouette, tranches blanches visibles, plis,
 * languettes, superpositions en relief et attaches parisiennes. Aucun volume plein.
 */
import * as THREE from 'three';
import { Etabli } from '../../moteur/etabli.js';
import {
  arete,
  borne,
  courbe,
  deformer,
  forme,
  grille,
  inverserFaces,
  mailler,
  normalesSoudees,
  placer,
  plaque,
  rectangle,
  repereEntre,
  reperes,
  tournage,
  V,
} from '../../moteur/geo.js';
import { bruit, fbm } from '../../moteur/bruit.js';
import { creerAlea } from '../../moteur/alea.js';

const cache = new Map();
const une = (cle, fn) => {
  if (!cache.has(cle)) cache.set(cle, fn());
  return cache.get(cle);
};

/** Fibres du papier : relief fin, commun à toutes les feuilles. */
const fibres = () =>
  une('fibres', () => {
    const n = 512;
    const toile = document.createElement('canvas');
    toile.width = toile.height = n;
    const ctx = toile.getContext('2d');
    ctx.fillStyle = '#8c8c8c';
    ctx.fillRect(0, 0, n, n);
    const A = creerAlea('fibres');
    for (let i = 0; i < 9000; i++) {
      const x = A() * n;
      const y = A() * n;
      const a = A() * 6.28;
      const l = A.entre(3, 15);
      ctx.strokeStyle = A.chance(0.5) ? `rgba(255,255,255,${A.entre(0.05, 0.22)})` : `rgba(0,0,0,${A.entre(0.05, 0.2)})`;
      ctx.lineWidth = A.entre(0.6, 1.6);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + A.entre(-3, 3), y + Math.sin(a) * l * 0.5 + A.entre(-3, 3), x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(toile);
    t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    t.repeat.set(1 / 0.22, 1 / 0.22);
    t.anisotropy = 8;
    return t;
  });

/** Motifs imprimés. Chaque dessin occupe une tuile de `cote` mètres. */
const DESSINS = {
  bois(c, n, A, encre) {
    c.strokeStyle = encre;
    for (let i = 0; i < 15; i++) {
      const y = ((i + 0.5) / 15) * n;
      c.lineWidth = A.entre(1.5, 4.5);
      c.globalAlpha = A.entre(0.35, 0.75);
      c.beginPath();
      for (let x = 0; x <= n; x += 8) {
        const o = Math.sin((x / n) * 6.2832 + i) * 6 + Math.sin((x / n) * 12.566 + i * 2.1) * 3;
        if (x === 0) c.moveTo(x, y + o);
        else c.lineTo(x, y + o);
      }
      c.stroke();
    }
    c.globalAlpha = 0.6;
    for (let i = 0; i < 3; i++) {
      const x = A.entre(0.2, 0.8) * n;
      const y = A.entre(0.15, 0.85) * n;
      for (const r of [5, 11, 17]) {
        c.lineWidth = 2.5;
        c.beginPath();
        c.ellipse(x, y, r * 2.4, r, 0, 0, 7);
        c.stroke();
      }
    }
  },
  pois(c, n, A, encre) {
    c.fillStyle = encre;
    for (const [x, y] of [
      [0.25, 0.25],
      [0.75, 0.75],
    ]) {
      c.beginPath();
      c.arc(x * n, y * n, n * 0.13, 0, 7);
      c.fill();
    }
  },
  rayures(c, n, A, encre) {
    c.fillStyle = encre;
    c.fillRect(0, 0, n * 0.42, n);
  },
  marin(c, n, A, encre) {
    c.fillStyle = encre;
    c.fillRect(0, n * 0.29, n, n * 0.42);
  },
  cotes(c, n, A, encre) {
    c.fillStyle = encre;
    for (let i = 0; i < 4; i++) c.fillRect(((i + 0.3) / 4) * n, 0, n * 0.075, n);
  },
  tricot(c, n, A, encre) {
    // Mailles en chevrons, décalées d'un rang sur l'autre.
    c.strokeStyle = encre;
    c.lineWidth = n * 0.035;
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        const x = ((i + 0.5) / 4) * n;
        const y = ((j + 0.25) / 4) * n;
        c.beginPath();
        c.moveTo(x - n * 0.075, y);
        c.lineTo(x, y + n * 0.11);
        c.lineTo(x + n * 0.075, y);
        c.stroke();
      }
    }
  },
  vichy(c, n, A, encre) {
    c.fillStyle = encre;
    c.globalAlpha = 0.5;
    c.fillRect(0, 0, n / 2, n);
    c.fillRect(0, 0, n, n / 2);
  },
  croisillons(c, n, A, encre) {
    c.strokeStyle = encre;
    c.lineWidth = n * 0.03;
    c.setLineDash([n * 0.09, n * 0.055]);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(n, n);
    c.moveTo(n, 0);
    c.lineTo(0, n);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = encre;
    for (const [x, y] of [
      [0.5, 0],
      [0.5, 1],
      [0, 0.5],
      [1, 0.5],
    ]) {
      c.beginPath();
      c.arc(x * n, y * n, n * 0.06, 0, 7);
      c.fill();
    }
  },
  vagues(c, n, A, encre) {
    c.strokeStyle = encre;
    c.lineWidth = n * 0.022;
    for (let j = 0; j <= 4; j++) {
      for (let i = -1; i <= 2; i++) {
        const x = (i + (j % 2) * 0.5) * n * 0.5;
        const y = (j / 4) * n;
        for (const r of [0.25, 0.17, 0.09]) {
          c.beginPath();
          c.arc(x, y, r * n, Math.PI, 0);
          c.stroke();
        }
      }
    }
  },
  lignes(c, n, A, encre) {
    // Page de livre : lignes de texte simulées, sans aucun mot.
    c.fillStyle = encre;
    for (let j = 0; j < 12; j++) {
      let x = n * 0.04;
      while (x < n * 0.92) {
        const l = A.entre(0.03, 0.11) * n;
        c.globalAlpha = A.entre(0.5, 0.8);
        c.fillRect(x, ((j + 0.35) / 12) * n, Math.min(l, n * 0.96 - x), n * 0.026);
        x += l + n * 0.022;
      }
    }
  },
};

function imprimer(motif, couleur, encre, cote) {
  return une(`motif/${motif}/${couleur}/${encre}/${cote}`, () => {
    const n = 512;
    const toile = document.createElement('canvas');
    toile.width = toile.height = n;
    const c = toile.getContext('2d');
    c.fillStyle = couleur;
    c.fillRect(0, 0, n, n);
    c.lineCap = 'round';
    DESSINS[motif](c, n, creerAlea(motif), encre);
    const t = new THREE.CanvasTexture(toile);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / cote, 1 / cote);
    t.anisotropy = 8;
    return t;
  });
}

/**
 * Papier teinté dans la masse ou imprimé.
 * @param {string} couleur
 * @param {{motif?: keyof typeof DESSINS, encre?: string, cote?: number}} [o]
 */
export function papier(couleur, { motif, encre = '#00000055', cote = 0.2 } = {}) {
  return une(`papier/${couleur}/${motif}/${encre}/${cote}`, () => {
    const m = new THREE.MeshStandardMaterial({
      color: motif ? '#ffffff' : couleur,
      map: motif ? imprimer(motif, couleur, encre, cote) : null,
      bumpMap: fibres(),
      bumpScale: 1.6,
      roughness: 0.93,
      side: THREE.DoubleSide,
    });
    m.userData.partage = true;
    return m;
  });
}
const TRANCHE = '#fdf8ec';

export class KitPapier extends Etabli {
  /**
   * Feuille découpée. silhouette : THREE.Shape dans le plan XY.
   * ep : épaisseur (carton 6 mm, papier 2 mm). bombe : flèche de courbure. plier(p) : déformation libre.
   */
  feuille(silhouette, matiere, { ep = 0.004, pos = [0, 0, 0], rot = [0, 0, 0], ech = 1, seg = 10, plier = null, maille = 0.05, tranche = TRANCHE, ombre = true } = {}) {
    const mat = typeof matiere === 'string' ? papier(matiere) : matiere;
    let g = plaque(silhouette, ep, { seg });
    const n0 = g.groups.find((x) => x.materialIndex === 0);
    const n1 = g.groups.find((x) => x.materialIndex === 1);
    const couper = (groupe) => {
      const s = new THREE.BufferGeometry();
      for (const nom of ['position', 'normal', 'uv']) {
        const a = g.attributes[nom];
        s.setAttribute(nom, new THREE.Float32BufferAttribute(a.array.slice(groupe.start * a.itemSize, (groupe.start + groupe.count) * a.itemSize), a.itemSize));
      }
      return s;
    };
    const finir = (s, estTranche) => {
      if (plier) {
        s = mailler(s, maille);
        deformer(s, plier, { normales: false });
        s.computeVertexNormals();
        if (!estTranche) lisserFaces(s);
      }
      placer(s, pos, rot, ech);
      return s;
    };
    this.poser(finir(couper(n0), false), mat, { ombre });
    this.poser(finir(couper(n1), true), papier(tranche), { ombre, piece: false });
    g.dispose();
    g = null;
    return this;
  }

  /** Bande de papier suivant une ligne, posée à plat ou sur chant. haut : direction de la largeur. */
  bande(points, largeur, matiere, { ep = 0.003, haut = [0, 1, 0], n = 24, ferme = false } = {}) {
    const mat = typeof matiere === 'string' ? papier(matiere) : matiere;
    const c = new THREE.CatmullRomCurve3(
      points.map((p) => (p.isVector3 ? p : V(...p))),
      ferme,
      'centripetal',
    );
    const H = V(...haut).normalize();
    const lire = typeof largeur === 'function' ? largeur : () => largeur;
    const face = (d) =>
      grille(
        n,
        1,
        (u, v, p) => {
          const q = c.getPointAt(u);
          const t = c.getTangentAt(u);
          const nor = V().crossVectors(t, H).normalize();
          p.copy(q)
            .addScaledVector(H, (v - 0.5) * lire(u))
            .addScaledVector(nor, d);
        },
        { inverser: d < 0 },
      );
    this.poser(face(ep / 2), mat);
    this.poser(face(-ep / 2), mat, { piece: false });
    const bord = (s) =>
      grille(
        n,
        1,
        (u, v, p) => {
          const q = c.getPointAt(u);
          const t = c.getTangentAt(u);
          const nor = V().crossVectors(t, H).normalize();
          p.copy(q)
            .addScaledVector(H, s * 0.5 * lire(u))
            .addScaledVector(nor, (v - 0.5) * ep);
        },
        { inverser: s < 0 },
      );
    this.poser(bord(1), papier(TRANCHE), { piece: false });
    this.poser(bord(-1), papier(TRANCHE), { piece: false });
    return this;
  }

  /**
   * Feuille cintrée : fn(u, v, p) écrit un point de la surface. Deux faces, et une tranche blanche
   * sur les bords demandés : b (v = 0), h (v = 1), g (u = 0), d (u = 1).
   * vif : angle en radians au-delà duquel un pli reste marqué.
   */
  nappe(fn, nu, nv, matiere, { ep = 0.004, bords = 'bhgd', inverser = false, envers = null, vif = 0, tranche = TRANCHE, piece = true } = {}) {
    const mat = typeof matiere === 'string' ? papier(matiere) : matiere;
    const milieu = grille(nu, nv, fn, { inverser });
    const P = milieu.attributes.position;
    const N = milieu.attributes.normal;
    const face = (d) => {
      const g = milieu.clone();
      const p = g.attributes.position;
      const n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        p.setXYZ(i, P.getX(i) + N.getX(i) * d, P.getY(i) + N.getY(i) * d, P.getZ(i) + N.getZ(i) * d);
        if (d < 0) n.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i));
      }
      if (d < 0) inverserFaces(g);
      return vif ? arete(g, vif) : g;
    };
    this.poser(face(ep / 2), mat, { piece });
    this.poser(face(-ep / 2), envers ? papier(envers) : mat, { piece: false });
    const l = nu + 1;
    const rang = { b: [nu, (i) => i], h: [nu, (i) => nv * l + i], g: [nv, (j) => j * l], d: [nv, (j) => j * l + nu] };
    for (const cote of bords) {
      const [n, lire] = rang[cote];
      this.poser(
        grille(n, 1, (u, v, p, i) => {
          const q = lire(i);
          p.set(P.getX(q), P.getY(q), P.getZ(q)).addScaledVector(V(N.getX(q), N.getY(q), N.getZ(q)), (v - 0.5) * ep);
        }),
        papier(tranche),
        { piece: false },
      );
    }
    return this;
  }

  /** Bande souple qui suit une ligne ; sa face regarde vers « dehors ». Bouts droits, comme coupée aux ciseaux. */
  ruban(points, largeur, matiere, { ep = 0.003, dehors = V(0, 0, 1), n = 14, cintre = 0, ...o } = {}) {
    const lire = typeof largeur === 'function' ? largeur : () => largeur;
    const { pts, N, B } = reperes(courbe(points), n, dehors);
    return this.nappe(
      (u, v, p, i, j) => {
        const x = v - 0.5;
        p.copy(pts[i])
          .addScaledVector(B[i], x * lire(u))
          .addScaledVector(N[i], -cintre * lire(u) * x * x * 4);
        void j;
      },
      n,
      cintre ? 4 : 1,
      matiere,
      { ep, inverser: true, ...o },
    );
  }

  /** Attache parisienne : petite tête de laiton bombée. */
  attache(pos, rot = [0, 0, 0], r = 0.011) {
    const m = une('laiton', () => {
      const x = new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 0.75, roughness: 0.35 });
      x.userData.partage = true;
      return x;
    });
    const g = tournage(
      [
        [0, r * 0.45],
        [r * 0.6, r * 0.38],
        [r, r * 0.1],
        [r * 0.95, 0],
        [0, 0],
      ],
      16,
      { sub: 3 },
    ).rotateX(Math.PI / 2);
    return this.poser(placer(g, pos, rot), m);
  }

  /** Boîte pliée : quatre pans et un dessus, arêtes marquées d'un liseré clair. */
  boitePliee(w, h, d, matiere, { pos = [0, 0, 0], rot = [0, 0, 0], ep = 0.004, fond = false, dessus = true } = {}) {
    this.en(pos, rot, () => {
      const R = (a, b) => rectangle(a, b, 0.002);
      this.feuille(R(w, h), matiere, { ep, pos: [0, 0, d / 2] });
      this.feuille(R(w, h), matiere, { ep, pos: [0, 0, -d / 2], rot: [0, Math.PI, 0] });
      this.feuille(R(d, h), matiere, { ep, pos: [w / 2, 0, 0], rot: [0, Math.PI / 2, 0] });
      this.feuille(R(d, h), matiere, { ep, pos: [-w / 2, 0, 0], rot: [0, -Math.PI / 2, 0] });
      if (dessus) this.feuille(R(w, d), matiere, { ep, pos: [0, h / 2, 0], rot: [-Math.PI / 2, 0, 0] });
      if (fond) this.feuille(R(w, d), matiere, { ep, pos: [0, -h / 2, 0], rot: [Math.PI / 2, 0, 0] });
    });
    return this;
  }

  /** Cylindre ou cône roulé dans une feuille, avec son recouvrement collé. */
  rouleau(a, b, r0, r1, matiere, { ep = 0.004, n = 28 } = {}) {
    const m = repereEntre(V(...a), V(...b));
    const L = V(...a).distanceTo(V(...b));
    const mat = typeof matiere === 'string' ? papier(matiere) : matiere;
    this.pile.push(this.matrice);
    this.matrice = this.matrice.clone().multiply(m);
    const paroi = (d, inv) =>
      grille(
        n,
        3,
        (u, v, p) => {
          const ang = u * Math.PI * 2 * 1.04;
          const r = r0 + (r1 - r0) * v + d + (u > 0.96 ? ep * 1.2 * ((u - 0.96) / 0.04) : 0);
          p.set(Math.cos(ang) * r, (v - 0.5) * L, Math.sin(ang) * r);
        },
        { inverser: inv },
      );
    this.poser(paroi(ep / 2, false), mat);
    this.poser(paroi(-ep / 2, true), mat, { piece: false });
    for (const v of [0, 1]) {
      const r = v ? r1 : r0;
      this.poser(
        grille(
          n,
          1,
          (u, w, p) => {
            const ang = u * Math.PI * 2;
            const q = r + (w - 0.5) * ep;
            p.set(Math.cos(ang) * q, (v - 0.5) * L, Math.sin(ang) * q);
          },
          { inverser: v === 0 },
        ),
        papier(TRANCHE),
        { piece: false },
      );
    }
    this.matrice = this.pile.pop();
    return this;
  }
}

/** Lisse les normales des faces d'une feuille courbée sans arrondir ses bords. */
function lisserFaces(g) {
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const table = new Map();
  const cle = (i) => {
    const s = nor.getX(i) * REF.x + nor.getY(i) * REF.y + nor.getZ(i) * REF.z >= 0 ? 1 : 0;
    return `${Math.round(pos.getX(i) * 2e4)},${Math.round(pos.getY(i) * 2e4)},${Math.round(pos.getZ(i) * 2e4)},${s}`;
  };
  REF.set(nor.getX(0), nor.getY(0), nor.getZ(0));
  for (let i = 0; i < pos.count; i++) {
    const k = cle(i);
    if (!table.has(k)) table.set(k, V());
    table.get(k).add(V(nor.getX(i), nor.getY(i), nor.getZ(i)));
  }
  const cles = Array.from({ length: pos.count }, (_, i) => cle(i));
  for (let i = 0; i < pos.count; i++) {
    const n = table.get(cles[i]);
    const m = n.clone().normalize();
    nor.setXYZ(i, m.x, m.y, m.z);
  }
}
const REF = V();

/** Bord de vague ou de nuage : suite de demi-cercles entre x0 et x1, fermée vers le bas. */
export function festons(x0, x1, y, bas, n, h) {
  const s = new THREE.Shape();
  s.moveTo(x0, bas);
  s.lineTo(x0, y);
  const l = (x1 - x0) / n;
  for (let i = 0; i < n; i++) s.quadraticCurveTo(x0 + l * (i + 0.5), y + h * 2, x0 + l * (i + 1), y);
  s.lineTo(x1, bas);
  s.closePath();
  return s;
}

/** Perce une silhouette. trous : liste de THREE.Shape ou THREE.Path. */
export function percer(s, trous) {
  for (const t of trous) s.holes.push(t.isShape ? new THREE.Path(t.getPoints(12)) : t);
  return s;
}
export { borne, bruit, fbm, forme, inverserFaces, normalesSoudees, rectangle };
