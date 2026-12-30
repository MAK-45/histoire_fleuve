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
    this.annoncee = null;
    /** Le lecteur l'a sous les yeux : son temps court. */
    this.vivante = false;
    this.debut = null;
    this.etat = 'fixe';
    /** Pourquoi elle ne s'animera pas : l'affiche et le texte suffisent alors. */
    this.panne = st ? null : 'cet appareil n’affiche pas la 3D';
  }

  get prete() {
    return this.fixe.naturalWidth > 0 || this.boite.hasAttribute('data-direct');
  }

  /** Le jeton évite de réinstaller une affiche oubliée après un changement de sens. */
  async annoncer() {
    if (this.annoncee) return;
    const demande = (this.annoncee = this.affiche());
    const url = await demande;
    if (!url || this.annoncee !== demande) return;
    this.fixe.src = url;
    // Un navigateur peut attendre que l'image entre dans la page pour la décoder.
    // L'annulation du chargement lors d'un saut interrompt aussi decode().
    await this.fixe.decode().catch(() => {});
  }

  oublier() {
    if (!this.annoncee) return;
    this.annoncee = null;
    this.fixe.removeAttribute('src');
    if (!this.plateau) this.vider();
  }

  vider() {
    delete this.boite.dataset.direct;
    this.toile.width = this.toile.height = 0;
  }

  activer(oui) {
    this.vivante = oui;
    if (this.vue) {
      this.vue.suspendue = !oui;
      if (oui) this.vue.sale = true;
    }
  }

  async allumer() {
    if (this.plateau) return;
    const p = await tourner(this.plan, this);
    if (!this.annoncee) {
      p.liberer();
      return;
    }
    this.plateau = p;
    this.vue = this.st.ajouter({
      toile: this.toile,
      scene: p.scene,
      camera: p.camera,
      style: this.style,
      cadence: this.plan.cadence ?? 30,
      dprMax: 1.4,
      suspendue: !this.vivante,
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
    if (this.boite.isConnected) this.st.montrer(this.vue);
    else {
      // Hors du document, clientWidth vaut zéro. Rendre une seule image
      // au format de la prise, sans démarrer le temps du jeu des acteurs.
      const w = 360;
      const h = Math.round(w / this.prise.format);
      const photo = this.st.photographier({ scene: p.scene, camera: p.camera, style: this.style, w, h });
      this.toile.width = w;
      this.toile.height = h;
      this.vue.ctx.drawImage(photo, 0, 0);
    }
    this.boite.dataset.direct = '';
  }

  eteindre() {
    if (!this.plateau) return;
    this.st.retirer(this.vue);
    this.plateau.liberer();
    this.plateau = this.vue = this.debut = null;
    // Sans affiche, garder le dernier dessin tant que la page reste proche.
    if (!this.annoncee || this.fixe.naturalWidth) this.vider();
  }
}
