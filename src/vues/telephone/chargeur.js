/** Chargement au fil du défilement : l'image en cours et la suivante sont en direct, celle qu'on a quittée est rendue. */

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
    this.geste = 0;
  }

  /** Le doigt fait défiler : on attend une accalmie pour bâtir un décor, le geste reste fluide. */
  bouger() {
    this.geste = performance.now();
  }

  /** ordre : rangs des images à garder en direct, de la plus pressée à la moins pressée. */
  viser(ordre) {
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
      for (const limite = performance.now() + 700; performance.now() - this.geste < 140 && performance.now() < limite;) await patienter(40);
      if (this.fini || !this.voulues.includes(v)) continue;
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
    for (const v of this.vignettes) v.eteindre();
  }
}
