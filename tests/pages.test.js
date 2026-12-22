// Les pages : chaque case se met en scène, l'histoire est complète et le texte
// du livre ne sort jamais de sources/.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import sommaire from "../src/pages.json" with { type: "json" };
import { indexer, FICHIER, lirePages } from "../scripts/indexer.mjs";
import { chercherFuites } from "../scripts/verifier-textes.mjs";
import { instantCle, mettreEnScene, PLATEAUX } from "../src/plateaux/index.js";

const pages = lirePages();
const plans = pages.flatMap((p) => p.plans);

test("le sommaire et les fichiers de pages se correspondent", () => {
  assert.deepEqual(
    sommaire.chapitres.flatMap((c) => c.pages),
    pages.map((p) => p.id),
  );
  assert.ok(sommaire.titre && sommaire.couverture);
});

test("cases numérotées, dans l'ordre, rangées en bandes", () => {
  for (const page of pages) {
    const ids = page.plans.map((p) => p.id);
    assert.deepEqual(
      ids,
      ids.map((_, i) => `${page.id}-${String(i + 1).padStart(2, "0")}`),
    );
    assert.deepEqual(page.bandes.flat(), ids, `${page.id} : les bandes changent l'ordre de lecture`);
    for (const bande of page.bandes) assert.ok(bande.length >= 1 && bande.length <= 3, `${bande}`);
  }
});

test("chaque case est décrite, cadrée et animée", () => {
  for (const p of plans) {
    assert.ok(PLATEAUX[p.plateau], `${p.id} : plateau ${p.plateau}`);
    assert.ok(p.alt?.length > 20, `${p.id} : description trop courte`);
    assert.ok(p.format > 0.4 && p.format < 4, `${p.id} : format ${p.format}`);
    assert.ok(p.duree >= 2 && p.duree <= 30, `${p.id} : durée ${p.duree}`);
    assert.ok(["cycle", "reprise"].includes(p.boucle), `${p.id} : boucle ${p.boucle}`);
    assert.ok(p.camera?.de && p.camera.vers, `${p.id} : caméra`);
  }
});

test("chaque case se monte, bouge et se laisse figer", () => {
  for (const p of plans) {
    const visiter = (t) => {
      const { scene, camera } = mettreEnScene(p, t);
      scene.updateMatrixWorld(); // comme le fait le moteur de rendu avant de dessiner
      const etat = [...camera.matrixWorld.elements];
      scene.traverseVisible((o) => {
        etat.push(...o.matrixWorld.elements.slice(0, 15));
        const u = o.material?.uniforms;
        if (u?.uTemps) etat.push(t);
      });
      assert.ok(etat.every(Number.isFinite), `${p.id} à ${t} s : position invalide`);
      return etat;
    };
    const a = visiter(instantCle(p));
    const b = visiter(p.duree * 0.72);
    assert.deepEqual(visiter(instantCle(p)), a, `${p.id} : le même instant donne deux images`);
    const bouge = a.length !== b.length || a.some((x, i) => Math.abs(x - b[i]) > 1e-5);
    assert.ok(bouge, `${p.id} : rien ne bouge`);
  }
});

test("une case s'ouvre sur une image pleine, puis se referme pour reprendre", () => {
  for (const p of plans) {
    assert.equal(mettreEnScene(p, 0).fondu, 0, `${p.id} : première image effacée`);
    if (p.boucle === "reprise") assert.ok(mettreEnScene(p, p.duree).fondu > 0.99, `${p.id} : raccord visible`);
  }
});

test("l'index des assets par case est à jour", () => {
  assert.deepEqual(
    JSON.parse(readFileSync(FICHIER, "utf8")),
    indexer(pages),
    "lancer npm run index après avoir modifié src/pages/",
  );
});

test("aucun passage du livre hors de sources/", () => {
  assert.deepEqual(chercherFuites(), []);
});

test("quand le texte est présent, chaque case a son passage", (t) => {
  for (const page of pages) {
    const fichier = new URL(`../sources/texte/${page.id}.md`, import.meta.url);
    if (!existsSync(fichier)) return t.skip("sources/texte absent de cet ordinateur");
    const ids = [...readFileSync(fichier, "utf8").matchAll(/^## (\S+)/gm)].map((m) => m[1]);
    assert.deepEqual(
      ids,
      page.plans.map((p) => p.id),
    );
  }
});
