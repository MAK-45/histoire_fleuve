import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { RACINE } from '../scripts/fiches.js';
import { Chargeur } from '../src/vues/telephone/chargeur.js';
import { sensDuGeste } from '../src/vues/telephone/gestes.js';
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
  assert.equal(m.map((x) => x.texte).join(' '), texte);
  assert.ok(m[3].texte.endsWith('»,'), 'la virgule reste avec la parole : aucune ligne ne commence par elle');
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

/** Un contexte de dessin qui retient ses formes, pour demander ensuite si un point est peint. */
const peinture = () => {
  let m = [1, 0, 0, 1, 0, 0];
  let trace = [];
  const [pile, formes] = [[], []];
  const suivre = ([a, b, c, d, e, f]) =>
    (m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]);
  const point = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  /** De quel côté de chaque arête tombe le point : toujours le même, il est dedans. */
  const dedans = (f, x, y) => {
    const cotes = f.map(([ax, ay], i) => {
      const [bx, by] = f[(i + 1) % f.length];
      return (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    });
    return cotes.every((c) => c >= 0) || cotes.every((c) => c <= 0);
  };
  return {
    save: () => pile.push(m),
    restore: () => (m = pile.pop()),
    translate: (x, y) => suivre([1, 0, 0, 1, x, y]),
    scale: (x, y) => suivre([x, 0, 0, y, 0, 0]),
    rotate: (t) => suivre([Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0]),
    fillRect: (x, y, l, e) => formes.push([point(x, y), point(x + l, y), point(x + l, y + e), point(x, y + e)]),
    beginPath: () => (trace = []),
    moveTo: (x, y) => trace.push(point(x, y)),
    lineTo: (x, y) => trace.push(point(x, y)),
    fill: () => formes.push(trace),
    peint: (x, y) => formes.some((f) => dedans(f, x, y)),
  };
};

test('entre deux coups de pinceau, aucune fente de toile nue ne traverse l’image', () => {
  const [w, h] = [360, 720];
  for (const graine of ['ch01-s03/souffle', 'ch01-s05/terreur', 'ch01-s04/broche', 'ch01-s07/asiatique', ...Array.from({ length: 8 }, (_, i) => `essai-${i}`)]) {
    const g = peinture();
    new Toile(graine, { rangs: 32 }).dessiner(g, w, h);
    for (const x of [0.2, 0.35, 0.5, 0.65, 0.8])
      for (let y = h * 0.03; y < h * 0.97; y += 0.4) assert.ok(g.peint(x * w, y), `${graine} : toile nue à ${Math.round(x * 100)} % de la largeur, ${y.toFixed(0)} px`);
  }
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

test('un balayage vertical tourne une seule image et un geste hésitant laisse la page en place', () => {
  for (const hauteur of [280, 620, 920]) {
    assert.equal(sensDuGeste(0, -hauteur, hauteur), 1);
    assert.equal(sensDuGeste(12, 72, hauteur), -1);
    assert.equal(sensDuGeste(-10, -20, hauteur), 0);
    assert.equal(sensDuGeste(140, -120, hauteur), 0);
    assert.equal(sensDuGeste(0, 0, hauteur), 0);
  }
});

test('trois affiches en avance et une en retour, dans les deux sens et après un saut', async () => {
  const v = images(10);
  const c = new Chargeur(v);
  for (const image of v) {
    image.prete = true;
    image.oublier = () => {
      image.annoncee = false;
    };
  }
  const proches = () => v.filter((x) => x.annoncee).map((x) => x.i);
  c.anticiper(1, 1);
  assert.deepEqual(proches(), [0, 1, 2, 3, 4]);
  c.anticiper(7, -1);
  assert.deepEqual(proches(), [4, 5, 6, 7, 8]);
  c.anticiper(9, 1);
  assert.deepEqual(proches(), [8, 9]);
  c.animer(9, 1);
  await calme(c);
  assert.deepEqual(directes(v), [9]);
  c.liberer();
  assert.deepEqual(proches(), []);
});

test('la peinture passe avant la 3D et une affiche suffit en pause', async () => {
  const v = images(6);
  for (const image of v) {
    image.prete = true;
    image.fixe = { naturalWidth: 360 };
    image.st = { pause: true };
    image.oublier = () => {};
  }
  const c = new Chargeur(v);
  c.anticiper(0, 1);
  c.anticiper(1, 1);
  c.animer(1, 1);
  await calme(c);
  assert.deepEqual(directes(v), []);
  v[1].st.pause = false;
  c.animer(1, 1);
  await calme(c);
  assert.deepEqual(directes(v), [1]);
  v[2].prete = false;
  c.animer(1, 1);
  await calme(c);
  assert.deepEqual(directes(v), [1, 2]);
  c.liberer();
});

test('quitter pendant un geste annule la préparation différée du plateau', async () => {
  const v = images(2);
  const c = new Chargeur(v);
  c.anticiper(0, 1);
  c.liberer();
  await new Promise((r) => setTimeout(r, 120));
  assert.equal(v[0].allumages, 0);
});
