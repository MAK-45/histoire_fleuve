/**
 * Foule : des centaines de personnes en suspens, peintes avec la même brosse que les acteurs mais assez légères
 * pour remplir l'image jusqu'à l'horizon.
 *
 * Un modèle est un vrai ADN, habillé, figé dans une pose, couché le long de l'axe x (tête vers +x, visage vers +y).
 * Il est peint à quatre finesses ; chaque case de la grille montre celle qui convient à sa distance.
 *
 *   const modeles = await modelerFoule([{ adn, tenue }, …]);
 *   const foule = new Foule(modeles, { maille, qui: (i, j, k) => 3, place: (i, j, k, t, s) => { … } });
 *   scene.add(foule.objet);  foule.maj(camera, t);
 *
 * Avec `debout: true`, la même foule se tient sur ses pieds : place() donne alors la hauteur du sol et l'angle du regard.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { creerAlea } from '../moteur/alea.js';
import { normales } from '../moteur/surface.js';
import { materiaux } from '../styles/peinture/kit.js';
import { Nappe } from '../styles/peinture/nappe.js';
import { deformerCreux } from './corps.js';
import { poidsPiece } from './habillage.js';
import { chargerPaquet } from './paquet.js';
import { touchesParticulieres } from './particularites.js';
import { brosseTete, couvert, lecteurPeau, peauParZones, pigment, tissuOriente, varier } from './peinture.js';
import { Personnage } from './personnage.js';
import { EXPRESSIONS } from './visage.js';
import { lireTronc } from './volumes.js';

/** Brosses de la foule : [largeur, longueur] par zone, pour les deux finesses peintes touche par touche. */
const BROSSES = [
  { mains: [0.021, 0.06], pieds: [0.028, 0.09], bras: [0.04, 0.17], jambes: [0.052, 0.25], torse: [0.06, 0.21], tissu: [0.064, 0.26], poils: 3 },
  { mains: [0.055, 0.14], pieds: [0.06, 0.16], bras: [0.07, 0.27], jambes: [0.08, 0.38], torse: [0.1, 0.32], tissu: [0.11, 0.36], tete: [0.05, 0.12], poils: 1 },
];
/** Pas de la sous-couche simplifiée, en mètres, du plus près au plus loin. */
const PAS = [0.04, 0.085, 0.12, 0.21];

/** Couché : y du personnage → x, son regard (z) → y. */
const COUCHE = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0));

function plan(S, cle, faire) {
  S.plans ??= {};
  if (!S.plans[cle]) {
    const nappe = new Nappe(S, creerAlea(`foule/${cle}`), { eclat: 0.6 });
    faire(nappe);
    S.plans[cle] = nappe.figer();
  }
  return S.plans[cle];
}

function planPeau(corps, finesse) {
  const S = peauParZones(corps);
  return plan(S, `peau${finesse}`, (nappe) => {
    const b = BROSSES[finesse];
    const champ = (pos, sens, d) => S.suivre(S.champ, pos, sens, d);
    const lieu = [0, 0, 0];
    for (const [zone, triangles] of Object.entries(S.zones)) {
      const tete = zone === 'tete' && !b.tete;
      const large = tete ? (q) => Math.max(0.0085, brosseTete(S.lire(S.p, 3, q, lieu)) * 1.9) : () => b[zone][0];
      nappe.couvrir({
        // Le dedans de la bouche et des narines reste à la sous-couche.
        triangles: triangles.filter((t) => zone !== 'tete' || corps.occlusion[S.tri[t * 3]] > 70),
        largeur: large,
        longueur: tete ? (q) => large(q) * 3 : () => b[zone][1],
        champ,
        leve: () => (tete ? 0.0012 : 0.003) * nappe.alea.entre(0.6, 1.6),
        poils: b.poils,
        reprises: finesse ? 0 : 0.15,
        virage: finesse ? 0.45 : 0.6,
        infos: { zone },
      });
    }
    if (finesse) return;
    // Un visage endormi, vu d'un peu loin : paupières closes, bouche, narines, ombre de l'arcade.
    const trait = (x, y, d, longueur, largeur, role) => {
      const q = S.viser(S.zones.tete, x, y);
      if (q) nappe.coup(q, d, { largeur, longueur, poils: 2, leve: 0.0026, virage: 0.1, couche: 5, franc: 0.4, role, zone: 'tete' });
    };
    for (const s of [1, -1]) {
      trait(0.0315 * s, 0.7215, [1, 0, 0], 0.031, 0.0044, 'cils');
      trait(0.033 * s, 0.7505, [1, 0.1 * s, 0], 0.036, 0.0075, 'arcade');
      trait(0.008 * s, 0.6885, [1, 0, 0], 0.009, 0.0036, 'narine');
    }
    trait(0, 0.6612, [1, 0, 0], 0.046, 0.0042, 'bouche');
    trait(0, 0.6535, [1, 0, 0], 0.03, 0.0065, 'levre');
  });
}

function planTissu(piece, place, corps, finesse) {
  const S = tissuOriente(piece, place, corps);
  return plan(S, `tissu${finesse}`, (nappe) => {
    const b = BROSSES[finesse];
    nappe.couvrir({
      triangles: Array.from({ length: S.nombre }, (_, t) => t),
      largeur: () => b.tissu[0],
      longueur: () => b.tissu[1],
      champ: (pos, sens, d) => S.suivre(S.champ, pos, sens, d),
      leve: () => (finesse ? 0.012 : 0.0035) * nappe.alea.entre(0.6, 1.6),
      poils: b.poils,
      virage: 0.5,
      reprises: finesse ? 0 : 0.2,
    });
    if (!finesse) for (const bord of piece.ourlets || []) nappe.trait(bord, { largeur: () => 0.012, decale: () => 0.004, leve: 0.0066, poils: 1, ourlet: true });
  });
}

/** Sommets déplacés par le squelette dans sa pose courante. os, poids : quatre par sommet. */
function plier(perso, p, os, poids, diviseur = 1) {
  const { squelette } = perso.sq;
  const m = squelette.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, squelette.boneInverses[i]).premultiply(COUCHE).elements);
  const q = new Float32Array(p.length);
  for (let i = 0; i < p.length / 3; i++) {
    const [x, y, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
    for (let k = 0; k < 4; k++) {
      const w = poids[i * 4 + k] / diviseur;
      if (!w) continue;
      const e = m[os[i * 4 + k]];
      q[i * 3] += w * (e[0] * x + e[4] * y + e[8] * z + e[12]);
      q[i * 3 + 1] += w * (e[1] * x + e[5] * y + e[9] * z + e[13]);
      q[i * 3 + 2] += w * (e[2] * x + e[6] * y + e[10] * z + e[14]);
    }
  }
  return q;
}

/**
 * Volume simplifié : les sommets d'un même petit cube n'en font plus qu'un.
 * parties : [{ p, n, tri, couleur(i), membre(i) }] ; membre sépare ce qui se touche sans se tenir (bras contre le buste).
 */
function grossir(parties, pas, { force = 1, valeur = 0 } = {}) {
  const [pos, nor, col, info, index] = [[], [], [], [], []];
  const c = new THREE.Color();
  parties.forEach(({ p, n, tri, couleur, membre }, rang) => {
    const cubes = new Map();
    const de = new Int32Array(p.length / 3).fill(-1);
    const cube = (i) => {
      if (de[i] >= 0) return de[i];
      // La tête garde sa forme : c'est elle qui dit qu'il s'agit de quelqu'un.
      const e = membre(i) ? pas : Math.min(pas, pas > 0.2 ? 0.1 : 0.07);
      const cle = `${membre(i)}|${Math.floor(p[i * 3] / e)}|${Math.floor(p[i * 3 + 1] / e + 0.5)}|${Math.floor(p[i * 3 + 2] / e + 0.5)}`;
      if (!cubes.has(cle)) cubes.set(cle, { n: 0, s: [0, 0, 0, 0, 0, 0], de: [], rang: cubes.size });
      const q = cubes.get(cle);
      for (let k = 0; k < 3; k++) {
        q.s[k] += p[i * 3 + k];
        q.s[k + 3] += n[i * 3 + k];
      }
      q.n++;
      q.de.push(i);
      return (de[i] = q.rang);
    };
    const vus = new Set();
    const l = [];
    for (let i = 0; i < tri.length; i += 3) {
      const [x, y, z] = [cube(tri[i]), cube(tri[i + 1]), cube(tri[i + 2])];
      if (x === y || y === z || x === z) continue;
      const cle = [x, y, z].sort((a, b) => a - b).join('|');
      if (vus.has(cle)) continue;
      vus.add(cle);
      l.push(x, y, z);
    }
    const base = pos.length / 3;
    const A = creerAlea(`cubes/${rang}/${pas}`);
    for (const q of cubes.values()) {
      const m = Math.hypot(q.s[3], q.s[4], q.s[5]) || 1;
      for (let k = 0; k < 3; k++) {
        pos.push(q.s[k] / q.n);
        nor.push(q.s[k + 3] / m);
      }
      const t = [0, 0, 0];
      const pris = [0, 0.37, 0.74].map((x) => q.de[Math.floor(x * q.de.length)]);
      for (const i of pris)
        couleur(i, c)
          .toArray()
          .forEach((v, k) => (t[k] += (v / 3) * force));
      col.push(...t);
      info.push(0.5 + (A() - 0.5) * 0.7, valeur);
    }
    for (const i of l) index.push(base + i);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aCoup', new THREE.Float32BufferAttribute(info, 2));
  g.setIndex(index);
  return g;
}

const MEMBRES = [/^(Head|neck|eye)/, /arm_l|hand_l|_l$/, /arm_r|hand_r|_r$/];
const JAMBES = [/^(thigh|calf|foot|ball)\w*_l$/, /^(thigh|calf|foot|ball)\w*_r$/];

async function modeler({ adn, tenue = adn.tenue, pose = 'dormeur' }) {
  const paquet = await chargerPaquet();
  const { corps } = paquet;
  const perso = new Personnage(paquet, adn);
  const portees = perso.ajusterTenue(tenue);
  const caches = new Set();
  for (const { piece, cache } of portees) for (const v of piece.caches) if (!cache || cache(corps.sommets, v)) caches.add(v);
  perso.tronc = lireTronc(perso, portees);
  perso.habits = { portees, caches };
  perso.jouer(pose, { fondu: 0 });
  // Le corps sera centré entre la tête et les pieds : sa hauteur au sol ne compte pas, et ne se mesure pas sans mailles.
  perso.geste.sol = perso.solActuel = 0;
  perso.vivant = 0;
  perso.maj(0, 0);
  perso.objet.updateMatrixWorld(true);
  const p0 = new Float32Array(perso.neutre);
  if (!adn.ecorche?.includes('visage')) for (const [nom, v] of Object.entries(EXPRESSIONS.sommeil)) deformerCreux(p0, corps.expressions, nom, v);

  const S = peauParZones(corps);
  const noms = [...corps.os.map((o) => o.nom), 'eye_l', 'eye_r'];
  const membreOs = noms.map((n) => {
    const j = JAMBES.findIndex((r) => r.test(n));
    if (j >= 0) return 4 + j;
    const m = MEMBRES.findIndex((r) => r.test(n));
    return m < 0 ? 3 : m;
  });
  const dominant = (os, poids) => (i) => {
    let k = 0;
    for (let q = 1; q < 4; q++) if (poids[i * 4 + q] > poids[i * 4 + k]) k = q;
    return membreOs[os[i * 4 + k]];
  };

  // Peau.
  const p = plier(perso, p0, corps.peau.os, corps.peau.poids, 255);
  const n = normales(p, corps.faces, 4);
  const teinte = await lecteurPeau(corps, adn, paquet.images.peaux, couvert(portees));
  const cache = (t) => caches.has(S.tri[t * 3]) && caches.has(S.tri[t * 3 + 1]) && caches.has(S.tri[t * 3 + 2]);
  if (!S.triDe) {
    S.triDe = new Int32Array(S.p.length / 3).fill(-1);
    for (let i = 0; i < S.tri.length; i++) if (S.triDe[S.tri[i]] < 0) S.triDe[S.tri[i]] = (i / 3) | 0;
  }
  const visibles = [];
  for (let t = 0; t < S.nombre; t++) if (!cache(t)) visibles.push(S.tri[t * 3], S.tri[t * 3 + 1], S.tri[t * 3 + 2]);
  const parties = [
    {
      p,
      n,
      tri: visibles,
      entier: S.tri,
      membre: dominant(corps.peau.os, corps.peau.poids),
      couleur: (i, c) => {
        const t = S.triDe[i];
        return c.copy(teinte({ t, a: +(S.tri[t * 3] === i), b: +(S.tri[t * 3 + 1] === i), c: +(S.tri[t * 3 + 2] === i) }));
      },
    },
  ];
  const chair = (c, k) => new THREE.Color().copy(teinte(c.centre)).multiplyScalar(k);
  const roles = {
    cils: (c) => chair(c, 0.34),
    arcade: (c) => chair(c, 0.74),
    narine: (c) => chair(c, 0.42),
    bouche: (c) => chair(c, 0.4),
    levre: (c) => chair(c, 0.8).lerp(new THREE.Color('#a4574f'), 0.4),
  };
  const sansVisage = adn.ecorche?.includes('visage');
  const peaux = [0, 1].map((f) =>
    planPeau(corps, f).geometrie({
      p,
      n,
      garder: (c) => !cache(c.centre.t) && !(c.role && (sansVisage || (adn.espece && c.role !== 'cils' && c.role !== 'arcade'))),
      teinte: (c) => (c.role ? roles[c.role](c) : varier(new THREE.Color().copy(teinte(c.centre, c.zone === 'mains' ? 'mains' : null)), c, c.zone === 'tete' ? 0.4 : 0.7)),
    }),
  );
  for (const [, nappe, o] of touchesParticulieres(corps, { ...adn, marques: null }, teinte)) peaux.push(nappe.geometrie({ p, n, ...o }));

  // Tenue.
  const tissus = [[], []];
  const lieu = [0, 0, 0];
  for (const { place, piece, choix, q } of portees) {
    const { os, poids } = poidsPiece(piece, corps.peau);
    const pq = plier(perso, q, os, poids);
    const ST = tissuOriente(piece, place, corps);
    const nq = normales(pq, ST.tri);
    const ton = pigment((Object.values(choix.teintes || {})[0] || choix).couleur || '#d3d4cc');
    parties.push({ p: pq, n: nq, tri: ST.tri, membre: (i) => (dominant(os, poids)(i) > 3 ? dominant(os, poids)(i) : 3), couleur: (i, c) => c.copy(ton) });
    for (const f of [0, 1])
      tissus[f].push(
        planTissu(piece, place, corps, f).geometrie({
          p: pq,
          n: nq,
          // Un drap clair montrerait la moindre facette : la lumière y suit la rondeur du corps plus que chaque pli.
          incliner: (c, m) => {
            ST.lire(pq, 3, c.centre, lieu);
            const l = Math.hypot(lieu[1], lieu[2]) || 1;
            m[1] = m[1] * 0.4 + (lieu[1] / l) * 0.6;
            m[2] = m[2] * 0.4 + (lieu[2] / l) * 0.6;
          },
          teinte: (c) => {
            const t = varier(new THREE.Color().copy(ton), c, 1);
            return c.ourlet ? t.multiplyScalar(0.86) : t;
          },
        }),
      );
  }
  const depouiller = (g) => {
    for (const nom of ['skinIndex', 'skinWeight']) g.deleteAttribute(nom);
    g.userData = {};
    return g;
  };
  // De loin, on garde toute la peau et on gonfle un peu le tissu : aucun jour entre les deux.
  const gonfler = (e, tout) => parties.map((x) => (x.entier ? { ...x, tri: tout ? x.entier : x.tri } : { ...x, p: x.p.map((v, i) => v + x.n[i] * e) }));
  const loin = gonfler(0.014, true);
  const niveaux = [
    mergeGeometries([grossir(parties, PAS[0], { force: 0.86 }), depouiller(peaux[0]), ...tissus[0].map(depouiller), ...peaux.slice(2).filter(Boolean).map(depouiller)]),
    mergeGeometries([grossir(gonfler(0.005, false), PAS[1], { force: 0.92 }), depouiller(peaux[1]), ...tissus[1].map(depouiller)]),
    grossir(loin, PAS[2], { force: 1.02 }),
    grossir(loin, PAS[3], { force: 1.04 }),
  ];
  for (const g of niveaux) {
    g.userData = { partage: true };
    g.computeBoundingSphere();
  }
  // Le corps est centré entre la tête et les pieds.
  const boite = new THREE.Box3().setFromBufferAttribute(niveaux[0].attributes.position);
  const dx = -(boite.min.x + boite.max.x) / 2;
  for (const g of niveaux) g.translate(dx, 0, 0);
  perso.sq.squelette.dispose();
  return { niveaux, taille: boite.max.x - boite.min.x };
}

const reserve = new Map();
/** Peint des modèles de foule ; un même ADN dans la même tenue n'est peint qu'une fois. */
export async function modelerFoule(gens) {
  const l = [];
  for (const g of gens) {
    const cle = JSON.stringify([g.adn, g.tenue, g.pose]);
    if (!reserve.has(cle)) reserve.set(cle, modeler(g));
    l.push(await reserve.get(cle));
  }
  return l;
}

const _v = new THREE.Vector3();
const _s = [0, 0, 0, 0];

export class Foule {
  /**
   * maille : pas de la grille [x, y, z] ; qui(i, j, k) : numéro du modèle de cette case, -1 si elle est vide ;
   * place(i, j, k, t, s) : écrit dans s la position et l'angle autour de x ; portee : distance au-delà de laquelle tout se perd ;
   * paliers : distances où l'on passe à une finesse plus légère ; marge : mètres gardés autour du cadre ;
   * debout : les gens se tiennent sur leurs pieds, posés à la hauteur donnée, l'angle étant celui de leur regard autour de y.
   */
  constructor(modeles, { maille, qui, place, portee = 50, paliers = [7, 16, 28], marge = 1.3, debout = false }) {
    Object.assign(this, { modeles, maille, qui, place, portee, paliers, marge, debout });
    this.objet = new THREE.Group();
    this.objet.name = 'foule';
    this.cases = [];
    this.lots = new Map();
    this.vue = null;
  }

  /** Cases que la caméra peut voir ; refait seulement quand elle a vraiment bougé. */
  reperer(camera) {
    const { maille: M, portee, marge } = this;
    const e = camera.matrixWorld.elements;
    const { elements: proj } = camera.projectionMatrix;
    const etat = [e[12], e[13], e[14], e[8], e[9], e[10], e[4], e[5], e[6], proj[0], proj[5]];
    if (this.vue) {
      const v = this.vue;
      const bouge = Math.hypot(etat[0] - v[0], etat[1] - v[1], etat[2] - v[2]);
      const tourne = Math.max(Math.hypot(etat[3] - v[3], etat[4] - v[4], etat[5] - v[5]), Math.hypot(etat[6] - v[6], etat[7] - v[7], etat[8] - v[8]));
      if (bouge < 0.3 && tourne < 0.04 && Math.abs(etat[9] / v[9] - 1) < 0.02 && Math.abs(etat[10] / v[10] - 1) < 0.02) return;
    }
    this.vue = etat;
    const [cx, cy, cz] = etat;
    const [th, tv] = [1 / etat[9], 1 / etat[10]];
    // Une caméra décentrée voit plus haut que bas, ou l'inverse : pente du milieu de son champ.
    const penche = proj[9] / proj[5];
    // Un peu plus large que le cadre : la caméra dérive sans que rien n'apparaisse au bord.
    const [rh, rv] = [marge * Math.hypot(1, th), marge * Math.hypot(1, tv)];
    this.cases.length = 0;
    const bornes = [cx, cy, cz].map((c, k) => [Math.ceil((c - portee) / M[k]), Math.floor((c + portee) / M[k])]);
    for (let i = bornes[0][0]; i <= bornes[0][1]; i++)
      for (let k = bornes[2][0]; k <= bornes[2][1]; k++) {
        const [x, z] = [i * M[0] - cx, k * M[2] - cz];
        if (x * x + z * z > portee * portee) continue;
        for (let j = bornes[1][0]; j <= bornes[1][1]; j++) {
          const y = j * M[1] - cy;
          const loin = -(x * e[8] + y * e[9] + z * e[10]);
          if (loin < -1.2 || loin > portee) continue;
          const lx = Math.abs(x * e[0] + y * e[1] + z * e[2]);
          if (lx > Math.max(0, loin) * th * 1.05 + rh) continue;
          const ly = Math.abs(x * e[4] + y * e[5] + z * e[6] - Math.max(0, loin) * penche);
          if (ly > Math.max(0, loin) * tv * 1.05 + rv) continue;
          this.cases.push(i, j, k, Math.sqrt(x * x + y * y + z * z));
        }
      }
  }

  maj(camera, t) {
    camera.updateMatrixWorld();
    this.reperer(camera);
    const { cases, paliers, lots, modeles, debout } = this;
    for (const l of lots.values()) l.n = 0;
    const o = camera.matrixWorld.elements;
    for (let c = 0; c < cases.length; c += 4) {
      const [i, j, k] = [cases[c], cases[c + 1], cases[c + 2]];
      const qui = this.qui(i, j, k, t);
      if (qui < 0) continue;
      this.place(i, j, k, t, _s);
      const d = _v.set(_s[0] - o[12], _s[1] - o[13], _s[2] - o[14]).length();
      const niveau = d < paliers[0] ? 0 : d < paliers[1] ? 1 : d < paliers[2] ? 2 : 3;
      const cle = qui * 4 + niveau;
      let lot = lots.get(cle);
      if (!lot) lots.set(cle, (lot = this.ouvrir(modeles[qui].niveaux[niveau])));
      if (lot.n === lot.places) this.agrandir(lot);
      const [a, b] = [Math.cos(_s[3]), Math.sin(_s[3])];
      const m = lot.mesh.instanceMatrix.array;
      const q = lot.n++ * 16;
      if (debout) {
        m[q] = m[q + 5] = 0;
        m[q + 1] = 1;
        m[q + 4] = b;
        m[q + 6] = a;
        m[q + 8] = a;
        m[q + 10] = -b;
      } else {
        m[q] = 1;
        m[q + 5] = a;
        m[q + 6] = b;
        m[q + 9] = -b;
        m[q + 10] = a;
      }
      m[q + 12] = _s[0];
      m[q + 13] = _s[1] + (debout ? modeles[qui].taille / 2 : 0);
      m[q + 14] = _s[2];
      m[q + 15] = 1;
    }
    for (const { mesh, n } of lots.values()) {
      mesh.count = n;
      mesh.visible = n > 0;
      mesh.instanceMatrix.clearUpdateRanges();
      if (n) {
        mesh.instanceMatrix.addUpdateRange(0, n * 16);
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }

  ouvrir(geo, places = 24) {
    const mesh = new THREE.InstancedMesh(geo, materiaux().coup, places);
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.objet.add(mesh);
    return { mesh, n: 0, places };
  }

  agrandir(lot) {
    const ancien = lot.mesh;
    const neuf = this.ouvrir(ancien.geometry, lot.places * 3);
    neuf.mesh.instanceMatrix.array.set(ancien.instanceMatrix.array);
    ancien.removeFromParent();
    ancien.dispose();
    lot.mesh = neuf.mesh;
    lot.places = neuf.places;
  }

  liberer() {
    for (const { mesh } of this.lots.values()) {
      mesh.removeFromParent();
      mesh.dispose();
    }
    this.lots.clear();
  }
}
