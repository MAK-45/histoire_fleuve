// Monte toutes les cases du livre et note quels assets y apparaissent :
// src/index-cases.json = { "lampe-petrole": ["p007-01", …] }. À relancer après
// chaque modification de src/pages/ (npm run index) ; npm test vérifie qu'il est à jour.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { format } from "prettier";
import catalogue from "../src/catalog.json" with { type: "json" };
import { finesse } from "../src/moteur/sculpture.js";
import { instantCle, mettreEnScene } from "../src/plateaux/index.js";

// Ici seule compte la composition des scènes : des sculptures grossières suffisent.
finesse.facteur = 3;

const contient = new Map(catalogue.assets.map((a) => [a.id, a.contient ?? []]));
const racine = resolve(import.meta.dirname, "..");
export const FICHIER = resolve(racine, "src/index-cases.json");

export const lirePages = () =>
  readdirSync(resolve(racine, "src/pages"))
    .filter((f) => /^p\d+\.json$/.test(f))
    .sort()
    .map((f) => JSON.parse(readFileSync(resolve(racine, "src/pages", f), "utf8")));

/** Assets visibles dans une vue, y compris ceux qui en composent un autre. */
export function assetsVisibles(scene) {
  const ids = new Set();
  const noter = (id) => {
    ids.add(id);
    contient.get(id)?.forEach(noter);
  };
  (function visiter(o) {
    if (!o.visible) return;
    if (o.userData.asset) noter(o.userData.asset);
    o.children.forEach(visiter);
  })(scene);
  return ids;
}

export function indexer(pages = lirePages()) {
  const index = {};
  for (const page of pages)
    for (const plan of page.plans) {
      const duree = plan.duree ?? 10;
      const ids = new Set();
      for (const t of [instantCle(plan), duree * 0.15, duree * 0.8])
        for (const id of assetsVisibles(mettreEnScene(plan, t).scene)) ids.add(id);
      for (const id of ids) (index[id] ??= []).push(plan.id);
    }
  return Object.fromEntries(Object.entries(index).sort(([a], [b]) => a.localeCompare(b)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const index = indexer();
  writeFileSync(FICHIER, await format(JSON.stringify(index), { parser: "json", printWidth: 120 }));
  console.log(`${Object.keys(index).length} assets utilisés → src/index-cases.json`);
}
