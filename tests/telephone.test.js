import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { RACINE } from '../scripts/fiches.js';
import { Chargeur } from '../src/vues/telephone/chargeur.js';
import { paroles } from '../src/vues/telephone/phrase.js';
import { Toile } from '../src/vues/telephone/pinceau.js';

const lire = async (chemin) => (await import(pathToFileURL(join(RACINE, 'src/histoire', chemin)).href)).default;
const scenes = (await readdir(join(RACINE, 'src/histoire/scenes'))).filter((f) => f.startsWith('ch'));
const CADRE = ['de', 'vers', 'focale', 'derive', 'periode', 'haut', 'repere', 'roulis', 'pres', 'ampleur'];

for (const f of scenes)
  test(`${f} : chaque plan a sa prise de vue debout`, async () => {
    const [prises, scene] = await Promise.all([lire(`telephone/${f}`).catch(() => ({})), lire(`scenes/${f}`)]);
    assert.deepEqual(
      Object.keys(prises),
      scene.plans.map((p) => p.id),
      `à écrire dans src/histoire/telephone/${f} (voir .claude/skills/cadrer-telephone)`,
    );
    for (const [plan, { format, cadre = {}, texte, vides = [], sansTiges = [], ajuster, ...autre }] of Object.entries(prises)) {
      assert.deepEqual(Object.keys(autre), [], `${plan} : réglage inconnu`);
      assert.ok(format >= 0.45 && format <= 1.3, `${plan} : format ${format}, à garder entre 0,45 et 1,3`);
      assert.deepEqual(
        Object.keys(cadre).filter((c) => !CADRE.includes(c)),
        [],
        `${plan} : réglage de caméra inconnu`,
      );
      for (const point of [cadre.de, cadre.vers].filter(Boolean)) assert.ok(point.length === 3 && point.every(Number.isFinite), `${plan} : point de caméra incomplet`);
      assert.ok((texte.haut === undefined) !== (texte.bas === undefined), `${plan} : le texte va en haut ou en bas`);
      assert.ok((texte.haut ?? texte.bas) >= 6 && texte.x >= 6 && texte.x + texte.l <= 96, `${plan} : le texte touche le bord`);
      for (const c of vides) assert.equal(c.length, 3, `${plan} : un dormeur retiré se donne par [i, j, k]`);
      for (const c of sansTiges) assert.equal(c.length, 2, `${plan} : une tige retirée se donne par [i, k]`);
      assert.ok(ajuster === undefined || typeof ajuster === 'function', `${plan} : ajuster est une fonction`);
    }
  });

test('séparer le récit des paroles garde chaque mot à sa place', () => {
  const texte = 'Il cria : « Viens ! » Personne ne bougea. « Alors reste », dit-elle.';
  const m = paroles(texte);
  assert.deepEqual(
    m.map((x) => x.parole),
    [false, true, false, true, false],
  );
  assert.equal(m.map((x) => (x.parole ? `« ${x.texte} »` : x.texte)).join(' '), texte.replace('», dit', '» , dit'));
});

/** Un contexte de dessin qui note ce qu'on lui demande. */
const carnet = () => {
  const notes = [];
  return new Proxy({}, { get: (_, k) => (k === 'notes' ? notes : (...a) => notes.push([k, ...a])), set: () => true });
};

test('une toile se repeint à l’identique, rang après rang, et réserver un coin ne change pas le reste', () => {
  const peindre = (partDe) => {
    const g = carnet();
    new Toile('essai', { rangs: 10 }).dessiner(g, 390, 600, partDe);
    return g.notes;
  };
  assert.deepEqual(peindre(), peindre());
  assert.equal(peindre(() => 0).length, 0);
  const coups = (partDe) => peindre(partDe).filter(([n]) => n === 'fillRect').length;
  assert.ok(coups((v) => (v < 0.5 ? 1 : 0)) < coups());
  const rangs = (bords) => new Toile('essai', { rangs: 10, bords }).rangs;
  const [pleine, trouee] = [rangs(() => [0, 1]), rangs((v) => (v < 0.3 ? null : [0, 1]))];
  assert.deepEqual(trouee, pleine.slice(3));
});

/** Des images qui notent leur vie ; chacune met quelques instants à s'installer. */
const images = (n, { lente = 5 } = {}) =>
  Array.from({ length: n }, (_, i) => ({
    i,
    plateau: null,
    allumages: 0,
    annoncer() {
      this.annoncee = true;
    },
    async allumer() {
      this.allumages++;
      await new Promise((r) => setTimeout(r, lente));
      if (this.casse) throw new Error('décor en panne');
      this.plateau = {};
    },
    eteindre() {
      this.plateau = null;
    },
  }));
const directes = (v) => v.filter((x) => x.plateau).map((x) => x.i);
const calme = (c) =>
  new Promise((r) =>
    (function voir() {
      c.occupe ? setTimeout(voir, 2) : r();
    })(),
  );

test('on garde l’image en cours et la suivante ; celle qu’on quitte est rendue', async () => {
  const v = images(5);
  const c = new Chargeur(v);
  c.viser([0, 1]);
  await calme(c);
  assert.deepEqual(directes(v), [0, 1]);
  assert.ok(!v[2].annoncee, 'la troisième affiche n’est pas encore demandée');
  c.viser([1, 2]);
  assert.deepEqual(directes(v), [1], 'la première part tout de suite');
  await calme(c);
  assert.deepEqual(directes(v), [1, 2]);
  c.viser([1, 0]);
  await calme(c);
  assert.deepEqual(directes(v), [0, 1], 'en remontant, la suivante est celle d’avant');
  c.liberer();
  assert.deepEqual(directes(v), []);
});

test('un défilement rapide n’installe pas les images déjà passées', async () => {
  const v = images(6);
  const c = new Chargeur(v);
  c.viser([0, 1]);
  c.viser([1, 2]);
  c.viser([4, 5]);
  await calme(c);
  assert.deepEqual(directes(v), [4, 5]);
  assert.deepEqual(
    v.map((x) => x.allumages),
    [1, 0, 0, 0, 1, 1],
  );
});

test('quitter la lecture pendant une installation rend l’image et se tait', async () => {
  const v = images(2);
  const nouvelles = [];
  const c = new Chargeur(v, { au: (x, etat) => nouvelles.push(`${x.i} ${etat}`) });
  c.viser([0, 1]);
  await new Promise((r) => setTimeout(r, 2));
  c.liberer();
  const avant = [...nouvelles];
  await calme(c);
  assert.deepEqual(directes(v), []);
  assert.deepEqual(nouvelles, avant);
});

test('une image en panne garde son affiche et n’arrête pas les autres', async (t) => {
  t.mock.method(console, 'error', () => {});
  const v = images(3);
  v[0].casse = true;
  const c = new Chargeur(v);
  c.viser([0, 1]);
  await calme(c);
  assert.deepEqual(directes(v), [1]);
  assert.equal(v[0].allumages, 1, 'elle n’est pas retentée en boucle');
});
