/** Une image de la lecture verticale : d'abord son affiche, puis son plateau animé. */
import { h } from '../dom.js';
import { tourner } from '../../histoire/telephone/tournage.js';

/**
 * Une image : son affiche, fixe et légère, tout de suite ; son plateau animé quand vient son tour.
 * L'affiche reste dessous : ranger le plateau ne laisse jamais de trou.
 */
export class Vignette {
  constructor({ st, style, scene, plan, vue, affiche = null }) {
    Object.assign(this, { st, style, scene, plan, vue, affiche });
    this.toile = h('canvas');
    this.fixe = h('img.tel-affiche', { alt: '', decoding: 'async', style: { '--marge': String(vue.marge ?? 1) } });
    this.boite = h('div.tel-image', { role: 'img', 'aria-label': plan.alt }, this.fixe, this.toile);
    /** Où le défilement ou la souris penchent la caméra, de -1 à 1. */
    this.vise = { x: 0, y: 0 };
    this.plateau = null;
    this.prise = null;
    /** Ce que la proposition ajoute à chaque image : fn(plateau, secondes depuis l'arrivée). */
    this.surImage = null;
    /** Le lecteur l'a sous les yeux : son temps court. */
    this.vivante = false;
    this.debut = null;
    this.etat = 'fixe';
    /** Pourquoi elle ne s'animera pas : l'affiche et le texte suffisent alors. */
    this.panne = st ? null : 'cet appareil n’affiche pas la 3D';
  }

  /** Demande l'affiche au réseau, une seule fois. */
  annoncer() {
    if (this.affiche && !this.fixe.src) this.fixe.src = this.affiche;
  }

  async allumer() {
    if (this.plateau) return;
    const p = await tourner(this.plan, this);
    this.plateau = p;
    this.prise = this.st.ajouter({
      toile: this.toile,
      scene: p.scene,
      camera: p.camera,
      style: this.style,
      cadence: this.vue.cadence ?? this.plan.cadence ?? 30,
      maj: (t, dt) => {
        if (this.vivante) this.debut ??= t;
        p.camera.aspect = this.toile.clientWidth / Math.max(1, this.toile.clientHeight);
        const f = dt > 0 ? Math.min(1, dt * 6) : 1;
        p.coup.x += (this.vise.x - p.coup.x) * f;
        p.coup.y += (this.vise.y - p.coup.y) * f;
        // Le temps de l'image part de zéro quand on arrive sur elle : une porte s'ouvre sous les yeux du lecteur.
        const ici = this.debut === null ? 0 : t - this.debut;
        this.surImage?.(p, ici);
        p.maj(ici, this.debut === null ? 0 : dt);
      },
    });
    this.st.montrer(this.prise);
    this.boite.dataset.direct = '';
  }

  eteindre() {
    if (!this.plateau) return;
    this.st.retirer(this.prise);
    this.plateau.liberer();
    this.plateau = this.prise = this.debut = null;
    delete this.boite.dataset.direct;
    // Un canvas vide ne pèse plus rien ; au téléphone, chacun prend sinon plusieurs Mo.
    this.toile.width = this.toile.height = 0;
  }
}
