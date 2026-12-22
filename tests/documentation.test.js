// La documentation sert de mode d'emploi à Claude : ses exemples doivent marcher et
// les noms, fichiers et commandes qu'elle cite doivent exister.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { GESTES } from "../src/assets/humain/mains.js";
import { EXPRESSIONS } from "../src/assets/humain/tete.js";
import { finesse } from "../src/moteur/sculpture.js";
import { ACTIONS } from "../src/plateaux/actions.js";
import { mettreEnScene, plateau } from "../src/plateaux/index.js";

finesse.facteur = 3;
const racine = resolve(import.meta.dirname, "..");
const lire = (f) => readFileSync(resolve(racine, f), "utf8");
const { scripts } = JSON.parse(lire("package.json"));
const reference = ".claude/skills/integrer-pages/reference";

const nosCompetences = readdirSync(resolve(racine, ".claude/skills"), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
const documents = [
  "README.md",
  "CONTINUITE.md",
  "AGENTS.md",
  "CLAUDE.md",
  ...readdirSync(resolve(racine, ".claude/rules")).map((f) => `.claude/rules/${f}`),
  ...readdirSync(resolve(racine, ".claude/agents")).map((f) => `.claude/agents/${f}`),
  ...nosCompetences.flatMap((c) =>
    readdirSync(resolve(racine, ".claude/skills", c), { recursive: true })
      .filter((f) => f.endsWith(".md"))
      .map((f) => `.claude/skills/${c}/${f}`),
  ),
];

test("l'exemple de plan se met en scène", () => {
  const exemples = [...lire(`${reference}/plan.md`).matchAll(/```json\n(\{[\s\S]*?\n\})\n```/g)]
    .map((m) => m[1])
    .filter((b) => b.includes('"plateau"'));
  assert.ok(exemples.length);
  for (const e of exemples) for (const t of [0, 1.5, 20]) assert.ok(mettreEnScene(JSON.parse(e), t).scene);
});

test("le vocabulaire du jeu est complet", () => {
  const texte = lire(`${reference}/plateaux.md`);
  const ligne = (debut) => {
    const l = texte.split("\n").find((x) => x.startsWith(debut));
    assert.ok(l, debut);
    return [...l.slice(debut.length).matchAll(/`([^`]+)`/g)].map((m) => m[1]).sort();
  };
  assert.deepEqual(ligne("| `action` |"), Object.keys(ACTIONS).sort());
  assert.deepEqual(ligne("| `expression` |"), Object.keys(EXPRESSIONS).sort());
  assert.deepEqual(ligne("| `gestes` |"), Object.keys(GESTES).sort());
  assert.deepEqual(ligne("- Ambiances :"), Object.keys(plateau("libre").ambiances).sort());
});

test("les fichiers et les commandes cités existent", () => {
  for (const doc of documents) {
    const texte = lire(doc);
    for (const [, chemin] of texte.matchAll(/`((?:src|scripts|tests|\.claude|\.agents)\/[^`\s]*)`/g))
      if (!/[*{]|NNN/.test(chemin)) assert.ok(existsSync(resolve(racine, chemin)), `${doc} cite ${chemin}`);
    for (const [, lien] of texte.matchAll(/\]\((?!https?:)([^)#]+)\)/g))
      assert.ok(existsSync(resolve(racine, doc, "..", lien)), `${doc} renvoie à ${lien}`);
    for (const [, nom] of texte.matchAll(/npm run ([a-z]+)/g)) assert.ok(scripts[nom], `${doc} cite npm run ${nom}`);
  }
});

test("les compétences, règles et consignes ont la forme attendue par Claude Code", () => {
  for (const c of nosCompetences) {
    const [, entete] = lire(`.claude/skills/${c}/SKILL.md`).split(/^---$/m);
    assert.match(entete, new RegExp(`^name: ${c}$`, "m"));
    assert.match(entete, /^description: .{80,}$/m);
  }
  for (const f of readdirSync(resolve(racine, ".claude/rules"))) {
    const [, entete] = lire(`.claude/rules/${f}`).split(/^---$/m);
    const chemins = [...entete.matchAll(/^ {2}- "([^"]+)"$/gm)].map((m) => m[1].replace(/\/\*\*$/, ""));
    assert.ok(chemins.length, `${f} : champ paths absent`);
    for (const p of chemins) assert.ok(statSync(resolve(racine, p)), `${f} : ${p}`);
  }
  const lignes = (lire("CLAUDE.md") + lire("AGENTS.md")).split("\n").length;
  assert.ok(lignes < 200, `CLAUDE.md et AGENTS.md : ${lignes} lignes`);
});
