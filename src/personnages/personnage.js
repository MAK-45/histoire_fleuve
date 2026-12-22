import * as THREE from 'three';
import { borne, V } from '../moteur/geo.js';
import { creerAlea } from '../moteur/alea.js';
import { coiffer, dessinOeil, mesurer, BOUCHES } from './gabarit.js';
import { attaches, creerSquelette, OS } from './squelette.js';
import { EXPRESSIONS, OUVERTURES, POSES } from './poses.js';
import { rentrerSousCoiffe } from './patrons.js';
import { habiller } from './vetements.js';
import { decrire } from './adn.js';

const RAD = Math.PI / 180;
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

/**
 * Une personne, construite dans un style à partir de son ADN.
 *
 *   const p = new Personnage(adn, STYLES.encre);
 *   scene.add(p.objet);
 *   p.poser('assis', { siege: 0.46 });
 *   p.exprimer('sourire');
 *   p.animer(t, dt);           // à chaque image : respiration, clignement, pose animée
 *   p.saisir('G', pointMonde); // après animer() : la main gauche tient un objet
 *
 * Le modèle d'un style (src/personnages/modeles/<style>.js) fournit corps, tete, oeil, regard,
 * bouche, sourcil et main. Les yeux et les bouches sont des pièces de remplacement, comme en
 * animation image par image : changer d'expression ne recalcule aucune géométrie.
 */
export class Personnage {
  constructor(adn, style) {
    this.adn = adn;
    this.style = style;
    const modele = style.personnage;
    if (!modele) throw new Error(`Le style ${style.id} n’a pas encore de personnages.`);
    this.m = mesurer(adn, modele.silhouette);
    this.objet = new THREE.Group();
    this.objet.name = `personnage-${adn.graine}`;
    this.racine = new THREE.Group();
    this.objet.add(this.racine);
    const { os, repos, liste } = creerSquelette(this.m);
    this.os = os;
    this.repos = repos;
    this.racine.add(os.bassin);
    this.racine.updateMatrixWorld(true);
    this.alea = creerAlea(`${adn.graine}/vie`);
    this.gaucherie = this.alea(); // petite différence d'attitude entre deux personnes

    const att = attaches(this.m);
    const c = (this.c = { adn, m: this.m, T: this.m.tete, h: this.m.hT, att, v: habiller(adn, this.m, att), repos });
    c.coiffure = rentrerSousCoiffe(c, coiffer(adn, this.m, modele.coiffure));

    const k = style.kit(this.racine, `perso/${adn.graine}`);
    modele.corps(k, c);
    k.fin(new THREE.Skeleton(liste));

    this.teteGroupe = this.#atelier('tete', V(0, this.m.teteY, this.m.teteZ), 'tete', (q) => modele.tete(q, c));
    this.#visage(modele, c);
    this.#mains(modele, c);

    this.etat = { pose: 'debout', options: {}, expression: 'neutre', regard: [0, 0], angles: {}, hauteur: this.m.yHanche };
    this.prochain = this.alea.entre(0.5, 3.5);
    this.objet.userData.personnage = this;
    this.objet.userData.description = decrire(adn);
    this.poser('debout');
    this.exprimer('neutre');
    this.animer(0, 0);
  }

  /** Groupe rigide accroché à un os, construit dans un repère dont l'origine est donnée. */
  #atelier(nomOs, origine, graine, fn, parent = this.os[nomOs], repos = this.repos[nomOs]) {
    const g = new THREE.Group();
    g.position.copy(origine).sub(repos);
    parent.add(g);
    const k = this.style.kit(g, `perso/${this.adn.graine}/${graine}`);
    fn(k);
    k.fin();
    return g;
  }

  #visage(modele, c) {
    const { face } = this.m;
    const h = c.h;
    const dansTete = (origine, graine, fn) => this.#atelier('tete', origine, graine, fn, this.teteGroupe, V());
    this.yeux = {};
    this.regards = [];
    for (const etat of Object.keys(OUVERTURES)) {
      this.yeux[etat] = new THREE.Group();
      this.teteGroupe.add(this.yeux[etat]);
      for (const cote of [1, -1]) {
        const x = cote * face.oeilX * h;
        const y = face.oeilY * h;
        const o = { cote, etat, ouverture: OUVERTURES[etat], x, y, r: face.oeilR * h, dessin: dessinOeil(this.m, Math.max(0, OUVERTURES[etat])) };
        const oeil = dansTete(V(), `oeil/${etat}`, (k) => modele.oeil(k, c, o));
        this.yeux[etat].add(oeil);
        if (o.ouverture > 0 && modele.regard) {
          const pivot = modele.pivotRegard ? modele.pivotRegard(c, o) : V();
          const g = dansTete(pivot, `regard/${etat}`, (k) => modele.regard(k, c, o, pivot));
          g.userData.pivot = pivot.clone();
          this.yeux[etat].add(g);
          this.regards.push(g);
        }
      }
    }
    this.sourcils = [1, -1].map((cote) => {
      const p = c.T.sur(cote * face.oeilX * 1.06 * h, face.sourcilY * h, 0);
      const g = dansTete(p, 'sourcil', (k) => modele.sourcil(k, c, { cote, origine: p }));
      g.userData = { ...g.userData, cote, repos: p.clone() };
      return g;
    });
    this.bouches = {};
    for (const [nom, dessin] of Object.entries(BOUCHES)) {
      const l = face.boucheL * h;
      const place = ([x, y]) => [x * l, (face.boucheY + y * face.boucheL * 0.92) * h];
      const o = { nom, ...dessin, ligne: dessin.ligne?.map(place), contour: dessin.contour?.map(place), l, y: face.boucheY * h };
      this.bouches[nom] = dansTete(V(), `bouche/${nom}`, (k) => modele.bouche(k, c, o));
    }
  }

  #mains(modele, c) {
    this.mains = {};
    for (const [lettre, cote] of [['G', 1], ['D', -1]]) {
      const origine = this.repos[`main${lettre}`];
      this.mains[lettre] = {
        ouverte: this.#atelier(`main${lettre}`, origine, `main${lettre}`, (k) => modele.main(k, c, { cote, forme: 'ouverte' })),
        fermee: this.#atelier(`main${lettre}`, origine, `main${lettre}`, (k) => modele.main(k, c, { cote, forme: 'fermee' })),
      };
    }
  }

  /**
   * Choisit une pose. options.siege : hauteur d'assise en mètres ; options.duree : transition en secondes.
   */
  poser(nom, options = {}) {
    if (!POSES[nom]) throw new Error(`Pose inconnue : ${nom}. Existantes : ${Object.keys(POSES).join(', ')}.`);
    this.etat.pose = nom;
    this.etat.options = { duree: 0, ...options };
    this.etat.depuis = 0;
    this.etat.avant = this.etat.options.duree ? structuredClone(this.etat.angles) : null;
    return this;
  }

  exprimer(nom) {
    const e = EXPRESSIONS[nom];
    if (!e) throw new Error(`Expression inconnue : ${nom}. Existantes : ${Object.keys(EXPRESSIONS).join(', ')}.`);
    this.etat.expression = nom;
    for (const [n, g] of Object.entries(this.bouches)) g.visible = n === e.bouche;
    this.#ouvrir(e.oeil);
    const [monte, penche] = e.sourcil;
    for (const g of this.sourcils) {
      g.position.copy(g.userData.repos);
      g.position.y += monte * this.m.hT;
      g.rotation.z = penche * g.userData.cote;
    }
    return this;
  }

  #ouvrir(etat) {
    for (const [n, g] of Object.entries(this.yeux)) g.visible = n === etat;
  }

  /** Direction du regard, de -1 à 1 (x vers sa gauche, y vers le haut). */
  regarder(x, y = 0) {
    this.etat.regard = [borne(x, -1, 1), borne(y, -1, 1)];
    const r = this.m.face.oeilR * this.m.hT;
    for (const g of this.regards) {
      g.position.copy(g.userData.pivot);
      if (this.style.personnage.pivotRegard) g.rotation.set(-y * 0.32, x * 0.42, 0);
      else g.position.add(V(x * r * 0.3, y * r * 0.18, -Math.abs(x) * r * 0.04));
    }
    return this;
  }

  /** À appeler à chaque image. t : temps en secondes. */
  animer(t, dt = 0) {
    const { etat, m, os } = this;
    const p = POSES[etat.pose](t + this.gaucherie * 7, this.gaucherie);
    etat.depuis += dt;
    const k = etat.avant ? borne(etat.depuis / etat.options.duree) : 1;
    const doux = k * k * (3 - 2 * k);
    const H = p.hanches || {};
    const siege = etat.options.siege ?? H.siege;
    const y = siege != null ? siege + m.r.cuisse * 0.92 : m.yHanche * (H.y ?? 1);
    if (siege != null) this.#piedsAuSol(p, y - (etat.options.sol || 0));
    for (const nom of OS) {
      const a = p[nom] || [0, 0, 0];
      const b = etat.avant?.[nom] || a;
      const x = etat.avant ? a.map((v, i) => b[i] + (v - b[i]) * doux) : a;
      etat.angles[nom] = x;
      os[nom].quaternion.setFromEuler(_e.set(x[0] * RAD, x[1] * RAD, x[2] * RAD));
    }
    os.bassin.position.y = y;
    // Assis, le tissu d'une jupe s'écrase sous les cuisses au lieu de pendre.
    for (const c of ['G', 'D']) os[`jupe${c}`].scale.z = siege != null ? 1 - 0.42 * doux : 1;
    this.racine.rotation.x = H.couche ? -Math.PI / 2 : 0;
    this.racine.position.set(0, H.couche ? m.C * 0.085 + (etat.options.matelas || 0) : 0, H.couche ? m.yHanche : 0);
    const main = etat.options.mains || p.mains || 'ouverte';
    for (const c of ['G', 'D']) for (const f of ['ouverte', 'fermee']) this.mains[c][f].visible = f === main;
    this.phase = p.pagaie?.phase;
    // Clignement : une paupière fermée pendant un dixième de seconde.
    const base = EXPRESSIONS[etat.expression].oeil;
    if (dt > 0) {
      this.prochain -= dt;
      if (this.prochain < -0.12) this.prochain = this.alea.entre(1.4, 5.2);
    }
    this.#ouvrir(this.prochain < 0 && base !== 'plisse' ? 'ferme' : base);
    this.racine.updateMatrixWorld(true);
    return this;
  }

  /** Plie les genoux pour que les pieds reposent au sol ; trop haut, les jambes pendent. hauteur : hanches au-dessus du sol. */
  #piedsAuSol(p, hauteur) {
    const { m } = this;
    for (const c of ['G', 'D']) {
      const A = (((p.bassin?.[0] || 0) + (p[`cuisse${c}`]?.[0] || 0)) * Math.PI) / 180;
      const genou = hauteur - Math.cos(A) * (m.yHanche - m.yGenou);
      const tibia = (Math.acos(borne((genou - m.yCheville) / (m.yGenou - m.yCheville), 0.12, 1)) * 180) / Math.PI;
      p[`genou${c}`] = [-tibia - (A * 180) / Math.PI, 0, 0];
      p[`pied${c}`] = [Math.min(tibia * 0.85, 34), p[`pied${c}`]?.[1] || 0, 0];
    }
  }

  /**
   * Amène une main sur un point du monde (cinématique inverse à deux os). À appeler après animer().
   * axe : direction du manche tenu, pour orienter le poing. coude : direction où pointe le coude.
   */
  saisir(cote, cible, { axe = null, coude = V(0, -1, -0.25) } = {}) {
    const bras = this.os[`bras${cote}`];
    const avant = this.os[`coude${cote}`];
    const main = this.os[`main${cote}`];
    bras.parent.updateWorldMatrix(true, false);
    const S = bras.getWorldPosition(V());
    const ech = bras.getWorldScale(V()).x;
    const l1 = avant.position.length() * ech;
    const l2 = main.position.length() * ech;
    const d = cible.clone().sub(S);
    const L = borne(d.length(), Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.004);
    d.normalize();
    const pole = coude.clone().addScaledVector(d, -coude.dot(d)).normalize();
    const cosA = borne((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1);
    const E = S.clone().addScaledVector(d, l1 * cosA).addScaledVector(pole, l1 * Math.sqrt(1 - cosA * cosA));
    const W = S.clone().addScaledVector(d, L);
    const u1 = E.clone().sub(S).normalize();
    const v1 = W.clone().sub(E).normalize();
    const pli = V().crossVectors(v1, u1).normalize();
    tourner(bras, avant.position, u1, pli);
    tourner(avant, main.position, v1, pli);
    if (axe) {
      const y = v1.clone().negate();
      const z = axe.clone().addScaledVector(y, -axe.dot(y)).normalize();
      const x = V().crossVectors(y, z);
      const m4 = new THREE.Matrix4().makeBasis(x, y, z);
      main.quaternion.copy(avant.getWorldQuaternion(_q).invert()).multiply(new THREE.Quaternion().setFromRotationMatrix(m4));
    }
    main.updateMatrixWorld(true);
    return this;
  }

  /** Zone à cadrer pour un plan : 'tete', 'buste' ou 'pied'. */
  cadre(plan = 'pied') {
    const h = this.m.hT;
    const t = this.teteGroupe.localToWorld(V(0, h * 0.52, 0));
    if (plan === 'tete') return { centre: t, large: h * 0.66, haut: h * 1.5 };
    const bassin = this.os.bassin.getWorldPosition(V());
    if (plan === 'buste') return { centre: t.clone().lerp(bassin, 0.3), large: this.m.C * 0.3, haut: t.distanceTo(bassin) + h * 0.9 };
    return { centre: t.clone().lerp(bassin, 0.5).setY((t.y + h * 0.6) / 2), large: this.m.C * 0.3, haut: t.y + h * 0.7 };
  }

  liberer() {
    this.objet.traverse((o) => {
      o.geometry?.dispose();
      o.skeleton?.dispose();
    });
    this.objet.removeFromParent();
  }
}

/** Oriente un os pour que son segment (repos) suive la direction voulue, charnière du coude alignée sur « pli ». */
function tourner(os, repos, direction, pli) {
  const base = (u, x) => {
    const h = x.clone().addScaledVector(u, -x.dot(u)).normalize();
    return new THREE.Matrix4().makeBasis(h, u, V().crossVectors(h, u));
  };
  const A = base(repos.clone().normalize(), V(1, 0, 0));
  const B = base(direction, pli);
  const monde = new THREE.Quaternion().setFromRotationMatrix(B.multiply(A.transpose()));
  os.quaternion.copy(os.parent.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(monde);
  os.updateMatrixWorld(true);
}
