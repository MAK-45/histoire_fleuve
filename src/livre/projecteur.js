// Le projecteur anime les cases. Un seul moteur de rendu dessine tour à tour les
// canvas visibles ; ce qui sort de l'écran s'arrête, et la cadence comme la finesse
// s'adaptent à la machine.
//
//   projecteur.ajouter(canvas, { preparer(rang), vue(t, aspect), pose })

import { Studio } from "../moteur/studio.js";

const CADENCE = 1000 / 30;
const PIXELS_MAX = 2.4e6; // par case : au-delà, la finesse ne se voit plus

export class Projecteur {
  constructor() {
    this.postes = new Map();
    this.horloge = 0;
    this.enPause = false;
    this.immobile = false; // mouvement réduit : une image fixe par case
    this.exclusif = null; // canvas seul à l'écran (cinéma, fiche)
    this.finesse = Math.min(window.devicePixelRatio || 1, 1.75);
    this.parImage = 3;
    this.rythmes = [];
    this.avant = 0;
    try {
      this.studio = new Studio();
    } catch {
      this.studio = null; // WebGL 2 absent : la page garde textes et descriptions
      return;
    }
    this.studio.toile.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.perdu = true;
    });
    this.studio.toile.addEventListener("webglcontextrestored", () => {
      this.perdu = false;
      this.rafraichir();
    });
    // Proche : dessiné une fois d'avance. Visible : animé.
    this.proches = new IntersectionObserver((l) => l.forEach((e) => this.#approcher(e)), { rootMargin: "120% 0px" });
    this.visibles = new IntersectionObserver((l) => l.forEach((e) => this.#montrer(e)), { rootMargin: "4% 0px" });
    this.tailles = new ResizeObserver((l) => l.forEach((e) => this.#mesurer(e)));
    requestAnimationFrame(this.#tour);
  }

  ajouter(canvas, piece) {
    if (!this.studio) return;
    const poste = {
      canvas,
      piece,
      l: 0,
      h: 0,
      proche: false,
      visible: false,
      pret: false,
      sale: true,
      dessine: 0,
      depart: null,
    };
    this.postes.set(canvas, poste);
    this.proches.observe(canvas);
    this.visibles.observe(canvas);
    this.tailles.observe(canvas);
    poste.fin = this.#preparer(poste, piece);
    return poste;
  }

  /** Change ce que montre un canvas (cinéma, variante d'un asset). */
  async changer(canvas, piece) {
    const poste = this.postes.get(canvas);
    if (!poste) return;
    poste.suivante = piece;
    await this.#preparer(poste, piece);
  }

  async #preparer(poste, piece) {
    await piece.preparer(() => this.#rang(poste));
    if (!this.postes.has(poste.canvas) || (poste.suivante && poste.suivante !== piece)) return;
    // Laisse respirer la page entre deux montages de scène
    await new Promise((r) => setTimeout(r));
    try {
      await this.studio.prechauffer(piece.vue(piece.pose, 1.5));
    } catch (e) {
      console.warn("Préchauffage :", e);
    }
    if (poste.suivante && poste.suivante !== piece) return;
    poste.piece = piece;
    poste.depart = null;
    poste.pret = poste.sale = true;
  }

  retirer(canvas) {
    if (!this.postes.delete(canvas)) return;
    this.proches.unobserve(canvas);
    this.visibles.unobserve(canvas);
    this.tailles.unobserve(canvas);
    canvas.width = canvas.height = 0;
  }

  rafraichir() {
    for (const p of this.postes.values()) p.sale = true;
  }

  // Urgence d'une case : d'abord ce qui est à l'écran, puis le plus près
  #rang(poste) {
    if (poste.canvas === this.exclusif) return -1;
    const r = poste.canvas.getBoundingClientRect();
    if (!r.width) return 1e7;
    const milieu = r.top + r.height / 2 - innerHeight / 2;
    return poste.visible ? Math.abs(milieu) : 1e4 + Math.abs(milieu);
  }

  #approcher({ target, isIntersecting }) {
    const p = this.postes.get(target);
    if (!p) return;
    p.proche = isIntersecting;
    p.sale = true;
    // Loin de l'écran : on rend la mémoire de l'image
    if (!isIntersecting) target.width = target.height = 0;
  }

  #montrer({ target, isIntersecting }) {
    const p = this.postes.get(target);
    if (p) p.visible = isIntersecting;
  }

  #mesurer({ target, contentRect: { width, height } }) {
    const p = this.postes.get(target);
    if (!p) return;
    p.l = width;
    p.h = height;
    p.sale = true;
  }

  #dessiner(p, ms) {
    const { canvas, piece } = p;
    const f = Math.min(this.finesse, Math.sqrt(PIXELS_MAX / (p.l * p.h)));
    const l = Math.round(p.l * f);
    const h = Math.round(p.h * f);
    if (l < 2 || h < 2) return;
    if (canvas.width !== l || canvas.height !== h) {
      canvas.width = l;
      canvas.height = h;
    }
    p.depart ??= this.horloge;
    const t = this.immobile ? piece.pose : this.horloge - p.depart;
    const vue = piece.vue(t, l / h);
    if (this.immobile) {
      vue.fondu = 0;
      vue.fige = true;
    }
    // Le trait grossit avec l'image, comme sur une planche agrandie
    this.studio.rendre(vue, canvas, { px: f * Math.min(2.2, Math.max(0.85, p.h / 330)) });
    p.sale = false;
    p.dessine = ms;
    if (!p.montre) {
      p.montre = true;
      canvas.classList.add("prete");
    }
  }

  // Trop lent : moins de cases par image, puis moins de pixels. Fluide : l'inverse.
  #adapter(dt) {
    if (dt > 400) return;
    this.rythmes.push(dt);
    if (this.rythmes.length < 45) return;
    const tri = this.rythmes.sort((a, b) => a - b);
    const base = tri[4];
    const moyenne = tri.reduce((a, b) => a + b, 0) / tri.length;
    this.rythmes = [];
    if (moyenne > base * 1.7 && moyenne > 24) {
      if (this.parImage > 1) this.parImage--;
      else if (this.finesse > 0.8) this.finesse *= 0.88;
    } else if (moyenne < base * 1.15 && this.parImage < 6) this.parImage++;
  }

  #tour = (ms) => {
    requestAnimationFrame(this.#tour);
    const dt = ms - this.avant;
    this.avant = ms;
    if (this.perdu) return;
    const bouge = !this.enPause && !this.immobile;
    if (bouge) this.horloge += Math.min(dt, 100) / 1000;
    const liste = [];
    for (const p of this.postes.values()) {
      if (!p.pret || !p.l || (this.exclusif && p.canvas !== this.exclusif)) continue;
      const anime = bouge && (p.visible || p.canvas === this.exclusif) && ms - p.dessine >= CADENCE - 3;
      if (anime || (p.sale && (p.proche || p.canvas === this.exclusif))) liste.push(p);
    }
    if (!liste.length) return;
    this.#adapter(dt);
    liste.sort((a, b) => b.visible - a.visible || a.dessine - b.dessine);
    const debut = performance.now();
    for (const p of liste.slice(0, this.parImage)) {
      try {
        this.#dessiner(p, ms);
      } catch (e) {
        console.error("Case impossible à dessiner :", p.piece.nom, e);
        p.pret = false;
      }
      if (performance.now() - debut > 16) break;
    }
  };
}
