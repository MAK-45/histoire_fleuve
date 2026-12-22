// Matières communes à tous les assets.
//
//   encre({ couleur })   matière opaque, éclairée en aplats, cernée d'un trait
//   effet({ … })         voile lumineux ou transparent posé par-dessus l'encrage
//
// Règle : un asset n'utilise que ces deux fabriques. C'est ce qui donne le même
// style « BD encrée » à toute la bibliothèque.

import {
  AdditiveBlending,
  Color,
  DoubleSide,
  FrontSide,
  MeshToonMaterial,
  NormalBlending,
  ShaderMaterial,
} from "three";

/** Couleur sRGB → triplet linéaire, pour les teintes de Sculpture. */
export const teinte = (couleur) => {
  const c = new Color(couleur);
  return [c.r, c.g, c.b];
};

let compteur = 0;
/** Identifiant de contour : deux pièces d'identifiants différents sont séparées par un trait. */
export const nouvelId = () => {
  compteur = (compteur + 37) % 251;
  return (compteur + 2) / 255;
};

const PALIERS = /* glsl */ `
uniform vec3 uPaliers; // seuil demi-teinte, seuil lumière, valeur de la demi-teinte
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
  float d = dot( normal, lightDirection );
  float w = max( fwidth( d ), 0.012 );
  float demi = smoothstep( uPaliers.x - w, uPaliers.x + w, d );
  float plein = smoothstep( uPaliers.y - w, uPaliers.y + w, d );
  return vec3( demi * mix( uPaliers.z, 1.0, plein ) );
}
`;

const ENTETE = /* glsl */ `
layout(location = 1) out highp vec4 gTrait;
uniform float uId;
uniform float uHachure;
#ifdef ID_INSTANCE
  flat in float vIdInstance;
#endif
`;

// Désagrégation : le grain suit la position au repos, donc deux corps de même
// squelette (ancien et nouveau) se complètent exactement.
const DISSOLUTION_TETE = /* glsl */ `
#ifdef DISSOLUTION
  uniform vec4 uDissoudre;
  varying vec3 vRepos;
  float hD( vec3 p ) { p = fract( p * 0.3183 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
  float nD( vec3 x ) {
    vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
    return mix( mix( mix( hD( i ), hD( i + vec3( 1, 0, 0 ) ), f.x ), mix( hD( i + vec3( 0, 1, 0 ) ), hD( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
      mix( mix( hD( i + vec3( 0, 0, 1 ) ), hD( i + vec3( 1, 0, 1 ) ), f.x ), mix( hD( i + vec3( 0, 1, 1 ) ), hD( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
  }
#endif
`;
const DISSOLUTION = /* glsl */ `
#ifdef DISSOLUTION
  float gD = nD( vRepos * 22.0 ) * 0.65 + nD( vRepos * 61.0 ) * 0.35;
  gD = mix( gD, clamp( vRepos.y / uDissoudre.w, 0.0, 1.0 ) * 0.84 + gD * 0.16, uDissoudre.z );
  float eD = ( gD - ( uDissoudre.x * 1.16 - 0.08 ) ) * uDissoudre.y;
  if ( eD < 0.0 ) discard;
  diffuseColor.rgb = mix( vec3( 1.0, 0.86, 0.62 ), diffuseColor.rgb, smoothstep( 0.0, 0.035, eD ) );
#endif
`;

const SORTIE = /* glsl */ `
  vec3 poids = vec3( 0.299, 0.587, 0.114 );
  float eclat = dot( outgoingLight, poids ) / max( dot( diffuseColor.rgb, poids ), 0.004 );
  float idTrait = uId;
  #ifdef ID_INSTANCE
    idTrait = floor( vIdInstance * 255.0 + 0.5 ) / 255.0;
  #endif
  gTrait = vec4( normalize( normal ).xy * 0.5 + 0.5, idTrait, mix( 1.0, clamp( eclat, 0.0, 1.0 ), uHachure ) );
`;

/**
 * Matière opaque encrée.
 *   couleur   couleur de base
 *   lueur     0 à 1 : part de la couleur visible même dans le noir
 *   hachure   0 à 1 : intensité des hachures dans l'ombre
 *   id        identifiant de contour partagé (pour souder deux pièces)
 *   paliers   [seuil demi-teinte, seuil lumière, valeur de demi-teinte]
 *   sommets   true si la géométrie porte ses propres couleurs
 *   double    true pour voir les deux faces
 *   idInstance true si la géométrie porte un attribut aId par instance
 *   dissolution uniforme { value: Vector4 } : avancée 0 à 1, sens (1 disparaît,
 *             -1 apparaît), part de la hauteur (0 à 1), hauteur de référence (m)
 *   decalage  [x, y, z] : place d'une pièce rapportée dans le corps au repos, pour
 *             qu'elle se dissolve à sa hauteur
 *   greffe    { uniforms, sommetTete, sommet, fragmentTete, couleur } GLSL ajouté
 */
export function encre({
  couleur = 0xffffff,
  lueur = 0,
  couleurLueur = null,
  hachure = 1,
  id = nouvelId(),
  paliers = [0.02, 0.45, 0.6],
  sommets = false,
  double = false,
  idInstance = false,
  dissolution = null,
  decalage = [0, 0, 0],
  greffe = null,
} = {}) {
  const base = new Color(couleur);
  const m = new MeshToonMaterial({
    color: base,
    emissive: new Color(couleurLueur ?? 0xffffff),
    emissiveIntensity: lueur,
    vertexColors: sommets,
    side: double ? DoubleSide : FrontSide,
  });
  const propres = {
    uId: { value: id },
    uHachure: { value: hachure },
    uPaliers: { value: paliers },
    ...(dissolution && { uDissoudre: dissolution, uDecalage: { value: decalage } }),
    ...greffe?.uniforms,
  };
  m.userData.uniforms = propres;
  if (idInstance) m.defines = { ...m.defines, ID_INSTANCE: 1 };
  if (dissolution) m.defines = { ...m.defines, DISSOLUTION: 1 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, propres);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${ENTETE}\n${DISSOLUTION_TETE}\n${greffe?.fragmentTete ?? ""}`)
      .replace("#include <gradientmap_pars_fragment>", PALIERS)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        ${greffe?.couleur ?? ""}
        ${DISSOLUTION}
        ${couleurLueur ? "" : "totalEmissiveRadiance *= diffuseColor.rgb;"}`,
      )
      .replace("#include <dithering_fragment>", SORTIE);
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        #ifdef ID_INSTANCE
          attribute float aId;
          flat out float vIdInstance;
        #endif
        #ifdef DISSOLUTION
          varying vec3 vRepos;
          uniform vec3 uDecalage;
        #endif
        ${greffe?.sommetTete ?? ""}`,
      )
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${greffe?.normale ?? ""}`)
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        #ifdef ID_INSTANCE
          vIdInstance = aId;
        #endif
        #ifdef DISSOLUTION
          vRepos = position + uDecalage;
        #endif
        ${greffe?.sommet ?? ""}`,
      );
  };
  const cle =
    greffe || couleurLueur
      ? [
          String(!!couleurLueur),
          greffe?.sommetTete,
          greffe?.normale,
          greffe?.sommet,
          greffe?.fragmentTete,
          greffe?.couleur,
        ].join("§")
      : "encre";
  m.customProgramCacheKey = () => cle;
  return m;
}

/** Valeurs partagées par tous les effets : le studio les met à jour avant chaque rendu. */
export const communs = {
  tCouleur: { value: null },
  tProfondeur: { value: null },
  uRT: { value: null },
  uVue: { value: null },
  uProche: { value: 0.05 },
  uLoin: { value: 200 },
  uTemps: { value: 0 },
  uPx: { value: 1 },
  uBrume: { value: null },
};

/** Calque des effets, dessiné après l'encrage. */
export const CALQUE_EFFETS = 1;

const EFFET_TETE = /* glsl */ `
uniform sampler2D tCouleur;
uniform sampler2D tProfondeur;
uniform vec2 uRT;
uniform vec2 uVue;
uniform float uProche;
uniform float uLoin;
uniform float uTemps;
uniform float uPx;
uniform vec3 uBrume;
varying vec2 vUv;
varying vec3 vNormale;
varying vec3 vVue;
varying vec3 vLocal;
varying float vVariante;

/** Distance (m) du décor opaque derrière ce pixel. */
float distanceDecor() {
  float d = texture2D( tProfondeur, gl_FragCoord.xy / uRT ).x;
  return ( uProche * uLoin ) / ( uLoin - d * ( uLoin - uProche ) );
}
/** 0 si l'effet est caché par le décor, 1 s'il est devant, fondu sur la marge. */
float devant( float marge ) {
  return smoothstep( 0.0, marge, distanceDecor() - vVue.z );
}
/** Part de l'effet qui survit à la brume. */
float nettete() {
  return exp( - pow( max( 0.0, vVue.z - uBrume.x ) / uBrume.y, uBrume.z ) );
}
float hachage( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float bruit( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( hachage( i ), hachage( i + vec2( 1, 0 ) ), f.x ), mix( hachage( i + vec2( 0, 1 ) ), hachage( i + 1.0 ), f.x ), f.y );
}
`;

/**
 * Effet transparent (lueur, onde, cocon, poussière, verre…).
 *   fragment  GLSL qui écrit « teinte » (vec3) et « alpha » (float)
 *   sommet    GLSL facultatif qui modifie « p » (position locale)
 *   tete      déclarations GLSL supplémentaires (fragment et sommet)
 *   addition  true pour une lumière qui s'ajoute au dessin
 *   panneau   true : le plan reste tourné vers la caméra (halos, ondes)
 *   avance    rapproche l'effet de la caméra (m), pour qu'il reste sur une surface courbe
 */
export function effet({
  couleur = 0xffffff,
  opacite = 1,
  fragment = "",
  sommet = "",
  tete = "",
  uniforms = {},
  addition = false,
  marge = 0.02,
  points = false,
  taille = 4,
  double = true,
  panneau = false,
  avance = 0,
} = {}) {
  return new ShaderMaterial({
    uniforms: {
      ...communs,
      uCouleur: { value: new Color(couleur) },
      uOpacite: { value: opacite },
      uTaillePoint: { value: taille },
      ...uniforms,
    },
    vertexShader: /* glsl */ `
      uniform float uTemps;
      uniform float uPx;
      uniform float uTaillePoint;
      uniform vec2 uVue;
      varying vec2 vUv;
      varying vec3 vNormale;
      varying vec3 vVue;
      varying vec3 vLocal;
      varying float vVariante;
      ${points ? "attribute float variante;" : ""}
      ${tete}
      void main() {
        vec3 p = position;
        vUv = uv;
        vVariante = ${points ? "variante" : "0.0"};
        ${sommet}
        vLocal = p;
        ${
          panneau
            ? `vec4 mv = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
        mv.xy += p.xy * vec2( length( modelMatrix[0].xyz ), length( modelMatrix[1].xyz ) );`
            : "vec4 mv = modelViewMatrix * vec4( p, 1.0 );"
        }
        ${avance ? `mv.z += ${avance.toFixed(4)};` : ""}
        vVue = vec3( mv.xy, - mv.z );
        vNormale = normalize( normalMatrix * normal );
        gl_Position = projectionMatrix * mv;
        ${points ? "gl_PointSize = max( 1.0, uTaillePoint * projectionMatrix[1][1] * uVue.y * 0.5 / - mv.z );" : ""}
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uCouleur;
      uniform float uOpacite;
      ${EFFET_TETE}
      ${tete}
      void main() {
        vec3 teinte = uCouleur;
        float alpha = 1.0;
        ${points ? "vec2 q = gl_PointCoord * 2.0 - 1.0; float rond = dot( q, q ); if ( rond > 1.0 ) discard;" : ""}
        ${fragment}
        alpha *= uOpacite * devant( ${marge.toFixed(4)} );
        if ( alpha < 0.003 ) discard;
        gl_FragColor = vec4( teinte, alpha );
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: double ? DoubleSide : FrontSide,
    forceSinglePass: true,
    blending: addition ? AdditiveBlending : NormalBlending,
  });
}

/** Range un objet et ses enfants dans le calque des effets. */
export function enEffet(objet) {
  objet.traverse((o) => {
    o.layers.set(CALQUE_EFFETS);
    o.frustumCulled = false;
  });
  return objet;
}

/** Peau : modelé doux, peu de hachures. */
export const peau = (couleur, options) => encre({ couleur, hachure: 0.6, paliers: [-0.12, 0.3, 0.8], ...options });
