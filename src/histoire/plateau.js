/**
 * Plateau de tournage : le décor, les acteurs, la lumière et la caméra d'un plan.
 * Chaque plan d'une scène a son plateau ; décors et personnages déjà modelés y sont repris sans être refaits.
 *
 *   const p = new Plateau(STYLES.peinture, { format: 16 / 9, scene: 'ch01-s03' });
 *   p.ambiance('pluie');
 *   p.lumiere({ depuis: [-4, 3, 1], vers: [0, 1, 0], rayon: 2.5 });
 *   p.poser('table', { pos: [0, 0, 0] });
 *   const lea = await p.acteur('lea', { tenue: 'pluie', geste: 'attable', pos: [0, 0, -1] });
 *   p.cadrer({ de: [2, 1.5, 3], vers: [0, 1, 0], focale: 35 });
 *   // à chaque image : p.maj(t, dt), puis rendu de p.scene avec p.camera
 */
import * as THREE from 'three';
import { construireAsset } from '../assets/registre.js';
import { retoucher } from '../personnages/adn.js';
import { creerPersonnage } from '../personnages/personnage.js';
import { liberer } from '../moteur/geo.js';
import { Reserve } from '../moteur/reserve.js';
import { convoquer } from './personnages.js';

const V = (a) => (a?.isVector3 ? a.clone() : new THREE.Vector3(...a));

/** Remise : un objet immobile n'est modelé qu'une fois, les plans suivants en reçoivent une copie légère. */
const remise = new Reserve(16, (o) => {
  o.traverse((m) => m.geometry && (m.geometry.userData.partage = false));
  liberer(o);
});
/** Loges : un personnage habillé n'est peint qu'une fois ; chaque plan engage une doublure. */
const loges = new Reserve(4, (perso) => perso.detruire());

export class Plateau {
  /**
   * format : largeur / hauteur prévue pour ce plan ; tout ce qu'on y voit reste visible sur un écran plus étroit.
   * scene : identifiant de la scène, pour que la troupe y paraisse à ce moment de son histoire.
   * Pour remontrer le même plan sous un autre format (lecture au téléphone) :
   * recadrer : ce qui change de sa prise de vue ; retraits : ce que le décor ôte alors de devant l'objectif (voir chambre.js).
   */
  constructor(style, { format = 16 / 9, scene = null, recadrer = null, retraits = {} } = {}) {
    this.style = style;
    this.format = format;
    this.moment = scene;
    this.recadrage = recadrer;
    this.retraits = retraits;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, format, 0.05, 120);
    this.acteurs = [];
    this.actions = [];
    this.suites = [];
    this.fins = [];
    /** Ce que ce plateau rendra en partant. */
    this.emprunts = [];
    /** Décalage de la caméra demandé par le lecteur (souris, doigt), de -1 à 1. */
    this.coup = { x: 0, y: 0 };
    this.prise = { de: V([0, 1.5, 4]), vers: V([0, 1, 0]), focale: 35, roulis: 0, derive: null, periode: 16, ampleur: 0.035, repere: null, haut: null };
  }

  /** Couleurs de la lumière et de l'ombre : un nom d'ambiance du style, ou { lumiere, ombre, penombre }. */
  ambiance(choix) {
    this.scene.userData.ambiance = choix;
    return this;
  }

  /** Ce qu'on voit derrière le décor : une couleur, [centre, bords] ou { haut, bas }. brume : [couleur, début, fin] en mètres. */
  fond(fond, brume = null) {
    this.scene.userData.fond = fond;
    this.scene.fog = brume ? new THREE.Fog(brume[0], brume[1], brume[2]) : null;
    return this;
  }

  /** La source principale : d'où elle vient, ce qu'elle vise, et le rayon de la zone où elle porte des ombres. */
  lumiere(options) {
    this.projecteur?.removeFromParent();
    this.projecteur = this.style.eclairer(this.scene, options);
    return this;
  }

  /** Un objet animé est à ce plan seul ; un objet immobile vient de la remise. */
  sortir(id, params) {
    const cle = `${this.style.id}|${id}|${JSON.stringify(params)}`;
    let neuf = null;
    if (!remise.choses.has(cle)) {
      neuf = construireAsset(id, this.style, params);
      if (neuf.userData.animer) return neuf;
      neuf.traverse((m) => m.geometry && (m.geometry.userData.partage = true));
    }
    this.emprunts.push([remise, cle]);
    return remise.prendre(cle, () => neuf).clone();
  }

  /** Pose un asset de la bibliothèque. Les autres options sont les paramètres de sa fiche. */
  poser(id, { pos = [0, 0, 0], rot = 0, ech = 1, dans = this.scene, ...params } = {}) {
    const o = this.sortir(id, params);
    o.position.set(...pos);
    if (Array.isArray(rot)) o.rotation.set(...rot);
    else o.rotation.y = rot;
    o.scale.setScalar(ech);
    dans.add(o);
    const { animer } = o.userData;
    if (animer) this.actions.push(animer);
    return o;
  }

  /**
   * Fait entrer un personnage. qui : l'identifiant de quelqu'un de la troupe, ou un ADN pour un figurant.
   * tenue : nom d'une tenue de la fiche, ou une tenue ; assise : hauteur du siège sur lequel il s'assoit ;
   * moment : scène où on le prend, pour un souvenir (« ch01-s01 » : tel qu'il était alors) ;
   * etat : retouches le temps du plan, par exemple { 'marques.sueur': 1 }. Son ADN n'en garde rien.
   */
  async acteur(
    qui,
    { tenue = null, geste = 'debout', debut = 0, pos = [0, 0, 0], rot = 0, assise = null, expression = null, dans = this.scene, moment = this.moment, etat = null } = {},
  ) {
    const fiche = typeof qui === 'string' ? convoquer(qui, moment) : { adn: qui };
    const adn = etat ? retoucher(fiche.adn, etat) : fiche.adn;
    const habits = typeof tenue === 'string' ? fiche.tenues?.[tenue] : tenue;
    if (typeof tenue === 'string' && !habits) throw new Error(`Tenue inconnue : ${tenue}. Choix : ${Object.keys(fiche.tenues || {}).join(', ')}`);
    const habit = habits || adn.tenue;
    const cle = `${this.style.id}|${JSON.stringify([adn, habit])}`;
    this.emprunts.push([loges, cle]);
    const a = (await loges.prendre(cle, () => creerPersonnage(adn, { tenue: habit, style: this.style.id }))).doubler();
    a.qui = typeof qui === 'string' ? qui : null;
    a.jouer(geste, { fondu: 0, debut });
    a.objet.position.set(...pos);
    a.objet.rotation.y = rot;
    // Assis : on monte ou on descend le corps jusqu'au siège ; les pieds restent au sol.
    if (assise !== null) {
      a.objet.position.y += assise - a.geste.assise;
      a.solAssis = pos[1];
    }
    if (expression) a.exprimer(expression);
    dans.add(a.objet);
    a.articuler();
    a.objet.updateWorldMatrix(true, true);
    this.acteurs.push(a);
    return a;
  }

  /** Action du plan : fn(t, dt), avant les acteurs (accessoires que les mains suivent) ; apres : une fois les corps en place. */
  action(fn, { apres = false } = {}) {
    (apres ? this.suites : this.actions).push(fn);
    return this;
  }

  /**
   * Cadre le plan. de, vers : place de la caméra et point visé ; focale en millimètres
   * (24 : grand angle, 35 : reportage, 50 : œil, 85 : portrait, 135 : détail) ; roulis en radians ;
   * derive : [x, y, z] parcourus aller et retour en `periode` secondes ; vise : même chose pour le point visé.
   * pres : rien n'est vu à moins de cette distance, en mètres (par défaut, un dixième de la distance au sujet) ;
   * repere : un objet auquel la caméra est attachée ; de, vers et derive se lisent alors dans ses axes, et l'image tourne avec lui ;
   * haut : direction qui reste vers le haut de l'image, [0, 1, 0] par défaut.
   */
  cadrer(prise) {
    const voulue = { ...prise, ...this.recadrage };
    Object.assign(this.prise, voulue, { de: V(voulue.de), vers: V(voulue.vers) });
    // Plus le plan proche est loin, plus la profondeur est précise : deux touches voisines gardent leur ordre.
    this.camera.near = voulue.pres ?? Math.min(0.3, Math.max(0.05, this.prise.de.distanceTo(this.prise.vers) * 0.1));
    this.placer(0);
    return this;
  }

  placer(t) {
    const { de, vers, focale, roulis, derive, vise, periode, ampleur, repere, haut } = this.prise;
    const c = this.camera;
    const e = Math.sin((t / periode) * Math.PI * 2) * 0.5;
    c.position.copy(de);
    const but = vers.clone();
    if (derive) c.position.add(V(derive).multiplyScalar(e));
    if (vise) but.add(V(vise).multiplyScalar(e));
    // Le lecteur penche un peu la tête : la caméra tourne autour de ce qu'elle regarde.
    if (this.coup.x || this.coup.y) {
      const bras = c.position.clone().sub(but);
      const l = bras.length() * ampleur;
      const droite = new THREE.Vector3(0, 1, 0).cross(bras).normalize();
      c.position.addScaledVector(droite, this.coup.x * l).add({ x: 0, y: -this.coup.y * l * 0.6, z: 0 });
    }
    if (haut) c.up.set(...haut);
    else c.up.set(Math.sin(roulis), Math.cos(roulis), 0);
    if (repere) {
      repere.updateWorldMatrix(true, false);
      c.position.applyMatrix4(repere.matrixWorld);
      but.applyMatrix4(repere.matrixWorld);
      c.up.transformDirection(repere.matrixWorld);
    }
    c.lookAt(but);
    // La focale règle le petit côté de l'image, comme un appareil que l'on tourne.
    const demi = Math.tan(Math.atan(12 / focale)) * Math.max(1, 1 / this.format);
    c.fov = (2 * Math.atan(demi * Math.max(1, this.format / c.aspect)) * 180) / Math.PI;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  }

  maj(t, dt) {
    for (const f of this.actions) f(t, dt);
    this.scene.updateMatrixWorld();
    if (!this.enPlace) {
      // Au premier instant, chacun se met en place avant que les mains se cherchent : on peut toucher quelqu'un qui n'entre en scène qu'après soi.
      this.enPlace = true;
      if (this.acteurs.length > 1) for (const suite of ['prendrePlace', 'oublierPrises']) for (const a of this.acteurs) a[suite]();
    }
    for (const a of this.acteurs) a.maj(t, dt);
    for (const f of this.suites) f(t, dt);
    this.placer(t);
  }

  /** fn sera appelée quand le plateau sera démonté. */
  surLiberer(fn) {
    this.fins.push(fn);
    return this;
  }

  liberer() {
    for (const f of this.fins) f();
    for (const a of this.acteurs) a.detruire();
    liberer(this.scene);
    this.projecteur?.traverse((l) => l.shadow?.dispose());
    this.scene.clear();
    for (const [r, cle] of this.emprunts.splice(0)) r.rendre(cle);
  }
}
