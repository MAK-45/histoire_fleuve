import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { comparer, legendesDe, lireLegendes, lireTranscriptions, normaliser, pagesDe } from '../scripts/fidelite.js';
import { RACINE } from '../scripts/fiches.js';

const LIVRE = '[p. 1] Le chat dort. Il pleut, dit-elle.\n[p. 2] « Encore ! » Le chat s’éveille.';
const legendes = (...textes) => textes.map((texte, i) => ({ lieu: `plan ${i + 1}`, texte }));

test('des légendes qui reprennent tout le texte n’ont aucun écart', () => {
  const r = comparer(legendes('Le chat dort.', 'Il pleut, dit-elle. « Encore ! »', "Le chat s'éveille."), LIVRE);
  assert.deepEqual(r, { ecarts: [], coupes: [], fin: '' });
});

test('une phrase oubliée, changée ou déplacée se signale', () => {
  assert.match(comparer(legendes('Le chat dort.', '« Encore ! » Le chat s’éveille.'), LIVRE).ecarts[0], /oublié juste avant : « il pleut, dit-elle\. »/);
  assert.match(comparer(legendes('Le chat ronfle.'), LIVRE).ecarts[0], /pas dans le livre à cet endroit/);
  assert.equal(comparer(legendes('Il pleut, dit-elle.', 'Le chat dort.'), LIVRE).ecarts.length, 2);
});

test('une coupe marquée se liste sans être refusée, et la suite non illustrée se connaît', () => {
  const r = comparer(legendes('Le chat dort. […] « Encore ! »'), LIVRE);
  assert.deepEqual(r.ecarts, []);
  assert.deepEqual(r.coupes, ['plan 1 : « il pleut, dit-elle. »']);
  assert.equal(r.fin, "le chat s'éveille.");
});

test('une session qui n’a que les nouvelles pages ne compare qu’elles', () => {
  const scenes = [
    { id: 'ch01-s01', plans: [{ id: 'a', page: 1 }], textes: { a: 'Une page que cette machine n’a pas.' } },
    {
      id: 'ch01-s02',
      plans: [
        { id: 'b', page: 2 },
        { id: 'c', page: 2 },
        { id: 'muet', page: 2 },
      ],
      textes: { b: ['« Encore ! »', 'Le chat s’éveille.'], c: 'Fin.' },
    },
  ];
  const nouvelles = '[p. 2] « Encore ! » Le chat s’éveille. Fin.';
  assert.deepEqual([...pagesDe(nouvelles)], [2]);
  assert.equal(pagesDe('Sans repère.'), null);
  const l = legendesDe(scenes, pagesDe(nouvelles));
  assert.deepEqual(
    l.map((x) => x.lieu),
    ['ch01-s02 b', 'ch01-s02 c'],
  );
  assert.deepEqual(comparer(l, nouvelles), { ecarts: [], coupes: [], fin: '' });
  assert.equal(legendesDe(scenes, null).length, 3);
});

// Le texte du livre n'est pas dans Git : ces deux contrôles ne disent rien là où il manque.
const presentes = lireLegendes();
const absentes = !Object.keys(presentes).length && 'aucune légende sur cette machine';
test('chaque légende a son plan, dans le même ordre', { skip: absentes }, async () => {
  for (const [scene, l] of Object.entries(presentes)) {
    const { default: s } = await import(pathToFileURL(join(RACINE, `src/histoire/scenes/${scene}.js`)).href);
    assert.deepEqual(
      Object.keys(l),
      s.plans.map((p) => p.id),
      scene,
    );
  }
});

const transcriptions = Object.values(lireTranscriptions());
test('aucun passage du livre ne part dans Git', { skip: absentes && !transcriptions.length && 'aucun texte du livre sur cette machine' }, () => {
  const mots = (s) => normaliser(s).match(/[\p{L}\d]+/gu) || [];
  const suites = (l, n = 7) => l.slice(n - 1).map((_, i) => l.slice(i, i + n).join(' '));
  const suivi = Object.values(presentes)
    .flatMap((plans) => Object.values(plans).flat())
    .join(' ');
  const livre = new Set([suivi, ...transcriptions].flatMap((s) => suites(mots(s))));
  // Tout ce que Git suit ou suivrait au prochain ajout.
  const fichiers = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: RACINE, encoding: 'utf8' })
    .split('\n')
    .filter((f) => /\.(js|mjs|json|md|html|css|txt|py)$/.test(f) && !f.startsWith('public/') && f !== 'package-lock.json' && existsSync(join(RACINE, f)));
  const fuites = fichiers.flatMap((f) =>
    suites(mots(readFileSync(join(RACINE, f), 'utf8')))
      .filter((s) => livre.has(s))
      .map((s) => `${f} : « ${s} »`),
  );
  assert.deepEqual(fuites, []);
});
