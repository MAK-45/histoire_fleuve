import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { classer } from '../src/assets/recherche.js';
import { STYLES } from '../src/styles/index.js';
import { lireFiches, RACINE, verifierFiche } from '../scripts/fiches.js';

const fiches = await lireFiches();
const premier = (mots) => classer(fiches, mots)[0]?.id;

test('chaque fiche est complète et chaque identifiant unique', () => {
  assert.deepEqual(fiches.flatMap(verifierFiche), []);
  assert.equal(new Set(fiches.map((f) => f.id)).size, fiches.length);
});

test('la recherche comprend les synonymes, l’anglais, les pluriels et les accents oubliés', () => {
  assert.equal(premier('siège'), 'chaise');
  assert.equal(premier('Chaises'), 'chaise');
  assert.equal(premier('canoe'), 'canoe');
  assert.equal(premier('CANOËS'), 'canoe');
  assert.equal(premier('sleep'), 'lit');
  assert.equal(premier('rain'), 'pluie');
  assert.equal(premier('fenetre'), 'fenetre');
  assert.equal(premier('mug café'), 'tasse');
  assert.deepEqual(classer(fiches, 'astronaute'), []);
});

/** Construit un asset hors du navigateur, comme le fait registre.js. */
async function construire(f, style, graine = 0) {
  const { default: modele } = await import(pathToFileURL(join(RACINE, f.dossier, `${style.id}.js`)).href);
  const groupe = new THREE.Group();
  const kit = style.kit(groupe, `${f.id}/${graine}`);
  const animer = modele(kit, Object.fromEntries(Object.entries(f.params || {}).map(([k, p]) => [k, p.defaut])));
  kit.fin();
  return { groupe, animer };
}
function mesurer(groupe) {
  let triangles = 0;
  let somme = 0;
  groupe.updateWorldMatrix(true, true);
  groupe.traverse((o) => {
    if (!o.isMesh) return;
    const { position } = o.geometry.attributes;
    for (const x of position.array) somme += x;
    triangles += ((o.geometry.index?.count ?? position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
  });
  return { triangles, somme, boite: new THREE.Box3().setFromObject(groupe) };
}

for (const f of fiches)
  test(`${f.id} se peint, à sa taille, toujours de la même façon`, async () => {
    const { groupe, animer } = await construire(f, STYLES.peinture);
    const m = mesurer(groupe);
    assert.ok(Number.isFinite(m.somme), 'une position n’est pas un nombre');
    assert.ok(m.triangles > 100 && m.triangles < 120000, `${m.triangles} triangles`);
    const t = m.boite.getSize(new THREE.Vector3());
    // Un effet déborde de sa zone ; un objet, non.
    if (!['effet', 'meteo'].includes(f.categorie))
      for (const [axe, k] of [
        ['x', 'l'],
        ['y', 'h'],
        ['z', 'p'],
      ])
        assert.ok(Math.abs(t[axe] - f.dimensions[k]) < 0.12 + f.dimensions[k] * 0.3, `${k} annoncé ${f.dimensions[k]} m, mesuré ${t[axe].toFixed(2)} m`);
    if (typeof animer === 'function') for (const x of [0, 0.5, 60]) animer(x, 0.1);
    const encore = mesurer((await construire(f, STYLES.peinture)).groupe);
    assert.equal(encore.triangles, m.triangles);
    assert.ok(Math.abs(encore.somme - mesurer((await construire(f, STYLES.peinture)).groupe).somme) < 1e-6, 'deux constructions diffèrent');
  });
