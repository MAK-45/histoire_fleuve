import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { comparer, legendesDe, normaliser, transcrire } from '../scripts/fidelite.js';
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

test('la transcription refaite à partir des légendes leur ressemble, coupes comprises', () => {
  const textes = { 'ch01-s01': { a: 'Le chat dort. […] « Encore ! »', b: ['Il pleut.', 'Elle rit.'] }, 'ch02-s01': { c: 'Ailleurs.' } };
  const l = legendesDe(textes, 'ch01');
  assert.deepEqual(
    l.map((x) => x.lieu),
    ['ch01-s01 a', 'ch01-s01 b'],
  );
  const r = comparer(l, `${transcrire(l)}La suite.`);
  assert.deepEqual([r.ecarts, r.fin], [[], 'la suite.']);
});

// Le texte du livre n'est pas dans Git : ce contrôle ne tourne que chez qui possède les pages.
const textes = join(RACINE, 'livre/textes.json');
test('chaque légende a son plan, dans le même ordre', { skip: !existsSync(textes) && 'livre/textes.json est absent' }, async () => {
  for (const [scene, l] of Object.entries(JSON.parse(readFileSync(textes, 'utf8')))) {
    const { default: s } = await import(pathToFileURL(join(RACINE, `src/histoire/scenes/${scene}.js`)).href);
    assert.deepEqual(
      Object.keys(l),
      s.plans.map((p) => p.id),
      scene,
    );
  }
});

test('aucun passage du livre ne part dans Git', { skip: !existsSync(textes) && 'livre/textes.json est absent' }, () => {
  const mots = (s) => normaliser(s).match(/[\p{L}\d]+/gu) || [];
  const suites = (l, n = 7) => l.slice(n - 1).map((_, i) => l.slice(i, i + n).join(' '));
  // Les légendes, plus la transcription si cette machine l'a encore.
  const pages = join(RACINE, 'livre/texte');
  const legendes = Object.values(JSON.parse(readFileSync(textes, 'utf8'))).flatMap((plans) => Object.values(plans).flat());
  const transcrits = existsSync(pages) ? readdirSync(pages).flatMap((f) => (f.endsWith('.txt') ? readFileSync(join(pages, f), 'utf8') : [])) : [];
  const livre = new Set([legendes.join(' '), ...transcrits].flatMap((s) => suites(mots(s))));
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
