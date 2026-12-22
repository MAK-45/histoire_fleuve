// Page de contrôle utilisée par scripts/capturer.mjs : dessine un plan ou un
// asset à un instant donné et renvoie l'image.

import catalogue from "../src/catalog.json";
import { Studio } from "../src/moteur/studio.js";
import { instantCle, mettreEnScene } from "../src/plateaux/index.js";
import { exposer } from "../src/plateaux/vitrine.js";

const pages = import.meta.glob("../src/pages/*.json", { eager: true, import: "default" });
const plans = new Map(Object.values(pages).flatMap((p) => p.plans.map((q) => [q.id, q])));
const studio = new Studio();
const toile = document.createElement("canvas");

window.listerPlans = (debut) => [...plans.keys()].filter((id) => id.startsWith(debut));
window.ajouterPlans = (liste) => liste.forEach((p) => plans.set(p.id, p));

window.capturerPlan = (id, { t, hauteur = 300, format, px = 1.25 } = {}) => {
  const plan = plans.get(id);
  if (!plan) throw new Error(`Plan inconnu : ${id}`);
  const aspect = format ?? plan.format;
  toile.width = Math.round(hauteur * aspect);
  toile.height = hauteur;
  const t0 = performance.now();
  const instant = t ?? instantCle(plan);
  const vue = mettreEnScene(plan, instant, { aspect });
  const t1 = performance.now();
  if (t === undefined) vue.fondu = 0;
  studio.rendre(vue, toile, { px });
  const url = toile.toDataURL("image/png");
  const i = studio.renderer.info.render;
  return {
    url,
    info: `${Math.round(t1 - t0)}+${Math.round(performance.now() - t1)} ms, ${Math.round(i.triangles / 1000)} k triangles`,
  };
};

window.capturerAsset = (id, options, { t = 1.3, hauteur = 300, format = 1.15, px = 1.25 } = {}) => {
  const apercu = catalogue.assets.find((a) => a.id === id)?.apercu;
  toile.width = Math.round(hauteur * format);
  toile.height = hauteur;
  studio.rendre(exposer(id, options, t, { aspect: format, apercu }), toile, { px });
  return { url: toile.toDataURL("image/png"), info: "" };
};

window.pret = true;
