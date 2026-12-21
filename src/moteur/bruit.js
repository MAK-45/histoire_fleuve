import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';

const perlin = new ImprovedNoise();

/** Bruit continu entre -1 et 1 environ, identique à chaque exécution. */
export const bruit = (x, y = 0, z = 0) => perlin.noise(x + 31.7, y + 11.3, z + 71.9);

/** Bruit à plusieurs octaves, pour les surfaces organiques. */
export function fbm(x, y, z, octaves = 3) {
  let somme = 0;
  let ampleur = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    somme += ampleur * bruit(x * f, y * f, z * f);
    f *= 2.03;
    ampleur *= 0.5;
  }
  return somme;
}
