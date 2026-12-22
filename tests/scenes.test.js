import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lireFiches, RACINE } from '../scripts/fiches.js';

const DOSSIER = join(RACINE, 'src/histoire/scenes');
const fichiers = (await readdir(DOSSIER)).filter((f) => f.endsWith('.js'));
const livre = (await Promise.all(['chapitres.js', 'livre.js'].map((f) => readFile(join(RACINE, 'src/histoire', f), 'utf8')))).join('\n');
const ids = new Set((await lireFiches()).map((f) => f.id));

test('les scènes citées par le livre existent, et toutes les scènes sont citées', () => {
  const corps = livre.replace(/\/\*[\s\S]*?\*\//g, '');
  const citees = new Set([...corps.matchAll(/'((?:ch\d+-s\d+|essai)[\w-]*)'/g)].map((m) => m[1]));
  const presentes = new Set(fichiers.map((f) => f.slice(0, -3)));
  assert.deepEqual([...citees].sort(), [...presentes].sort());
  // Les évolutions des personnages comparent les identifiants : l'ordre alphabétique doit être l'ordre de lecture.
  const recit = [...citees].filter((id) => id.startsWith('ch'));
  assert.deepEqual(recit, [...recit].sort());
});

for (const f of fichiers)
  test(`${f} : plans complets, descriptions et assets connus`, async () => {
    const chemin = join(DOSSIER, f);
    const { default: scene } = await import(pathToFileURL(chemin).href);
    const plans = scene.plans.map((p) => p.id);
    assert.ok(plans.length > 0);
    assert.equal(new Set(plans).size, plans.length, 'deux plans portent le même nom');
    if (scene.rangs) assert.deepEqual(scene.rangs.flat(), plans, 'rangs doit placer chaque plan une fois, dans l’ordre des plans');
    if (f.startsWith('essai')) assert.equal(scene.horsRecit, true, 'une scène d’essai doit être marquée horsRecit');
    for (const p of scene.plans) {
      assert.ok(p.format > 0.3 && p.format < 3.5, `${p.id} : format ${p.format}`);
      assert.ok(p.alt?.length > 20, `${p.id} : il manque la description pour les lecteurs d’écran`);
      assert.equal(typeof p.tourner, 'function');
      assert.ok([undefined, 30, 60].includes(p.cadence), `${p.id} : cadence ${p.cadence}, 30 ou 60 images par seconde`);
      if (!scene.horsRecit) assert.ok(Number.isInteger(p.page), `${p.id} : indiquer la page du livre qu’il illustre`);
    }
    const source = await readFile(chemin, 'utf8');
    for (const [, id] of source.matchAll(/\.poser\(\s*'([^']+)'/g)) assert.ok(ids.has(id), `asset inconnu : ${id}`);
  });
