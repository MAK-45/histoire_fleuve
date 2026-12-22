/**
 * Style « Cinéma » : film d'animation 3D.
 * Vocabulaire : pièces tournées, cintrées et assemblées comme en vrai, tissus tramés avec
 * passepoil et capitons, vernis, laiton. Le détail vient de la matière et de la fabrication.
 */
import * as THREE from 'three';
import { Etabli } from '../../moteur/etabli.js';
import { boite, courbe, coussin, deformer, ellipsoide, mix, placer, poutre, tournage, tube, V, repereEntre } from '../../moteur/geo.js';
import { fbm } from '../../moteur/bruit.js';
import * as T from './textures.js';

const cache = new Map();
const une = (cle, fn) => {
  if (!cache.has(cle)) {
    const m = fn();
    m.userData.partage = true;
    cache.set(cle, m);
  }
  return cache.get(cle);
};

export const M = {
  bois: (couleur = '#b07a45', { vernis = 0.35, rugosite = 0.55 } = {}) =>
    une(`bois${couleur}${vernis}${rugosite}`, () => {
      const t = T.bois();
      return new THREE.MeshPhysicalMaterial({
        color: couleur,
        map: t.map,
        bumpMap: t.bump,
        bumpScale: 0.9,
        roughness: rugosite,
        clearcoat: vernis,
        clearcoatRoughness: 0.35,
      });
    }),
  tissu: (couleur, { fil = 0.0028, relief = 1.6, rugosite = 0.92, map = null, face = THREE.FrontSide } = {}) =>
    une(
      `tissu${couleur}${fil}${relief}${map?.uuid}${face}`,
      () =>
        new THREE.MeshPhysicalMaterial({
          color: couleur,
          map,
          bumpMap: T.toileTissee(fil),
          bumpScale: relief,
          roughness: rugosite,
          sheen: 0.35,
          sheenRoughness: 0.5,
          sheenColor: new THREE.Color(couleur).lerp(new THREE.Color('#fff'), 0.25),
          side: face,
        }),
    ),
  maille: (couleur, { pas = 0.012, relief = 4 } = {}) =>
    une(
      `maille${couleur}${pas}`,
      () =>
        new THREE.MeshPhysicalMaterial({
          color: couleur,
          bumpMap: T.maille(pas),
          bumpScale: relief,
          roughness: 0.95,
          sheen: 0.4,
          sheenRoughness: 0.6,
          sheenColor: new THREE.Color(couleur).lerp(new THREE.Color('#fff'), 0.3),
          side: THREE.DoubleSide,
        }),
    ),
  laque: (couleur, { rugosite = 0.35, vernis = 0.9 } = {}) =>
    une(
      `laque${couleur}${rugosite}${vernis}`,
      () =>
        new THREE.MeshPhysicalMaterial({
          color: couleur,
          roughness: rugosite,
          bumpMap: T.grain(0.25),
          bumpScale: 0.25,
          clearcoat: vernis,
          clearcoatRoughness: 0.18,
          side: THREE.DoubleSide,
        }),
    ),
  ceramique: (couleur) =>
    une(
      `ceram${couleur}`,
      () => new THREE.MeshPhysicalMaterial({ color: couleur, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.12, bumpMap: T.grain(0.09), bumpScale: 0.18 }),
    ),
  laiton: () => une('laiton', () => new THREE.MeshPhysicalMaterial({ color: '#c79a4a', metalness: 1, roughness: 0.32, bumpMap: T.grain(0.03), bumpScale: 0.15 })),
  metal: (couleur = '#9aa1a8') => une(`metal${couleur}`, () => new THREE.MeshPhysicalMaterial({ color: couleur, metalness: 1, roughness: 0.4 })),
  cuir: (couleur) =>
    une(
      `cuir${couleur}`,
      () => new THREE.MeshPhysicalMaterial({ color: couleur, roughness: 0.55, bumpMap: T.grain(0.03), bumpScale: 0.8, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
    ),
  pierre: (couleur, { relief = 5 } = {}) =>
    une(
      `pierre${couleur}${relief}`,
      () => new THREE.MeshPhysicalMaterial({ color: couleur, roughness: 0.88, bumpMap: T.grain(0.5, 5), bumpScale: relief, side: THREE.DoubleSide }),
    ),
  feuillage: (couleur) =>
    une(
      `feuillage${couleur}`,
      () =>
        new THREE.MeshPhysicalMaterial({
          color: couleur,
          roughness: 0.72,
          sheen: 0.5,
          sheenRoughness: 0.5,
          sheenColor: new THREE.Color(couleur).lerp(new THREE.Color('#e8ffd0'), 0.35),
          side: THREE.DoubleSide,
        }),
    ),
  liquide: (couleur) => une(`liq${couleur}`, () => new THREE.MeshPhysicalMaterial({ color: couleur, roughness: 0.08, clearcoat: 1 })),
};

export class KitCinema extends Etabli {
  /** Planche rabotée, arêtes adoucies, veinage continu dans la longueur. */
  planche(w, h, d, pos, materiau, { rot = [0, 0, 0], r = 0.006, usure = 0.0008, plat = 2 } = {}) {
    const g = boite(w, h, d, r, { coin: 3, plat, decalUV: this.alea.entre(0, 3) });
    if (usure) deformer(g, (p, n) => p.addScaledVector(n, fbm(p.x * 14, p.y * 14, p.z * 14 + this.nbPieces, 2) * usure));
    placer(g, pos, rot);
    return this.poser(g, materiau);
  }

  barre(a, b, l, e, materiau, { r = 0.006, avant } = {}) {
    return this.poser(poutre(a, b, l, e, { r, coin: 3, avant, decalUV: this.alea.entre(0, 3) }), materiau);
  }

  /** Pièce tournée au tour à bois entre deux points. profil : [[rayon, t de 0 à 1], ...]. */
  tourne(a, b, profil, materiau, { seg = 22, sub = 5 } = {}) {
    const A = V(...a);
    const B = V(...b);
    const L = A.distanceTo(B);
    const g = tournage([[0, 0], ...profil.map(([r, t]) => [r, t * L]), [0, L]], seg, { doux: false });
    if (sub) {
      const fin = tournage(
        lisser(profil, sub).map(([r, t]) => [r, t * L]),
        seg,
        { doux: false },
      );
      g.dispose();
      fin.translate(0, -L / 2, 0);
      decalerUV(fin, this.alea.entre(0, 3), true);
      return this.poser(fin.applyMatrix4(repereEntre(A, B)), materiau);
    }
    return this.poser(g, materiau);
  }

  /** Bois cintré ou cordon : section ovale le long d'une courbe. */
  cintre(points, rayon, materiau, o = {}) {
    const g = tube(points, rayon, { segL: 32, segR: 14, ...o });
    decalerUV(g, this.alea.entre(0, 3), true);
    return this.poser(g, materiau);
  }

  /** Coussin garni : bourrelets, capitons tirés, passepoil cousu tout autour. */
  coussin(w, h, d, materiau, { capitons = [], passepoil = null, plis = 0.006, gonfle = 0.42, pince = 0.08, n = 40, rPasse = 0.005 } = {}) {
    const s = this.alea() * 40;
    const g = coussin(w, h, d, { nu: n, nv: n, gonfle, pince });
    deformer(g, (p, nor) => {
      const bord = Math.max(Math.abs(p.x) / (w / 2), Math.abs(p.z) / (d / 2));
      let creux = 0;
      for (const [cx, cz] of capitons) {
        const dx = p.x - cx;
        const dz = p.z - cz;
        const r = Math.hypot(dx, dz);
        const a = Math.atan2(dz, dx);
        creux += Math.exp(-((r / 0.028) ** 2)) * h * 0.24 + Math.exp(-((r / 0.075) ** 2)) * (0.003 + 0.0025 * Math.cos(a * 8 + s));
      }
      const fronce = Math.sin((Math.abs(p.x) > Math.abs(p.z) ? p.z : p.x) * 95 + s) * plis * 0.35 * Math.max(0, bord - 0.55) * (1.02 - bord) * 5;
      p.addScaledVector(nor, fbm(p.x * 9 + s, p.y * 9, p.z * 9, 3) * plis * 1.6 + fronce - (nor.y > 0 ? creux : creux * 0.3));
    });
    this.poser(g, materiau);
    if (passepoil) this.poser(tube(this.contourCoussin(w, d, pince), rPasse, { segL: 96, segR: 8 }), passepoil);
    return g;
  }

  contourCoussin(w, d, pince) {
    const pts = [];
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.01;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const k = Math.max(Math.abs(c), Math.abs(s));
      const x = c / k;
      const z = s / k;
      const pli = 1 - pince * (x * x * z * z);
      pts.push(V((x * w * pli * (1 - 0.04 * (1 - z * z) * Math.abs(x))) / 2, 0, (z * d * pli * (1 - 0.04 * (1 - x * x) * Math.abs(z))) / 2));
    }
    return pts;
  }

  bouton(pos, r, materiau) {
    return this.poser(placer(ellipsoide(r, r * 0.45, r, { nu: 16, nv: 10 }), pos), materiau);
  }
}

/** Densifie un profil tourné par une courbe douce, sans arrondir les gorges trop larges. */
function lisser(profil, sub) {
  const c = courbe(profil.map(([r, t]) => V(r * 10, t * 10, 0)));
  const n = (profil.length - 1) * sub;
  const pts = [[0, profil[0][1]]];
  for (let i = 0; i <= n; i++) {
    const p = c.getPoint(i / n);
    pts.push([Math.max(0.0005, p.x / 10), p.y / 10]);
  }
  pts.push([0, profil[profil.length - 1][1]]);
  return pts;
}

/** Décale les UV d'une pièce (deux planches n'ont jamais le même dessin) ; pivoter = fil dans la longueur. */
export function decalerUV(g, d, pivoter = false) {
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    if (pivoter) uv.setXY(i, v + d, u + d * 1.3);
    else uv.setXY(i, u + d, v + d * 1.3);
  }
  return g;
}
export { mix };
