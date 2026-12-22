import * as THREE from 'three';
import { fusion } from './geo.js';
import { creerAlea } from './alea.js';
import { peser } from './peau.js';

/**
 * L'établi : on y pose des pièces, puis fin() les assemble en un minimum de meshes.
 * Chaque style en dérive son propre vocabulaire de modelage (planche encrée, boudin d'argile,
 * feuille découpée, coup de pinceau...). C'est ce vocabulaire qui change d'un style à l'autre,
 * pas un filtre posé sur une géométrie commune.
 */
export class Etabli {
  /**
   * @param {THREE.Object3D} cible objet ou articulation qui reçoit les pièces
   * @param {string} graine irrégularités reproductibles
   */
  constructor(cible = new THREE.Group(), graine = 'etabli') {
    this.cible = cible;
    this.graine = graine;
    this.alea = creerAlea(graine);
    this.lots = new Map();
    this.nbPieces = 0;
    this.matrice = new THREE.Matrix4();
    this.pile = [];
    /** Attache courante des pièces souples : p => [os, poids, ...] (voir personnages/squelette.js). */
    this.suivi = null;
  }

  /** Les pièces posées dans fn suivent ces os. */
  suivre(attache, fn) {
    const avant = this.suivi;
    this.suivi = attache;
    fn(this);
    this.suivi = avant;
    return this;
  }

  /** Exécute fn dans un repère local (position, rotation en radians, échelle). */
  en(pos, rot, ech, fn) {
    if (typeof rot === 'function') [rot, ech, fn] = [[0, 0, 0], 1, rot];
    else if (typeof ech === 'function') [ech, fn] = [1, ech];
    const e = typeof ech === 'number' ? new THREE.Vector3(ech, ech, ech) : new THREE.Vector3(...ech);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...pos),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
      e,
    );
    this.pile.push(this.matrice);
    this.matrice = this.matrice.clone().multiply(m);
    fn(this);
    this.matrice = this.pile.pop();
    return this;
  }

  /** Point local vers le repère de la cible. */
  versCible(p) {
    return (p.isVector3 ? p.clone() : new THREE.Vector3(...p)).applyMatrix4(this.matrice);
  }

  /** Pose une géométrie avec son matériau. Les pièces de même matériau finissent dans le même mesh. */
  poser(geo, materiau, { ombre = true, recoit = true, ordre = 0, piece = true, lot = '' } = {}) {
    if (!this.matrice.equals(IDENTITE)) geo.applyMatrix4(this.matrice);
    if (this.suivi) peser(geo, this.suivi);
    const cle = `${materiau.uuid}|${ombre}|${recoit}|${ordre}|${lot}`;
    if (!this.lots.has(cle)) this.lots.set(cle, { geos: [], materiau, ombre, recoit, ordre });
    this.lots.get(cle).geos.push(geo);
    if (piece) this.nbPieces++;
    return geo;
  }

  /**
   * Sous-ensemble indépendant, que l'on pourra bouger seul (goutte, rideau, volute).
   * fn reçoit un établi neuf du même style ; ombre : faux si la pièce ne doit rien assombrir (paysage, pluie).
   */
  groupe(nom, fn, { pos = [0, 0, 0], ombre = true } = {}) {
    const g = new THREE.Group();
    g.name = nom;
    const k = new this.constructor(g, `${this.graine}/${nom}`);
    fn(k);
    k.fin();
    g.applyMatrix4(this.matrice.clone().multiply(new THREE.Matrix4().makeTranslation(...pos)));
    if (!ombre) g.traverse((o) => (o.castShadow = false));
    this.cible.add(g);
    this.cible.userData.pieces = (this.cible.userData.pieces || 0) + (g.userData.pieces || 0);
    g.userData.pieces = 0;
    return g;
  }

  /** Assemble. Avec un squelette, les pièces posées dans suivre() plient aux articulations. */
  fin(squelette = null) {
    for (const { geos, materiau, ombre, recoit, ordre } of this.lots.values()) {
      const geo = fusion(geos);
      let mesh;
      if (squelette) {
        if (!geo.attributes.skinIndex) throw new Error('Une pièce souple a été posée hors de suivre().');
        mesh = new THREE.SkinnedMesh(geo, materiau);
        mesh.frustumCulled = false;
      } else mesh = new THREE.Mesh(geo, materiau);
      mesh.castShadow = ombre;
      mesh.receiveShadow = recoit;
      mesh.renderOrder = ordre;
      this.cible.add(mesh);
      if (squelette) {
        mesh.updateWorldMatrix(true, false);
        mesh.bind(squelette);
      }
    }
    this.lots.clear();
    this.cible.userData.pieces = (this.cible.userData.pieces || 0) + this.nbPieces;
    this.nbPieces = 0;
    return this.cible;
  }
}
const IDENTITE = new THREE.Matrix4();

/** Additionne les pièces modelées dans un objet et ses enfants. */
export function compterPieces(objet) {
  let n = 0;
  objet.traverse((o) => (n += o.userData.pieces || 0));
  return n;
}
