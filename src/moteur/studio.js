import * as THREE from 'three';

/** Taille du rendu en cours, partagée par les shaders dont les traits se mesurent en pixels. */
export const ecran = {
  uTaille: { value: new THREE.Vector2(800, 600) },
  uDpr: { value: 1 },
  uTemps: { value: 0 },
};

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
    this.vues = new Set();
    this.environnements = new Map();
    this.temps = 0;
    this.pause = false;
    this.lent = 0;
    this.tour = 0;
    this.observateur =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            (entrees) => {
              for (const e of entrees) {
                const vue = e.target.__vue;
                if (!vue) continue;
                vue.visible = e.isIntersecting;
                if (vue.visible) vue.sale = true;
              }
            },
            { rootMargin: '80px' },
          );
    this.mesureur =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver((entrees) => {
            for (const e of entrees) if (e.target.__vue) e.target.__vue.sale = true;
          });
    this.boucle = this.boucle.bind(this);
    this.precedent = 0;
    this.tourne = false;
  }

  get dpr() {
    return Math.min(globalThis.devicePixelRatio || 1, this.dprMax) * this.qualite;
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
   * @param {{toile: HTMLCanvasElement, scene?: THREE.Scene, camera?: THREE.Camera, style?: object,
   *          maj?: Function, animee?: boolean}} options
   */
  ajouter(options) {
    const vue = { animee: true, visible: !this.observateur, sale: true, tic: -1, maj: null, ...options };
    vue.ctx = vue.toile.getContext('2d');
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
  }

  /** Dessine une vue tout de suite, même hors de l'écran : elle a déjà son image quand on y arrive. */
  montrer(vue) {
    const cadence = vue.style?.cadence || 60;
    const t = cadence < 60 ? Math.floor(this.temps * cadence) / cadence : this.temps;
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
      // Cadence par style : la pâte à modeler avance par saccades de 12 images par seconde.
      const cadence = vue.style?.cadence || 60;
      const tic = Math.floor(this.temps * cadence);
      const avance = vue.animee && !this.pause && tic !== vue.tic;
      if (!avance && !vue.sale) continue;
      vue.neuve = vue.sale;
      const t = cadence < 60 ? tic / cadence : this.temps;
      vue.maj?.(t, avance ? Math.max(0, t - (vue.t ?? t)) : 0);
      vue.t = t;
      vue.tic = tic;
      vue.sale = false;
      this.dessiner(vue, t);
      dessine++;
      this.tour = attente.indexOf(vue) + 1;
    }
    // Téléphone ou GPU modeste : on baisse la définition plutôt que la fluidité.
    if (dessine && !this.pause) {
      const cout = Math.max(dt * 1000, performance.now() - debut);
      this.lent = cout > 45 ? this.lent + 1 : Math.max(0, this.lent - 0.5);
      if (this.lent > 30 && this.qualite > 0.5) {
        this.qualite = Math.max(0.5, this.qualite - 0.2);
        this.lent = 0;
        for (const vue of this.vues) vue.sale = true;
      }
    }
  }

  /** Rend une vue dans son canvas. */
  dessiner(vue, t = this.temps) {
    const { toile } = vue;
    const cw = toile.clientWidth;
    const ch = toile.clientHeight;
    if (!cw || !ch) return;
    const w = Math.max(2, Math.round(cw * this.dpr));
    const h = Math.max(2, Math.round(ch * this.dpr));
    if (toile.width !== w || toile.height !== h) {
      toile.width = w;
      toile.height = h;
    }
    this.rendre(vue.scene, vue.camera, vue.style, w, h, this.dpr, t, vue.neuve);
    vue.neuve = false;
    if (!vue.scene.background) peindreFond(vue.ctx, w, h, vue.scene.userData.fond || vue.style?.fond);
    vue.ctx.drawImage(this.rendu.domElement, 0, this.hauteur - h, w, h, 0, 0, w, h);
    vue.apres?.(vue.ctx, w, h, t);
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
    ecran.uTemps.value = t;
    style?.avantImage?.(t, scene);
    // Plusieurs plans d'une même scène partagent la carte d'ombres de l'instant.
    const ombres = neuve || scene.userData.ombres !== t;
    scene.userData.ombres = t;
    this.rendu.shadowMap.autoUpdate = false;
    this.rendu.shadowMap.needsUpdate = ombres;
    if (camera.isPerspectiveCamera && Math.abs(camera.aspect - w / h) > 0.01) {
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
    const ctx = toile.getContext('2d');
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

let commun = null;
/** Studio partagé par toute la page. */
export const studio = () => (commun ??= new Studio());
