// Nuées de particules animées par la carte graphique : pluie, sable, braises,
// poussière, gouttes, lignes de vent. Tout est calculé à partir du temps : la
// case peut revenir en arrière ou se figer sans rien perdre.

import { BufferAttribute, BufferGeometry, Mesh } from "three";
import { effet, enEffet } from "./matieres.js";
import { alea } from "./outils.js";

/**
 *   nombre    nombre de particules
 *   largeur, longueur   taille d'un grain en mètres
 *   mini      épaisseur minimale à l'écran, en pixels : le trait reste visible de loin
 *   sommet    GLSL qui calcule, à partir de « g » (4 nombres aléatoires entre 0
 *             et 1) et de uTemps : vec3 centre, vec3 axe (direction du trait,
 *             nulle pour un grain rond), float vie (opacité)
 *   fragment  GLSL facultatif : vUv de -1 à 1, « vie » dans vVariante
 * Les autres options sont celles de effet().
 */
export function nuee({
  nombre = 100,
  graine = 1,
  largeur = 0.01,
  longueur = 0.1,
  mini = 0,
  sommet = "",
  fragment = "alpha = smoothstep( 1.0, 0.2, length( vUv ) );",
  tete = "",
  ...options
}) {
  const tirage = alea(graine);
  const coins = new Float32Array(nombre * 12);
  const grains = new Float32Array(nombre * 16);
  const uv = new Float32Array(nombre * 8);
  const index = [];
  for (let i = 0; i < nombre; i++) {
    const g = [tirage(), tirage(), tirage(), tirage()];
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].forEach(([x, y], j) => {
      const k = i * 4 + j;
      coins.set([x, y, 0], k * 3);
      uv.set([x, y], k * 2);
      grains.set(g, k * 4);
    });
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(coins, 3));
  geo.setAttribute("normal", new BufferAttribute(new Float32Array(nombre * 12), 3));
  geo.setAttribute("uv", new BufferAttribute(uv, 2));
  geo.setAttribute("grain", new BufferAttribute(grains, 4));
  geo.setIndex(index);
  const matiere = effet({ ...options, tete, fragment });
  matiere.uniforms.uGrain = { value: [largeur, longueur] };
  matiere.vertexShader = /* glsl */ `
    uniform float uTemps;
    uniform float uPx;
    uniform vec2 uVue;
    uniform vec2 uGrain;
    attribute vec4 grain;
    varying vec2 vUv;
    varying vec3 vNormale;
    varying vec3 vVue;
    varying vec3 vLocal;
    varying float vVariante;
    ${tete}
    void main() {
      vec4 g = grain;
      vec3 centre = vec3( 0.0 );
      vec3 axe = vec3( 0.0 );
      float vie = 1.0;
      float taille = 1.0;
      ${sommet}
      vLocal = centre;
      vec4 mv = modelViewMatrix * vec4( centre, 1.0 );
      vec2 dir = ( modelViewMatrix * vec4( axe, 0.0 ) ).xy;
      float l = length( dir );
      dir = l > 0.0001 ? dir / l : vec2( 0.0, 1.0 );
      vec2 cote = vec2( dir.y, - dir.x );
      float demi = l > 0.0001 ? uGrain.y * max( 0.15, min( 1.0, l ) ) : uGrain.x;
      float large = uGrain.x * taille;
      ${mini ? `large = max( large, ${mini.toFixed(2)} * uPx * - mv.z / ( projectionMatrix[1][1] * uVue.y ) );` : ""}
      mv.xy += cote * position.x * large + dir * position.y * demi * taille;
      vUv = uv;
      // Un grain collé à l'objectif s'efface au lieu de barrer l'image
      vVariante = vie * smoothstep( uGrain.y * 1.2, uGrain.y * 4.0, - mv.z );
      vVue = vec3( mv.xy, - mv.z );
      vNormale = vec3( 0.0, 0.0, 1.0 );
      gl_Position = projectionMatrix * mv;
    }`;
  matiere.fragmentShader = matiere.fragmentShader.replace(
    "alpha *= uOpacite",
    "alpha *= vVariante;\n        alpha *= uOpacite",
  );
  return enEffet(new Mesh(geo, matiere));
}
