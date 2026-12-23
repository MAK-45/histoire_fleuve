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

/** Les points peints de l'objet autour d'une prise de sa fiche, dans les axes de la pièce qui la porte. */
function autour(groupe, { dans, p }, loin) {
  const piece = dans ? groupe.getObjectByName(dans) : groupe;
  const vers = piece.matrixWorld.clone().invert();
  const la = new THREE.Vector3(...p);
  const points = [];
  groupe.traverse((o) => {
    const { position } = o.isMesh ? o.geometry.attributes : {};
    for (let i = 0; i < (position?.count ?? 0); i++) {
      const q = new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld).applyMatrix4(vers).sub(la);
      if (q.length() < loin) points.push(q);
    }
  });
  return points;
}
/** La main se ferme là où est l'objet : la distance de sa matière au point tenu, comparée à ce que la fiche annonce. */
function verifierPrise(groupe, nom, prise) {
  const { par, rayon, largeur, epaisseur, axe = [0, 1, 0], haut = [0, 1, 0], normale = [0, 1, 0] } = prise;
  const median = (l) => l.sort((a, b) => a - b)[Math.floor(l.length / 2)];
  const jauge = rayon ?? (largeur ?? epaisseur ?? 0.04) / 2;
  const points = autour(groupe, prise, 2.2 * jauge + 0.04);
  assert.ok(points.length > 20, `prise ${nom} : rien à cet endroit`);
  if (['barre', 'entre'].includes(par)) {
    // Le tour de la barre, sur quelques centimètres de haut ; entre deux paumes, celui de l'objet rond ou ses deux flancs.
    const a = new THREE.Vector3(...(par === 'entre' ? [0, 1, 0] : axe)).normalize();
    const tour = points.filter((q) => Math.abs(q.dot(a)) < 0.035).map((q) => q.clone().addScaledVector(a, -q.dot(a)).length());
    assert.ok(Math.abs(median(tour) - jauge) < 0.006 + 0.2 * jauge, `prise ${nom} : rayon annoncé ${jauge} m, mesuré ${median(tour).toFixed(3)} m`);
  } else if (['bord', 'plat', 'porter'].includes(par)) {
    // La paume se pose sur le dessus, ou sous l'objet : sa matière s'arrête là.
    const n = new THREE.Vector3(...(par === 'bord' ? haut : par === 'plat' ? normale : [0, -1, 0]));
    const bout = Math.max(...points.filter((q) => q.clone().addScaledVector(n, -q.dot(n)).length() < 0.04 + jauge).map((q) => q.dot(n)));
    assert.ok(Math.abs(bout) < 0.02, `prise ${nom} : la main serait à ${(bout * 100).toFixed(1)} cm de l’objet`);
  } else {
    const pres = Math.min(...points.map((q) => Math.abs(q.length() - jauge)));
    assert.ok(pres < 0.006, `prise ${nom} : l’objet est à ${(pres * 100).toFixed(1)} cm des doigts`);
  }
}

for (const f of fiches)
  test(`${f.id} se peint, à sa taille, toujours de la même façon, et se tient par où le dit sa fiche`, async () => {
    const { groupe, animer } = await construire(f, STYLES.peinture);
    const m = mesurer(groupe);
    for (const [nom, prise] of Object.entries(f.prises ?? {})) verifierPrise(groupe, nom, prise);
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
