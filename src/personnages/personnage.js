/**
 * Un personnage complet, prêt à jouer dans une scène.
 *
 *   const lea = await creerPersonnage(fiche.adn, { tenue: fiche.tenues.pluie });
 *   scene.add(lea.objet);
 *   lea.jouer('marche'); lea.exprimer('sourire'); lea.regarder(camera.position);
 *   // à chaque image : lea.maj(t, dt)
 */
import * as THREE from 'three';
import { modeler } from './corps.js';
import { chargerPaquet } from './paquet.js';
import { creerSquelette, indexOs } from './squelette.js';
import { ajuster, rentrer, superposer } from './habillage.js';
import { clipGeste } from './gestes.js';
import { clipPose, POSES, tableBase } from './poses.js';
import { mettreEnMain, poserMain, poserPied, surAutreBras } from './contacts.js';
import { appliquerMain } from './doigts.js';
import { enMiroir } from './prises.js';
import { paupieresMonat } from './monat.js';
import { Visage } from './visage.js';
import { peindre } from './peinture.js';
import { lireTronc } from './volumes.js';
import { realiser } from './realiste.js';

/** Un personnage est modelé dans le style de son décor. */
const STYLES = { peinture: peindre, cinema: realiser };

/** Ce que le visage déplace : chaque doublure a le sien, elle partage le reste. */
const PROPRES = ['position', 'normal'];

const V = () => new THREE.Vector3();
const hasard = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export class Personnage {
  constructor(paquet, adn, { style = 'peinture', neutre = null } = {}) {
    this.paquet = paquet;
    this.adn = adn;
    this.style = style;
    this.objet = new THREE.Group();
    this.objet.name = adn.nom || 'personnage';
    this.neutre = neutre ?? modeler(paquet.corps, adn);
    this.sq = creerSquelette(paquet.corps, this.neutre);
    this.os = this.sq.os;
    this.objet.add(this.sq.racine);
    this.melangeur = new THREE.AnimationMixer(this.objet);
    this.geste = null;
    this.cible = null;
    this.vivant = 1;
    this.graine = [...String(adn.graine ?? 'x')].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 1000;
    this.mailles = new Map();
    this.greffes = [];
    /** Doublures en scène ; pour une doublure, celui qu'elle double et les formes qu'elle a copiées. */
    this.doublures = 0;
    this.original = this.copies = null;
    this.prises = {};
    /** Forme donnée à chaque main, quand ce n'est ni celle du geste ni celle de la prise. */
    this.mains = {};
    /** Attitude trouvée pour chaque contact, main par main : voir contacts.js. */
    this.etats = new WeakMap();
    this.base = tableBase(paquet.corps.os);
    this.taille = this.neutre[this.paquet.corps.joints.sommet[0] * 3 + 1] - this.sq.sol;
  }

  /** Ajoute une maille souple. partage : la matière sert à d'autres, il ne faut pas la détruire. */
  ajouter(nom, geo, matiere, { ombre = true, recoit = true, ordre = 0, partage = false } = {}) {
    const m = new THREE.SkinnedMesh(geo, matiere);
    m.name = nom;
    m.castShadow = ombre;
    m.receiveShadow = recoit;
    m.renderOrder = ordre;
    m.frustumCulled = false;
    m.userData.partage = partage;
    m.bind(this.sq.squelette, new THREE.Matrix4());
    this.objet.add(m);
    if (!this.mailles.has(nom)) this.mailles.set(nom, []);
    this.mailles.get(nom).push(m);
    return m;
  }

  /** Construit le personnage dans son style ; à rappeler si l'ADN change. */
  async construire(tenue = this.adn.tenue) {
    const { corps } = this.paquet;
    this.vider();
    const portees = this.ajusterTenue(tenue);
    const caches = new Set();
    for (const { piece, cache } of portees) for (const v of piece.caches) if (!cache || cache(corps.sommets, v)) caches.add(v);
    // Ce qu'une main trouve en touchant ce corps : son volume habillé, et l'étoffe qui couvre sa peau.
    this.tronc = lireTronc(this, portees);
    this.habits = { portees, caches };
    this.lieux = null;
    this.etats = new WeakMap();
    const rendre = STYLES[this.style];
    if (!rendre) throw new Error(`Les personnages n’existent pas dans le style « ${this.style} ». Choix : ${Object.keys(STYLES).join(', ')}`);
    const { geo, fixes, mobiles = [] } = await rendre(this, { portees, caches, coiffure: this.ajusterCoiffure() });
    this.visage = new Visage(corps, this.neutre, geo, fixes, mobiles);
    if (this.adn.espece === 'monat') this.visage.ajusterPaupieres = paupieresMonat(corps, this.neutre, this.sq.joints);
    this.visage.exprimer(this.adn.expression || 'neutre');
    this.visage.maj(0);
    this.tenue = tenue;
    return this;
  }

  /**
   * Doublure pour un autre plan : elle partage volumes et matières avec l'original, mais joue et réagit de son côté.
   * Une dizaine de millisecondes au lieu d'une demi-seconde.
   */
  doubler() {
    const d = new Personnage(this.paquet, this.adn, { style: this.style, neutre: this.neutre });
    const { visage } = this;
    const { actuel } = visage;
    // Les formes que le visage déplace sont copiées au repos ; tout le reste est commun.
    visage.actuel = {};
    visage.appliquer();
    const copies = new Map();
    const copie = (g) => {
      if (!copies.has(g)) {
        const c = new THREE.BufferGeometry();
        for (const [nom, a] of Object.entries(g.attributes)) c.setAttribute(nom, PROPRES.includes(nom) ? a.clone() : a);
        c.setIndex(g.index);
        c.userData = g.userData;
        copies.set(g, c);
      }
      return copies.get(g);
    };
    const geo = copie(visage.geo);
    const pieces = visage.pieces.map((p) => ({ ...p, geometries: p.geometries.map(copie) }));
    const mobiles = visage.mobiles.map((m) => ({ ...m, geo: copie(m.geo) }));
    visage.actuel = actuel;
    visage.appliquer();
    for (const [nom, l] of this.mailles)
      for (const m of l) {
        const c = d.ajouter(nom, copies.get(m.geometry) ?? m.geometry, m.material, { ombre: m.castShadow, recoit: m.receiveShadow, ordre: m.renderOrder, partage: true });
        c.userData.commune = !copies.has(m.geometry);
      }
    for (const g of this.greffes) {
      const c = g.clone();
      c.userData.commune = true;
      d.os.get('Head').add(c);
      d.greffes.push(c);
    }
    d.visage = new Visage(this.paquet.corps, this.neutre, geo, pieces, mobiles);
    d.visage.ajusterPaupieres = visage.ajusterPaupieres;
    d.visage.exprimer(this.adn.expression || 'neutre');
    d.visage.maj(0);
    d.tenue = this.tenue;
    d.contacts = this.contacts;
    d.tronc = this.tronc;
    d.habits = this.habits;
    d.formes = this.formes ??= new Map();
    d.original = this;
    d.copies = [...copies.values()];
    this.doublures++;
    return d;
  }

  /** Chevelure ajustée au crâne, dégagée du visage et rentrée sous le chapeau ; null pour un crâne ras ou nu. */
  ajusterCoiffure() {
    const { garderobe } = this.paquet;
    const { coupe } = this.adn.cheveux;
    if (!coupe || coupe === 'chauve' || coupe === 'rase' || this.adn.glabre) return null;
    const piece = garderobe.cheveux[coupe];
    if (!piece) throw new Error(`Coupe inconnue : ${coupe}. Choix : ${Object.keys(garderobe.cheveux).join(', ')}, rase, chauve`);
    const q = ajuster(piece, this.neutre);
    const tete = this.sq.joints.Head.clone().lerp(this.sq.joints.sommet, 0.45);
    // Les mèches sont des feuilles : on les éclaire comme un volume arrondi, pas comme des facettes.
    const retoucher = (qq, n) => {
      const v = V();
      const o = V();
      for (let i = 0; i < n.length; i += 3) {
        v.set(qq[i], qq[i + 1], qq[i + 2]).sub(tete);
        if (v.y < 0) v.y *= 0.15;
        v.normalize();
        // Pondérer par l'alignement évite tout saut là où une mèche se présente par la tranche.
        o.set(n[i], n[i + 1], n[i + 2]);
        o.multiplyScalar(o.dot(v)).lerp(v, 0.6).normalize().toArray(n, i);
      }
    };
    const ouverture = { carre: [0.86, 0.045], meche: [0.86, 0.045], carreAsymetrique: [0.6, 0.095], tresse: [0.55, 0.06] }[coupe];
    if (ouverture) this.degagerRegard(q, piece, ...ouverture);
    // Les mèches partent toutes du sommet du crâne.
    const epi = this.sq.joints.sommet.clone().add({ x: 0, y: 0.01, z: -0.025 });
    return { coupe, piece, q, retoucher, epi };
  }

  /**
   * Dégage le regard : ouvre la chevelure devant le visage en faisant glisser les mèches autour de la tête,
   * de la raie jusqu'à la tempe. Les mèches gardent leur distance au crâne et leur ordre : rien ne se déchire.
   */
  degagerRegard(q, piece, ouverture = 0.86, depart = 0.045) {
    const { eye_l: oeil, sommet } = this.sq.joints;
    const e = (sommet.y - oeil.y) / 0.112;
    const [A, B] = [0.078 * e, 0.1 * e];
    const cz = oeil.z - 0.085 * e;
    const n = q.length / 3;
    const angle = new Float32Array(n);
    const rayon = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const [x, z] = [q[i * 3] / A, (q[i * 3 + 2] - cz) / B];
      angle[i] = Math.atan2(x, z);
      rayon[i] = Math.hypot(x, z);
    }
    // Niveau par niveau, l'intervalle sans cheveux le plus large devant le visage.
    const [bas, haut, N] = [oeil.y - 0.16 * e, oeil.y + 0.11 * e, 54];
    const y = (k) => bas + ((haut - bas) * k) / N;
    const gauche = new Float32Array(N + 1);
    const droite = new Float32Array(N + 1);
    const large = 1.75;
    const tri = piece.panneaux.flatMap((p) => [...p.index]).map((i) => piece.sommet[i]);
    for (let k = 0; k <= N; k++) {
      const coupes = [];
      for (let i = 0; i < tri.length; i += 3) {
        const t = [tri[i], tri[i + 1], tri[i + 2]];
        if (t.some((v) => Math.abs(angle[v]) > 2.6)) continue;
        const h = t.map((v) => q[v * 3 + 1] - y(k));
        if (Math.min(...h) > 0 || Math.max(...h) < 0) continue;
        const l = [];
        for (let j = 0; j < 3; j++) {
          const [u, v] = [h[j], h[(j + 1) % 3]];
          if (u * v <= 0 && u !== v) l.push(angle[t[j]] + ((angle[t[(j + 1) % 3]] - angle[t[j]]) * u) / (u - v));
        }
        if (l.length > 1) coupes.push([Math.min(...l), Math.max(...l)]);
      }
      coupes.sort((a, b) => a[0] - b[0]);
      let fin = -large;
      let mieux = [0, 0];
      for (const [a, b] of [...coupes, [large, large]]) {
        const [u, v] = [Math.max(fin, -large), Math.min(a, large)];
        // On préfère l'ouverture la plus proche du centre du visage.
        if (v - u > mieux[1] - mieux[0] && u < 0.7 && v > -0.7) mieux = [u, v];
        fin = Math.max(fin, b);
      }
      [gauche[k], droite[k]] = mieux;
    }
    for (const t of [gauche, droite]) for (let p = 0; p < 3; p++) for (let k = 1, a = t[0]; k < N; k++) [a, t[k]] = [t[k], (a + 2 * t[k] + t[k + 1]) / 4];
    let raie = N;
    while (raie > 0 && droite[raie] - gauche[raie] < 0.12) raie--;
    const sommetRaie = Math.max(y(raie), oeil.y + depart * e);
    const doux = THREE.MathUtils.smoothstep;
    for (let i = 0; i < n; i++) {
      const h = q[i * 3 + 1];
      if (Math.abs(angle[i]) >= large || h > sommetRaie) continue;
      const k = Math.min(N - 1e-3, Math.max(0, ((h - bas) / (haut - bas)) * N));
      const f = Math.floor(k);
      const [a, b] = [gauche[f] + (gauche[f + 1] - gauche[f]) * (k - f), droite[f] + (droite[f + 1] - droite[f]) * (k - f)];
      const vise = ouverture * (1 - doux(h, oeil.y + 0.012 * e, sommetRaie));
      const [na, nb] = [Math.min(a, -vise), Math.max(b, vise)];
      const phi = angle[i];
      const p = phi > (a + b) / 2 ? nb + ((phi - b) * (large - nb)) / Math.max(0.05, large - b) : na + ((phi - a) * (large + na)) / Math.max(0.05, large + a);
      q[i * 3] = Math.sin(p) * rayon[i] * A;
      q[i * 3 + 2] = cz + Math.cos(p) * rayon[i] * B;
    }
  }

  /**
   * Sous un chapeau, la chevelure rentre dans la coiffe. Renvoie les sommets cachés par le chapeau,
   * qu'il est inutile de dessiner. q est modifié sur place.
   */
  aplatir(q, chapeau) {
    const cz = this.sq.joints.eye_l.z - 0.085;
    const n = 16;
    const secteur = (x, z) => ((Math.atan2(x, z - cz) / (2 * Math.PI) + 1) % 1) * n;
    // Entrée de la coiffe, secteur par secteur : le point le plus proche de l'axe, au ras du bord.
    const points = Array.from({ length: n }, () => []);
    for (let i = 0; i < chapeau.length; i += 3) points[Math.round(secteur(chapeau[i], chapeau[i + 2])) % n].push([Math.hypot(chapeau[i], chapeau[i + 2] - cz), chapeau[i + 1]]);
    const entree = points.map((l) => {
      const bas = Math.min(...l.map((p) => p[1]));
      return l.filter((p) => p[1] < bas + 0.022).sort((a, b) => a[0] - b[0])[0] || [0.08, chapeau[1]];
    });
    const caches = new Uint8Array(q.length / 3);
    for (let i = 0; i < q.length; i += 3) {
      const s = secteur(q[i], q[i + 2]);
      const [a, b] = [entree[Math.floor(s) % n], entree[Math.ceil(s) % n]];
      const f = s - Math.floor(s);
      const [r, y] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      if (q[i + 1] > y) caches[i / 3] = 1;
      const t = THREE.MathUtils.smoothstep(q[i + 1], y - 0.034, y - 0.009);
      const l = Math.hypot(q[i], q[i + 2] - cz) || 1e-6;
      const k = 1 + (Math.min(1, (r - 0.003) / l) - 1) * t;
      q[i] *= k;
      q[i + 2] = cz + (q[i + 2] - cz) * k;
    }
    return caches;
  }

  /** Pièces portées, ajustées au corps et les unes sur les autres. garder(s) : faux pour un sommet coupé ou recouvert. */
  ajusterTenue(tenue) {
    const { corps, garderobe } = this.paquet;
    const portees = [];
    const familles = { bas: 'bas', haut: 'hauts', chaussures: 'chaussures', couvreChef: 'couvreChefs' };
    for (const [place, famille] of Object.entries(familles)) {
      const choix = tenue?.[place];
      if (!choix) continue;
      const piece = garderobe[famille][choix.piece];
      if (!piece) throw new Error(`Pièce inconnue : ${choix.piece}. Choix : ${Object.keys(garderobe[famille]).join(', ')}`);
      portees.push({ place, piece, choix, q: ajuster(piece, this.neutre, choix.coupe) });
    }
    const trouver = (p) => portees.find((x) => x.place === p);
    const [bas, haut, pieds] = ['bas', 'haut', 'chaussures'].map(trouver);
    if (bas && haut) {
      // Chemise et corsage se portent rentrés ; tous les autres hauts passent par-dessus.
      if (['chemise', 'corsage'].includes(haut.choix.piece)) superposer(bas, haut, 0.0035);
      else {
        bas.couverts = rentrer(bas, haut);
        superposer(haut, bas, 0.004);
      }
    }
    if (bas && pieds) superposer(bas, pieds, 0.004);
    for (const x of portees) {
      const { piece, choix, couverts } = x;
      piece.atelier ??= ajuster(piece, corps.sommets);
      const coupe = choix.coupe || null;
      if (coupe) x.cache = (p, v) => p[v * 3 + 1] > (coupe.bas ?? -9) + 0.012 && Math.abs(p[v * 3]) < (coupe.bras ?? 9) - 0.012;
      x.garder =
        coupe || couverts ? (s) => !couverts?.[s] && (!coupe || (piece.atelier[s * 3 + 1] >= (coupe.bas ?? -9) && Math.abs(piece.atelier[s * 3]) <= (coupe.bras ?? 9))) : null;
    }
    this.chapeau = trouver('couvreChef')?.q ?? null;
    return portees;
  }

  /** Change de tenue sans toucher au personnage : il garde son geste, ses prises et son expression. */
  async vetir(tenue) {
    const muscles = this.visage?.cible;
    await this.construire(tenue);
    if (muscles) this.visage.exprimer(muscles);
    // Les semelles ont changé d'épaisseur : on repose les pieds au sol.
    if (this.geste) Object.assign(this.geste, this.contact(this.geste.clip));
    return this;
  }

  /** 0 = sec, 1 = trempé (pluie, chute à l'eau). */
  mouiller(v) {
    for (const u of this.uniformesTissus || []) u.uMouille.value = v;
    for (const l of this.mailles.values()) for (const m of l) if (m.material.userData.uniformes?.uMouille) m.material.userData.uniformes.uMouille.value = v * 0.8;
  }

  exprimer(expression, intensite) {
    this.visage?.exprimer(expression, intensite);
  }

  /** Clip d'un geste de la base ou d'une pose du livre, avec sa hauteur au sol. */
  preparer(nom) {
    const { corps, gestes } = this.paquet;
    const clip = POSES[nom] ? clipPose(corps.os, nom, this.sq.echelle) : clipGeste(gestes, nom, this.sq.echelle, corps.os);
    return { nom, clip, action: this.melangeur.clipAction(clip), ...this.contact(clip) };
  }

  /** Lance un geste de la base ou une pose du livre, en fondu avec le précédent. */
  jouer(nom, { fondu = 0.35, vitesse = 1, boucle = null, debut = 0 } = {}) {
    if (this.geste?.nom === nom) return this.geste.action;
    this.parts = null;
    const suivant = this.preparer(nom);
    const { action, clip } = suivant;
    const enBoucle = boucle ?? clip.userData.boucle;
    action.reset();
    action.setLoop(enBoucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    action.clampWhenFinished = !enBoucle;
    action.timeScale = vitesse;
    action.time = debut;
    action.play();
    if (this.geste && fondu > 0) this.geste.action.crossFadeTo(action, fondu, false);
    else if (this.geste) this.geste.action.stop();
    this.geste = suivant;
    if (fondu === 0) this.solActuel = this.geste.sol;
    this.enCours = [...(fondu > 0 ? this.enCours || [] : []), this.geste];
    if (POSES[nom]?.expression) this.exprimer(POSES[nom].expression);
    return action;
  }

  /**
   * Compose une attitude à partir de plusieurs poses : melanger({ dormeur: 0.3, tendreLaMain: 0.7 }).
   * À appeler à chaque image, avec des parts qui ne dépendent que du temps : le mouvement se rejoue alors à l'identique.
   */
  melanger(parts) {
    if (!this.parts) {
      this.melangeur.stopAllAction();
      this.parts = new Map();
    }
    const total = Object.values(parts).reduce((a, b) => a + b, 0) || 1;
    for (const nom of Object.keys(parts))
      if (!this.parts.has(nom)) {
        const g = this.preparer(nom);
        g.action.reset().play();
        this.parts.set(nom, g);
      }
    let sol = 0;
    let principal = null;
    for (const [nom, g] of this.parts) {
      g.part = (parts[nom] || 0) / total;
      g.action.enabled = true;
      g.action.setEffectiveWeight(g.part);
      sol += g.sol * g.part;
      if (!principal || g.part > principal.part) principal = g;
    }
    this.enCours = [...this.parts.values()];
    this.geste = { ...principal, nom: 'melange', sol };
    this.solActuel = sol;
  }

  /** Enchaîne des poses en boucle, `duree` secondes de l'une à la suivante. À appeler à chaque image. */
  enchainer(t, poses, duree = 1) {
    const n = poses.length;
    const x = (((t / duree) % n) + n) % n;
    const i = Math.floor(x);
    const f = (x - i) ** 2 * (3 - 2 * (x - i));
    const parts = {};
    for (const nom of poses) parts[nom] = 0;
    parts[poses[i]] += 1 - f;
    parts[poses[(i + 1) % n]] += f;
    this.melanger(parts);
  }

  /** Vitesse naturelle du geste en cours, en m/s : de quoi faire avancer le personnage, ou défiler le décor, sans glisser. */
  get vitesse() {
    return (this.geste?.clip.userData.vitesse || 0) * (this.geste?.action.timeScale ?? 1);
  }

  /** Points de la peau et des semelles qui servent à mesurer les contacts. */
  temoins() {
    if (this.points) return this.points;
    const l = [];
    for (const [nom, pas] of [
      ['peau', 5],
      ['chaussures', 3],
      ['bas', 6],
    ]) {
      const g = this.mailles.get(nom)?.[0]?.geometry;
      if (!g) continue;
      const { position: p, skinIndex: o, skinWeight: w } = g.attributes;
      for (let i = 0; i < p.count; i += pas)
        l.push({ x: p.getX(i), y: p.getY(i), z: p.getZ(i), o: [o.getX(i), o.getY(i), o.getZ(i), o.getW(i)], w: [w.getX(i), w.getY(i), w.getZ(i), w.getW(i)] });
    }
    const nos = indexOs(this.paquet.corps);
    const assise = new Set(['pelvis', 'thigh_l', 'thigh_r'].map((n) => nos.get(n)));
    for (const t of l) t.assise = assise.has(t.o[t.w.indexOf(Math.max(...t.w))]);
    this.points = l;
    return l;
  }

  /** Hauteurs les plus basses, dans la pose courante : tout le corps, et seulement les fesses et les cuisses. */
  pointsBas() {
    this.sq.racine.updateWorldMatrix(true, true);
    const inverse = new THREE.Matrix4().copy(this.objet.matrixWorld).invert();
    const m = new THREE.Matrix4();
    const lignes = this.sq.squelette.bones.map((b, i) => {
      m.multiplyMatrices(inverse, b.matrixWorld).multiply(this.sq.squelette.boneInverses[i]);
      return [m.elements[1], m.elements[5], m.elements[9], m.elements[13]];
    });
    let bas = Infinity;
    let assise = Infinity;
    for (const t of this.temoins()) {
      let y = 0;
      for (let k = 0; k < 4; k++) {
        if (!t.w[k]) continue;
        const l = lignes[t.o[k]];
        y += t.w[k] * (l[0] * t.x + l[1] * t.y + l[2] * t.z + l[3]);
      }
      if (y < bas) bas = y;
      if (t.assise && y < assise) assise = y;
    }
    return { bas, assise };
  }

  /**
   * Pose le geste sur le sol : les proportions changent d'un personnage à l'autre, pas les rotations.
   * sol : décalage vertical à appliquer ; assise : hauteur du siège qui convient à ce geste.
   */
  contact(clip) {
    // Quelqu'un qui flotte n'a pas de sol : son bassin reste à l'origine.
    if (clip.userData.flottant) return { sol: 0, assise: 0 };
    this.contacts ??= new Map();
    if (this.contacts.has(clip.name)) return this.contacts.get(clip.name);
    const essai = new THREE.AnimationMixer(this.objet);
    const etat = [...this.os.values()].map((b) => [b, b.position.clone(), b.quaternion.clone()]);
    for (const [b] of etat) {
      b.position.copy(b.userData.repos.p);
      b.quaternion.copy(b.userData.repos.q);
    }
    essai.clipAction(clip.clone()).play();
    const n = clip.userData.pose ? 0 : 10;
    let bas = Infinity;
    let assise = Infinity;
    for (let k = 0; k <= n; k++) {
      essai.setTime(n ? (clip.duration * k) / (n + 0.001) : 0);
      const r = this.pointsBas();
      bas = Math.min(bas, r.bas);
      assise = Math.min(assise, r.assise);
    }
    essai.stopAllAction();
    essai.uncacheRoot(this.objet);
    for (const [b, p, q] of etat) {
      b.position.copy(p);
      b.quaternion.copy(q);
    }
    // Un geste en l'air ou dans l'eau garde sa hauteur.
    const sol = clip.userData.pose || Math.abs(bas) < 0.16 ? -bas : 0;
    const r = { sol, assise: assise + sol };
    this.contacts.set(clip.name, r);
    return r;
  }

  /**
   * Regarde un point du monde, le milieu d'un objet, ou quelqu'un dans les yeux ; des yeux, puis de la tête, qui suivent ce qui bouge.
   * null : devant soi. tete : la part que fait la tête, de 0 à 1.
   */
  regarder(ou, { tete = 0.6 } = {}) {
    if (!ou) this.cible = null;
    else if (ou.isVector3 || Array.isArray(ou)) this.cible = { point: ou.isVector3 ? ou : V().fromArray(ou), tete };
    else if (ou instanceof Personnage) this.cible = { qui: ou, tete };
    else if (ou.isObject3D) this.cible = { objet: ou, milieu: ou.worldToLocal(new THREE.Box3().setFromObject(ou).getCenter(V())), tete };
    else throw new Error('regarder : donner un point [x, y, z], un objet posé, ou un personnage');
  }

  /** Le point du monde que l'on regarde en ce moment ; null : rien de précis. */
  vise() {
    const { point, qui, objet, milieu } = this.cible ?? {};
    if (point) return point.clone();
    if (objet) return objet.localToWorld(milieu.clone());
    if (!qui) return null;
    const [g, d] = ['eye_l', 'eye_r'].map((n) => V().setFromMatrixPosition(qui.os.get(n).matrixWorld));
    return g.lerp(d, 0.5);
  }

  /** Orientation d'un os de la base au repos (bras écartés). */
  repos(nom) {
    return this.base.get(nom).q.clone();
  }

  /**
   * Garde une main (l, r) sur un objet, un point ou un corps. La cible vient de prises.js : barre, bord, plat, toucher, membre, porter…
   * lr : les deux ; la cible est celle de la gauche, la droite fait la même chose en miroir.
   * Ex. saisir('r', barre({ objet: volant, p: [0.18, 0, 0], axe: [0, 1, 0], rayon: 0.014 })) ; saisir('lr', entre({ objet: carton, largeur: 0.4 })).
   */
  saisir(cote, cible) {
    if (cote === 'lr') [this.prises.l, this.prises.r] = [cible, enMiroir(cible)];
    else this.prises[cote] = cible;
  }

  /** Donne une forme à une main sans toucher au bras : 'poing', 'ouverte', 'pointe'…, ou { barre: rayon }. null : celle du geste. */
  former(cote, forme) {
    this.mains[cote] = forme;
  }

  /** Pose un pied (l, r) sur un objet ou un point. */
  appuyer(cote, cible) {
    this.prises[`pied_${cote}`] = cible;
  }

  /** Libère une main, un pied, ou tout. */
  lacher(quoi = null) {
    if (quoi) delete this.prises[quoi];
    else this.prises = {};
  }

  appliquerContacts() {
    const poses = [];
    for (const g of this.enCours || []) {
      const vise = POSES[g.nom]?.vise;
      const force = g.action.getEffectiveWeight();
      if (vise && force > 0.01) for (const [c, v] of Object.entries(vise)) poses.push([c, v, force]);
    }
    if (!this.parts) this.enCours = (this.enCours || []).filter((g) => g === this.geste || g.action.getEffectiveWeight() > 0.01);
    const prises = Object.entries(this.prises).map(([c, v]) => [c, v, v.force ?? 1]);
    if (poses.length || prises.length) {
      this.sq.racine.updateWorldMatrix(true, true);
      for (const [c, v] of prises) if (c.startsWith('pied_')) poserPied(this, c.slice(-1), v);
      // Une main qui tient l'autre bras se pose en second, quand il est à sa place.
      const mains = [...poses.filter(([c]) => !this.prises[c] || this.prises[c].force < 1), ...prises.filter(([c]) => !c.startsWith('pied_'))];
      mains.sort((a, b) => surAutreBras(...a) - surAutreBras(...b));
      mains.forEach(([c, v, force], i) =>
        poserMain(
          this,
          c,
          v,
          force,
          mains.some(([d], j) => j < i && d !== c),
        ),
      );
    }
    for (const c of ['l', 'r']) if (this.mains[c]) appliquerMain(this, c, this.mains[c]);
  }

  /**
   * Met un objet dans une main (l, r) : il la suit, et les doigts se referment dessus. À préférer à saisir() pour ce que l'on porte sur soi.
   * p, axe : le point tenu et la direction du manche, dans les axes de l'objet ; paume : vers où elle regarde, dans les mêmes axes.
   */
  tenir(cote, objet, { main = { barre: 0.016 }, ...ou } = {}) {
    mettreEnMain(this, cote, objet, { main, ...ou });
    this.former(cote, main);
    return objet;
  }

  /** Attache un accessoire à un os, sans le tenir : un carquois à 'spine_03', un anneau à 'lowerarm_l'. Sa place se règle ensuite, dans les axes de cet os. */
  accrocher(objet, os) {
    this.os.get(os).add(objet);
    return objet;
  }

  /** Attache pour de bon un objet à la tête : une partie du corps que la peau ne dessine pas. pos : dans les axes du corps au repos ; lacet : angle autour de la verticale. */
  greffer(objet, pos, lacet = 0) {
    const { p: o, q } = this.sq.pose.get('Head');
    const inverse = q.clone().invert();
    objet.position
      .set(...pos)
      .sub(o)
      .applyQuaternion(inverse);
    objet.quaternion.copy(inverse).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), lacet));
    objet.traverse((m) => m.geometry && (m.geometry.userData.partage = true));
    this.os.get('Head').add(objet);
    this.greffes.push(objet);
    return objet;
  }

  /** Pose un chapeau, un turban, une couronne : l'objet suit la tête, son origine au milieu du crâne à hauteur du front. ajuste : demi-largeur et demi-profondeur prévues par l'objet. */
  coiffer(objet, { ajuste = [0.082, 0.102], hauteur = 0.045 } = {}) {
    const p = this.neutre;
    const y0 = this.sq.joints.eye_l.y + hauteur * this.sq.echelle;
    let [lx, a, b] = [0, Infinity, -Infinity];
    for (let i = 0; i < p.length; i += 3)
      if (Math.abs(p[i + 1] - y0) < 0.012 && Math.abs(p[i]) < 0.14) {
        lx = Math.max(lx, Math.abs(p[i]));
        a = Math.min(a, p[i + 2]);
        b = Math.max(b, p[i + 2]);
      }
    const { p: o, q } = this.sq.pose.get('Head');
    const inverse = q.clone().invert();
    objet.position
      .set(0, y0, (a + b) / 2)
      .sub(o)
      .applyQuaternion(inverse);
    objet.quaternion.copy(inverse);
    objet.scale.set(lx / ajuste[0], (lx / ajuste[0] + (b - a) / 2 / ajuste[1]) / 2, (b - a) / 2 / ajuste[1]);
    this.os.get('Head').add(objet);
    return objet;
  }

  /** Met les os dans le geste du moment, sans souffle, regard ni contacts : dès l'entrée en scène, les repères du corps sont à leur place. */
  articuler(dt = 0) {
    // Le mélangeur ne réécrit que ce qui change : on lui rend les os tels qu'il les avait laissés.
    this.avant ??= ['root', 'spine_03', 'neck_01', 'Head', ...[...this.os.keys()].filter((n) => /^(clavicle|upperarm|lowerarm|hand|thumb|index|middle|ring|pinky)_/.test(n))].map(
      (n) => ({
        b: this.os.get(n),
        p: V(),
        q: new THREE.Quaternion(),
        pret: false,
      }),
    );
    for (const a of this.avant)
      if (a.pret) {
        a.b.position.copy(a.p);
        a.b.quaternion.copy(a.q);
      }
    this.melangeur.update(dt);
    for (const a of this.avant) {
      a.p.copy(a.b.position);
      a.q.copy(a.b.quaternion);
      a.pret = true;
    }
    const g = this.geste;
    if (g) {
      this.solActuel = this.solActuel === undefined ? g.sol : this.solActuel + (g.sol - this.solActuel) * Math.min(1, dt * 8);
      this.sq.racine.position.y += this.solActuel;
    }
  }

  /** Sa pose et ses prises, sans que le temps passe. */
  prendrePlace() {
    this.articuler();
    this.appliquerContacts();
  }

  /** Ses mains gardent ce qu'elles tiennent, mais chercheront de nouveau comment. */
  oublierPrises() {
    this.etats = new WeakMap();
  }

  maj(t, dt = 1 / 60) {
    this.articuler(dt);
    const s = this.graine;
    if (this.vivant) {
      // Respiration.
      const souffle = Math.sin((t * Math.PI * 2) / 3.8 + s) * 0.011 * this.vivant;
      this.os.get('spine_03').rotateX(-souffle);
      this.os.get('neck_01').rotateX(souffle * 0.8);
      for (const c of ['l', 'r']) this.os.get(`clavicle_${c}`).rotateZ((c === 'l' ? 1 : -1) * souffle * 0.8);
    }
    this.majRegard(t, dt);
    this.appliquerContacts();
    // Clignement : intervalles irréguliers, deux fois de suite de temps en temps.
    let ferme = 0;
    if (this.vivant) {
      const k = Math.floor((t + s) / 3.1);
      const depart = 0.3 + hasard(k + s) * 2.2;
      const x = (t + s) % 3.1;
      for (const d of hasard(k * 3 + s) > 0.8 ? [depart, depart + 0.32] : [depart]) {
        const e = x - d;
        if (e > 0 && e < 0.17) ferme = Math.max(ferme, e < 0.06 ? e / 0.06 : 1 - (e - 0.06) / 0.11);
      }
    }
    this.visage?.maj(dt, ferme ? { 'paupiereG.fermee': ferme, 'paupiereD.fermee': ferme } : {});
  }

  majRegard(t, dt) {
    const tete = this.os.get('Head');
    let lacet = 0;
    let tangage = 0;
    let part = 0;
    if (this.cible) {
      this.objet.updateWorldMatrix(true, false);
      this.sq.racine.updateWorldMatrix(false, true);
      const v = tete.worldToLocal(this.vise());
      const oeil = this.sq.joints.eye_l.y - this.sq.joints.Head.y;
      v.y -= oeil;
      lacet = Math.atan2(v.x, v.z);
      tangage = -Math.atan2(v.y, Math.hypot(v.x, v.z));
      part = this.cible.tete;
      if (Math.abs(lacet) > 1.9) lacet = part = 0;
    }
    const f = dt > 0 ? 1 - Math.exp(-dt * 6) : 1;
    this.vue ??= { x: 0, y: 0, tx: 0, ty: 0 };
    const borne = THREE.MathUtils.clamp;
    this.vue.ty += (borne(lacet * part, -0.9, 0.9) - this.vue.ty) * f;
    this.vue.tx += (borne(tangage * part, -0.5, 0.5) - this.vue.tx) * f;
    if (Math.abs(this.vue.ty) + Math.abs(this.vue.tx) > 1e-4) {
      this.os
        .get('neck_01')
        .rotateY(this.vue.ty * 0.4)
        .rotateX(this.vue.tx * 0.35);
      tete.rotateY(this.vue.ty * 0.6).rotateX(this.vue.tx * 0.65);
    }
    // L'œil se repose un peu ailleurs de temps en temps, en glissant : parfaitement fixe, un regard paraît mort.
    const x = (t + this.graine) / 2.6;
    const k = Math.floor(x);
    const glisse = THREE.MathUtils.smoothstep(x - k, 0, 0.06);
    const pas = (n) => THREE.MathUtils.lerp(hasard(k - 1 + n), hasard(k + n), glisse) - 0.5;
    const sx = pas(0) * 0.035 * this.vivant;
    const sy = pas(50) * 0.08 * this.vivant;
    this.vue.y = borne(lacet - this.vue.ty, -0.5, 0.5) + sy;
    this.vue.x = borne(tangage - this.vue.tx, -0.3, 0.3) + sx;
    for (const c of ['l', 'r']) this.os.get(`eye_${c}`).rotation.set(this.vue.x, this.vue.y, 0);
  }

  vider() {
    if (this.original) {
      // Détruire une forme efface aussi ses couleurs de la carte graphique : une doublure rend d'abord celles que les autres montrent encore.
      const seule = --this.original.doublures === 0;
      for (const g of this.copies) {
        if (!seule) {
          for (const nom of Object.keys(g.attributes)) if (!PROPRES.includes(nom)) g.deleteAttribute(nom);
          g.setIndex(null);
        }
        g.dispose();
      }
      this.original = this.copies = null;
    }
    for (const l of this.mailles.values())
      for (const m of l) {
        m.removeFromParent();
        if (!m.userData.commune) m.geometry.dispose();
        if (!m.userData.partage) m.material.dispose();
      }
    this.mailles.clear();
    for (const g of this.greffes) {
      g.removeFromParent();
      if (!g.userData.commune) g.traverse((o) => o.geometry?.dispose());
    }
    this.greffes = [];
    this.points = null;
    this.contacts = null;
  }

  detruire() {
    this.melangeur.stopAllAction();
    this.vider();
    this.objet.removeFromParent();
    this.sq.squelette.dispose();
  }
}

/** Crée un personnage à partir de son ADN. tenue : remplace celle de l'ADN ; geste : pose de départ ; style : 'peinture' ou 'cinema'. */
export async function creerPersonnage(adn, { tenue = adn.tenue, geste = 'debout', style = 'peinture' } = {}) {
  const paquet = await chargerPaquet();
  const p = new Personnage(paquet, adn, { style });
  await p.construire(tenue);
  p.jouer(geste, { fondu: 0 });
  p.maj(0, 0);
  return p;
}
