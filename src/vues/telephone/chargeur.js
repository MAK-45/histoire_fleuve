/** Décoder plusieurs affiches coûte bien moins que monter autant de plateaux. */

const patienter = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Garde en direct l'image en cours et la suivante, une seule installation à la fois.
 * Celle qu'on a quittée est rendue aussitôt qu'elle n'est plus à l'écran.
 */
export class Chargeur {
  /** au(vignette, etat) : ce que devient une image, « fixe », « pose » (son décor se bâtit) ou « direct ». */
  constructor(vignettes, { au = () => {} } = {}) {
    this.vignettes = vignettes;
    this.au = au;
    this.voulues = [];
    this.occupe = false;
    this.fini = false;
    this.minuterie = null;
  }

  /** Une image de retour et trois d'avance, y compris au-delà d'une scène.
   * Invalider les travaux en attente sans détruire un décor pendant le geste. */
  anticiper(i, sens) {
    clearTimeout(this.minuterie);
    this.voulues = [];
    const proches = [i, i + sens, i + 2 * sens, i + 3 * sens, i - sens];
    for (const k of proches) this.vignettes[k]?.annoncer();
    this.vignettes.forEach((v, k) => {
      if (!proches.includes(k)) v.oublier();
    });
    // Sans affiche, démarrer la 3D dès que le doigt s'arrête. Si l'image
    // arrive avant, animer() prendra la main après le dernier coup de pinceau.
    this.minuterie = setTimeout(() => {
      if (!this.vignettes[i].prete) this.viser([i]);
    }, 90);
  }

  /** Après la peinture, ne préparer de plateau hors champ que si son affiche manque. */
  animer(i, sens) {
    clearTimeout(this.minuterie);
    const v = this.vignettes[i];
    const suite = this.vignettes[i + sens];
    const ordre = v.st?.pause && v.fixe.naturalWidth && !v.plateau ? [] : [i];
    if (suite && !suite.prete && !suite.panne) ordre.push(i + sens);
    this.viser(ordre);
  }

  /** ordre : rangs des images à garder en direct, de la plus pressée à la moins pressée. */
  viser(ordre) {
    clearTimeout(this.minuterie);
    this.voulues = ordre.map((i) => this.vignettes[i]).filter(Boolean);
    for (const v of this.vignettes)
      if (!this.voulues.includes(v)) {
        v.eteindre();
        this.dire(v, 'fixe');
      }
    this.voulues.forEach((v) => v.annoncer());
    this.travailler();
  }

  dire(v, etat) {
    // On a pu changer de lecture pendant qu'une image s'installait : elle n'a plus rien à annoncer.
    if (this.fini || v.etat === etat) return;
    v.etat = etat;
    this.au(v, etat);
  }

  async travailler() {
    if (this.occupe) return;
    this.occupe = true;
    for (let v; !this.fini && (v = this.voulues.find((x) => !x.plateau && !x.panne));) {
      this.dire(v, 'pose');
      try {
        await v.allumer();
      } catch (e) {
        // L'affiche reste : la lecture continue sans cette animation.
        console.error(e);
        v.panne = e;
      }
      if (this.fini || !this.voulues.includes(v)) v.eteindre();
      this.dire(v, v.plateau ? 'direct' : 'fixe');
      await patienter(0);
    }
    this.occupe = false;
  }

  liberer() {
    this.fini = true;
    clearTimeout(this.minuterie);
    for (const v of this.vignettes) {
      v.oublier?.();
      v.eteindre();
    }
  }
}
