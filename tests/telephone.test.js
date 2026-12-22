import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { RACINE } from '../scripts/fiches.js';
import { equilibrer } from '../src/histoire/telephone/lettres.js';
import { Chargeur } from '../src/vues/telephone/chargeur.js';
import { paroles } from '../src/vues/telephone/phrase.js';
import { Recouvrement, Toile } from '../src/vues/telephone/pinceau.js';

const DOSSIER = join(RACINE, 'src/histoire/telephone');
const lire = async (chemin) => (await import(pathToFileURL(chemin).href)).default;
const cadrages = (await readdir(DOSSIER)).filter((f) => f.startsWith('ch'));

for (const f of cadrages)
  test(`${f} : chaque plan de la scène a son cadrage debout`, async () => {
    const [donnees, scene] = [await lire(join(DOSSIER, f)), await lire(join(RACINE, 'src/histoire/scenes', f))];
    assert.deepEqual(
      Object.keys(donnees),
      scene.plans.map((p) => p.id),
    );
    for (const [plan, d] of Object.entries(donnees)) {
      for (const cadre of [d.cadre, d.manhwa.cadre, d.rouleau.cadre, d.decor.cadre].filter(Boolean))
        assert.ok(cadre.de.length === 3 && cadre.vers.length === 3 && cadre.focale > 10, `${plan} : cadrage incomplet`);
      for (const id of ['ecran', 'manhwa', 'rouleau', 'decor']) assert.ok(d[id], `${plan} : rien pour la proposition ${id}`);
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

test('un texte peint se coupe en lignes voisines, sans mot perdu ni mot seul', () => {
  const longueur = (s) => s.length;
  for (const texte of ['Le chat dort sur la table et la pluie tombe', 'Un deux trois quatre cinq six sept', 'Seul', 'Anticonstitutionnellement parlant, oui']) {
    const lignes = equilibrer(longueur, texte.split(' '), 18);
    assert.equal(lignes.join(' '), texte);
    for (const l of lignes) assert.ok(l.length <= 18 || !l.includes(' '), `ligne trop longue : ${l}`);
  }
  assert.deepEqual(equilibrer(longueur, 'aa bb cc dd ee ff'.split(' '), 14), ['aa bb cc', 'dd ee ff']);
});

/** Un contexte de dessin qui note ce qu'on lui demande. */
const carnet = () => {
  const notes = [];
  const g = new Proxy({}, { get: (_, k) => (k === 'notes' ? notes : (...a) => notes.push([k, ...a])), set: () => true });
  return g;
};

test('un coup de pinceau se redessine à l’identique, et le passage finit par tout couvrir', () => {
  const peindre = (part) => {
    const g = carnet();
    new Recouvrement('essai').dessiner(g, 390, 693, part);
    return g.notes;
  };
  assert.deepEqual(peindre(0.4), peindre(0.4));
  assert.deepEqual(peindre(1), [['fillRect', 0, 0, 390, 693]]);
  assert.equal(peindre(0).filter(([n]) => n === 'fillRect').length, 0);
  assert.ok(peindre(0.7).length > peindre(0.2).length);
  const toile = (bords) => new Toile('essai', { rangs: 10, bords }).rangs;
  const [pleine, trouee] = [toile(() => [0, 1]), toile((v) => (v < 0.3 ? null : [0, 1]))];
  assert.equal(trouee.length, 7);
  assert.deepEqual(trouee, pleine.slice(3), 'réserver un coin de toile ne change pas les autres coups');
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
