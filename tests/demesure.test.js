import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { demesures } from '../src/moteur/demesure.js';
import { grille, mailler } from '../src/moteur/geo.js';
import { KitPeinture, sansFin } from '../src/styles/peinture/kit.js';

/** Un œil à deux mètres du sol, qui regarde droit devant lui, un peu vers le bas. */
function voir(...objets) {
  const scene = new THREE.Scene();
  scene.add(...objets);
  const camera = new THREE.PerspectiveCamera(50, 0.6, 0.1, 120);
  camera.position.set(0, 2, 0);
  camera.lookAt(0, 0, -6);
  return demesures(scene, camera).map((d) => d.nom);
}
const nommer = (nom, o) => Object.assign(o, { name: nom });

test('une tige sans fin se remarque, sauf si sa matière la coupe au bord de l’image', () => {
  const tige = (matiere) => {
    const m = nommer('tige', new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0155, 0.0155, 160, 5, 1, true), matiere, 2));
    [-3, -8].forEach((z, i) => m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(1, 0, z)));
    return m;
  };
  assert.deepEqual(voir(tige(new THREE.MeshBasicMaterial())), ['tige']);
  assert.deepEqual(voir(tige(sansFin())), []);
});

test('un sol d’une seule pièce se remarque ; en carreaux, il passe', () => {
  const sol = (geo) => nommer('sol', new THREE.Mesh(geo, new THREE.MeshBasicMaterial()));
  const plan = () => grille(1, 1, (u, v, p) => p.set((u - 0.5) * 60, 0, (0.5 - v) * 60));
  assert.deepEqual(voir(sol(plan())), ['sol']);
  assert.deepEqual(voir(sol(mailler(plan(), 3))), []);
});

test('un long trait fin se pose en morceaux, exactement au même endroit', () => {
  const k = new KitPeinture(new THREE.Group(), 'essai');
  k.coup(
    [30, 0, -30].map((z) => [0.3, 0, z]),
    [0, 1, 0],
    0.02,
    '#808080',
    { poils: 1 },
  );
  const trait = nommer('trait', k.fin());
  assert.deepEqual(voir(trait), []);
  const { array, count } = trait.children[0].geometry.attributes.position;
  const bord = Array.from({ length: count / 2 }, (_, i) => new THREE.Vector3().fromArray(array, i * 6)).sort((a, b) => a.z - b.z);
  assert.ok(bord.length > 50, `${bord.length} rangs`);
  // Un seul coude, au point d'appui du milieu : tous les autres rangs sont sur la ligne.
  const p = new THREE.Vector3();
  const coudes = bord.slice(1, -1).filter((b, i) => new THREE.Line3(bord[i], bord[i + 2]).closestPointToPoint(b, true, p).distanceTo(b) > 1e-5);
  assert.equal(coudes.length, 1);
});
