import * as THREE from 'three';
import { etager } from './alea.js';

/** Largeur, en pixels, sous laquelle une vue est calculée plus finement que l'écran : ses traits fins ne scintillent pas. */
const LARGEUR_FINE = 2200;

/** Taille du rendu en cours, partagée par les shaders dont les traits se mesurent en pixels. */
export const ecran = {
  uTaille: { value: new THREE.Vector2(800, 600) },
  uDpr: { value: 1 },
};

/**
 * Firefox recopie une image 3D un peu après qu'on le lui demande. Sur un téléphone, la suivante l'a parfois déjà remplacée :
 * une case montre alors l'image d'une autre. Une toile gardée en mémoire ordinaire reçoit la sienne sur-le-champ.
 * Les autres navigateurs copient dans l'ordre, et y perdraient en vitesse.
 */
const COPIE_TARDIVE = /Gecko\/\d/.test(globalThis.navigator?.userAgent ?? '');
/** De quoi peindre dans une toile qui reçoit une image du studio : toujours par ici, jamais par un simple getContext. */
const pinceau = (toile) => toile.getContext('2d', { willReadFrequently: COPIE_TARDIVE });

/**
 * Prévient quand un élément approche de l'écran, avec une marge d'avance. La racine est nommée exprès : dans un cadre
 * d'un autre site, comme la page ouverte dans Claude, le navigateur ignore sinon la marge.
 */
export function guetter(rappel, marge) {
  try {
    return new IntersectionObserver(rappel, { root: document, rootMargin: marge });
  } catch {
    // Navigateur ancien, qui n'accepte pas le document comme racine.
    return new IntersectionObserver(rappel, { rootMargin: marge });
  }
}

/**
 * Le studio : un seul contexte WebGL pour toute la page. Chaque vue est un simple canvas 2D
 * qui reçoit une copie de son image. On peut donc afficher des dizaines de cases et de
 * vignettes sans épuiser les contextes WebGL du navigateur.
 */
export class Studio {
  constructor({ dprMax = 2 } = {}) {
    this.rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.rendu.setPixelRatio(1);
    this.rendu.shadowMap.enabled = true;
    this.rendu.shadowMap.type = THREE.PCFShadowMap;
    this.rendu.setScissorTest(true);
    this.rendu.info.autoReset = false;
    this.largeur = 0;
    this.hauteur = 0;
    this.dprMax = dprMax;
    this.qualite = 1;
    this.allure = 1;
    /** Images par seconde qu'aucune vue ne dépasse. */
    this.plafond = 60;
    this.numero = 0;
    /** Image complète, fond compris, avant son fondu dans la vue. */
    this.brouillon = pinceau(document.createElement('canvas'));
    this.vues = new Set();
    this.environnements = new Map();
    this.temps = 0;
    this.pause = false;
    this.lent = 0;
    this.tour = 0;
    this.observateur =
      typeof IntersectionObserver === 'undefined'
        ? null
        : guetter((entrees) => {
            for (const e of entrees) {
              const vue = e.target.__vue;
              if (!vue) continue;
              vue.visible = e.isIntersecting;
              if (vue.visible) vue.sale = true;
            }
          }, '80px');
    this.mesureur =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver((entrees) => {
            for (const e of entrees) if (e.target.__vue) e.target.__vue.sale = true;
          });
    this.boucle = this.boucle.bind(this);
    this.precedent = 0;
    this.tourne = false;
    this.rendu.domElement.addEventListener('webglcontextrestored', () => {
      for (const vue of this.vues) vue.sale = true;
    });
  }

  /** Un téléphone en veille reprend parfois la carte graphique : les vues gardent alors leur image, et se redessinent au retour. */
  get perdu() {
    return this.rendu.getContext().isContextLost();
  }

  /** Pixels calculés par pixel de page, pour une vue de cette largeur. */
  finesse(largeur) {
    return Math.min(this.dprMax, Math.max(densite(), LARGEUR_FINE / largeur)) * this.qualite;
  }

  /** Les styles saccadés (pâte à modeler) avancent par paliers ; les autres suivent le temps réel. */
  instant(vue) {
    const cadence = vue.style?.cadence || 60;
    return cadence < 30 ? Math.floor(this.temps * cadence) / cadence : this.temps;
  }

  /** Éclairage d'ambiance précalculé à partir d'une petite scène (styles à matériaux réalistes). */
  environnement(cle, fabriquer) {
    if (!this.environnements.has(cle)) {
      const pmrem = new THREE.PMREMGenerator(this.rendu);
      this.rendu.setScissorTest(false);
      this.environnements.set(cle, pmrem.fromScene(fabriquer(), 0.03).texture);
      this.rendu.setScissorTest(true);
      pmrem.dispose();
    }
    return this.environnements.get(cle);
  }

  /**
   * Ajoute une vue. maj(t, dt) est appelée avant chaque image si la vue est animée.
   * cadence : images par seconde au plus, pour alléger une page qui montre plusieurs scènes.
   * @param {{toile: HTMLCanvasElement, scene?: THREE.Scene, camera?: THREE.Camera, style?: object,
   *          maj?: Function, animee?: boolean, cadence?: number, dprMax?: number}} options
   */
  ajouter(options) {
    // phase : les vues ne sont pas toutes redessinées au même instant, le travail se répartit.
    const vue = { animee: true, visible: !this.observateur, sale: true, tic: -1, maj: null, phase: etager(this.numero++), ...options };
    vue.ctx = pinceau(vue.toile);
    vue.toile.__vue = vue;
    this.vues.add(vue);
    this.observateur?.observe(vue.toile);
    this.mesureur?.observe(vue.toile);
    if (!this.tourne) {
      this.tourne = true;
      requestAnimationFrame(this.boucle);
    }
    return vue;
  }

  retirer(vue) {
    if (!vue) return;
    this.vues.delete(vue);
    this.observateur?.unobserve(vue.toile);
    this.mesureur?.unobserve(vue.toile);
    delete vue.toile.__vue;
    // Le rendu se refait à la mesure des vues qui restent : le copier coûte selon sa taille entière.
    this.largeur = this.hauteur = 0;
  }

  /** Dessine une vue tout de suite, même hors de l'écran : elle a déjà son image quand on y arrive. */
  montrer(vue) {
    if (this.perdu) return;
    const t = this.instant(vue);
    vue.maj?.(t, 0);
    vue.t = t;
    vue.neuve = true;
    this.dessiner(vue, t);
  }

  boucle(ms) {
    if (this.vues.size === 0) {
      this.tourne = false;
      return;
    }
    requestAnimationFrame(this.boucle);
    if (this.perdu) return;
    const s = ms / 1000;
    const dt = Math.min(0.1, Math.max(0, s - this.precedent));
    this.precedent = s;
    if (!this.pause) this.temps += dt;
    const debut = performance.now();
    let dessine = 0;
    // Chacune son tour : quand plusieurs scènes lourdes sont à l'écran, elles se partagent les images.
    const attente = [...this.vues];
    const depart = this.tour % attente.length;
    for (const vue of [...attente.slice(depart), ...attente.slice(0, depart)]) {
      if (!vue.visible || vue.suspendue || !vue.scene || !vue.camera) continue;
      if (dessine && performance.now() - debut > 14) break;
      const cadence = Math.min((vue.cadence || 60) * this.allure, this.plafond, vue.style?.cadence || 60);
      const tic = Math.floor(this.temps * cadence + vue.phase);
      const avance = vue.animee && !this.pause && tic !== vue.tic;
      if (!avance && !vue.sale) continue;
      vue.neuve = vue.sale;
      const t = this.instant(vue);
      const ecoule = avance ? Math.max(0, t - (vue.t ?? t)) : 0;
      vue.maj?.(t, ecoule);
      vue.t = t;
      vue.tic = tic;
      vue.sale = false;
      this.dessiner(vue, t, ecoule);
      dessine++;
      this.tour = attente.indexOf(vue) + 1;
    }
    // Appareil modeste : les vues rapides rejoignent d'abord les autres, la définition baisse d'un cran, toutes ralentissent de moitié, puis la définition baisse encore.
    if (dessine && !this.pause) {
      const cout = Math.max(dt * 1000, performance.now() - debut);
      this.lent = cout > 45 ? this.lent + 1 : Math.max(0, this.lent - 0.5);
      const plancher = 0.5 * Math.min(1, densite() / this.dprMax);
      if (this.lent > 30) {
        this.lent = 0;
        if (this.plafond === 60) this.plafond = 30;
        else if (this.qualite < 1 && this.allure === 1) this.allure = 0.5;
        else if (this.qualite > plancher) {
          this.qualite = Math.max(plancher, this.qualite * 0.8);
          for (const vue of this.vues) vue.sale = true;
        }
      }
    }
  }

  /** Rend une vue dans son canvas. ecoule : secondes depuis son image précédente. */
  dessiner(vue, t = this.temps, ecoule = 0) {
    const { toile } = vue;
    const cw = toile.clientWidth;
    const ch = toile.clientHeight;
    if (!cw || !ch) return;
    const finesse = Math.min(this.finesse(cw), vue.dprMax ?? Infinity);
    const w = Math.max(2, Math.round(cw * finesse));
    const h = Math.max(2, Math.round(ch * finesse));
    let nette = vue.neuve;
    if (toile.width !== w || toile.height !== h) {
      toile.width = w;
      toile.height = h;
      nette = true;
    }
    this.rendre(vue.scene, vue.camera, vue.style, w, h, finesse, t, vue.neuve);
    if (this.perdu) return;
    vue.neuve = false;
    const fond = vue.scene.userData.fond || vue.style?.fond;
    // Chaque image se fond dans la précédente en quelques centièmes de seconde : un détail plus fin qu'un pixel
    // ne clignote plus quand la caméra glisse. Une vue qui vient de changer s'affiche d'un coup.
    const { remanence } = vue.style || {};
    const part = nette || !remanence || !ecoule || !(fond || vue.scene.background) ? 1 : 1 - Math.exp(-ecoule / remanence);
    const g = part < 1 ? this.brouillon : vue.ctx;
    if (part < 1 && (g.canvas.width < w || g.canvas.height < h)) {
      g.canvas.width = Math.max(w, g.canvas.width);
      g.canvas.height = Math.max(h, g.canvas.height);
    }
    if (!vue.scene.background) peindreFond(g, w, h, fond);
    g.drawImage(this.rendu.domElement, 0, this.hauteur - h, w, h, 0, 0, w, h);
    if (part < 1) {
      vue.ctx.globalAlpha = part;
      vue.ctx.drawImage(g.canvas, 0, 0, w, h, 0, 0, w, h);
      vue.ctx.globalAlpha = 1;
    }
  }

  /** neuve : l'objet a changé sans que le temps avance, il faut donc recalculer ses ombres. */
  rendre(scene, camera, style, w, h, dpr = 1, t = this.temps, neuve = true) {
    if (w > this.largeur || h > this.hauteur) {
      this.largeur = Math.max(w, this.largeur);
      this.hauteur = Math.max(h, this.hauteur);
      this.rendu.setSize(this.largeur, this.hauteur, false);
    }
    this.rendu.setViewport(0, 0, w, h);
    this.rendu.setScissor(0, 0, w, h);
    ecran.uTaille.value.set(w, h);
    ecran.uDpr.value = dpr;
    style?.avantImage?.(t, scene);
    // Plusieurs plans d'une même scène partagent la carte d'ombres de l'instant.
    const ombres = neuve || scene.userData.ombres !== t;
    scene.userData.ombres = t;
    this.rendu.shadowMap.autoUpdate = false;
    this.rendu.shadowMap.needsUpdate = ombres;
    // Une caméra décentrée garde le format de l'image prévue : la vue en montre plus, d'un côté.
    if (camera.isPerspectiveCamera && !camera.view?.enabled && Math.abs(camera.aspect - w / h) > 0.01) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    this.rendu.toneMapping = style?.tonalite ?? THREE.NoToneMapping;
    this.rendu.toneMappingExposure = style?.exposition ?? 1;
    this.rendu.info.reset();
    this.rendu.render(scene, camera);
  }

  /** Image fixe : vignettes de la bibliothèque et captures de contrôle. */
  photographier({ scene, camera, style, w, h, dpr = 1, t = 0 }) {
    this.rendre(scene, camera, style, w, h, dpr, t);
    const toile = document.createElement('canvas');
    toile.width = w;
    toile.height = h;
    const ctx = pinceau(toile);
    if (!scene.background) peindreFond(ctx, w, h, scene.userData.fond || style?.fond);
    ctx.drawImage(this.rendu.domElement, 0, this.hauteur - h, w, h, 0, 0, w, h);
    return toile;
  }
}

/** Fond : une couleur, [centre, bords] pour un cyclorama, { haut, bas } pour un ciel. */
export function peindreFond(ctx, w, h, fond) {
  if (!fond) {
    ctx.clearRect(0, 0, w, h);
    return;
  }
  if (Array.isArray(fond)) {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.55, 0, w * 0.5, h * 0.55, Math.hypot(w, h) * 0.58);
    g.addColorStop(0, fond[0]);
    g.addColorStop(1, fond[1]);
    ctx.fillStyle = g;
  } else if (fond.haut) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, fond.haut);
    g.addColorStop(0.8, fond.bas);
    ctx.fillStyle = g;
  } else ctx.fillStyle = fond;
  ctx.fillRect(0, 0, w, h);
}

const densite = () => globalThis.devicePixelRatio || 1;

let commun = null;
/** Studio partagé par toute la page. Lève une erreur si l'appareil refuse la 3D. */
export function studio() {
  try {
    return (commun ??= new Studio());
  } catch (e) {
    throw new Error('cet appareil n’affiche pas la 3D', { cause: e });
  }
}

/** Le studio, ou rien si l'appareil refuse la 3D : l'histoire doit rester lisible. */
export function studioOuRien() {
  try {
    return studio();
  } catch (e) {
    console.warn(e);
    return null;
  }
}
