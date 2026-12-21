import * as THREE from 'three';

/**
 * Projecteur directionnel dont l'ombre est cadrée sur un sujet de rayon donné.
 * n > 1 : plusieurs lampes légèrement décalées se partagent l'intensité. L'ombre devient nette
 * au contact et floue au loin, comme sous une vraie boîte à lumière de studio.
 */
export function projecteur(
  scene,
  {
    depuis = [2, 3, 2],
    vers = [0, 0.4, 0],
    couleur = 0xffffff,
    intensite = 3,
    rayon = 1.6,
    n = 1,
    etendue = 0.25,
    carte = 1024,
    flou = 2,
    biais = -0.0006,
    biaisNormal = 0.012,
    ombre = true,
  } = {},
) {
  const groupe = new THREE.Group();
  groupe.name = 'projecteur';
  const cible = new THREE.Object3D();
  cible.position.set(...vers);
  groupe.add(cible);
  const dir = new THREE.Vector3(...depuis).sub(cible.position);
  const distance = Math.max(dir.length(), rayon * 2.5);
  dir.normalize();
  const cote = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
  const haut = dir.clone().cross(cote);
  for (let i = 0; i < n; i++) {
    const lampe = new THREE.DirectionalLight(couleur, intensite / n);
    const a = i * 2.399963;
    const r = n === 1 ? 0 : etendue * Math.sqrt((i + 0.5) / n);
    lampe.position
      .copy(dir)
      .addScaledVector(cote, Math.cos(a) * r)
      .addScaledVector(haut, Math.sin(a) * r)
      .normalize()
      .multiplyScalar(distance)
      .add(cible.position);
    lampe.target = cible;
    if (ombre) {
      lampe.castShadow = true;
      lampe.shadow.mapSize.set(carte, carte);
      lampe.shadow.radius = flou;
      lampe.shadow.bias = biais;
      lampe.shadow.normalBias = biaisNormal;
      const c = lampe.shadow.camera;
      c.left = c.bottom = -rayon;
      c.right = c.top = rayon;
      c.near = 0.05;
      c.far = distance + rayon * 2.5;
      c.updateProjectionMatrix();
    }
    groupe.add(lampe);
  }
  scene.add(groupe);
  return groupe;
}

/** Lumière d'ambiance ciel / sol. */
export function ambiance(scene, ciel = 0xffffff, sol = 0x888888, intensite = 1) {
  const l = new THREE.HemisphereLight(ciel, sol, intensite);
  scene.add(l);
  return l;
}
