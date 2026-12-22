// La bibliothèque : chaque asset a une fiche, se construit et se retrouve.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { Box3 } from "three";
import catalogue from "../src/catalog.json" with { type: "json" };
import personnages from "../src/characters.json" with { type: "json" };
import { asset, FABRIQUES } from "../src/assets/index.js";
import { finesse } from "../src/moteur/sculpture.js";
import { chercher } from "../src/recherche.js";

finesse.facteur = 3; // sculptures grossières : on teste la construction, pas le rendu
const { assets, categories } = catalogue;

test("une fiche par fabrique, une fabrique par fiche", () => {
  assert.deepEqual(assets.map((a) => a.id).sort(), Object.keys(FABRIQUES).sort());
});

test("fiches complètes, avec assez de mots-clés dans les deux langues", () => {
  for (const a of assets) {
    assert.match(a.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, a.id);
    assert.ok(a.nom && a.description, `${a.id} : nom ou description absents`);
    assert.ok(categories.includes(a.categorie), `${a.id} : catégorie ${a.categorie}`);
    assert.ok(a.motsCles.length >= 6, `${a.id} : trop peu de mots-clés français`);
    assert.ok(a.keywords.length >= 5, `${a.id} : trop peu de mots-clés anglais`);
    assert.ok(existsSync(new URL(`../src/assets/${a.module}`, import.meta.url)), `${a.id} : ${a.module} introuvable`);
    for (const c of a.contient ?? []) assert.ok(FABRIQUES[c], `${a.id} contient ${c}, inconnu`);
  }
});

test("chaque asset se construit, s'anime et a un volume", () => {
  const boite = new Box3();
  for (const a of assets) {
    const o = asset(a.id, a.apercu?.options ?? {});
    o.animer?.(1.3);
    o.updateMatrixWorld(true);
    boite.setFromObject(o);
    assert.ok(!boite.isEmpty() && Number.isFinite(boite.min.x + boite.max.y), `${a.id} : volume vide`);
  }
});

test("chaque variante de personnage se construit, avec ses sources", () => {
  for (const [id, p] of Object.entries(personnages)) {
    assert.equal(p.asset, id);
    assert.ok(p.role && p.identite && p.invariants, `${id} : fiche incomplète`);
    assert.ok(p.variantes[p.defaut], `${id} : variante par défaut inconnue`);
    for (const [v, f] of Object.entries(p.variantes)) {
      assert.ok(f.nom && f.source, `${id} / ${v} : nom ou source absents`);
      assert.ok(asset(id, { variante: v }), `${id} / ${v}`);
    }
  }
});

test("la recherche comprend le français, l'anglais, les accents, les pluriels et les fautes", () => {
  const premier = (mots) => chercher(assets, mots)[0]?.asset.id;
  for (const [mots, id] of [
    ["pluie", "pluie"],
    ["il pleut", "pluie"],
    ["rain", "pluie"],
    ["épée courbe", "cimeterre"],
    ["epee", "cimeterre"],
    ["lampe à pétrole", "lampe-petrole"],
    ["chameaux", "dromadaire-noir"],
    ["thruster", "propulseur"],
    ["bateau à voiles", "voilier"],
    ["voyage en voiture", "voiture"],
    ["propulsseur", "propulseur"],
  ])
    assert.equal(premier(mots), id, `« ${mots} »`);
  assert.equal(chercher(assets, "xyzxyz").length, 0);
});

test("les options de l'aperçu sont documentées", () => {
  for (const a of assets)
    for (const nom of Object.keys(a.apercu?.options ?? {}))
      assert.ok(nom in (a.options ?? {}), `${a.id} : option « ${nom} » absente de la fiche`);
});

test("le code ne charge ni modèle ni image extérieurs", () => {
  for (const { module } of assets) {
    const code = readFileSync(new URL(`../src/assets/${module}`, import.meta.url), "utf8");
    assert.doesNotMatch(code, /GLTFLoader|TextureLoader|https?:\/\/(?!www\.w3)/, module);
  }
});
