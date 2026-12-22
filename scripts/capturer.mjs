// Planche-contact : dessine des plans ou des assets dans une image PNG.
//
//   npm run capture -- p007                      toutes les cases d'une page
//   npm run capture -- p007-04 --temps 0,2,4     une case à plusieurs instants
//   npm run capture -- --assets pluie,voiture    des assets isolés
//   npm run capture -- p008-1 p008-2             les cases p008-10 à p008-29
//   npm run capture -- --essais essais.json      des plans d'essai : liste de plans hors du livre
//   options : --hauteur 300  --large 1800  --format 0.8  --sortie captures/x.png
//
// Demande Playwright (déjà présent dans les sessions Claude Code en ligne).
// Ailleurs : npm install --no-save playwright && npx playwright install chromium

import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { createServer } from "vite";

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    temps: { type: "string" },
    assets: { type: "string" },
    essais: { type: "string" },
    options: { type: "string" },
    hauteur: { type: "string", default: "300" },
    format: { type: "string" },
    large: { type: "string", default: "1800" },
    sortie: { type: "string" },
  },
});

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)("playwright"));
} catch {
  console.error(
    "Playwright est introuvable. Installer : npm install --no-save playwright && npx playwright install chromium",
  );
  process.exit(1);
}

const racine = resolve(import.meta.dirname, "..");
const serveur = await createServer({ root: racine, logLevel: "error", server: { port: 0, hmr: false, watch: null } });
await serveur.listen();
const navigateur = await chromium.launch();
let erreurs = 0;
try {
  const page = await navigateur.newPage();
  page.on("pageerror", (e) => {
    erreurs++;
    console.error("[erreur]", e.message, (e.stack ?? "").split("\n").slice(1, 4).join(" | "));
  });
  page.on("console", (m) => {
    if (m.type() === "error" || (m.type() === "warning" && !/ReadPixels|GPU stall/.test(m.text())))
      console.error("[page]", m.text());
  });
  await page.goto(`${serveur.resolvedUrls.local[0]}outils/capture.html`);
  // Une erreur de chargement arrête tout de suite, sans attendre le délai.
  await Promise.race([
    page.waitForFunction(() => window.pret, null, { timeout: 60_000 }),
    new Promise((_, echec) =>
      page.once("pageerror", (e) => echec(new Error(`La page ne se charge pas : ${e.message}`))),
    ),
  ]);

  const vues = [];
  const prendre = async (nom, fn, ...args) => {
    try {
      const { url, info } = await page.evaluate(([f, a]) => window[f](...a), [fn, args]);
      vues.push([nom, url]);
      console.log(nom.padEnd(18), info);
    } catch (e) {
      erreurs++;
      console.error(nom, e.message.split("\n").slice(0, 4).join(" | "));
    }
  };
  const hauteur = Number(o.hauteur);
  const format = o.format ? Number(o.format) : undefined;
  if (o.assets)
    for (const id of o.assets.split(","))
      await prendre(id, "capturerAsset", id, JSON.parse(o.options ?? "{}"), { hauteur });
  if (o.essais) {
    const plans = JSON.parse(readFileSync(resolve(o.essais), "utf8"));
    await page.evaluate((liste) => window.ajouterPlans(liste), plans);
    for (const p of plans) await prendre(p.id, "capturerPlan", p.id, { hauteur, format });
  }
  for (const debut of positionals) {
    const ids = await page.evaluate((d) => window.listerPlans(d), debut);
    if (!ids.length) console.error(`Aucun plan ne commence par « ${debut} »`);
    for (const id of ids)
      if (o.temps)
        for (const t of o.temps.split(",").map(Number))
          await prendre(`${id} à ${t} s`, "capturerPlan", id, { t, hauteur, format });
      else await prendre(id, "capturerPlan", id, { hauteur, format });
  }

  if (vues.length) {
    const sortie = resolve(o.sortie ?? `captures/${(positionals[0] ?? "assets").replace(/\W+/g, "-")}.png`);
    mkdirSync(dirname(sortie), { recursive: true });
    const planche = await navigateur.newPage();
    await planche.setContent(
      `<style>body{margin:8px;background:#9a9a9a;width:max-content;display:flex;flex-wrap:wrap;gap:8px;max-width:${o.large}px;font:13px sans-serif}figure{margin:0;background:#fff}img{display:block}figcaption{padding:3px 6px}</style>` +
        vues.map(([nom, url]) => `<figure><img src="${url}"><figcaption>${nom}</figcaption></figure>`).join(""),
    );
    await planche.waitForTimeout(150);
    await (await planche.$("body")).screenshot({ path: sortie });
    console.log(`→ ${sortie}`);
  }
} finally {
  await navigateur.close();
  await serveur.close();
}
process.exit(erreurs ? 1 : 0);
