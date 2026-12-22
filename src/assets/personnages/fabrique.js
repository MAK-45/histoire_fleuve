// Construit un personnage à partir de sa fiche (src/characters.json) et de sa
// variante. Tout ce qui est donné par la fiche reste identique d'une page à
// l'autre ; une évolution est une nouvelle variante, jamais une retouche.

import personnages from "../../characters.json" with { type: "json" };
import { Personnage } from "../humain/corps.js";
import { pilosite } from "../humain/pilosite.js";
import { redingote } from "../humain/vetements.js";

/** Vêtements portés par-dessus le corps : « tenue": { "type": "redingote", … } dans la fiche. */
const TENUES = { redingote };

export function fiche(id, variante) {
  const p = personnages[id];
  if (!p) throw new Error(`Personnage inconnu : ${id}`);
  const v = p.variantes[variante ?? p.defaut];
  if (!v) throw new Error(`Variante inconnue : ${id} / ${variante}`);
  return { ...v, visage: { ...p.visage, ...v.visage } };
}

export function personnage(id, variante, options = {}) {
  const f = { ...fiche(id, variante), ...options };
  const p = new Personnage(f);
  p.name = id;
  if (f.tenue) {
    const { type, ...options } = f.tenue;
    const { geometrie, matiere } = TENUES[type](p.morpho, options);
    p.habiller(geometrie, matiere);
  }
  if (f.pilosite) {
    p.poils = pilosite({ ...f.pilosite, dissolution: f.dissolution ?? null });
    p.poils.scale.setScalar(p.morpho.tete);
    p.os.tete.add(p.poils);
  }
  return p;
}
