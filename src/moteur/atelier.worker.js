// L'atelier : sculpte dans un fil séparé ce dont un plan ou un asset a besoin,
// pour que la lecture reste fluide. Il monte la scène à blanc, relève les
// géométries créées et les envoie à la page (voir livre/atelier.js).

import { asset } from "../assets/index.js";
import { mettreEnScene } from "../plateaux/index.js";
import { emballer, relever } from "./memoire.js";

self.onmessage = ({ data: { numero, plan, id, options } }) => {
  try {
    const pieces = relever(() => {
      if (plan) {
        // Plusieurs instants : expressions et gestes changent pendant le plan.
        const duree = plan.duree ?? 10;
        for (const x of [0.45, 0, 0.12, 0.25, 0.6, 0.8, 0.97]) mettreEnScene(plan, x * duree);
      } else asset(id, options).animer?.(1);
    });
    const tampons = [];
    const envoi = pieces.map(([cle, geo]) => {
      const { colis, tampons: t } = emballer(geo);
      tampons.push(...t);
      return [cle, colis];
    });
    self.postMessage({ numero, pieces: envoi }, tampons);
  } catch (e) {
    self.postMessage({ numero, erreur: String(e?.stack ?? e) });
  }
};
