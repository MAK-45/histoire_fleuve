/**
 * Ce que citent les scènes et les modèles des guides existe : assets et leurs paramètres, gestes, expressions, ambiances.
 * Une faute de frappe serait sinon ignorée en silence, ou ne se verrait qu'à l'image.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { Linter } from 'eslint';
import { parseAst } from 'vite';
import reglesLint from '../eslint.config.js';
import { lireFiches, RACINE } from '../scripts/fiches.js';
import { FAMILLES_GESTES } from '../src/personnages/gestes.js';
import { PIECES } from '../src/personnages/listes.js';
import { REPERES } from '../src/personnages/peau.js';
import { POSES } from '../src/personnages/poses.js';
import * as FACONS from '../src/personnages/prises.js';
import { EXPRESSIONS } from '../src/personnages/visage.js';
import { AMBIANCES } from '../src/styles/peinture/index.js';

const fiches = await lireFiches();
const ASSETS = new Map(fiches.map((f) => [f.id, new Set(['pos', 'rot', 'ech', 'dans', 'graine', ...Object.keys(f.params ?? {})])]));
const PRISES = new Map(fiches.map((f) => [f.id, Object.keys(f.prises ?? {})]));
const GESTES = new Set([...Object.keys(POSES), ...Object.values(FAMILLES_GESTES).flatMap(Object.keys)]);
const TABLES = {
  geste: GESTES,
  expression: new Set(Object.keys(EXPRESSIONS)),
  ambiance: new Set(Object.keys(AMBIANCES)),
  piece: new Set(Object.values(PIECES).flatMap(Object.keys)),
};

/** Tout ce qui ne va pas dans un module, en une phrase chacun. */
function relire(code) {
  const fautes = [];
  // Ce que chaque nom désigne : « const pagaie = p.poser('pagaie', …) ».
  const objets = new Map();
  const verifier = (sorte, n) => {
    if (typeof n?.value === 'string' && !TABLES[sorte].has(n.value)) fautes.push(`${sorte} inconnu : ${n.value}`);
  };
  const cles = (o) => (o?.type === 'ObjectExpression' ? o.properties.flatMap((p) => p.key?.name ?? p.key?.value ?? []) : []);
  const visiter = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(visiter);
    if (n.type === 'Property') {
      const nom = n.key.name ?? n.key.value;
      if (['geste', 'expression', 'piece'].includes(nom)) verifier(nom, n.value);
    }
    if (n.type === 'VariableDeclarator' && n.init?.callee?.property?.name === 'poser') objets.set(n.id.name, n.init.arguments[0]?.value);
    const appel = n.type === 'CallExpression' && n.callee.property?.name;
    const [a, b] = n.arguments ?? [];
    if (n.type === 'CallExpression' && n.callee.name === 'prendre' && PRISES.has(objets.get(a?.name))) {
      const permis = PRISES.get(objets.get(a.name));
      if (!permis.includes(b?.value)) fautes.push(`${objets.get(a.name)} ne se tient pas par « ${b?.value} » (choix : ${permis.join(', ')})`);
    }
    if (appel === 'poser' && typeof a?.value === 'string') {
      const permis = ASSETS.get(a.value);
      if (!permis) fautes.push(`asset inconnu : ${a.value}`);
      else for (const c of cles(b)) if (!permis.has(c)) fautes.push(`${a.value} n’a pas de paramètre ${c} (choix : ${[...permis].join(', ')})`);
    }
    if (appel === 'jouer') verifier('geste', a);
    if (appel === 'exprimer') verifier('expression', a);
    if (appel === 'ambiance') verifier('ambiance', a);
    if (appel === 'melanger') cles(a).forEach((value) => verifier('geste', { value }));
    if (appel === 'enchainer' && b?.type === 'ArrayExpression') b.elements.forEach((e) => verifier('geste', e));
    for (const [k, v] of Object.entries(n)) if (k !== 'type' && v && typeof v === 'object') visiter(v);
  };
  visiter(parseAst(code).body);
  return fautes;
}

test('les scènes ne citent que des assets, des paramètres, des gestes et des expressions qui existent', async () => {
  const dossier = join(RACINE, 'src/histoire');
  for (const f of (await readdir(dossier, { recursive: true })).filter((x) => x.endsWith('.js'))) assert.deepEqual(relire(await readFile(join(dossier, f), 'utf8')), [], f);
});

test('une faute se dit clairement', () => {
  assert.deepEqual(relire("p.poser('chaises'); a.jouer('marcher'); p.acteur('x', { expression: 'joie' }); a.melanger({ debout: 1, assi: 0 });"), [
    'asset inconnu : chaises',
    'geste inconnu : marcher',
    'expression inconnu : joie',
    'geste inconnu : assi',
  ]);
  assert.match(relire("p.poser('table', { nappe: true });")[0], /^table n’a pas de paramètre nappe \(choix : /);
  assert.deepEqual(relire("const r = p.poser('pagaie'); a.saisir('r', prendre(r, 'pale')); a.saisir('l', prendre(r, 'manche'));"), [
    'pagaie ne se tient pas par « pale » (choix : olive, manche)',
  ]);
});

test('la skill des mains ne cite que des gestes réglés, des prises, des poses et des repères qui existent', async () => {
  const lire = (f) => readFile(join(RACINE, f), 'utf8');
  const essais = new Set();
  for (const s of ['essai-objets', 'essai-corps']) for (const [, id] of (await lire(`src/histoire/scenes/${s}.js`)).matchAll(/\bessai\(\s*'(\w+)'/g)) essais.add(id);
  const texte = (await Promise.all(['SKILL.md', 'reglages.md'].map((f) => lire(`.claude/skills/tenir-et-toucher/${f}`)))).join('\n');
  const tous = (re, dans = texte) => [...dans.matchAll(re)].map((m) => m[1]);
  // La dernière colonne du tableau des façons de tenir, puis « Geste `x` » et « Gestes `x`, `y` ».
  const colonne = texte.split('| Geste à recopier')[1].split('\n\n')[0].split('\n').slice(2);
  const cites = [...colonne.map((l) => l.split('|').at(-2)), ...tous(/Gestes? ((?:`\w+`(?:, )?)+)/g)].flatMap((l) => tous(/`(\w+)`/g, l));
  assert.ok(cites.length > 40, `${cites.length} gestes relus`);
  for (const g of cites) assert.ok(essais.has(g), `le geste « ${g} » n’est pas réglé`);
  for (const f of tous(/(?<![.\w])(\w+)\(\{/g)) assert.ok(FACONS[f], `la prise ${f} n’existe pas`);
  const melees = tous(/\.melanger\(\{([^}]*)\}/g).flatMap((l) => tous(/(\w+):/g, l));
  for (const g of [...tous(/geste: '(\w+)'/g), ...melees]) assert.ok(GESTES.has(g), `la pose ${g} n’existe pas`);
  for (const r of tous(/sur: '(\w+)'/g)) assert.ok(REPERES[r.replace(/D$/, 'G')], `le repère ${r} n’existe pas`);
});

test('l’index des plans déjà tournés mène à des plans qui existent', async () => {
  const guide = await readFile(join(RACINE, '.claude/skills/illustrer-pages/recettes.md'), 'utf8');
  let nb = 0;
  for (const [, scene, plans] of guide.matchAll(/`((?:ch\d+-s\d+|essai-\w+))` : ((?:`\w+`(?:, )?)*)/g)) {
    const code = await readFile(join(RACINE, `src/histoire/scenes/${scene}.js`), 'utf8');
    for (const [, plan] of plans.matchAll(/`(\w+)`/g)) {
      nb++;
      assert.ok(code.includes(`id: '${plan}'`), `${scene} n’a pas de plan ${plan}`);
    }
  }
  assert.ok(nb > 30, `${nb} plans relus`);
});

test('les modèles des guides peuvent se recopier tels quels', async () => {
  const lint = new Linter();
  const regles = reglesLint.filter((r) => !r.ignores && !r.files);
  const dossier = join(RACINE, '.claude/skills');
  let nb = 0;
  for (const f of (await readdir(dossier, { recursive: true })).filter((x) => x.endsWith('.md'))) {
    const chemin = join(dossier, f);
    for (const [, code] of (await readFile(chemin, 'utf8')).matchAll(/^```js\n([\s\S]*?)^```/gm)) {
      nb++;
      const ou = `${relative(RACINE, chemin)}, « ${code.split('\n').find((l) => l && !l.startsWith('import'))} »`;
      assert.deepEqual(
        lint.verify(code, regles).map((m) => `ligne ${m.line} : ${m.message}`),
        [],
        ou,
      );
      assert.deepEqual(relire(code), [], ou);
    }
  }
  assert.ok(nb >= 10, `${nb} modèles relus`);
});
