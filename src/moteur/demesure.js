/**
 * Les facettes démesurées : celles qui, vues par la caméra, filent à des dizaines de fois la taille de l'image, presque
 * toujours parce qu'un bout passe derrière elle. L'ordinateur les coupe au bord ; la puce de certains téléphones s'y trompe
 * et remplit de leur couleur, le temps d'une image, tout un carreau de l'écran. Les tiges rouges des dormeurs, hautes de
 * 160 mètres, ont ainsi clignoté sur Chrome.
 *
 * Trois remèdes, qui ne changent pas l'image : `mailler(geo, 3)` pour un sol, un mur, une étendue d'eau ; la matière
 * `sansFin()` pour une tige verticale sans fin ; rien pour les touches du kit, qui se découpent toutes seules.
 */
import * as THREE from 'three';

/** Au-delà de tant de fois la moitié de l'image, une facette est démesurée. */
export const LIMITE = 20;

/** [{ nom, facettes, fois }] : les objets de la scène dont des facettes dépassent la limite, et de combien au pire. */
export function demesures(scene, camera, limite = LIMITE) {
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const vue = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const m = new THREE.Matrix4();
  const place = new THREE.Matrix4();
  const boule = new THREE.Sphere();
  const champ = new THREE.Frustum().setFromProjectionMatrix(vue);
  const trouves = new Map();
  scene.traverseVisible((o) => {
    // Une tige sans fin est déjà coupée par sa matière ; un corps souple n'a que de petites facettes.
    if (!o.isMesh || o.isSkinnedMesh || o.material.defines?.SANS_FIN) return;
    const g = o.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
      m.copy(o.matrixWorld);
      if (o.isInstancedMesh) {
        o.getMatrixAt(i, place);
        m.multiply(place);
      }
      boule.copy(g.boundingSphere).applyMatrix4(m);
      if (!champ.intersectsSphere(boule)) continue;
      const { facettes, fois } = mesurer(g, m.premultiply(vue), camera.near, limite);
      if (!facettes) continue;
      const nom = nommer(o);
      const t = trouves.get(nom) ?? { nom, facettes: 0, fois: 0 };
      trouves.set(nom, { nom, facettes: t.facettes + facettes, fois: Math.max(t.fois, fois) });
    }
  });
  return [...trouves.values()];
}

/** Un objet sans nom porte celui de l'asset ou du groupe qui le contient. */
function nommer(o) {
  for (let q = o; q; q = q.parent) if (q.name) return q.name;
  return 'objet sans nom';
}

/** Compte les facettes d'une géométrie qui dépassent la limite. m : du repère de l'objet à l'image. */
function mesurer(g, { elements: e }, pres, limite) {
  const pos = g.attributes.position;
  const ix = g.index;
  const n = pos.count;
  const p = new Float64Array(n * 4);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    for (let k = 0; k < 4; k++) p[i * 4 + k] = e[k] * x + e[k + 4] * y + e[k + 8] * z + e[k + 12];
  }
  let facettes = 0;
  let fois = 0;
  const total = ix ? ix.count : n;
  for (let t = 0; t < total; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => (ix ? ix.getX(t + k) : t + k) * 4);
    if (dehors(p, a, b, c)) continue;
    const f = Math.max(etendue(p, a, b, pres), etendue(p, b, c, pres), etendue(p, c, a, pres));
    if (f > limite) facettes++;
    fois = Math.max(fois, f);
  }
  return { facettes, fois };
}

/** Une facette dont les trois sommets sont au-delà d'un même bord n'est jamais dessinée. */
function dehors(p, a, b, c) {
  for (let k = 0; k < 3; k++) {
    if (p[a + k] > p[a + 3] && p[b + k] > p[b + 3] && p[c + k] > p[c + 3]) return true;
    if (p[a + k] < -p[a + 3] && p[b + k] < -p[b + 3] && p[c + k] < -p[c + 3]) return true;
  }
  return false;
}

/** Jusqu'où va l'arête de a à b, comptée depuis le centre en moitiés d'image, une fois coupée devant l'œil. */
function etendue(p, a, b, pres) {
  let f = 0;
  if (p[a + 3] >= pres) f = Math.max(Math.abs(p[a]), Math.abs(p[a + 1])) / p[a + 3];
  if (p[a + 3] >= pres !== p[b + 3] >= pres) {
    const s = (pres - p[a + 3]) / (p[b + 3] - p[a + 3]);
    for (const k of [0, 1]) f = Math.max(f, Math.abs(p[a + k] + s * (p[b + k] - p[a + k])) / pres);
  }
  return f;
}
