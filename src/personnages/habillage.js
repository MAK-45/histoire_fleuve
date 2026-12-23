/** Géométries d'un personnage : peau visible, vêtements, cheveux et yeux ajustés sur son corps. */
import * as THREE from 'three';
import { normales } from './corps.js';

/** Position des sommets d'une pièce : chacun suit trois sommets du corps, plus un écart à l'échelle locale. coupe : réglages d'une pièce cousue. */
export function ajuster(piece, p, coupe) {
  const { ref, poids, ecart, echelles } = piece;
  const n = ref.length / 3;
  const s = echelles.map((e, k) => (e ? Math.abs(p[e[0] * 3 + k] - p[e[1] * 3 + k]) / e[2] : 1));
  const q = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      const r = ref[i * 3 + k] * 3;
      const w = poids[i * 3 + k];
      q[i * 3] += p[r] * w;
      q[i * 3 + 1] += p[r + 1] * w;
      q[i * 3 + 2] += p[r + 2] * w;
    }
    for (let k = 0; k < 3; k++) q[i * 3 + k] += ecart[i * 3 + k] * s[k];
  }
  piece.former?.(q, coupe);
  return q;
}

/** Poids de peau d'une pièce : ceux du corps, au même endroit. */
export function poidsPiece(piece, peau) {
  if (piece.peau) return piece.peau;
  const n = piece.ref.length / 3;
  const os = new Uint16Array(n * 4);
  const pds = new Float32Array(n * 4);
  const cumul = new Map();
  for (let i = 0; i < n; i++) {
    cumul.clear();
    for (let k = 0; k < 3; k++) {
      const r = piece.ref[i * 3 + k] * 4;
      const w = Math.max(0, piece.poids[i * 3 + k]);
      for (let q = 0; q < 4; q++) {
        const x = peau.poids[r + q] * w;
        if (x > 0) cumul.set(peau.os[r + q], (cumul.get(peau.os[r + q]) || 0) + x);
      }
    }
    const tri = [...cumul].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const total = tri.reduce((a, b) => a + b[1], 0) || 1;
    tri.forEach(([o, w], k) => {
      os[i * 4 + k] = o;
      pds[i * 4 + k] = w / total;
    });
  }
  piece.peau = { os, poids: pds };
  return piece.peau;
}

/** Triangles d'une pièce exprimés sur ses sommets uniques (pour lisser les normales à travers les coutures). */
function indexUnique(piece) {
  if (!piece.indexUnique) {
    const l = [];
    for (const p of piece.panneaux) for (const i of p.index) l.push(piece.sommet[i]);
    piece.indexUnique = Uint32Array.from(l);
  }
  return piece.indexUnique;
}

/** Sens du tissu en chaque sommet d'une pièce ajustée. */
export const sensPiece = (piece, q) => normales(q, indexUnique(piece));

/**
 * Géométries d'une pièce, une par panneau (elles partagent leurs sommets).
 * @param {object} o  osFixe : numéro d'os unique (yeux) ; normales : (q, n) => void pour les retoucher (cheveux)
 */
export function geometriesPiece(piece, q, peau, { osFixe = null, retoucher = null, tangentes = null, garder = null } = {}) {
  const { sommet, uv } = piece;
  const m = sommet.length;
  const nu = normales(q, indexUnique(piece));
  retoucher?.(q, nu);
  const pos = new Float32Array(m * 3);
  const nor = new Float32Array(m * 3);
  const os = new Uint16Array(m * 4);
  const pds = new Float32Array(m * 4);
  const w = osFixe === null ? poidsPiece(piece, peau) : null;
  for (let i = 0; i < m; i++) {
    const s = sommet[i];
    for (let k = 0; k < 3; k++) {
      pos[i * 3 + k] = q[s * 3 + k];
      nor[i * 3 + k] = nu[s * 3 + k];
    }
    if (w) {
      for (let k = 0; k < 4; k++) {
        os[i * 4 + k] = w.os[s * 4 + k];
        pds[i * 4 + k] = w.poids[s * 4 + k];
      }
    } else {
      os[i * 4] = typeof osFixe === 'function' ? osFixe(q[s * 3]) : osFixe;
      pds[i * 4] = 1;
    }
  }
  const attributs = {
    position: new THREE.BufferAttribute(pos, 3),
    normal: new THREE.BufferAttribute(nor, 3),
    uv: new THREE.BufferAttribute(uv, 2),
    skinIndex: new THREE.BufferAttribute(os, 4),
    skinWeight: new THREE.BufferAttribute(pds, 4),
  };
  if (tangentes) {
    const t = tangentes(q, nu);
    const a = new Float32Array(m * 4);
    for (let i = 0; i < m; i++) {
      a.set(t.subarray(sommet[i] * 3, sommet[i] * 3 + 3), i * 4);
      a[i * 4 + 3] = 1;
    }
    attributs.tangent = new THREE.BufferAttribute(a, 4);
  }
  return piece.panneaux.map((p) => {
    const g = new THREE.BufferGeometry();
    for (const [nom, a] of Object.entries(attributs)) g.setAttribute(nom, a);
    let index = p.index;
    if (garder) {
      const l = [];
      for (let i = 0; i < index.length; i += 3)
        if (garder(sommet[index[i]]) || garder(sommet[index[i + 1]]) || garder(sommet[index[i + 2]])) l.push(index[i], index[i + 1], index[i + 2]);
      index = index.constructor.from(l);
    }
    g.setIndex(new THREE.BufferAttribute(index, 1));
    g.userData = { panneau: p.nom, matiere: p.matiere };
    return g;
  });
}

/** Peau du corps ; caches : ensemble des sommets recouverts par les vêtements, qu'il est inutile de dessiner. */
export function geometrieCorps(corps, p, caches = new Set()) {
  const { de, uv, quads } = corps.affichage;
  const m = de.length;
  const nu = normales(p, corps.faces, 4);
  const pos = new Float32Array(m * 3);
  const nor = new Float32Array(m * 3);
  const os = new Uint16Array(m * 4);
  const pds = new Float32Array(m * 4);
  const masque = new Uint8Array(m * 4);
  const occ = new Uint8Array(m);
  for (let i = 0; i < m; i++) {
    const s = de[i];
    // La peau recouverte s'efface un peu : elle ne doit jamais percer le tissu au bord d'un vêtement.
    const creux = caches.has(s) ? 0.005 : 0;
    for (let k = 0; k < 3; k++) {
      pos[i * 3 + k] = p[s * 3 + k] - nu[s * 3 + k] * creux;
      nor[i * 3 + k] = nu[s * 3 + k];
    }
    for (let k = 0; k < 4; k++) {
      os[i * 4 + k] = corps.peau.os[s * 4 + k];
      pds[i * 4 + k] = corps.peau.poids[s * 4 + k] / 255;
      masque[i * 4 + k] = corps.masques[s * 4 + k];
    }
    occ[i] = corps.occlusion[s];
  }
  const index = [];
  for (let i = 0; i < quads.length; i += 4) {
    const f = corps.faces;
    if (caches.has(f[i]) && caches.has(f[i + 1]) && caches.has(f[i + 2]) && caches.has(f[i + 3])) continue;
    index.push(quads[i], quads[i + 1], quads[i + 2]);
    if (quads[i + 3] !== quads[i]) index.push(quads[i], quads[i + 2], quads[i + 3]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(os, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(pds, 4));
  g.setAttribute('masque', new THREE.BufferAttribute(masque, 4, true));
  g.setAttribute('occlusion', new THREE.BufferAttribute(occ, 1, true));
  g.setIndex(index);
  return g;
}

/**
 * Deux vêtements qui se recouvrent (chemise sur pantalon) : celui du dessus passe franchement devant.
 * dessus, dessous : { piece, q } ; les sommets proches sont repoussés le long de la normale du dessous.
 */
export function superposer(dessus, dessous, marge = 0.005, portee = 0.03) {
  const nd = normales(dessous.q, indexUnique(dessous.piece));
  const a = dessus.q;
  const b = dessous.q;
  // Grille de recherche : cases d'un centimètre et demi.
  const pas = 0.015;
  const cle = (x, y, z) => (Math.round(x / pas) + 200) * 1000000 + (Math.round(y / pas) + 200) * 1000 + Math.round(z / pas) + 200;
  const grille = new Map();
  for (let i = 0; i < b.length; i += 3) {
    const k = cle(b[i], b[i + 1], b[i + 2]);
    if (!grille.has(k)) grille.set(k, []);
    grille.get(k).push(i);
  }
  const deplace = new Float32Array(a.length / 3);
  for (let i = 0; i < a.length; i += 3) {
    let mieux = portee * portee;
    let v = -1;
    for (let x = -2; x <= 2; x++)
      for (let y = -2; y <= 2; y++)
        for (let z = -2; z <= 2; z++) {
          const l = grille.get(cle(a[i] + x * pas, a[i + 1] + y * pas, a[i + 2] + z * pas));
          if (!l) continue;
          for (const j of l) {
            const d = (a[i] - b[j]) ** 2 + (a[i + 1] - b[j + 1]) ** 2 + (a[i + 2] - b[j + 2]) ** 2;
            if (d < mieux) {
              mieux = d;
              v = j;
            }
          }
        }
    if (v < 0) continue;
    const h = (a[i] - b[v]) * nd[v] + (a[i + 1] - b[v + 1]) * nd[v + 1] + (a[i + 2] - b[v + 2]) * nd[v + 2];
    if (h >= marge) continue;
    const k = marge - h;
    a[i] += nd[v] * k;
    a[i + 1] += nd[v + 1] * k;
    a[i + 2] += nd[v + 2] * k;
    deplace[i / 3] = k;
  }
  return deplace;
}

/**
 * Rentre la ceinture sous un haut porté par-dessus : au-dessus de l'ourlet, le bas se resserre et ne peut plus
 * traverser le tissu. L'ourlet est mesuré par secteur, car un t-shirt ne tombe pas à la même hauteur partout.
 * Renvoie les sommets entièrement recouverts, qu'il est inutile de dessiner.
 */
export function rentrer(dessous, dessus, retrait = 0.022) {
  const n = 20;
  const ourlet = new Float32Array(n).fill(Infinity);
  const b = dessous.q;
  let haut = -Infinity;
  let cx = 0;
  let cz = 0;
  for (let i = 0; i < b.length; i += 3) haut = Math.max(haut, b[i + 1]);
  let k = 0;
  for (let i = 0; i < b.length; i += 3)
    if (b[i + 1] > haut - 0.05) {
      cx += b[i];
      cz += b[i + 2];
      k++;
    }
  cx /= k;
  cz /= k;
  let rayon = 0;
  for (let i = 0; i < b.length; i += 3) if (b[i + 1] > haut - 0.12) rayon = Math.max(rayon, Math.hypot(b[i] - cx, b[i + 2] - cz));
  const secteur = (x, z) => Math.floor(((Math.atan2(z - cz, x - cx) / Math.PI + 1) / 2) * n) % n;
  const a = dessus.q;
  for (let i = 0; i < a.length; i += 3) {
    // Les manches pendent parfois plus bas que l'ourlet : on ne garde que le tour du corps.
    if (Math.hypot(a[i] - cx, a[i + 2] - cz) > rayon + 0.045) continue;
    const s = secteur(a[i], a[i + 2]);
    ourlet[s] = Math.min(ourlet[s], a[i + 1]);
  }
  const couverts = new Uint8Array(b.length / 3);
  for (let i = 0; i < b.length; i += 3) {
    const s = secteur(b[i], b[i + 2]);
    const y = Math.min(ourlet[s], ourlet[(s + 1) % n], ourlet[(s + n - 1) % n]);
    if (!Number.isFinite(y)) continue;
    const t = Math.min(1, Math.max(0, (b[i + 1] - y + 0.002) / 0.012));
    if (!t) continue;
    if (b[i + 1] > y + 0.012) couverts[i / 3] = 1;
    const x = b[i] - cx;
    const z = b[i + 2] - cz;
    const l = Math.hypot(x, z) || 1;
    b[i] -= (x / l) * retrait * t;
    b[i + 2] -= (z / l) * retrait * t;
  }
  return couverts;
}
