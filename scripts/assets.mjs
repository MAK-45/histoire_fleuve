// Cherche dans la bibliothèque avant de créer quoi que ce soit.
//
//   npm run assets -- pluie               mots français ou anglais, avec ou sans accents
//   npm run assets -- "bateau à voiles"
//   npm run assets -- --liste             tout le catalogue, une ligne par asset
//   npm run assets -- --categorie effet   une catégorie
//   npm run assets -- --fiche porte-bois  fiche complète d'un asset

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { chercher } from "../src/recherche.js";

const lire = (f) => JSON.parse(readFileSync(resolve(import.meta.dirname, "..", f), "utf8"));
const { assets, categories } = lire("src/catalog.json");
const personnages = lire("src/characters.json");
const usages = lire("src/index-cases.json");

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: { liste: { type: "boolean" }, categorie: { type: "string" }, fiche: { type: "string" } },
});

const variantes = (id) => Object.entries(personnages[id]?.variantes ?? {}).map(([v, f]) => `${v} (${f.nom})`);
const cases = (id) => usages[id] ?? [];

function fiche(a) {
  const lignes = [`${a.id}  [${a.categorie}]  ${a.nom}`, `  ${a.description}`];
  if (a.dimensions) lignes.push(`  Dimensions : ${a.dimensions}`);
  if (variantes(a.id).length) lignes.push(`  Variantes  : ${variantes(a.id).join(", ")}`);
  const options = Object.entries(a.options ?? {});
  if (options.length) lignes.push(`  Options    : ${options.map(([n, d]) => (d ? `${n} = ${d}` : n)).join(" ; ")}`);
  const gestes = Object.entries(a.gestes ?? {});
  if (gestes.length) lignes.push(`  Méthodes   : ${gestes.map(([n, d]) => `${n} → ${d}`).join(" ; ")}`);
  lignes.push(`  Fichier    : src/assets/${a.module}`);
  lignes.push(`  Mots-clés  : ${[...a.motsCles, ...a.keywords].join(", ")}`);
  lignes.push(`  Vu dans    : ${cases(a.id).join(", ") || "pas encore utilisé"}`);
  return lignes.join("\n");
}

if (o.fiche) {
  const a = assets.find((x) => x.id === o.fiche);
  if (!a) {
    console.error(`Aucun asset « ${o.fiche} ». Chercher par mots : npm run assets -- ${o.fiche}`);
    process.exit(1);
  }
  console.log(fiche(a));
} else if (o.liste || o.categorie) {
  if (o.categorie && !categories.includes(o.categorie)) {
    console.error(`Catégories : ${categories.join(", ")}`);
    process.exit(1);
  }
  for (const a of assets.filter((x) => !o.categorie || x.categorie === o.categorie))
    console.log(`${a.id.padEnd(22)} ${a.categorie.padEnd(11)} ${a.nom} : ${a.description}`);
} else if (positionals.length) {
  const requete = positionals.join(" ");
  const trouves = chercher(assets, requete, (a) => variantes(a.id).join(" ")).slice(0, 6);
  if (!trouves.length) {
    console.log(`Rien pour « ${requete} ». Essayer un synonyme avant de créer un asset.`);
    process.exit(2);
  }
  const seuil = trouves[0].score * 0.35;
  console.log(
    trouves
      .filter((r) => r.score >= seuil)
      .map((r) => fiche(r.asset))
      .join("\n\n"),
  );
} else console.log("Usage : npm run assets -- mots   |   --liste   |   --categorie effet   |   --fiche id");
