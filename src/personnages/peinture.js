/**
 * Personnages peints : le corps, les vêtements et les cheveux sont couverts de coups de brosse en volume,
 * avec la même peinture, la même lumière et la même cadence que les objets du style Peinture.
 *
 * Les photos de peau et de tissu ne sont jamais affichées : le peintre s'en sert de modèle, comme un artiste
 * devant son sujet, pour choisir la couleur de chaque touche.
 */
import * as THREE from 'three';
import { creerAlea } from '../moteur/alea.js';
import { bruit } from '../moteur/bruit.js';
import { ton } from '../moteur/couleurs.js';
import { borne, lisse, mix } from '../moteur/geo.js';
import { normales, Surface } from '../moteur/surface.js';
import { Nappe } from '../styles/peinture/nappe.js';
import { fondDecoupe, KitPeinture, materiaux } from '../styles/peinture/kit.js';
import { bords } from './couture.js';
import { deformerCreux, enfance, grandAge } from './corps.js';
import { articulations, indexOs } from './squelette.js';
import { lisser } from './lissage.js';
import { ajuster, geometrieCorps, geometriesPiece, poidsPiece } from './habillage.js';
import { couleurTeint, grisonner, nomPeau, nuances } from './matieres.js';
import { texture } from './paquet.js';
import { COUPES, surLePatron, zoneDuPatron } from './tailleur.js';
import { zoneVisage } from './visage.js';
import { greffes, repeindre, touchesParticulieres } from './particularites.js';
import { ornementsMonat, yeuxMonat } from './monat.js';
import modelerOreille from '../assets/dormeurs/oreille/peinture.js';

const SRGB = THREE.SRGBColorSpace;
const _h = {};

/* ---------- Modèles : lecture des photos et des tissus ---------- */

const images = new Map();
/** Pixels d'une image du paquet, réduite à `taille` : ce que voit un peintre qui plisse les yeux. */
function pixels(nom, taille = 256) {
  const cle = `${nom}|${taille}`;
  if (!images.has(cle))
    images.set(
      cle,
      texture(nom, { couleur: true }).then((t) => {
        const c = document.createElement('canvas');
        c.width = c.height = taille;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.imageSmoothingQuality = 'high';
        x.drawImage(t.image, 0, 0, taille, taille);
        return { n: taille, d: x.getImageData(0, 0, taille, taille).data };
      }),
    );
  return images.get(cle);
}
/** Couleur sRGB (0 à 1) et opacité au point (u, v). */
function lireImage({ n, d }, u, v, s = [0, 0, 0, 0]) {
  const x = Math.min(n - 1, Math.max(0, Math.floor((u - Math.floor(u)) * n)));
  const y = Math.min(n - 1, Math.max(0, Math.floor((1 - (v - Math.floor(v))) * n)));
  const k = (y * n + x) * 4;
  for (let c = 0; c < 4; c++) s[c] = d[k + c] / 255;
  return s;
}
const lineaire = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);

/** Un pigment de tube : plus franc qu'une teinture réelle, jamais noir ni gris pur. */
export function pigment(couleur, force = 1) {
  const c = new THREE.Color(couleur);
  c.getHSL(_h, SRGB);
  const { h, s, l } = _h;
  const [franc, clair] = [borne(mix(s, s * 1.3 + 0.06, force)), borne(mix(l, 0.13 + l * 0.87, force))];
  c.setHSL(h, franc, clair, SRGB);
  // Les gris et les noirs tirent vers un bleu sourd. On mélange les couleurs et non les teintes : du brun au bleu, la teinte passerait par le vert.
  if (s < 0.12) c.lerp(new THREE.Color().setHSL(0.62, franc, clair, SRGB), (1 - s / 0.12) * 0.8);
  return c;
}

/**
 * Cheveux ou barbe poivre et sel : chaque touche a gardé sa couleur, ou l'a perdue. gris : part des touches blanchies.
 * naturel : couleur d'origine de la touche ; hasard : de 0 à 1, propre à la touche.
 */
const BLANCS = [new THREE.Color('#8b857e'), new THREE.Color('#dcd8d1')];
function blanchir(naturel, gris, hasard, clarte = 1) {
  if (!gris) return naturel;
  const blanc = pigment(BLANCS[0].clone().lerp(BLANCS[1], lisse(0.45, 1, gris)), 0.3).multiplyScalar(clarte);
  return naturel.lerp(blanc, lisse(hasard * 0.6, hasard * 0.6 + 0.4, gris));
}

/** La couleur du tube varie d'un coup à l'autre. */
export function varier(couleur, c, ampleur = 1) {
  const a = (k) => (Math.sin((c.hasard * 97.3 + k * 13.7) * 43.17) * 43758.5453) % 1;
  const r = (k) => Math.abs(a(k)) * 2 - 1;
  couleur.getHSL(_h, SRGB);
  const accent = Math.abs(a(4)) < 0.08 ? r(5) * 0.04 : 0;
  return couleur.setHSL((_h.h + r(1) * 0.016 * ampleur + accent * ampleur + 1) % 1, borne(_h.s * (1 + r(2) * 0.16 * ampleur)), borne(_h.l * (1 + r(3) * 0.09 * ampleur)), SRGB);
}

/* ---------- Surfaces ---------- */

/** Surface de la peau : triangles sur les sommets du corps, avec les coins affichés pour lire la texture. */
function surfaceCorps(corps) {
  if (corps.surface) return corps.surface;
  const { faces, affichage } = corps;
  const tri = [];
  const coins = [];
  for (let i = 0; i < faces.length; i += 4) {
    tri.push(faces[i], faces[i + 1], faces[i + 2]);
    coins.push(affichage.quads[i], affichage.quads[i + 1], affichage.quads[i + 2]);
    if (faces[i + 3] !== faces[i]) {
      tri.push(faces[i], faces[i + 2], faces[i + 3]);
      coins.push(affichage.quads[i], affichage.quads[i + 2], affichage.quads[i + 3]);
    }
  }
  const S = new Surface(corps.sommets, Uint32Array.from(tri));
  S.coins = Uint32Array.from(coins);
  S.uv = affichage.uv;
  S.n = normales(corps.sommets, corps.faces, 4);
  corps.surface = S;
  return S;
}

function surfacePiece(piece, corps, repos = null) {
  if (piece.surface) return piece.surface;
  const tri = [];
  const coins = [];
  const panneau = [];
  piece.panneaux.forEach((p, k) => {
    for (let i = 0; i < p.index.length; i += 3) {
      for (let j = 0; j < 3; j++) {
        tri.push(piece.sommet[p.index[i + j]]);
        coins.push(p.index[i + j]);
      }
      panneau.push(k);
    }
  });
  const S = new Surface(repos ?? ajuster(piece, corps.sommets), Uint32Array.from(tri));
  S.coins = Uint32Array.from(coins);
  S.panneau = panneau;
  S.uv = piece.uv;
  S.n = normales(S.p, S.tri);
  piece.surface = S;
  return S;
}

const uvDe = (S, pos, s = [0, 0]) => {
  const k = pos.t * 3;
  const [i, j, l] = [S.coins[k] * 2, S.coins[k + 1] * 2, S.coins[k + 2] * 2];
  s[0] = S.uv[i] * pos.a + S.uv[j] * pos.b + S.uv[l] * pos.c;
  s[1] = S.uv[i + 1] * pos.a + S.uv[j + 1] * pos.b + S.uv[l + 1] * pos.c;
  return s;
};

/** Directions du plan de texture dans l'espace : u et v croissants, par triangle. */
function axesUv(S, t) {
  const k = t * 3;
  const q = t * 6;
  const [i, j, l] = [S.coins[k] * 2, S.coins[k + 1] * 2, S.coins[k + 2] * 2];
  const [u1, v1, u2, v2] = [S.uv[j] - S.uv[i], S.uv[j + 1] - S.uv[i + 1], S.uv[l] - S.uv[i], S.uv[l + 1] - S.uv[i + 1]];
  const det = u1 * v2 - u2 * v1;
  if (Math.abs(det) < 1e-12) return null;
  const e = S.cotes;
  const U = [0, 1, 2].map((c) => (e[q + c] * v2 - e[q + 3 + c] * v1) / det);
  const W = [0, 1, 2].map((c) => (e[q + 3 + c] * u1 - e[q + c] * u2) / det);
  return [U, W];
}

/* ---------- Sens de la brosse ---------- */

const ENFANT = {};
for (const c of ['l', 'r']) {
  Object.assign(ENFANT, {
    [`upperarm_${c}`]: `lowerarm_${c}`,
    [`lowerarm_${c}`]: `hand_${c}`,
    [`hand_${c}`]: `middle_01_${c}`,
    [`thigh_${c}`]: `calf_${c}`,
    [`calf_${c}`]: `foot_${c}`,
    [`foot_${c}`]: `ball_${c}`,
    [`ball_${c}`]: `ball_leaf_${c}`,
  });
  for (const d of ['thumb', 'index', 'middle', 'ring', 'pinky'])
    Object.assign(ENFANT, { [`${d}_01_${c}`]: `${d}_02_${c}`, [`${d}_02_${c}`]: `${d}_03_${c}`, [`${d}_03_${c}`]: `${d}_04_leaf_${c}` });
}
/** Direction de chaque os sur le corps d'atelier : un bras se peint dans sa longueur, un buste de haut en bas. */
function directionsOs(corps) {
  if (corps.directions) return corps.directions;
  const { j } = articulations(corps, corps.sommets);
  corps.directions = [...corps.os.map((o) => o.nom), 'eye_l', 'eye_r'].map((nom) => {
    const e = ENFANT[nom];
    return e && j[e] ? j[e].clone().sub(j[nom]).normalize().toArray() : [0, 1, 0];
  });
  return corps.directions;
}

/** Champ de directions par sommet : l'axe des os, couché sur la surface. */
function champOs(S, os, poids, directions) {
  const n = S.p.length / 3;
  const f = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let [x, y, z] = [0, 0, 0];
    for (let k = 0; k < 4; k++) {
      const w = poids[i * 4 + k];
      if (!w) continue;
      const d = directions[os[i * 4 + k]];
      const s = d[0] * x + d[1] * y + d[2] * z < 0 ? -w : w;
      x += d[0] * s;
      y += d[1] * s;
      z += d[2] * s;
    }
    const h = x * S.n[i * 3] + y * S.n[i * 3 + 1] + z * S.n[i * 3 + 2];
    x -= h * S.n[i * 3];
    y -= h * S.n[i * 3 + 1];
    z -= h * S.n[i * 3 + 2];
    const l = Math.hypot(x, y, z);
    if (l > 1e-5) f.set([x / l, y / l, z / l], i * 3);
  }
  return f;
}

/** Repères du visage d'atelier, en mètres. */
const OEIL = [0.031, 0.728, 0.125];
const BOUCHE = [0, 0.661, 0.15];

/** Sur la tête, la brosse suit les plans du visage : elle tourne autour des yeux et de la bouche, descend le nez et les joues. */
function champTete(S, champ, masques) {
  const n = S.p.length / 3;
  for (let i = 0; i < n; i++) {
    const [x, y, z] = [S.p[i * 3], S.p[i * 3 + 1], S.p[i * 3 + 2]];
    if (y < 0.55 || Math.abs(x) > 0.13) continue;
    const N = [S.n[i * 3], S.n[i * 3 + 1], S.n[i * 3 + 2]];
    // Repère du plan tangent, puis moyenne des directions voulues (sens indifférent).
    const u = Math.abs(N[1]) < 0.9 ? [N[2], 0, -N[0]] : [1, 0, 0];
    const lu = Math.hypot(...u) || 1;
    for (let k = 0; k < 3; k++) u[k] /= lu;
    const v = [N[1] * u[2] - N[2] * u[1], N[2] * u[0] - N[0] * u[2], N[0] * u[1] - N[1] * u[0]];
    let [uu, uv, vv] = [0, 0, 0];
    const plus = (d, w) => {
      if (w < 0.01) return;
      const l = Math.hypot(...d) || 1;
      const a = (d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / l;
      const b = (d[0] * v[0] + d[1] * v[1] + d[2] * v[2]) / l;
      uu += w * a * a;
      uv += w * a * b;
      vv += w * b * b;
    };
    const s = Math.sign(x) || 1;
    const devant = lisse(0.03, 0.08, z);
    const ex = x - OEIL[0] * s;
    const ey = (y - OEIL[1]) * 1.3;
    plus([-ey * 1.3, ex, 0], 3.2 * Math.exp(-((Math.hypot(ex, ey) / 0.021) ** 2)) * devant);
    const bx = x / 1.7;
    const by = y - BOUCHE[1];
    plus([-by * 2.2, bx, 0], 2.8 * Math.exp(-((Math.hypot(bx, by) / 0.019) ** 2)) * devant);
    plus([0, 1, 0.6], 3 * Math.exp(-((x / 0.01) ** 2)) * lisse(0.678, 0.69, y) * (1 - lisse(0.725, 0.738, y)) * devant);
    // Entre les sourcils, la brosse reste à l'horizontale : des touches en éventail y creuseraient les rides du lion.
    plus([-z, 0, x], 1.3 * lisse(0.752, 0.775, y) + 2.6 * Math.exp(-((x / 0.017) ** 2)) * lisse(0.732, 0.742, y) * devant);
    plus([-0.42 * s, -1, 0.25], 0.9 * (1 - lisse(0.735, 0.755, y)) * lisse(0.6, 0.63, y) * devant);
    plus([0.62 * s, 0.5, -0.6], 1.1 * Math.exp(-(((y - 0.618 - 0.35 * Math.max(0, Math.abs(x) - 0.02)) / 0.012) ** 2)) * lisse(0.015, 0.03, Math.abs(x)));
    plus([0, 1, 0], 0.9 * (1 - lisse(0.59, 0.615, y)) + 0.25 * (1 - devant));
    plus([x, y - 0.86, z + 0.01], 2.5 * (masques[i * 4 + 2] / 255));
    // Direction dominante de l'ellipse des directions.
    const a = 0.5 * Math.atan2(2 * uv, uu - vv);
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    champ.set([u[0] * ca + v[0] * sa, u[1] * ca + v[1] * sa, u[2] * ca + v[2] * sa], i * 3);
  }
  return champ;
}

/** Taille de brosse sur la tête : large sur le front et les joues, fine autour des yeux et de la bouche. */
export function brosseTete(p) {
  const s = Math.sign(p[0]) || 1;
  const devant = p[2] > 0.05;
  const oeil = devant ? Math.hypot(p[0] - OEIL[0] * s, (p[1] - OEIL[1]) * 1.25) : 1;
  const bouche = devant ? Math.hypot(p[0] / 1.5, p[1] - BOUCHE[1]) : 1;
  const nez = devant ? Math.hypot(p[0], (p[1] - 0.695) / 1.4) : 1;
  const oreille = Math.hypot(Math.abs(p[0]) - 0.082, p[1] - 0.7, p[2] - 0.03);
  return Math.min(
    0.0135,
    mix(0.0034, 0.0135, lisse(0.013, 0.036, oeil)),
    mix(0.0036, 0.0135, lisse(0.012, 0.03, bouche)),
    mix(0.0058, 0.0135, lisse(0.012, 0.032, nez)),
    mix(0.0048, 0.0135, lisse(0.022, 0.04, oreille)),
  );
}

/* ---------- Peau ---------- */

const ZONES = {
  tete: /^(Head|neck_01|eye_)/,
  mains: /^(hand|thumb|index|middle|ring|pinky)_/,
  pieds: /^(foot|ball)_/,
  bras: /^(upperarm|lowerarm)_/,
  jambes: /^(thigh|calf)_/,
  torse: /./,
};
const BROSSES = {
  mains: { largeur: 0.0085, longueur: 0.026, leve: 0.0008, poils: 4 },
  pieds: { largeur: 0.014, longueur: 0.05, leve: 0.0012 },
  bras: { largeur: 0.021, longueur: 0.085, leve: 0.0014 },
  jambes: { largeur: 0.03, longueur: 0.14, leve: 0.0018 },
  torse: { largeur: 0.03, longueur: 0.11, leve: 0.0016 },
};

/** Surface de la peau, avec les triangles de chaque zone et le sens des touches. */
export function peauParZones(corps) {
  const S = surfaceCorps(corps);
  if (S.zones) return S;
  const noms = [...corps.os.map((o) => o.nom), 'eye_l', 'eye_r'];
  S.zones = Object.fromEntries(Object.keys(ZONES).map((z) => [z, []]));
  const { os, poids } = corps.peau;
  for (let t = 0; t < S.nombre; t++) {
    const i = S.tri[t * 3] * 4;
    let k = 0;
    for (let q = 1; q < 4; q++) if (poids[i + q] > poids[i + k]) k = q;
    const nom = noms[os[i + k]];
    S.zones[Object.keys(ZONES).find((z) => ZONES[z].test(nom))].push(t);
  }
  S.champ = champTete(S, champOs(S, corps.peau.os, corps.peau.poids, directionsOs(corps)), corps.masques);
  return S;
}

/** Lumière reçue par chaque sommet. La paupière repliée se déplie quand l'œil se ferme : elle ne garde qu'une ombre légère. */
function jourPeau(corps) {
  if (corps.jour) return corps.jour;
  const jour = Uint8Array.from(corps.occlusion);
  corps.repli = new Uint8Array(corps.n);
  for (const muscle of ['paupiereG.fermee', 'paupiereD.fermee']) {
    const d = new Float32Array(corps.n * 3);
    deformerCreux(d, corps.expressions, muscle, 1);
    for (let i = 0; i < corps.n; i++) {
      corps.repli[i] = Math.max(corps.repli[i], 255 * lisse(0.0008, 0.0035, -d[i * 3 + 1]));
      jour[i] = Math.max(jour[i], corps.repli[i] * 0.82);
    }
  }
  corps.jour = jour;
  return jour;
}

/** Plan de pose d'une zone de peau ; calculé à la première demande, puis partagé par tous les personnages. */
function nappePeau(corps, zone) {
  corps.nappes ??= {};
  if (corps.nappes[zone]) return corps.nappes[zone];
  const S = peauParZones(corps);
  const nappe = new Nappe(S, creerAlea(`peau/${zone}`), { eclat: zone === 'tete' ? 0.35 : 0.6 });
  const champ = (pos, sens, d) => S.suivre(S.champ, pos, sens, d);
  if (zone === 'tete') {
    const lieu = [0, 0, 0];
    const largeur = (pos) => brosseTete(S.lire(S.p, 3, pos, lieu));
    // L'intérieur de la bouche, des narines et des paupières reste à la sous-couche.
    const creux = (t) => [0, 1, 2].reduce((a, k) => a + jourPeau(corps)[S.tri[t * 3 + k]], 0) / 765;
    const [fins, larges] = [[], []];
    for (const t of S.zones.tete) if (creux(t) > 0.22) (largeur({ t, a: 1 / 3, b: 1 / 3, c: 1 / 3 }) < 0.0085 ? fins : larges).push(t);
    const occ = [0];
    const jour = (pos) => S.lire(jourPeau(corps), 1, pos, occ)[0] / 255;
    // Une touche ne passe pas d'un creux (narine, coin de l'œil) à la lumière : elle salirait la joue.
    const arret = (pos, centre) => Math.abs(jour(pos) - jour(centre)) > 0.3;
    const reglages = { largeur, longueur: (q) => largeur(q) * 3.1, champ, leve: (q) => 0.00035 + largeur(q) * 0.05, virage: 0.78, arret };
    nappe.couvrir({ triangles: larges, reprises: 0.35, poils: 5, ...reglages });
    nappe.couvrir({ triangles: fins, reprises: 0.2, poils: 4, deviation: 0.1, ...reglages });
  } else {
    const b = BROSSES[zone];
    nappe.couvrir({
      triangles: S.zones[zone],
      largeur: () => b.largeur,
      longueur: () => b.longueur,
      champ,
      leve: () => b.leve * nappe.alea.entre(0.6, 1.6),
      poils: b.poils,
      reprises: 0.3,
      virage: 0.62,
    });
  }
  const pds = Float32Array.from(corps.peau.poids, (x) => x / 255);
  corps.nappes[zone] = nappe.figer(corps.peau.os, pds);
  return nappe;
}

/** Zone couverte selon le modèle de barbe : 0 complète, 1 moustache seule, 2 bouc et moustache. */
function dansBarbe([x, y, z], modele) {
  const ax = Math.abs(x);
  if (modele === 0) return true;
  const moustache = y > 0.662 && ax < 0.03 && z > 0.12;
  return moustache || (modele === 2 && ax < 0.028 && z > 0.096);
}

/** Couleur de la peau en un point, d'après la photo du modèle, le teint, le sang aux joues, la barbe et les cheveux ras. */
/** Les mains prennent un peu plus de sang que le visage. */
const CHALEUR = new THREE.Color().setRGB(1.06, 0.98, 0.9);

/** Sous-vêtements peints dans la photo de la peau (voir scripts/corps/images.py), avec un peu de marge. */
function dansLinge([x, y], genre, { haut, bas }) {
  const ax = Math.abs(x);
  if (bas && y > -0.14 && y < 0.112 && ax < 0.3) return true;
  if (!haut || genre > 0.5) return false;
  return (y > 0.27 && y < 0.5 && ax < 0.185) || (Math.abs(ax - 0.085) < 0.026 && y > 0.43 && y < 0.59);
}

/** Ce que des vêtements cousus recouvrent : à cet endroit on peint la peau, sinon les sous-vêtements dépasseraient. */
export const couvert = (portees) => {
  const cousus = portees.filter((x) => x.piece.ourlets);
  return { haut: cousus.some((x) => x.place === 'haut'), bas: cousus.some((x) => x.place === 'bas' || x.piece.entier) };
};

export async function lecteurPeau(corps, adn, moyennes, sous = { haut: false, bas: false }) {
  const nom = nomPeau(adn);
  const image = await pixels(`peaux/${nom}.webp`, 512);
  const S = surfaceCorps(corps);
  const teint = couleurTeint(adn.teint);
  const m = moyennes[nom];
  const cheveux = pigment(grisonner(adn.cheveux.couleur, adn.cheveux.gris), 0.6);
  const chauve = adn.glabre || adn.cheveux.coupe === 'chauve';
  const barbe = adn.barbe || {};
  const poil = pigment(grisonner(barbe.couleur || adn.cheveux.couleur, barbe.gris ?? adn.cheveux.gris), 0.6);
  const ombreBarbe = adn.glabre ? 0 : barbe.longueur > 0 ? Math.max(barbe.ombre ?? 0, 0.8) : (barbe.ombre ?? 0);
  const levres = new THREE.Color(adn.levres?.couleur || '#a4443f');
  const [uv, px, mq, lieu, occ, pli] = [[0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0], [0], [0]];
  const c = new THREE.Color();
  const [jeune, vieux] = [enfance(adn.age), grandAge(adn.age)];
  const grain = 1 - 0.55 * jeune + 0.2 * vieux;
  const particulier = repeindre(adn);
  const jour = jourPeau(corps);
  return (pos, zone = null) => {
    lireImage(image, ...uvDe(S, pos, uv), px);
    S.lire(corps.masques, 4, pos, mq);
    S.lire(S.p, 3, pos, lieu);
    S.lire(jour, 1, pos, occ);
    // Sur les mains, on peint la chair et non les plis de la photo : sinon elles vieillissent de trente ans.
    const main = zone === 'mains';
    const crane = mq[2] / 255;
    // La photo montre un crâne rasé : quelqu'un de chauve a la même peau que sur le front.
    let photo = main ? 0.4 + 0.4 * vieux : chauve ? grain * (1 - 0.9 * lisse(0.05, 0.4, crane)) : grain;
    if (dansLinge(lieu, adn.genre, sous)) photo = 0;
    // La photo noircit les plis de la paupière, qui se voient dès que l'œil se ferme.
    photo *= 1 - (0.9 * S.lire(corps.repli, 1, pos, pli)[0]) / 255;
    const r = [0, 1, 2].map((k) => mix(1, lineaire(px[k]) / m[k], photo));
    const clarte = 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2];
    c.setRGB(...[teint.r, teint.g, teint.b].map((t, k) => t * mix(clarte, r[k], 0.85)));
    // Carte des chairs : le sang rosit les joues, le nez et les oreilles ; le pourtour des yeux et la mâchoire bleuissent.
    const large = bruit(lieu[0] * 26, lieu[1] * 26, lieu[2] * 26);
    const sang = borne((mq[3] / 255) * (0.35 + 0.75 * (adn.teint.rougeurs ?? 0.25) + 0.3 * jeune) * (0.8 + 0.5 * large));
    c.r *= mix(1, 1.08, sang);
    c.g *= mix(1, 0.72, sang);
    c.b *= mix(1, 0.7, sang);
    const lv = lisse(0.15, 0.75, mq[0] / 255);
    if (lv > 0) {
      const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      // Lèvres nues : à peine plus roses que la peau, surtout chez un homme.
      const rose = mix(mix(0.77, 0.86, adn.genre), 0.86, Math.max(jeune, vieux * 0.8));
      const nu = [c.r * 0.93, mix(l, c.g, 0.92) * rose, mix(l, c.b, 0.92) * rose];
      const f = adn.levres?.force || 0;
      c.r = mix(c.r, mix(nu[0], levres.r * 1.1, f), lv);
      c.g = mix(c.g, mix(nu[1], levres.g * 1.1, f), lv);
      c.b = mix(c.b, mix(nu[2], levres.b * 1.1, f), lv);
    }
    const b = (mq[1] / 255) * ombreBarbe;
    if (b > 0.05 && lieu[1] < 0.73) c.lerp(poil, lisse(0.15, 0.95, b) * (barbe.longueur > 0 ? 0.75 : 0.42));
    if (crane > 0.4 && !chauve) c.lerp(cheveux, lisse(0.4, 0.8, crane) * (adn.cheveux.coupe === 'rase' ? 0.8 : 1));
    // Les creux se peignent en terre de Sienne plutôt qu'en noir.
    const o = main ? mix(0.35, 1, lisse(0.1, 0.7, occ[0] / 255)) : lisse(0.15, 0.85, occ[0] / 255);
    c.r *= mix(0.42, 1, o);
    c.g *= mix(0.24, 1, o);
    c.b *= mix(0.26, 1, o);
    if (main) c.multiply(CHALEUR);
    particulier?.(lieu, c);
    return c;
  };
}

/* ---------- Traits du visage ---------- */

// Sommets du bord des paupières (du nez vers la tempe) et de la commissure des lèvres (du centre vers le coin), côté gauche.
const PAUPIERE_HAUT = [6886, 6844, 6841, 6838, 6785, 6784, 6790, 6793, 6796, 6799, 6802, 6805];
const PAUPIERE_BAS = [7770, 7771, 7763, 7762, 7761, 7760, 7759, 7758, 11716, 7756];
const LEVRES = [474, 7229, 7228, 7227, 7226, 11964, 7225, 7179, 7247];

/** Sommet symétrique, de l'autre côté du visage. */
function miroir(corps, i) {
  const p = corps.sommets;
  let mieux = Infinity;
  let m = i;
  for (const s of corps.zoneVisage.bord) {
    const d = (p[s * 3] + p[i * 3]) ** 2 + (p[s * 3 + 1] - p[i * 3 + 1]) ** 2 + (p[s * 3 + 2] - p[i * 3 + 2]) ** 2;
    if (d < mieux) {
      mieux = d;
      m = s;
    }
  }
  return m;
}

/** Les traits qui font un regard et une bouche, posés en dernier, à la pointe du pinceau. */
function nappeTraits(corps) {
  if (corps.nappes?.traits) return corps.nappes.traits;
  zoneVisage(corps);
  const nappe = new Nappe(surfaceCorps(corps), creerAlea('peau/traits'));
  const bosse = (u, a = 0.5) => Math.sin(Math.PI * u ** a) ** 0.7;
  for (const cote of [1, -1]) {
    const cote_ = (l) => (cote > 0 ? l : l.map((i) => miroir(corps, i)));
    const haut = cote_(PAUPIERE_HAUT);
    // Pli de la paupière, puis ligne des cils, plus épaisse vers la tempe.
    nappe.trait(haut.slice(1, -1), { cote, largeur: (u) => 0.0003 + 0.0009 * bosse(u), decale: (u) => 0.0028 + 0.0026 * bosse(u), leve: 0.0009, role: 'pli' });
    nappe.trait(haut, { cote, largeur: (u) => 0.0006 + 0.0021 * bosse(u, 1.5), decale: (u) => 0.0002 + 0.0008 * bosse(u, 1.5), leve: 0.0012, rigide: true, role: 'cils' });
    nappe.trait(cote_(PAUPIERE_BAS), { cote, largeur: (u) => 0.0003 + 0.0007 * bosse(u, 1.4), decale: () => -0.0003, leve: 0.0008, role: 'cilsBas' });
  }
  const bouche = [
    ...LEVRES.slice(1, -1)
      .reverse()
      .map((i) => miroir(corps, i)),
    ...LEVRES.slice(0, -1),
  ];
  nappe.trait(bouche, { largeur: (u) => 0.0002 + 0.0015 * Math.sin(Math.PI * u) ** 0.8, decale: () => 0, leve: 0.0007, role: 'bouche' });
  corps.nappes.traits = nappe.figer(
    corps.peau.os,
    Float32Array.from(corps.peau.poids, (x) => x / 255),
  );
  return nappe;
}

/** Sourcils : de courtes touches couchées dans le sens du poil, là où le modèle en a. */
async function nappeSourcils(piece, corps) {
  if (piece.nappe) return piece.nappe;
  const S = surfacePiece(piece, corps);
  const forme = await pixels(`poils/${piece.nom}.webp`, 128);
  const px = [0, 0, 0, 0];
  const uv = [0, 0];
  const dense = (pos) => lireImage(forme, ...uvDe(S, pos, uv), px)[0];
  // Le poil monte près du nez, puis se couche le long de l'arc jusqu'à la tempe.
  const champ = (pos, sens, d) => {
    const axes = axesUv(S, pos.t);
    if (!axes) return false;
    const [x] = S.lire(S.p, 3, pos);
    const s = Math.sign(axes[0][0] * x) || 1;
    const l = Math.hypot(...axes[0]);
    const m = 1 - lisse(0.013, 0.026, Math.abs(x));
    const e = [(axes[0][0] / l) * s, (axes[0][1] / l) * s + 0.16 * m, (axes[0][2] / l) * s];
    const h = Math.hypot(...e) * (e[0] * sens[0] + e[1] * sens[1] + e[2] * sens[2] < 0 ? -1 : 1);
    for (let c = 0; c < 3; c++) d[c] = e[c] / h;
    return true;
  };
  const nappe = new Nappe(S, creerAlea(`sourcils/${piece.nom}`));
  const triangles = [];
  for (let t = 0; t < S.nombre; t++) triangles.push(t);
  nappe.couvrir({
    triangles: triangles.filter((t) => dense({ t, a: 1 / 3, b: 1 / 3, c: 1 / 3 }) > 0.03),
    largeur: () => 0.0024,
    longueur: () => 0.013,
    champ,
    leve: () => 0.0005,
    reprises: 0.6,
    poils: 2,
    deviation: 0.14,
    arret: (pos) => dense(pos) < 0.07,
  });
  // Près du nez, seuls les poils bien fournis comptent : un départ trop bas ferait froncer.
  nappe.coups = nappe.coups.filter((c) => dense(c.centre) > mix(0.42, 0.1, lisse(0.012, 0.022, Math.abs(S.lire(S.p, 3, c.centre)[0]))));
  const peau = poidsPiece(piece, corps.peau);
  piece.nappe = nappe.figer(peau.os, peau.poids);
  return nappe;
}

const OMBRE_ARCADE = new THREE.Color().setRGB(0.1, 0.045, 0.04);
const PLI = new THREE.Color().setRGB(0.4, 0.28, 0.28);

/** Au repos, la tête du sourcil remonte un peu et sa queue descend : le regard s'ouvre au lieu de froncer. */
function detendre(q) {
  for (let i = 0; i < q.length; i += 3) {
    const x = Math.abs(q[i]);
    q[i + 1] += 0.0036 * (1 - lisse(0.012, 0.038, x)) - 0.0012 * lisse(0.042, 0.06, x);
    q[i + 2] += 0.0004;
  }
  return q;
}

/** Rides du visage d'atelier : [âge peint à partir duquel elle paraît (0 à 1), largeur, points (x, y)]. Côté gauche ; le droit s'en déduit. */
const RIDES = [
  [
    0.05,
    0.0021,
    [
      [0.0185, 0.692],
      [0.0265, 0.679],
      [0.0305, 0.665],
      [0.031, 0.652],
    ],
  ],
  [
    0.3,
    0.0014,
    [
      [0.0265, 0.654],
      [0.0275, 0.643],
      [0.0255, 0.632],
    ],
  ],
  [
    0.12,
    0.0014,
    [
      [0.0175, 0.7165],
      [0.028, 0.7115],
      [0.041, 0.7155],
    ],
  ],
  [
    0.15,
    0.0012,
    [
      [0.051, 0.7325],
      [0.063, 0.739],
    ],
  ],
  [
    0.25,
    0.0012,
    [
      [0.052, 0.7275],
      [0.0645, 0.728],
    ],
  ],
  [
    0.35,
    0.0012,
    [
      [0.0515, 0.7225],
      [0.0625, 0.717],
    ],
  ],
  [
    0.2,
    0.0017,
    [
      [0.001, 0.7705],
      [0.017, 0.772],
      [0.038, 0.7675],
    ],
  ],
  [
    0.45,
    0.0016,
    [
      [0.001, 0.782],
      [0.017, 0.7835],
      [0.034, 0.78],
    ],
  ],
  [
    0.65,
    0.0014,
    [
      [0.001, 0.7925],
      [0.014, 0.794],
      [0.027, 0.7915],
    ],
  ],
  [
    0.55,
    0.0013,
    [
      [0.0065, 0.741],
      [0.0058, 0.754],
    ],
  ],
];

/** Rides peintes : un trait sombre dans le creux, une touche claire sur l'arête. */
function nappeRides(corps) {
  if (corps.nappes?.rides) return corps.nappes.rides;
  const S = surfaceCorps(corps);
  const nappe = new Nappe(S, creerAlea('peau/rides'));
  const viser = (x, y) => S.viser(S.zones.tete, x, y);
  const lieu = [0, 0, 0];
  for (const cote of [1, -1])
    for (const [des, largeur, points] of RIDES) {
      const ligne = points.map(([x, y]) => [x * cote, y]);
      const centre = viser(...ligne[0]);
      if (!centre) continue;
      const longueur = ligne.slice(1).reduce((l, p, i) => l + Math.hypot(p[0] - ligne[i][0], p[1] - ligne[i][1]), 0) * 1.15;
      // La direction suit le tronçon le plus proche, couchée sur la peau.
      const champ = (pos, sens, d) => {
        S.lire(S.p, 3, pos, lieu);
        let k = 0;
        for (let i = 1; i < ligne.length - 1; i++)
          if (
            Math.hypot(lieu[0] - ligne[i][0], lieu[1] - ligne[i][1]) + Math.hypot(lieu[0] - ligne[i + 1][0], lieu[1] - ligne[i + 1][1]) <
            Math.hypot(lieu[0] - ligne[k][0], lieu[1] - ligne[k][1]) + Math.hypot(lieu[0] - ligne[k + 1][0], lieu[1] - ligne[k + 1][1])
          )
            k = i;
        const e = [ligne[k + 1][0] - ligne[k][0], ligne[k + 1][1] - ligne[k][1], 0];
        const N = [S.normale[pos.t * 3], S.normale[pos.t * 3 + 1], S.normale[pos.t * 3 + 2]];
        const h = e[0] * N[0] + e[1] * N[1];
        for (let c = 0; c < 3; c++) e[c] -= h * N[c];
        const l = Math.hypot(...e) || 1;
        for (let c = 0; c < 3; c++) d[c] = e[c] / l;
        return true;
      };
      const depart = [0, 0, 0];
      champ(centre, depart, depart);
      nappe.coup(centre, depart, { champ, largeur, longueur, poils: 2, leve: 0.0009, virage: 0.2, avance: 0, couche: 4, des, role: 'creux' });
      const arete = viser(ligne[0][0] + (points.at(-1)[1] < points[0][1] - 0.008 ? 0.0024 * cote : 0), ligne[0][1] - (points.at(-1)[1] < points[0][1] - 0.008 ? 0 : 0.0022));
      if (arete)
        nappe.coup(arete, depart, { champ, largeur: largeur * 1.5, longueur: longueur * 0.8, poils: 2, leve: 0.0007, virage: 0.2, avance: 0, couche: 3, des, role: 'arete' });
    }
  corps.nappes.rides = nappe.figer(
    corps.peau.os,
    Float32Array.from(corps.peau.poids, (x) => x / 255),
  );
  return nappe;
}

/** Barbe : touches courtes qui descendent et se décollent selon la longueur du poil. */
function nappeBarbe(corps) {
  if (corps.nappes?.barbe) return corps.nappes.barbe;
  const S = surfaceCorps(corps);
  const triangles = S.zones.tete.filter((t) => [0, 1, 2].every((k) => corps.masques[S.tri[t * 3 + k] * 4 + 1] > 70 && S.p[S.tri[t * 3 + k] * 3 + 1] < 0.74));
  const champ = new Float32Array(S.p.length);
  for (let i = 0; i < champ.length; i += 3) {
    const h = -S.n[i + 1];
    champ.set([S.p[i] * 1.5 - h * S.n[i], -1 - h * S.n[i + 1], 0.2 - h * S.n[i + 2]], i);
  }
  const nappe = new Nappe(S, creerAlea('peau/barbe'));
  // Le geste part toujours vers le bas : c'est la pointe du poil qui se décolle.
  nappe.couvrir({
    triangles,
    largeur: () => 0.0042,
    longueur: () => 0.0125,
    champ: (pos, sens, d) => {
      const ok = S.suivre(champ, pos, sens[1] > 0 && Math.abs(sens[1]) < 0.6 ? [0, -1, 0] : sens, d);
      return ok;
    },
    leve: () => 0.0008,
    reprises: 0.5,
    poils: 3,
    deviation: 0.3,
  });
  corps.nappes.barbe = nappe.figer(
    corps.peau.os,
    Float32Array.from(corps.peau.poids, (x) => x / 255),
  );
  return nappe;
}

/** Yeux peints : le blanc à l'ombre de la paupière, l'iris en deux tons, la pupille et l'éclat qui le rend vivant. */
function peindreYeux(perso) {
  if (perso.adn.espece === 'monat') return yeuxMonat(perso, materiaux().fond);
  const { corps, garderobe } = perso.paquet;
  const nos = indexOs(corps);
  const yeux = garderobe.visage.yeux;
  const [g] = geometriesPiece(yeux, ajuster(yeux, perso.neutre), corps.peau, { osFixe: (x) => nos.get(x > 0 ? 'eye_l' : 'eye_r') });
  const pos = g.attributes.position;
  const centres = [perso.sq.joints.eye_l, perso.sq.joints.eye_r];
  const uv = g.attributes.uv;
  // La cornée du modèle est à part, dans un coin de sa texture : on ne garde que le globe.
  const globe = [];
  for (let i = 0; i < g.index.count; i += 3) {
    const t = [g.index.getX(i), g.index.getX(i + 1), g.index.getX(i + 2)];
    if (!(uv.getX(t[0]) > 0.865 && uv.getY(t[0]) < 0.135)) globe.push(...t);
  }
  let R = 0;
  for (const i of globe) R = Math.max(R, Math.abs(pos.getY(i) - centres[pos.getX(i) > 0 ? 0 : 1].y));
  g.setIndex(globe);
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const [blanc, ombre, rose] = ['#e9dfd2', '#7d6a78', '#c79486'].map((x) => new THREE.Color(x));
  for (let i = 0; i < pos.count; i++) {
    const o = centres[pos.getX(i) > 0 ? 0 : 1];
    const [x, y] = [(pos.getX(i) - o.x) / R, (pos.getY(i) - o.y) / R];
    c.copy(blanc)
      .lerp(ombre, lisse(0.08, 0.55, y) * 0.75 + lisse(0.35, 0.8, -y) * 0.3)
      .lerp(rose, lisse(0.5, 0.95, Math.abs(x)) * 0.6)
      .toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  perso.ajouter('yeux', g, materiaux().fond, { ombre: false, recoit: false, partage: true });

  const iris = pigment(perso.adn.yeux, 0.35).multiplyScalar(0.8);
  const sombre = iris.clone().multiplyScalar(0.28).lerp(new THREE.Color('#1c1420'), 0.35);
  // L'iris s'éclaire sans changer de teinte : un œil brun ne doit pas tourner au vert.
  const clair = ton(iris, 0.17, 0.06).lerp(new THREE.Color('#f2d9a0'), 0.05);
  const sommets = [];
  const normalesO = [];
  const couleurs = [];
  const os = [];
  const index = [];
  /** Une pastille de peinture sur le globe : rayon et centre en fraction du globe, bord irrégulier. */
  const pastille = (cote, r, couleur, { x = 0, y = 0, niveau = 0, etire = 1, graine = 0 }) => {
    const o = centres[cote];
    const base = sommets.length / 3;
    const n = 18;
    const poser = (px, py, col1) => {
      const h = Math.min(0.98, Math.hypot(px, py));
      const z = Math.sqrt(1 - h * h);
      const k = R * (1.012 + niveau * 0.006);
      sommets.push(o.x + px * k, o.y + py * k, o.z + z * k);
      normalesO.push(px, py, z);
      couleurs.push(col1.r, col1.g, col1.b);
      os.push(nos.get(cote ? 'eye_r' : 'eye_l'));
    };
    poser(x, y, typeof couleur === 'function' ? couleur(0, 0) : couleur);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const q = r * (1 + 0.09 * bruit(Math.cos(a) * 1.7 + graine, Math.sin(a) * 1.7, niveau));
      poser(x + Math.cos(a) * q, y + Math.sin(a) * q * etire, typeof couleur === 'function' ? couleur(Math.cos(a), Math.sin(a)) : couleur);
      index.push(base, base + 1 + i, base + 1 + ((i + 1) % n));
    }
  };
  const g0 = 1 + 0.12 * enfance(perso.adn.age);
  for (const cote of [0, 1]) {
    pastille(cote, 0.5 * g0, sombre, { niveau: 0, graine: cote });
    // Le bas de l'iris reçoit la lumière, le haut reste sous la paupière.
    pastille(
      cote,
      0.41 * g0,
      (x, y) =>
        c
          .copy(iris)
          .lerp(clair, lisse(0.1, -0.9, y))
          .lerp(sombre, lisse(0.1, 0.95, y) * 0.75),
      { niveau: 1, graine: cote + 5 },
    );
    pastille(cote, 0.21 * g0, new THREE.Color('#140d12'), { niveau: 2, graine: cote + 9 });
    pastille(cote, 0.115, new THREE.Color('#fffaf0').multiplyScalar(1.4), { x: 0.19, y: 0.13, niveau: 3, etire: 0.85, graine: cote + 13 });
  }
  const gi = new THREE.BufferGeometry();
  gi.setAttribute('position', new THREE.Float32BufferAttribute(sommets, 3));
  gi.setAttribute('normal', new THREE.Float32BufferAttribute(normalesO, 3));
  gi.setAttribute('color', new THREE.Float32BufferAttribute(couleurs, 3));
  const sk = new Uint16Array(os.length * 4);
  const pw = new Float32Array(os.length * 4);
  os.forEach((b, i) => {
    sk[i * 4] = b;
    pw[i * 4] = 1;
  });
  gi.setAttribute('skinIndex', new THREE.BufferAttribute(sk, 4));
  gi.setAttribute('skinWeight', new THREE.BufferAttribute(pw, 4));
  gi.setIndex(index);
  perso.ajouter('iris', gi, materiaux().fond, { ombre: false, recoit: false, partage: true });
}

/* ---------- Cheveux ---------- */

/** Sens des mèches, lu dans le dessin de la chevelure : la brosse suit chaque ondulation. */
function champMeches(S, image) {
  const { n, d } = image;
  const gris = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) gris[i] = (d[i * 4] * d[i * 4 + 3]) / 65025;
  let [xx, xy, yy] = [0, 1, 2].map(() => new Float32Array(n * n));
  for (let y = 1; y < n - 1; y++)
    for (let x = 1; x < n - 1; x++) {
      const i = y * n + x;
      if (d[i * 4 + 3] < 128) continue;
      const gx = gris[i + 1] - gris[i - 1];
      const gy = gris[i + n] - gris[i - n];
      xx[i] = gx * gx;
      xy[i] = gx * gy;
      yy[i] = gy * gy;
    }
  // Flou en deux passes : le sens d'une mèche, pas celui de chaque cheveu.
  const r = 7;
  const flou = (a) => {
    for (const [p, q] of [
      [1, n],
      [n, 1],
    ]) {
      const b = new Float32Array(n * n);
      for (let j = 0; j < n; j++) {
        let s = 0;
        for (let i = -r; i < n; i++) {
          if (i + r < n) s += a[j * q + (i + r) * p];
          if (i - r - 1 >= 0) s -= a[j * q + (i - r - 1) * p];
          if (i >= 0) b[j * q + i * p] = s;
        }
      }
      a = b;
    }
    return a;
  };
  [xx, xy, yy] = [xx, xy, yy].map(flou);
  const f = new Float32Array(S.nombre * 3);
  const uv = [0, 0];
  for (let t = 0; t < S.nombre; t++) {
    const axes = axesUv(S, t);
    uvDe(S, { t, a: 1 / 3, b: 1 / 3, c: 1 / 3 }, uv);
    if (!axes) continue;
    const i = Math.min(n - 1, Math.max(0, Math.floor((1 - uv[1]) * n))) * n + Math.min(n - 1, Math.max(0, Math.floor(uv[0] * n)));
    const a = 0.5 * Math.atan2(2 * xy[i], xx[i] - yy[i]) + Math.PI / 2;
    const [u, v] = [Math.cos(a), -Math.sin(a)];
    const e = [0, 1, 2].map((c) => axes[0][c] * u + axes[1][c] * v);
    const l = Math.hypot(...e) || 1;
    f.set(
      e.map((x) => x / l),
      t * 3,
    );
  }
  return f;
}

async function nappeCheveux(piece, corps, coupe) {
  if (piece.nappe) return piece.nappe;
  const fin = piece.panneaux[0].index.length / 3 < 6000 ? lisser(piece) : null;
  const source = fin?.piece ?? piece;
  const repos = ajuster(piece, corps.sommets);
  const S = surfacePiece(source, corps, fin ? fin.appliquer(repos) : repos);
  const image = await pixels(`cheveux/${coupe}.webp`, 512);
  const meches = champMeches(S, image);
  const nappe = new Nappe(S, creerAlea(`cheveux/${coupe}`));
  const [px, uv] = [
    [0, 0, 0, 0],
    [0, 0],
  ];
  const plein = (pos) => lireImage(image, ...uvDe(S, pos, uv), px)[3];
  const champ = (pos, sens, d) => {
    const k = pos.t * 3;
    const s = meches[k] * sens[0] + meches[k + 1] * sens[1] + meches[k + 2] * sens[2] < 0 ? -1 : 1;
    for (let c = 0; c < 3; c++) d[c] = meches[k + c] * s;
    return meches[k] !== 0 || meches[k + 1] !== 0;
  };
  const triangles = [];
  for (let t = 0; t < S.nombre; t++) if (plein({ t, a: 1 / 3, b: 1 / 3, c: 1 / 3 }) > 0.35) triangles.push(t);
  const crepu = coupe === 'afro';
  const court = /court|plaque/.test(coupe);
  nappe.couvrir({
    triangles,
    largeur: () => (crepu ? 0.013 : 0.0115),
    longueur: () => (crepu ? 0.022 : court ? 0.05 : 0.105),
    champ,
    leve: () => nappe.alea.entre(0.0008, 0.0042),
    reprises: 0.55,
    poils: 4,
    virage: 0.45,
    deviation: crepu ? 1.5 : 0.1,
    arret: (pos) => plein(pos) < 0.3,
  });
  nappe.coups = nappe.coups.filter((c) => plein(c.centre) > 0.4);
  const peau = poidsPiece(source, corps.peau);
  piece.nappe = nappe.figer(peau.os, peau.poids);
  Object.assign(piece.nappe, { fin, source });
  return nappe;
}

async function peindreCheveux(perso, { coupe, piece, q, retoucher }) {
  const { corps } = perso.paquet;
  const nappe = await nappeCheveux(piece, corps, coupe);
  const { fin, source, surface: S } = nappe;
  const qf = fin ? fin.appliquer(q) : q;
  const caches = perso.chapeau ? perso.aplatir(qf, perso.chapeau) : null;
  const image = await pixels(`cheveux/${coupe}.webp`, 128);
  const { couleur, gris, meches } = perso.adn.cheveux;
  const base = pigment(couleur, 0.8);
  const fonce = base.clone().multiplyScalar(0.42);
  // Un reflet garde la couleur du cheveu : plus clair et plus chaud, jamais gris.
  const clair = meches ? pigment(meches) : ton(base, 0.17, 0.04);
  const [px, uv] = [
    [0, 0, 0, 0],
    [0, 0],
  ];
  const c = new THREE.Color();
  const lire = (u, v, hasard = 0.5) => {
    const x = lireImage(image, u, v, px)[0];
    if (x < 0.5) c.copy(fonce).lerp(base, x * 2);
    else c.copy(base).lerp(clair, x * 2 - 1);
    return blanchir(c, gris, hasard, 0.3 + 0.85 * x);
  };
  const n = normales(qf, S.tri);
  retoucher(qf, n);
  const [g] = geometriesPiece(source, qf, corps.peau, { retoucher, garder: caches && ((i) => !caches[i]) });
  sousCouche(perso, 'cheveux', g, (i) => lire(source.uv[i * 2], source.uv[i * 2 + 1]), { matiere: fondDecoupe(await texture(`cheveux/${coupe}.webp`)), force: 0.6, voile: 0.18 });
  const gt = nappe.geometrie({
    p: qf,
    n,
    caches,
    teinte: (x) => {
      uvDe(S, x.centre, uv);
      return varier(new THREE.Color().copy(lire(uv[0], uv[1], x.hasard)), x, 0.9);
    },
  });
  if (gt) perso.ajouter('cheveux', gt, materiaux().coup, { ombre: false, partage: true });
}

/* ---------- Tissus ---------- */

const BROSSES_TENUE = {
  haut: { largeur: 0.034, longueur: 0.17, leve: 0.0026 },
  bas: { largeur: 0.036, longueur: 0.2, leve: 0.0026 },
  chaussures: { largeur: 0.02, longueur: 0.07, leve: 0.0014 },
  couvreChef: { largeur: 0.024, longueur: 0.1, leve: 0.002 },
};

/** Surface d'un vêtement, avec le sens des touches. */
export function tissuOriente(piece, place, corps) {
  const S = surfacePiece(piece, corps);
  if (S.champ) return S;
  const peau = poidsPiece(piece, corps.peau);
  S.champ = champOs(S, peau.os, peau.poids, directionsOs(corps));
  if (place === 'couvreChef') {
    // Un chapeau se peint en tournant.
    for (let i = 0; i < S.champ.length; i += 3) {
      const [x, z] = [S.p[i], S.p[i + 2] - 0.02];
      const l = Math.hypot(x, z) || 1;
      S.champ.set([-z / l, 0, x / l], i);
    }
  }
  return S;
}

/** Veste sur chemise : les touches restent dans leur panneau et leur zone du patron, puis un trait marque revers, bords et boutons. */
function tailler(nappe, piece, S) {
  const coupe = COUPES[piece.nom];
  const zone = (pos) => S.panneau[pos.t] + zoneDuPatron(coupe, ...uvDe(S, pos));
  /** Part de la brosse qui tient autour d'un point sans déborder sur la zone voisine. */
  const place = (q, large) => {
    const [ici, k] = [zone(q), q.t * 3];
    const [n, u] = [
      [S.normale[k], S.normale[k + 1], S.normale[k + 2]],
      [0, 0, 0],
    ];
    const a = Math.abs(n[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0];
    const s = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    const l = Math.hypot(...a.map((x, i) => (u[i] = x - s * n[i])));
    const w = [(n[1] * u[2] - n[2] * u[1]) / l, (n[2] * u[0] - n[0] * u[2]) / l, (n[0] * u[1] - n[1] * u[0]) / l];
    for (const part of [1, 0.6, 0.35]) {
      const libre = Array.from({ length: 8 }, (_, i) => {
        const [c, d] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
        const r = { t: q.t, a: q.a, b: q.b, c: q.c };
        S.marcher(
          r,
          w.map((x, j) => x * c + (u[j] / l) * d),
          (large * part) / 2,
        );
        return zone(r) === ici;
      });
      if (libre.every(Boolean)) return part;
    }
    return 0.24;
  };
  const marquer = () => {
    const A = nappe.alea;
    const veste = [];
    for (let t = 0; t < S.nombre; t++) if (S.panneau[t] === 0) veste.push(S.tri[t * 3], S.tri[t * 3 + 1], S.tri[t * 3 + 2]);
    for (const bord of bords(veste)) nappe.trait(bord, { largeur: () => 0.0055, decale: () => 0.0015, leve: 0.0058, panneau: 0, pli: 0.62 });
    const lire = (q) => S.lire(S.p, 3, q);
    for (const ligne of coupe?.lignes || []) {
      const points = [];
      for (let i = 1; i < ligne.length; i++) {
        const [a, b] = [ligne[i - 1], ligne[i]];
        const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.016));
        for (let j = i === 1 ? 0 : 1; j <= n; j++) points.push(surLePatron(S, mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)));
      }
      const suite = points.filter(Boolean);
      for (let i = 1; i < suite.length; i++) {
        const [a, b] = [lire(suite[i - 1]), lire(suite[i])];
        const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const L = Math.hypot(...d);
        if (L > 0.002 && L < 0.08)
          nappe.coup(
            suite[i - 1],
            d.map((x) => x / L),
            { largeur: 0.0062 * A.entre(0.8, 1.2), longueur: L * 1.25, poils: 2, leve: 0.0056, franc: 1, avance: 0, couche: 5, panneau: 0, pli: 0.5 },
          );
      }
    }
    for (const [x, y] of coupe?.boutons || []) {
      const q = surLePatron(S, x, y);
      if (q) nappe.coup(q, [0, 1, 0], { largeur: 0.014, longueur: 0.014, poils: 3, leve: 0.006, franc: 1, couche: 6, panneau: 0, pli: 0.36 });
    }
  };
  return { arret: (pos, centre) => zone(pos) !== zone(centre), place, marquer, zone };
}

function nappePiece(piece, place, corps) {
  if (piece.nappe) return piece.nappe;
  const S = tissuOriente(piece, place, corps);
  const peau = poidsPiece(piece, corps.peau);
  const b = BROSSES_TENUE[place];
  const nappe = new Nappe(S, creerAlea(`tenue/${piece.nom}`));
  const champ = (pos, sens, d) => S.suivre(S.champ, pos, sens, d);
  const coupe = place === 'haut' && piece.panneaux.length > 1 ? tailler(nappe, piece, S) : null;
  piece.panneaux.forEach((panneau, k) => {
    const triangles = [];
    for (let t = 0; t < S.nombre; t++) if (S.panneau[t] === k) triangles.push(t);
    // Des rayures se peignent une par une.
    const fine = panneau.matiere === 'rayures' ? 0.36 : panneau.nom === 'chaussette' ? 0.7 : coupe && k > 0 ? 0.6 : 1;
    nappe.couvrir({
      triangles,
      largeur: coupe ? (q) => b.largeur * fine * coupe.place(q, b.largeur * fine) : () => b.largeur * fine,
      longueur: () => b.longueur * (coupe && k > 0 ? 0.45 : 1),
      champ,
      arret: coupe?.arret ?? null,
      leve: () => b.leve * nappe.alea.entre(0.55, 1.7),
      reprises: fine < 0.5 ? 0.1 : 0.4,
      virage: 0.66,
      poils: fine < 0.5 ? 3 : 5,
      infos: { panneau: k },
    });
  });
  // Une pièce cousue montre ses ourlets : un trait qui suit le bord du tissu.
  for (const bord of piece.ourlets || []) nappe.trait(bord, { largeur: () => 0.009, decale: () => 0.003, leve: 0.0052, panneau: 0, ourlet: true });
  coupe?.marquer();
  piece.nappe = nappe.figer(peau.os, peau.poids);
  return nappe;
}

const teinteLue = new THREE.Color();
const NOIR = new THREE.Color('#1a171c');

/** Couleur d'un tissu d'après son patron en gris : ourlets, coutures, usure et rayures restent là où ils sont cousus. */
function melangeur(couleurs) {
  const c = new THREE.Color();
  return (v, uni) => {
    if (uni) {
      c.copy(couleurs.moyen).multiplyScalar(mix(0.74, 1.24, lisse(0.2, 0.8, v)));
      if (v < 0.24) c.lerp(couleurs.fonce, lisse(0.24, 0.12, v));
      if (v > 0.84) c.lerp(couleurs.clair, lisse(0.84, 0.94, v));
      return c;
    }
    return v < 0.5 ? c.copy(couleurs.fonce).lerp(couleurs.moyen, v * 2) : c.copy(couleurs.moyen).lerp(couleurs.clair, v * 2 - 1);
  };
}

/* ---------- Assemblage ---------- */

/** Sous-couche : la forme elle-même, dans un ton sombre et chaud, qui porte les ombres. */
function sousCouche(perso, nom, geo, lire, options = {}) {
  const n = geo.attributes.position.count;
  const col = new Float32Array(n * 3);
  const fond = new THREE.Color('#5a3247');
  for (let i = 0; i < n; i++)
    lire(i)
      .lerp(fond, options.voile ?? 0.3)
      .multiplyScalar(options.force ?? 0.62)
      .toArray(col, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return perso.ajouter(nom, geo, options.matiere ?? materiaux().fond, { recoit: false, partage: true });
}

export async function peindre(perso, { portees, caches, coiffure }) {
  const { corps, garderobe, images: infos } = perso.paquet;
  const { adn, neutre } = perso;
  const coup = materiaux().coup;
  const touches = (nom, g) => g && perso.ajouter(nom, g, coup, { ombre: false, partage: true });

  // Peau.
  const S = surfaceCorps(corps);
  const teinte = await lecteurPeau(corps, adn, infos.peaux, couvert(portees));
  const nu = normales(neutre, corps.faces, 4);
  const geo = geometrieCorps(corps, neutre, caches);
  const unSommet = new Map();
  for (let t = 0; t < S.nombre; t++) for (let k = 0; k < 3; k++) unSommet.set(S.coins[t * 3 + k], { t, a: k === 0 ? 1 : 0, b: k === 1 ? 1 : 0, c: k === 2 ? 1 : 0 });
  sousCouche(perso, 'peau', geo, (i) => (unSommet.has(i) ? teinte(unSommet.get(i)) : new THREE.Color(0.2, 0.1, 0.1)), { voile: 0.12, force: 0.82 });
  const visible = (c) => {
    const k = c.centre.t * 3;
    return !(caches.has(S.tri[k]) && caches.has(S.tri[k + 1]) && caches.has(S.tri[k + 2]));
  };
  const mobiles = [];
  for (const zone of Object.keys(ZONES)) {
    // Inutile de peindre ce que les vêtements recouvrent entièrement.
    if (S.zones && !S.zones[zone].some((t) => visible({ centre: { t } }))) continue;
    const nappe = nappePeau(corps, zone);
    const g = nappe.geometrie({
      p: neutre,
      n: nu,
      garder: visible,
      teinte: (c) => varier(new THREE.Color().copy(teinte(c.centre, zone)), c, zone === 'tete' ? 0.35 : zone === 'mains' ? 0.4 : 0.7),
    });
    touches('peau', g);
    if (zone === 'tete' && g) {
      const { touche } = zoneVisage(corps);
      const seuls = g.userData.choisis.filter(({ c }) => [0, 1, 2].some((k) => touche[S.tri[c.centre.t * 3 + k]]));
      mobiles.push({ geo: g, maj: (geo_, p, n) => nappe.suivre(geo_, p, n, seuls) });
    }
  }

  // Tenue.
  for (const { place, piece, choix, q, garder } of portees) {
    const nappe = nappePiece(piece, place, corps);
    const SP = piece.surface;
    const n = normales(q, SP.tri);
    const rayures = piece.panneaux.map((p) => p.matiere === 'rayures');
    const image = piece.tissu === 'feutre' ? null : await pixels(`tissus/${piece.tissu}.webp`, 128);
    const net = rayures.includes(true) ? await pixels(`tissus/${piece.tissu}.webp`, 512) : null;
    const ombre = infos.tissus[piece.tissu]?.ombre ? await pixels(`tissus/${piece.tissu}-ombre.webp`, 256) : null;
    const relief = infos.tissus[piece.tissu]?.relief ? await pixels(`tissus/${piece.tissu}-relief.webp`, 128) : null;
    const uni = piece.panneaux.map((p) => /coton|jersey/.test(choix.teintes?.[p.nom]?.matiere || p.matiere));
    const melange = piece.panneaux.map((p) => {
      const t = choix.teintes?.[p.nom] || choix;
      const c = nuances(pigment(t.couleur || '#6b7280'), t.accent ? pigment(t.accent) : null);
      if (t.fonce) c.fonce = pigment(t.fonce);
      return melangeur(c);
    });
    const px = [0, 0, 0, 0];
    const uv = [0, 0];
    const coupe = COUPES[piece.nom];
    const cravates = piece.panneaux.map((p) => coupe && choix.teintes?.[p.nom]?.fonce && pigment(choix.teintes[p.nom].fonce));
    const linges = piece.panneaux.map((p) => coupe && choix.teintes?.[p.nom]?.fonce && pigment(choix.teintes[p.nom].accent || '#f1ece0'));
    const couleurEn = (u, v, k) => {
      const v0 = image ? lireImage(rayures[k] ? net : image, u, v, px)[0] : 0.5;
      // Plastron d'un costume : cravate foncée, linge clair que seuls ses plis assombrissent.
      if (cravates[k]) {
        const zone = zoneDuPatron(coupe, u, v);
        if (zone.startsWith('bouton')) return teinteLue.copy(cravates[k]).lerp(NOIR, 0.7);
        return teinteLue.copy(zone === 'cravate' ? cravates[k] : linges[k]).multiplyScalar(mix(0.7, 0.95, lisse(0.3, 0.9, v0)));
      }
      // Hors rayures et délavés, les noirs du patron sont des doublures : ils feraient des trous dans la peinture.
      const c = melange[k](rayures[k] || piece.panneaux[k].matiere === 'denim' ? v0 : borne(v0, 0.27, 0.92), uni[k]);
      if (ombre) c.multiplyScalar(mix(0.55, 1, lireImage(ombre, u, v, px)[0]));
      return c;
    };
    geometriesPiece(piece, q, corps.peau, { garder }).forEach((g, k) =>
      sousCouche(perso, place, g, (i) => couleurEn(piece.uv[i * 2], piece.uv[i * 2 + 1], k), { voile: 0.16, force: piece.ourlets ? 0.84 : 0.74 }),
    );
    const incliner = relief
      ? (c, m) => {
          const a = (c.axes ??= axesUv(SP, c.centre.t) || [
            [0, 0, 0],
            [0, 0, 0],
          ]);
          uvDe(SP, c.centre, uv);
          lireImage(relief, uv[0], uv[1], px);
          const [lu, lv] = [Math.hypot(...a[0]) || 1, Math.hypot(...a[1]) || 1];
          const [x, y] = [px[0] * 2 - 1, px[1] * 2 - 1];
          for (let k = 0; k < 3; k++) m[k] += (a[0][k] / lu) * x + (a[1][k] / lv) * y;
          const l = Math.hypot(...m) || 1;
          for (let k = 0; k < 3; k++) m[k] /= l;
        }
      : piece.ourlets
        ? // Sous l'enfourchure, un tissu cousu garde la lumière de ce qui l'entoure.
          (c, m) => {
            m[1] = Math.max(m[1], -0.12);
            const l = Math.hypot(...m) || 1;
            for (let k = 0; k < 3; k++) m[k] /= l;
          }
        : null;
    touches(
      place,
      nappe.geometrie({
        p: q,
        n,
        incliner,
        garder: garder && ((c) => garder(SP.tri[c.centre.t * 3])),
        teinte: (c) => {
          uvDe(SP, c.centre, uv);
          const t = varier(new THREE.Color().copy(couleurEn(uv[0], uv[1], c.panneau)), c, 1);
          if (c.pli) return t.multiplyScalar(c.pli);
          if (c.panneau === 0 && zoneDuPatron(coupe, uv[0], uv[1])) t.multiplyScalar(1.14);
          return c.ourlet ? t.multiplyScalar(0.92) : t;
        },
      }),
    );
  }

  if (coiffure) await peindreCheveux(perso, coiffure);
  const sansVisage = adn.ecorche?.includes('visage');
  if (!sansVisage) peindreYeux(perso);

  // Traits du visage, posés en dernier.
  const traits = nappeTraits(corps);
  // L'ombre qui dort sous l'arcade : les poils et le pli de la paupière y prennent leur profondeur.
  const ombreArcade = teinte(traits.coups[0].centre).clone().multiply(OMBRE_ARCADE);
  const poil = pigment(grisonner(adn.sourcils?.couleur || adn.cheveux.couleur, (adn.cheveux.gris || 0) * 0.7), 0.7).lerp(ombreArcade, 0.14);
  const encre = new THREE.Color(adn.teint.clarte > 0.5 ? '#3a1f22' : '#1b0f12');
  const milieu = { t: 0, a: 1 / 3, b: 1 / 3, c: 1 / 3 };
  const chair = (c, k) => new THREE.Color().copy(teinte(c.centre ?? milieu)).multiplyScalar(k);
  const [jeune, vieux] = [enfance(adn.age), grandAge(adn.age)];
  // Un visage d'enfant se dessine à peine : les traits se fondent dans la peau.
  const roles = {
    pli: (c) => (adn.glabre ? chair(c, mix(0.66, 0.82, jeune)) : chair(c, mix(0.66, 0.82, jeune)).multiply(PLI)),
    cils: (c) =>
      encre
        .clone()
        .multiplyScalar(adn.genre < 0.5 ? 0.7 : 0.95)
        .lerp(chair(c, 0.8), 0.22 * jeune + (adn.genre < 0.5 ? 0 : 0.12) + (adn.glabre ? 0.1 : 0)),
    cilsBas: (c) =>
      chair(c, 0.55)
        .lerp(encre, (adn.genre < 0.5 ? 0.45 : 0.3) * (1 - jeune))
        .lerp(chair(c, 1), 0.5 * jeune),
    bouche: (c) => new THREE.Color('#5a2226').lerp(encre, 0.35).lerp(chair(c, 0.7), 0.35 * jeune),
  };
  if (!sansVisage) {
    const gt = traits.geometrie({ p: neutre, n: nu, teinte: (c) => roles[c.role](c) });
    touches('traits', gt);
    mobiles.push({ geo: gt, maj: (geo_, p, n) => traits.suivre(geo_, p, n) });
  }
  for (const [nom, nappe, o] of touchesParticulieres(corps, adn, teinte)) {
    const g = nappe.geometrie({ p: neutre, n: nu, ...o, garder: (c) => visible(c) && (!o.garder || o.garder(c)) });
    if (!g) continue;
    touches(nom, g);
    mobiles.push({ geo: g, maj: (geo_, p, n) => nappe.suivre(geo_, p, n) });
  }
  if (adn.espece === 'monat') {
    const tete = new THREE.Group();
    const kit = new KitPeinture(tete, 'monat');
    ornementsMonat(kit);
    kit.fin();
    const { eye_l, eye_r } = perso.sq.joints;
    perso.greffer(tete, eye_l.clone().lerp(eye_r, 0.5).toArray());
  }
  for (const { cote, sens, pos, peau } of greffes(corps, neutre, adn)) {
    const oreille = new THREE.Group();
    const kit = new KitPeinture(oreille, `oreille/${cote}`);
    modelerOreille(kit, { chair: `#${teinte(peau).getHexString()}`, cote });
    kit.fin();
    perso.greffer(oreille, pos, (sens * Math.PI) / 2 - sens * 0.35);
  }
  if (vieux > 0.05) {
    const rides = nappeRides(corps);
    const gr = rides.geometrie({
      p: neutre,
      n: nu,
      garder: (c) => vieux > c.des,
      teinte: (c) => (c.role === 'arete' ? chair(c, mix(1, 1.13, vieux)) : chair(c, mix(0.95, 0.54, vieux))),
    });
    if (gr) {
      touches('traits', gr);
      mobiles.push({ geo: gr, maj: (geo_, p, n) => rides.suivre(geo_, p, n) });
    }
  }

  const fixes = [];
  // Les arcs de Monat suivent déjà les triangles de son front.
  if (adn.espece !== 'monat') {
    const sourcils = garderobe.visage[`sourcils${adn.sourcils?.forme ?? 1}`];
    const ns = await nappeSourcils(sourcils, corps);
    const qs = detendre(ajuster(sourcils, neutre));

    const peauFront = adn.glabre ? teinte(S.viser(S.zones.tete, 0.03, 0.772)).clone() : null;
    const forme = await pixels(`poils/${sourcils.nom}.webp`, 128);
    // Le sourcil se fond dans la peau à ses extrémités : une barre nette ferait un regard fâché.
    const gs = ns.geometrie({
      p: qs,
      n: normales(qs, sourcils.surface.tri),
      teinte: (c) => {
        const nez = 1 - lisse(0.013, 0.025, Math.abs(sourcils.surface.lire(sourcils.surface.p, 3, c.centre)[0]));
        const vide = 1 - lisse(0.1, 0.55, lireImage(forme, ...uvDe(sourcils.surface, c.centre))[0]);
        // Sans poils, il ne reste que l'ombre de l'arcade : assez pour lire l'expression.
        if (adn.glabre) return peauFront.clone().multiplyScalar(mix(0.74, 0.93, Math.max(vide, nez)));
        return varier(poil.clone().lerp(ombreArcade, Math.min(0.85, 0.24 + 0.5 * vide + 0.4 * nez + 0.4 * jeune)), c, 1.2);
      },
    });
    if (!sansVisage) touches('sourcils', gs);
    mobiles.push({
      geo: gs,
      maj: (geo_, p) => {
        const q = detendre(ajuster(sourcils, p));
        ns.suivre(geo_, q, normales(q, sourcils.surface.tri));
      },
    });
  }
  if (adn.barbe?.longueur > 0 && !adn.glabre) {
    const nb = nappeBarbe(corps);
    const b = adn.barbe;
    const couleur = pigment(b.couleur || adn.cheveux.couleur, 0.8);
    const lieu = [0, 0, 0];
    const gb = nb.geometrie({
      p: neutre,
      n: nu,
      poil: { longueur: b.longueur * 0.8, chute: b.longueur * 0.7 },
      garder: (c) => dansBarbe(S.lire(S.p, 3, c.centre, lieu), b.style || 0),
      teinte: (c) => {
        const clarte = 0.7 + 0.6 * ((c.hasard * 7.3) % 1);
        return varier(blanchir(couleur.clone().multiplyScalar(clarte), b.gris ?? adn.cheveux.gris, c.hasard, clarte * 0.9), c, 1);
      },
    });
    if (gb) {
      touches('barbe', gb);
      mobiles.push({ geo: gb, maj: (geo_, p, n) => nb.suivre(geo_, p, n) });
    }
  }
  for (const [nom, couleur] of [
    ['dents', '#d8cbb4'],
    ['langue', '#8d4146'],
  ]) {
    const piece = garderobe.visage[nom];
    const geometries = geometriesPiece(piece, ajuster(piece, neutre), corps.peau);
    sousCouche(perso, nom, geometries[0], () => new THREE.Color(couleur), { voile: 0.1, force: 0.8 });
    fixes.push({ piece, geometries });
  }
  return { geo, fixes, mobiles };
}
