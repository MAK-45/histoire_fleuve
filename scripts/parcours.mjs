// Parcours d'un lecteur dans un vrai navigateur : lecture, retour en arrière,
// pause, cinéma, recherche, variantes, téléphone, mouvement réduit.
//
//   npm run parcours            tout
//   npm run parcours -- cinema  un seul parcours
//
// Demande Playwright (voir scripts/capturer.mjs).

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import { resolve } from "node:path";
import { createServer } from "vite";

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)("playwright"));
} catch {
  console.error("Playwright est introuvable : npm install --no-save playwright && npx playwright install chromium");
  process.exit(1);
}

const PATIENCE = 45_000; // le rendu sans carte graphique est lent
const racine = resolve(import.meta.dirname, "..");
const serveur = await createServer({ root: racine, logLevel: "error", server: { port: 0, hmr: false, watch: null } });
await serveur.listen();
const base = serveur.resolvedUrls.local[0];

/** Empreinte de l'image d'un canvas : change si l'image change, nulle si elle est unie. */
const empreinte = (page, selecteur) =>
  page.$eval(selecteur, (c) => {
    const { data } = c.getContext("2d").getImageData(0, 0, c.width, c.height);
    let somme = 0;
    let min = 255;
    let max = 0;
    for (let i = 0; i < data.length; i += 52) {
      somme = (somme * 31 + data[i] + data[i + 1] * 7) % 1_000_000_007;
      min = Math.min(min, data[i]);
      max = Math.max(max, data[i]);
    }
    return { somme, contraste: max - min };
  });
const adresse = (page, attendue) =>
  page
    .waitForFunction((h) => location.hash === h, attendue, { timeout: PATIENCE })
    .catch(async () => {
      assert.equal(await page.evaluate(() => location.hash), attendue);
    });
const prete = (page, selecteur) => page.waitForSelector(`${selecteur}.prete`, { timeout: PATIENCE, state: "attached" });
const debordement = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

const parcours = {
  async lecture(page) {
    await page.goto(base);
    assert.match(await page.textContent("h1"), /Le Monde du Fleuve/);
    await page.click("text=Commencer la lecture");
    await adresse(page, "#/p007");
    await page.waitForSelector("#p007-29");
    assert.equal(await page.locator(".case").count(), 29);
    await prete(page, "#p007-01 canvas");
    assert.ok((await empreinte(page, "#p007-01 canvas")).contraste > 60, "la première case est vide");
    // Page suivante, puis retour arrière du navigateur
    await page.keyboard.press("ArrowRight");
    await adresse(page, "#/p008");
    await page.waitForSelector("#p008-43");
    await page.goBack();
    await adresse(page, "#/p007");
    await page.waitForSelector("#p007-01");
    await page.click("#tige a >> text=9");
    await adresse(page, "#/p009");
    await page.waitForSelector("#p009-43");
    await page.keyboard.press("ArrowLeft");
    await adresse(page, "#/p008");
    // Lien direct vers une case, puis reprise à cet endroit
    await page.goto(`${base}#/p008-26`);
    await page.waitForSelector("#p008-26.visee");
    await page.waitForFunction(() => document.querySelector("#vers-histoire").hash.startsWith("#/p008-2"));
    await page.goto(`${base}#/`);
    await page.waitForSelector("text=Reprendre page 8");
  },
  // Lecteur pressé : des pages tournées coup sur coup, la dernière demandée reste
  async presse(page) {
    await page.goto(`${base}#/p007`);
    await page.waitForSelector("#p007-29");
    await page.evaluate(async () => {
      for (const id of ["p008", "p009", "p008", "p007", "p008", "p009"]) {
        location.hash = `#/${id}`;
        await new Promise((r) => setTimeout(r, 120));
      }
    });
    await page.waitForSelector("#p009-43");
    await page.waitForFunction(
      () => !document.getAnimations().some((a) => a.playState === "running" && a.effect.pseudoElement),
    );
    assert.equal(await page.locator(".case").count(), 43);
    assert.match(await page.title(), /^Page 9/);
    await prete(page, "#p009-01 canvas");
  },

  async pause(page) {
    await page.goto(`${base}#/p007`);
    await prete(page, "#p007-01 canvas");
    await page.click("#pause");
    assert.equal(await page.getAttribute("#pause", "aria-pressed"), "true");
    await page.waitForTimeout(400);
    const a = await empreinte(page, "#p007-01 canvas");
    await page.waitForTimeout(700);
    assert.equal((await empreinte(page, "#p007-01 canvas")).somme, a.somme, "l'image bouge pendant la pause");
    await page.click("#pause");
    await page.waitForTimeout(1500);
    assert.notEqual((await empreinte(page, "#p007-01 canvas")).somme, a.somme, "l'image ne repart pas");
  },

  async cinema(page) {
    await page.goto(`${base}#/p007`);
    await page.waitForSelector("#p007-02");
    await page.click("#p007-01 .agrandir", { force: true });
    await adresse(page, "#/cinema/p007-01");
    await prete(page, ".cinema canvas");
    assert.ok((await empreinte(page, ".cinema canvas")).contraste > 60, "la case en grand est vide");
    // Caméra libre : l'image change quand on tourne
    await page.click(".cinema [aria-label='Tourner autour de la scène']");
    const boite = await page.locator(".cinema canvas").boundingBox();
    const [x, y] = [boite.x + boite.width / 2, boite.y + boite.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 180, y + 20, { steps: 3 });
    await page.mouse.up();
    await page.keyboard.press("ArrowRight");
    await adresse(page, "#/cinema/p007-02");
    await page.keyboard.press("ArrowRight");
    await adresse(page, "#/cinema/p007-03");
    await page.keyboard.press("ArrowLeft");
    await adresse(page, "#/cinema/p007-02");
    await page.keyboard.press("Escape");
    await adresse(page, "#/p007-02");
    assert.equal(await page.locator("dialog[open]").count(), 0);
  },

  async bibliotheque(page) {
    await page.goto(`${base}#/assets`);
    await page.waitForSelector(".grille li");
    const premier = () => page.textContent(".grille li code");
    const total = await page.locator(".grille li").count();
    for (const [mots, id] of [
      ["pluie", "pluie"],
      ["épée", "cimeterre"],
      ["thruster", "propulseur"],
      ["voyage en voiture", "voiture"],
    ]) {
      await page.fill("#recherche", mots);
      assert.equal(await premier(), id, `recherche « ${mots} »`);
    }
    await page.fill("#recherche", "xyzxyz");
    assert.equal(await page.locator(".grille li").count(), 0);
    assert.match(await page.textContent(".vide"), /Rien pour/);
    await page.fill("#recherche", "");
    await page.click(".filtres >> text=Effets");
    const effets = await page.locator(".grille li").count();
    assert.ok(effets > 5 && effets < total);
    // Variantes d'un personnage
    await page.goto(`${base}#/assets/heros`);
    await prete(page, ".fiche canvas");
    const avant = await empreinte(page, ".fiche canvas");
    await page.click(".fiche >> text=Mourant");
    assert.match(await page.textContent(".fiche pre code"), /agonisant-1890/);
    await page.waitForFunction(
      (s) => {
        const c = document.querySelector(".fiche canvas");
        const { data } = c.getContext("2d").getImageData(0, 0, c.width, c.height);
        let somme = 0;
        for (let i = 0; i < data.length; i += 52) somme = (somme * 31 + data[i] + data[i + 1] * 7) % 1_000_000_007;
        return somme !== s;
      },
      avant.somme,
      { timeout: PATIENCE },
    );
    await page.click(".fiche .vu a >> nth=0");
    await page.waitForSelector(".planche");
    assert.match(await page.evaluate(() => location.hash), /^#\/p\d{3}-\d{2}$/);
  },

  async telephone(page) {
    for (const h of ["#/", "#/p007", "#/assets", "#/assets/heros", "#/cinema/p009-07"]) {
      await page.goto(base + h);
      await page.waitForTimeout(500);
      assert.ok((await debordement(page)) <= 0, `${h} déborde de ${await debordement(page)} px`);
    }
  },

  async calme(page) {
    await page.goto(`${base}#/p007`);
    await prete(page, "#p007-01 canvas");
    const a = await empreinte(page, "#p007-01 canvas");
    assert.ok(a.contraste > 60, "l'image fixe est vide");
    await page.waitForTimeout(700);
    assert.equal((await empreinte(page, "#p007-01 canvas")).somme, a.somme, "l'image bouge malgré le réglage");
  },
};

const demandes = process.argv.slice(2);
const noms = Object.keys(parcours).filter((n) => !demandes.length || demandes.includes(n));
const navigateur = await chromium.launch();
let echecs = 0;
async function suivre(nom) {
  const debut = Date.now();
  const contexte = await navigateur.newContext({
    viewport: nom === "telephone" ? { width: 390, height: 844 } : { width: 1100, height: 620 },
    isMobile: nom === "telephone",
    hasTouch: nom === "telephone",
    reducedMotion: nom === "calme" ? "reduce" : "no-preference",
  });
  const page = await contexte.newPage();
  const erreurs = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  try {
    await parcours[nom](page);
    assert.deepEqual(erreurs, [], "erreurs dans la page");
    console.log(`ok     ${nom} (${((Date.now() - debut) / 1000).toFixed(0)} s)`);
  } catch (e) {
    echecs++;
    console.error(
      `ÉCHEC  ${nom} : ${e.message.split("\n").slice(0, 6).join(" | ")}${erreurs.length ? ` ${erreurs}` : ""}`,
    );
  }
  await contexte.close();
}
try {
  // Un cœur par parcours et un pour la page : au-delà, le rendu logiciel sature la machine
  const file = [...noms];
  const pistes = Math.max(1, Math.min(3, availableParallelism() - 1));
  await Promise.all(
    Array.from({ length: pistes }).map(async () => {
      while (file.length) await suivre(file.shift());
    }),
  );
} finally {
  await navigateur.close();
  await serveur.close();
}
process.exit(echecs ? 1 : 0);
