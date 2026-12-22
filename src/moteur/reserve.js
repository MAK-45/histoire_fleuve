/**
 * Réserve à places comptées : ce qu'on y prend n'est fabriqué qu'une fois et sert à plusieurs.
 * Ce dont plus personne ne se sert attend un peu, au cas où ; au-delà de `places`, les plus anciens sont détruits.
 *
 *   const r = new Reserve(4, (chose) => chose.detruire());
 *   const chose = r.prendre('clé', () => fabriquer());   // ou une promesse
 *   r.rendre('clé');                                     // une fois par prise
 */
export class Reserve {
  constructor(places, detruire) {
    this.places = places;
    this.detruire = detruire;
    /** clé → { valeur, usage } ; la plus récente en dernier. */
    this.choses = new Map();
  }

  prendre(cle, creer) {
    const c = this.choses.get(cle) ?? { valeur: creer(), usage: 0 };
    this.choses.delete(cle);
    this.choses.set(cle, c);
    c.usage++;
    // Une fabrication ratée ne doit pas rester : la suivante aura sa chance.
    c.valeur?.catch?.(() => this.choses.get(cle) === c && this.choses.delete(cle));
    return c.valeur;
  }

  rendre(cle) {
    const c = this.choses.get(cle);
    if (c?.usage > 0) c.usage--;
    let libres = 0;
    for (const x of this.choses.values()) if (!x.usage) libres++;
    for (const [k, x] of this.choses) {
      if (libres <= this.places) return;
      if (x.usage) continue;
      this.choses.delete(k);
      libres--;
      if (typeof x.valeur?.then === 'function') x.valeur.then(this.detruire, () => {});
      else this.detruire(x.valeur);
    }
  }
}
