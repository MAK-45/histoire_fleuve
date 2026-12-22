/** Une image du rouleau : d'abord son affiche, fixe et légère, puis son plateau animé quand vient son tour. */
import { h } from '../dom.js';
import { ouvrirVers, tourner } from '../../histoire/telephone/tournage.js';

export class Vignette {
  /** affiche : fn() → promesse de l'adresse de son image fixe, ou de rien. L'affiche reste dessous : ranger le plateau ne laisse jamais de trou. */
  constructor({ st, style, scene, plan, prise, affiche = async () => null }) {
    Object.assign(this, { st, style, scene, plan, prise, affiche });
    this.toile = h('canvas');
    this.fixe = h('img.tel-affiche', { alt: '', decoding: 'async' });
    this.boite = h('div.tel-image', { role: 'img', 'aria-label': plan.alt }, this.fixe, this.toile);
    /** Où le défilement ou la souris penchent la caméra, de -1 à 1. */
    this.vise = { x: 0, y: 0 };
    this.plateau = null;
    this.vue = null;
    this.annoncee = false;
    /** Le lecteur l'a sous les yeux : son temps court. */
    this.vivante = false;
    this.debut = null;
    this.etat = 'fixe';
    /** Pourquoi elle ne s'animera pas : l'affiche et le texte suffisent alors. */
    this.panne = st ? null : 'cet appareil n’affiche pas la 3D';
  }

  /** On approche : l'affiche se demande une seule fois. */
  async annoncer() {
    if (this.annoncee) return;
    this.annoncee = true;
    const url = await this.affiche();
    if (url && this.annoncee) this.fixe.src = url;
  }

  /** On est loin : même son affiche ne pèse plus rien. */
  oublier() {
    if (!this.annoncee) return;
    this.annoncee = false;
    this.fixe.removeAttribute('src');
  }

  async allumer() {
    if (this.plateau) return;
    const p = await tourner(this.plan, this);
    this.plateau = p;
    this.vue = this.st.ajouter({
      toile: this.toile,
      scene: p.scene,
      camera: p.camera,
      style: this.style,
      cadence: this.plan.cadence ?? 30,
      maj: (t, dt) => {
        if (this.vivante) this.debut ??= t;
        ouvrirVers(p.camera, this.prise, this.toile.clientWidth, this.toile.clientHeight);
        const f = dt > 0 ? Math.min(1, dt * 6) : 1;
        p.coup.x += (this.vise.x - p.coup.x) * f;
        p.coup.y += (this.vise.y - p.coup.y) * f;
        // Le temps de l'image part de zéro quand on arrive sur elle : une porte s'ouvre sous les yeux du lecteur.
        p.maj(this.debut === null ? 0 : t - this.debut, this.debut === null ? 0 : dt);
      },
    });
    this.st.montrer(this.vue);
    this.boite.dataset.direct = '';
  }

  eteindre() {
    if (!this.plateau) return;
    this.st.retirer(this.vue);
    this.plateau.liberer();
    this.plateau = this.vue = this.debut = null;
    delete this.boite.dataset.direct;
    // Un canvas vide ne pèse plus rien ; au téléphone, chacun prend sinon plusieurs Mo.
    this.toile.width = this.toile.height = 0;
  }
}
