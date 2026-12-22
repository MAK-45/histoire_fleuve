import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { RACINE } from '../scripts/fiches.js';
import { grouper, preparer } from '../scripts/livraison.js';
import { decrireScene } from '../scripts/reprendre.js';
import { CHAPITRES } from '../src/histoire/chapitres.js';

const lire = (f) => readFile(join(RACINE, f), 'utf8');

test('l’état du livre lit chaque scène sans l’exécuter, et la lit bien', async () => {
  for (const id of CHAPITRES.flatMap((c) => c.scenes)) {
    const { default: s } = await import(pathToFileURL(join(RACINE, `src/histoire/scenes/${id}.js`)).href);
    assert.deepEqual(decrireScene(id), { id, titre: s.titre, plans: s.plans.map(({ id, page }) => ({ id, page })) });
  }
});

test('la page privée ne reçoit que ce qui a changé et ne perd le texte d’aucune scène', () => {
  const prives = (id, e = 'v1') => ({ [`livre/legendes/${id}.json`]: e, [`affiches/${id}.json`]: e });
  const enLigne = { 'index.html': 'a', 'assets/ch01-x.js': 'b', 'assets/index-x.js': 'c', 'corps/corps.json': 'd', ...prives('ch01-s01') };
  // Une nouvelle session : elle n'a que la deuxième scène.
  const construite = { 'index.html': 'z', 'assets/ch01-y.js': 'y', 'assets/index-x.js': 'c', 'corps/corps.json': 'd', ...prives('ch01-s02') };
  const r = preparer(enLigne, construite, ['ch01-s01', 'ch01-s02']);
  assert.deepEqual(r.envoyer.sort(), ['affiches/ch01-s02.json', 'assets/ch01-y.js', 'index.html', 'livre/legendes/ch01-s02.json']);
  assert.deepEqual(r.retirer, ['assets/ch01-x.js']);
  assert.deepEqual(r.manquent, []);
  assert.deepEqual(r.apres, { ...construite, ...prives('ch01-s01') });
  assert.deepEqual(preparer(r.apres, construite, []).envoyer, [], 'une page à jour ne demande rien');
  assert.deepEqual(preparer({}, construite, ['ch01-s01']).manquent, Object.keys(prives('ch01-s01')));
});

test('un gros envoi se partage, et la page part avec le dernier', () => {
  const taille = (f) => ({ 'index.html': 1, a: 5, b: 5, c: 5 })[f];
  assert.deepEqual(grouper(['index.html', 'a', 'b', 'c'], taille, { fichiers: 9, octets: 11 }), [
    ['a', 'b'],
    ['c', 'index.html'],
  ]);
  assert.deepEqual(grouper(['index.html', 'a', 'b'], taille, { fichiers: 2, octets: 99 }), [['a', 'b'], ['index.html']]);
});

test('une copie neuve du dépôt a tout le code : Git n’écarte aucun fichier utile', () => {
  const ecartes = execFileSync('git', ['ls-files', '-oi', '--exclude-standard', 'src', 'scripts', 'tests', 'docs', 'public', '.claude'], { cwd: RACINE, encoding: 'utf8' });
  const voulus = /(^|\/)(__pycache__|\.DS_Store|Thumbs\.db)(\/|$)|^\.claude\/settings\.local\.json$/;
  assert.deepEqual(
    ecartes.split('\n').filter((f) => f && !voulus.test(f)),
    [],
  );
});

// Une procédure qui cite une commande ou un fichier disparu fait perdre du temps à toutes les sessions suivantes.
const guides = ['CLAUDE.md', 'README.md', ...(await readdir(join(RACINE, '.claude'), { recursive: true })).filter((f) => f.endsWith('.md')).map((f) => `.claude/${f}`)];
const skills = (await readdir(join(RACINE, '.claude/skills'))).sort();
const { scripts } = JSON.parse(await lire('package.json'));
for (const g of guides)
  test(`${g} : commandes, fichiers et skills cités existent`, async () => {
    const texte = await lire(g);
    for (const [, c] of texte.matchAll(/npm run ([\w-]+)/g)) assert.ok(scripts[c], `npm run ${c} n’existe pas`);
    for (const [, f] of texte.matchAll(/`((?:src|scripts|docs|tests|public|\.claude)\/[\w./-]+)`/g)) assert.ok(existsSync(join(RACINE, f)), `${f} n’existe pas`);
    for (const [, f] of texte.matchAll(/\]\((?!https?:)([\w./-]+)\)/g)) assert.ok(existsSync(join(RACINE, dirname(g), f)), `lien mort : ${f}`);
    for (const [, s] of texte.matchAll(/`\/([a-z-]+)(?: [^`]*)?`/g)) assert.ok(skills.includes(s), `la skill /${s} n’existe pas`);
  });

test('chaque skill se présente comme Claude Code l’attend', async () => {
  for (const s of skills) {
    const texte = await lire(`.claude/skills/${s}/SKILL.md`);
    const entete = texte.match(/^---\n([\s\S]*?)\n---\n/)?.[1];
    assert.ok(entete, `${s} : pas d’en-tête`);
    const champ = (c) => entete.match(new RegExp(`^${c}: (.+)$`, 'm'))?.[1] ?? '';
    assert.equal(champ('name'), s);
    assert.ok(champ('description').length > 40 && champ('when_to_use').length > 40, `${s} : dire ce qu’elle fait et quand s’en servir`);
    assert.ok(champ('description').length + champ('when_to_use').length < 1500, `${s} : présentation coupée au-delà de 1536 signes`);
    assert.ok(texte.split('\n').length < 200, `${s} : trop longue, déplacer le détail dans un fichier à part`);
  }
});
