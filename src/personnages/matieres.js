/**
 * Matières réalistes des personnages : peau, yeux, cheveux, tissus, cuir.
 * Elles partent toutes de MeshPhysicalMaterial : elles réagissent donc aux lumières de n'importe quel décor.
 */
import * as THREE from 'three';
import { texture } from './paquet.js';
import { ton } from '../moteur/couleurs.js';

const BRUIT = /* glsl */ `
float hacher3( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
float bruit3( vec3 p ) {
  vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( hacher3( i ), hacher3( i + vec3( 1, 0, 0 ) ), f.x ), mix( hacher3( i + vec3( 0, 1, 0 ) ), hacher3( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
              mix( mix( hacher3( i + vec3( 0, 0, 1 ) ), hacher3( i + vec3( 1, 0, 1 ) ), f.x ), mix( hacher3( i + vec3( 0, 1, 1 ) ), hacher3( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}
// Incline la normale selon une pente mesurée dans la texture (pas de carte de relief à charger).
vec3 incliner( vec3 n, vec3 vue, vec2 uv, vec2 pente ) {
  vec3 q0 = dFdx( vue ), q1 = dFdy( vue ); vec2 s0 = dFdx( uv ), s1 = dFdy( uv );
  vec3 t = ( q0 * s1.y - q1 * s0.y ), b = ( - q0 * s1.x + q1 * s0.x );
  float d = max( dot( t, t ), dot( b, b ) ); if ( d <= 0.0 ) return n;
  float k = inversesqrt( d ) * ( gl_FrontFacing ? 1.0 : - 1.0 );
  return normalize( n - ( t * pente.x + b * pente.y ) * k );
}
`;

/** Remplace un morceau de shader et signale tout de suite s'il a changé de nom dans Three.js. */
function remplacer(source, avant, apres) {
  if (!source.includes(avant)) throw new Error(`Shader Three.js : « ${avant.slice(0, 60)} » introuvable`);
  return source.replace(avant, apres);
}

const BARBE = /* glsl */ `
// 0 : barbe complète, 1 : moustache seule, 2 : bouc et moustache.
float formeBarbe( float z, vec3 p, float modele ) {
  float x = abs( p.x );
  // La moustache s'arrête sous le nez et retombe vers les coins de la bouche.
  float haut = 0.6815 - 0.12 * x;
  z *= 1.0 - smoothstep( haut - 0.0015, haut + 0.0015, p.y ) * smoothstep( 0.11, 0.128, p.z ) * smoothstep( 0.066, 0.030, x ) * step( p.y, 0.72 );
  if ( modele < 0.5 ) return z;
  float moustache = smoothstep( 0.6600, 0.6645, p.y + smoothstep( 0.018, 0.028, x ) * 0.004 ) * smoothstep( 0.0310, 0.0265, x ) * step( 0.12, p.z );
  if ( modele < 1.5 ) return z * moustache;
  return z * max( moustache, smoothstep( 0.031, 0.024, x ) * smoothstep( 0.092, 0.104, p.z ) );
}
`;

const LAMBERT = 'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );';

/** Teintes de peau repères, de la plus foncée (0) à la plus claire (1). */
const TEINTS = ['#2f1b14', '#472b1f', '#684132', '#895d46', '#a9785d', '#c29378', '#d7a88c', '#e6bca1', '#efcbb5'].map((c) => new THREE.Color(c));

export function couleurTeint({ clarte = 0.75, chaleur = 0 } = {}) {
  const x = Math.min(0.9999, Math.max(0, clarte)) * (TEINTS.length - 1);
  const i = Math.floor(x);
  const c = TEINTS[i].clone().lerp(TEINTS[Math.min(i + 1, TEINTS.length - 1)], x - i);
  // Sous-ton : rosé (−1) à doré (+1).
  c.r *= 1 - 0.02 * chaleur;
  c.g *= 1 + 0.045 * chaleur;
  c.b *= 1 - 0.13 * chaleur;
  return c;
}

/** Photo de peau qui convient à l'âge, au teint et au genre. */
export const nomPeau = (adn) => `${adn.age < 42 ? 'jeune' : adn.age < 62 ? 'mur' : 'age'}-${adn.teint.clarte < 0.42 ? 'fonce' : 'clair'}-${adn.genre >= 0.5 ? 'h' : 'f'}`;

export async function matierePeau(adn, images) {
  const nom = nomPeau(adn);
  const age = nom.split('-')[0];
  const map = await texture(`peaux/${nom}.webp`, { couleur: true });
  const cheveux = grisonner(adn.cheveux.couleur, adn.cheveux.gris);
  const barbe = adn.barbe || {};
  const m = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.55,
    specularIntensity: 0.7,
    clearcoat: 0.07,
    clearcoatRoughness: 0.35,
  });
  const u = {
    uTeint: { value: couleurTeint(adn.teint) },
    uMoyenne: { value: new THREE.Vector3(...images.peaux[nom]) },
    uRelief: { value: age === 'jeune' ? 1.5 : age === 'mur' ? 2.1 : 2.8 },
    uLevres: { value: new THREE.Color(adn.levres?.couleur || '#ffffff') },
    uLevresForce: { value: adn.levres?.force || 0 },
    uRougeur: { value: adn.teint.rougeurs ?? 0.25 },
    uTaches: { value: adn.teint.taches ?? 0 },
    uPoils: { value: grisonner(barbe.couleur || adn.cheveux.couleur, barbe.gris ?? adn.cheveux.gris) },
    uModele: { value: barbe.style || 0 },
    uOmbre: { value: barbe.style ? (barbe.ombre ?? 0) : 0 },
    uBarbe: { value: barbe.longueur > 0 ? Math.max(barbe.ombre ?? 0, 0.85 * (barbe.densite ?? 0.8)) : (barbe.ombre ?? 0) },
    uCheveux: { value: cheveux },
    uCrane: { value: adn.cheveux.coupe === 'chauve' ? 0 : 1 },
    uMouille: { value: 0 },
  };
  m.userData.uniformes = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = remplacer(
      s.vertexShader,
      '#include <common>',
      '#include <common>\nattribute vec4 masque;\nattribute float occlusion;\nvarying vec4 vMasque;\nvarying float vOcclusion;\nvarying vec3 vRepos;',
    );
    s.vertexShader = remplacer(s.vertexShader, '#include <begin_vertex>', '#include <begin_vertex>\nvMasque = masque; vOcclusion = occlusion; vRepos = position;');
    let f = remplacer(
      s.fragmentShader,
      '#include <common>',
      `#include <common>
varying vec4 vMasque; varying float vOcclusion; varying vec3 vRepos;
uniform vec3 uTeint, uMoyenne, uLevres, uPoils, uCheveux;
uniform float uRelief, uLevresForce, uRougeur, uTaches, uBarbe, uCrane, uMouille, uModele, uOmbre;
${BRUIT}${BARBE}`,
    );
    f = remplacer(
      f,
      '#include <map_fragment>',
      /* glsl */ `
vec3 brute = texture2D( map, vMapUv ).rgb;
vec3 rapport = brute / uMoyenne;
float clarteR = dot( rapport, vec3( 0.2126, 0.7152, 0.0722 ) );
// Le cuir chevelu et les yeux de la texture gardent leur propre contraste.
vec3 peau = uTeint * mix( vec3( clarteR ), rapport, 0.85 );
// Une peau n'est jamais unie : marbrures larges, un peu de sang aux joues, au nez et aux oreilles.
float large = bruit3( vRepos * 26.0 ) * 0.6 + bruit3( vRepos * 71.0 + 3.0 ) * 0.4;
peau *= mix( vec3( 1.05, 0.985, 0.96 ), vec3( 0.97, 1.01, 1.02 ), large );
peau *= mix( vec3( 1.0 ), vec3( 1.10, 0.74, 0.70 ), clamp( vMasque.w * uRougeur * ( 0.7 + 0.6 * large ), 0.0, 1.0 ) );
// Lèvres : pigment naturel, plus un éventuel rouge à lèvres.
vec3 levre = mix( vec3( dot( peau, vec3( 0.2126, 0.7152, 0.0722 ) ) ), peau, 0.88 ) * vec3( 0.97, 0.83, 0.82 );
levre = mix( levre, uLevres * ( 0.55 + 0.45 * clarteR ), uLevresForce );
peau = mix( peau, levre, smoothstep( 0.15, 0.75, vMasque.x ) );
// Taches de rousseur.
if ( uTaches > 0.0 ) {
  float g = smoothstep( 0.66, 0.80, bruit3( vRepos * 780.0 ) ) * ( 0.45 + 0.55 * bruit3( vRepos * 160.0 + 7.0 ) );
  float zone = clamp( vMasque.w * 1.5 + 0.12, 0.0, 1.0 );
  peau *= mix( vec3( 1.0 ), vec3( 0.66, 0.50, 0.40 ), g * zone * uTaches );
}
// Ombre de barbe rasée puis poils courts ; même principe pour la racine des cheveux.
float netG = 1.0 - smoothstep( 0.35, 1.4, length( fwidth( vRepos ) ) * 1500.0 );
float grain = mix( 0.5, bruit3( vRepos * vec3( 2600.0, 1500.0, 2600.0 ) ), netG );
float b = max( formeBarbe( vMasque.y, vRepos, uModele ) * uBarbe, vMasque.y * uOmbre );
peau = mix( peau, mix( peau * vec3( 0.80, 0.86, 0.92 ), uPoils, 0.35 * smoothstep( 0.4, 1.0, uBarbe ) ), clamp( b, 0.0, 1.0 ) * 0.75 );
peau = mix( peau, uPoils * 0.8, mix( 0.42 * b, smoothstep( 0.60, 0.76, grain + b * 0.22 ), netG ) * smoothstep( 0.25, 0.8, b ) * 0.8 );
float c = vMasque.z;
vec3 nu = uTeint * mix( clarteR, 1.0, 0.82 );
peau = mix( peau, mix( nu, uCheveux * ( 0.55 + 0.5 * grain ), uCrane * 0.88 ), smoothstep( 0.1, 0.85, c ) );
peau = mix( vec3( dot( peau, vec3( 0.2126, 0.7152, 0.0722 ) ) ), peau, 0.9 );
diffuseColor.rgb *= peau;
`,
    );
    f = remplacer(
      f,
      '#include <roughnessmap_fragment>',
      `#include <roughnessmap_fragment>
float tz = clamp( vMasque.w * 0.5 + smoothstep( 0.75, 0.80, vRepos.y ) * 0.4, 0.0, 1.0 );
roughnessFactor = mix( roughnessFactor, roughnessFactor * 0.82, tz );
roughnessFactor = mix( roughnessFactor, 0.36, smoothstep( 0.2, 0.8, vMasque.x ) );
roughnessFactor = mix( roughnessFactor, 0.16, uMouille );`,
    );
    f = remplacer(
      f,
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
{
  vec2 px = 1.2 / vec2( textureSize( map, 0 ) );
  const vec3 L = vec3( 0.35, 0.45, 0.2 );
  float h0 = dot( texture2D( map, vMapUv ).rgb, L ), hx = dot( texture2D( map, vMapUv + vec2( px.x, 0.0 ) ).rgb, L ), hy = dot( texture2D( map, vMapUv + vec2( 0.0, px.y ) ).rgb, L );
  vec2 pente = vec2( hx - h0, hy - h0 ) / max( dot( uMoyenne, L ), 0.03 ) * uRelief;
  // Grain fin de la peau, visible seulement de près.
  float proche = 1.0 - smoothstep( 0.0004, 0.0018, length( fwidth( vRepos ) ) );
  if ( proche > 0.0 ) {
    vec3 q = vRepos * 1900.0; float g0 = bruit3( q );
    pente += vec2( bruit3( q + vec3( 0.7, 0.0, 0.3 ) ) - g0, bruit3( q + vec3( 0.0, 0.7, 0.3 ) ) - g0 ) * 0.10 * proche;
  }
  // Lèvres : fines stries verticales.
  float lv = smoothstep( 0.4, 0.9, vMasque.x );
  pente.x += lv * ( bruit3( vec3( vRepos.x * 1500.0, vRepos.y * 220.0, 3.0 ) ) - 0.5 ) * 0.28;
  normal = incliner( normal, - vViewPosition, vMapUv, clamp( pente, - 0.8, 0.8 ) );
}`,
    );
    // Lumière diffusée sous la peau : le passage vers l'ombre est plus doux et plus rouge.
    f = remplacer(
      f,
      '#include <lights_physical_pars_fragment>',
      remplacer(
        THREE.ShaderChunk.lights_physical_pars_fragment,
        LAMBERT,
        `vec3 fuite = vec3( 0.34, 0.13, 0.07 );
        vec3 enrobe = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + fuite ) / ( ( 1.0 + fuite ) * ( 1.0 + fuite ) ), 0.0, 1.0 );
        reflectedLight.directDiffuse += mix( vec3( dotNL ), enrobe, 0.85 ) * directLight.color * diffuseBRDF * ( 1.0 - F );`,
      ),
    );
    f = remplacer(
      f,
      '#include <aomap_fragment>',
      `#include <aomap_fragment>
vec3 creux = pow( vec3( vOcclusion ), vec3( 0.70, 1.0, 1.1 ) );
reflectedLight.indirectDiffuse *= creux; reflectedLight.indirectSpecular *= vOcclusion * vOcclusion;
reflectedLight.directDiffuse *= mix( vec3( 1.0 ), creux, 0.5 ); reflectedLight.directSpecular *= mix( 1.0, vOcclusion, 0.85 );
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect *= vOcclusion * vOcclusion; clearcoatSpecularDirect *= vOcclusion;
#endif`,
    );
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'peau-realiste';
  return m;
}

/** Globe oculaire : iris de n'importe quelle couleur, en retrait derrière la cornée, à l'ombre de la paupière. */
export async function matiereOeil(couleur = '#5a3a20') {
  const m = new THREE.MeshPhysicalMaterial({ map: await texture('yeux/oeil.webp', { couleur: true }), roughness: 0.35, specularIntensity: 0.25, envMapIntensity: 0.4 });
  const u = { uIris: { value: new THREE.Color(couleur) } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = remplacer(s.vertexShader, '#include <common>', '#include <common>\nvarying vec3 vOeil;\nattribute vec3 relatif;');
    s.vertexShader = remplacer(s.vertexShader, '#include <begin_vertex>', '#include <begin_vertex>\nvOeil = relatif;');
    let f = remplacer(s.fragmentShader, '#include <common>', '#include <common>\nvarying vec3 vOeil;\nuniform vec3 uIris;');
    f = remplacer(
      f,
      '#include <map_fragment>',
      /* glsl */ `
vec2 centreO = vMapUv.x + vMapUv.y < 1.0 ? vec2( 0.291, 0.291 ) : vec2( 0.705, 0.703 );
vec2 e = vMapUv - centreO;
float rO = length( e ) / 0.114;
// Réfraction : on regarde l'iris à travers la cornée, il glisse à l'opposé du regard.
vec3 vueO = normalize( vViewPosition );
vec3 q0 = dFdx( - vViewPosition ), q1 = dFdy( - vViewPosition ); vec2 s0 = dFdx( vMapUv ), s1 = dFdy( vMapUv );
vec3 tO = normalize( q0 * s1.y - q1 * s0.y ), bO = normalize( - q0 * s1.x + q1 * s0.x );
vec2 uvO = vMapUv - vec2( dot( vueO, tO ), dot( vueO, bO ) ) * 0.030 * ( 1.0 - smoothstep( 0.75, 1.12, rO ) );
vec3 brut = texture2D( map, uvO ).rgb;
float rI = length( uvO - centreO ) / 0.114;
float dansIris = 1.0 - smoothstep( 0.95, 1.05, rO );
// Fibres de l'iris : contraste de la photo, couleur du personnage, plus chaude autour de la pupille.
float fibre = dot( brut, vec3( 0.30, 0.55, 0.15 ) ) / 0.34;
vec3 iris = uIris * mix( 0.35, 1.25, clamp( fibre * 0.72, 0.0, 1.6 ) );
iris = mix( iris * vec3( 1.25, 1.05, 0.80 ), iris, smoothstep( 0.36, 0.62, rI ) );
iris *= mix( 1.0, 0.32, smoothstep( 0.76, 1.0, rO ) );
iris *= smoothstep( 0.24, 0.31, rI );
// La cornée concentre la lumière du côté opposé à la lampe.
iris *= 1.0 + smoothstep( - 0.1, 0.9, - e.y / 0.114 ) * 0.9;
vec3 blanc = mix( brut, vec3( dot( brut, vec3( 0.333 ) ) ), 0.30 ) * vec3( 0.88, 0.80, 0.77 );
vec3 oeil = mix( blanc, iris, dansIris );
// Ombre des paupières et des coins.
float haut = vOeil.y; float bord = length( vOeil.xy );
oeil *= mix( 1.0, 0.30, smoothstep( 0.05, 0.62, haut ) ) * mix( 1.0, 0.72, smoothstep( 0.30, 0.62, - haut ) ) * mix( 1.0, 0.55, smoothstep( 0.55, 0.98, bord ) );
diffuseColor.rgb *= oeil;
`,
    );
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'oeil';
  return m;
}

/** Cornée : fine lentille transparente qui porte le reflet humide de l'œil. */
export function matiereCornee() {
  return new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.03,
    transparent: true,
    opacity: 0.1,
    specularIntensity: 1,
    ior: 1.38,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 0.4,
    depthWrite: false,
  });
}

const GRIS = new THREE.Color('#aaa7a3').convertLinearToSRGB();
/** Couleur de cheveux grisonnante, gris de 0 à 1. Mélange en sRGB, comme l'œil le voit : un tiers de gris reste une chevelure foncée. */
export const grisonner = (couleur, gris = 0) => new THREE.Color(couleur).convertLinearToSRGB().lerp(GRIS, gris).convertSRGBToLinear();

/**
 * Cheveux : la texture donne les mèches (niveaux de gris), la couleur vient du personnage.
 * Le cœur de la chevelure est opaque ; seules les pointes, dessinées ensuite, sont translucides.
 */
export async function matiereCheveux(coupe, couleur, { gris = 0, meches = null } = {}) {
  const map = await texture(`cheveux/${coupe}.webp`);
  const base = grisonner(couleur, gris);
  const l = 0.2126 * base.r + 0.7152 * base.g + 0.0722 * base.b;
  const u = {
    uFonce: { value: base.clone().multiplyScalar(0.3) },
    uMoyen: { value: base.clone() },
    // Les reflets d'une mèche sont plus clairs et moins colorés que la mèche.
    uClair: {
      value: meches
        ? new THREE.Color(meches)
        : base
            .clone()
            .lerp(new THREE.Color(l, l, l), 0.3)
            .multiplyScalar(1.7),
    },
    uMouille: { value: 0 },
    // Sur des cheveux clairs, un contraste trop fort ferait du bois veiné.
    uContraste: { value: 0.95 - 0.75 * Math.min(1, l * 2.2) },
  };
  const crepu = coupe === 'afro';
  const creer = (pointes) => {
    const m = new THREE.MeshPhysicalMaterial({
      map,
      roughness: crepu ? 0.92 : 0.5,
      side: THREE.DoubleSide,
      anisotropy: crepu ? 0 : 0.8,
      specularIntensity: crepu ? 0.25 : 0.7,
      envMapIntensity: 0.6,
      alphaTest: pointes ? 0.03 : 0.5,
      transparent: pointes,
      depthWrite: !pointes,
    });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      let f = remplacer(s.fragmentShader, '#include <common>', '#include <common>\nuniform vec3 uFonce, uMoyen, uClair;\nuniform float uMouille, uContraste;');
      f = remplacer(
        f,
        '#include <map_fragment>',
        `vec4 brin = texture2D( map, vMapUv );
        brin.a = smoothstep( 0.06, 0.52, brin.a );
        ${pointes ? 'if ( brin.a >= 0.5 ) discard;\nbrin.a *= 1.5;' : ''}
        // Accentue chaque mèche par rapport à son voisinage.
        float v = clamp( brin.r + ( brin.r - texture2D( map, vMapUv, 3.5 ).r ) * uContraste, 0.0, 1.0 );
        diffuseColor.rgb *= v < 0.5 ? mix( uFonce, uMoyen, v * 2.0 ) : mix( uMoyen, uClair, v * 2.0 - 1.0 );
        diffuseColor.rgb *= mix( 1.0, 0.5, uMouille );
        // Sous la chevelure, la lumière n'arrive presque plus.
        if ( ! gl_FrontFacing ) diffuseColor.rgb *= 0.45;
        diffuseColor.a *= brin.a;`,
      );
      // Une mèche n'a pas d'épaisseur : la même normale sert des deux côtés, sinon elle scintille.
      f = remplacer(f, '#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
      f = remplacer(f, '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= mix( 1.0, 0.55, uMouille );');
      f = remplacer(
        f,
        '#include <lights_physical_pars_fragment>',
        remplacer(
          THREE.ShaderChunk.lights_physical_pars_fragment,
          LAMBERT,
          'reflectedLight.directDiffuse += mix( dotNL, clamp( dot( geometryNormal, directLight.direction ) * 0.6 + 0.4, 0.0, 1.0 ) * 0.8, 0.5 ) * directLight.color * diffuseBRDF * ( 1.0 - F );',
        ),
      );
      s.fragmentShader = f;
    };
    m.customProgramCacheKey = () => `cheveux${pointes}`;
    return m;
  };
  return { coeur: creer(false), pointes: creer(true), uniformes: u };
}

/**
 * Poils courts en relief (barbe, moustache, cheveux ras) : des couches posées au-dessus de la peau,
 * de plus en plus clairsemées vers la pointe. zone : quel canal du masque du corps porte ces poils.
 */
export function matierePoilsCourts({ couleur, longueur = 0.006, densite = 0.8, zone = 'y', couches = 12, chute = 0.4, modele = 0 }) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, transparent: true, depthWrite: false });
  const u = {
    uPoil: { value: new THREE.Color(couleur) },
    uLong: { value: longueur },
    uDense: { value: densite },
    uCouches: { value: couches },
    uChute: { value: chute },
    uModele: { value: modele },
  };
  m.userData.uniformes = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = remplacer(
      s.vertexShader,
      '#include <common>',
      '#include <common>\nattribute vec4 masque;\nattribute float occlusion;\nattribute vec3 repos;\nuniform float uLong, uCouches, uChute;\nvarying float vZone, vCouche, vOcc;\nvarying vec3 vRepos;',
    );
    s.vertexShader = remplacer(
      s.vertexShader,
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vCouche = ( float( gl_InstanceID ) + 0.6 ) / uCouches;
      vZone = masque.${zone}; vOcc = occlusion; vRepos = repos;
      float dehors = uLong * vCouche * smoothstep( 0.05, 0.6, vZone );
      transformed += objectNormal * dehors * ( 1.0 - 0.35 * uChute * vCouche ) + vec3( 0.0, - 1.0, 0.0 ) * dehors * uChute * vCouche;`,
    );
    let f = remplacer(
      s.fragmentShader,
      '#include <common>',
      `#include <common>\nuniform vec3 uPoil;\nuniform float uDense, uLong, uModele;\nvarying float vZone, vCouche, vOcc;\nvarying vec3 vRepos;\n${BRUIT}${BARBE}`,
    );
    f = remplacer(
      f,
      '#include <map_fragment>',
      /* glsl */ `
      // Chaque poil occupe une case d'un demi-millimètre ; il penche un peu au hasard.
      vec3 c = vRepos * 2500.0; c.y *= 0.5;
      c.xz += ( vec2( bruit3( vRepos * 420.0 ), bruit3( vRepos * 420.0 + 5.0 ) ) - 0.5 ) * 2.4 * vCouche * uLong * 160.0;
      // De loin, plusieurs poils tombent dans un même pixel : on garde leur densité moyenne au lieu de scintiller.
      float net = 1.0 - smoothstep( 0.35, 1.5, length( fwidth( vRepos ) ) * 2500.0 * 0.6 );
      float alea = mix( mix( 0.5, bruit3( c * 0.42 + 3.0 ), 0.22 ), bruit3( c ), net );
      float touffe = bruit3( vRepos * 210.0 );
      float z = smoothstep( 0.05, 0.75, formeBarbe( vZone, vRepos, uModele ) ) * mix( 0.78, 1.08, touffe );
      float seuil = mix( 0.92, 0.24, clamp( uDense * z, 0.0, 1.0 ) ) + vCouche * vCouche * 0.34;
      float couvre = smoothstep( - 0.10, 0.10, alea - seuil ) * smoothstep( 0.02, 0.14, z );
      if ( couvre < 0.04 ) discard;
      diffuseColor.a = couvre;
      float prof = mix( 0.42, 1.12, vCouche );
      diffuseColor.rgb = uPoil * prof * mix( 0.8, 1.3, mix( 0.5, bruit3( c * 0.37 + 11.0 ), 0.4 + 0.6 * net ) );`,
    );
    f = remplacer(
      f,
      '#include <aomap_fragment>',
      '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= vOcc; reflectedLight.directSpecular *= vCouche * 0.7; reflectedLight.indirectSpecular *= vCouche * 0.4;',
    );
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `poils-courts-${zone}`;
  return m;
}

/** Sourcils et cils : une forme de poils (alpha) colorée. */
export async function matierePoils(nom, couleur, { opacite = 1 } = {}) {
  return new THREE.MeshStandardMaterial({
    alphaMap: await texture(`poils/${nom}.webp`),
    color: couleur,
    roughness: 0.75,
    transparent: true,
    opacity: opacite,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
}

// Réglages par matière : rugosité, duvet (sheen), relief de la trame, motif de trame.
const MATIERES = {
  coton: { roughness: 0.9, sheen: 0.35, trame: 1, lisere: 1 },
  jersey: { roughness: 0.82, sheen: 0.3, trame: 1, lisere: 1 },
  denim: { roughness: 0.88, sheen: 0.2, trame: 2 },
  toile: { roughness: 0.84, sheen: 0.15, trame: 3 },
  laine: { roughness: 0.95, sheen: 0.6, trame: 4 },
  maille: { roughness: 0.96, sheen: 0.7, trame: 5 },
  rayures: { roughness: 0.86, sheen: 0.25, trame: 1 },
  feutre: { roughness: 0.97, sheen: 0.7, trame: 4 },
  cuir: { roughness: 0.42, sheen: 0, trame: 0, clearcoat: 0.35, clearcoatRoughness: 0.35 },
  cire: { roughness: 0.32, sheen: 0, trame: 0, clearcoat: 0.5, clearcoatRoughness: 0.25 },
};

/** Trois nuances d'un tissu à partir d'une couleur ; accent : couleur des liserés et parties claires. */
export function nuances(couleur, accent = null) {
  const c = new THREE.Color(couleur);
  return { fonce: ton(c, -0.13).multiplyScalar(0.75), moyen: c, clair: accent ? new THREE.Color(accent) : ton(c, 0.15) };
}

/**
 * Tissu recolorable : texture en niveaux de gris → trois nuances.
 * @param {{tissu: string, matiere: string, couleur: string, accent?: string, fonce?: string, relief: boolean, ombre: boolean}} o
 */
export async function matiereTissu({ tissu, matiere, couleur, accent, fonce, relief = true, ombre = true, coupe = null }) {
  const r = MATIERES[matiere] || MATIERES.coton;
  const [map, normalMap, aoMap] = await Promise.all([
    tissu === 'feutre' ? null : texture(`tissus/${tissu}.webp`),
    relief ? texture(`tissus/${tissu}-relief.webp`) : null,
    ombre ? texture(`tissus/${tissu}-ombre.webp`) : null,
  ]);
  const n = nuances(couleur, accent);
  if (fonce) n.fonce = new THREE.Color(fonce);
  const m = new THREE.MeshPhysicalMaterial({
    map,
    normalMap,
    aoMap,
    roughness: r.roughness,
    sheen: r.sheen,
    sheenRoughness: 0.55,
    sheenColor: ton(n.moyen, 0.12),
    clearcoat: r.clearcoat || 0,
    clearcoatRoughness: r.clearcoatRoughness || 0,
    side: THREE.DoubleSide,
    normalScale: new THREE.Vector2(1.1, 1.1),
    aoMapIntensity: 1,
  });
  const u = {
    uFonce: { value: n.fonce },
    uMoyen: { value: n.moyen },
    uClair: { value: n.clair },
    uTrame: { value: r.trame },
    uLisere: { value: r.lisere || 0 },
    uCoupe: { value: new THREE.Vector4(coupe?.bas ?? -9, coupe?.haut ?? 9, coupe?.bras ?? 9, 0) },
    uMouille: { value: 0 },
  };
  m.userData.uniformes = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = remplacer(s.vertexShader, '#include <common>', '#include <common>\nattribute vec3 atelier;\nvarying vec3 vAtelier;');
    s.vertexShader = remplacer(s.vertexShader, '#include <begin_vertex>', '#include <begin_vertex>\nvAtelier = atelier;');
    let f = remplacer(
      s.fragmentShader,
      '#include <common>',
      `#include <common>\nvarying vec3 vAtelier;\nuniform vec3 uFonce, uMoyen, uClair;\nuniform float uTrame, uMouille, uLisere;\nuniform vec4 uCoupe;\n${BRUIT}`,
    );
    f = remplacer(
      f,
      '#include <map_fragment>',
      `if ( vAtelier.y < uCoupe.x || vAtelier.y > uCoupe.y || abs( vAtelier.x ) > uCoupe.z ) discard;
      #ifdef USE_MAP
      float v = texture2D( map, vMapUv ).r;
      #else
      float v = 0.5;
      #endif
      vec3 fil = v < 0.5 ? mix( uFonce, uMoyen, v * 2.0 ) : mix( uMoyen, uClair, v * 2.0 - 1.0 );
      vec3 uni = mix( uMoyen * mix( 0.72, 1.25, smoothstep( 0.2, 0.8, v ) ), uFonce, smoothstep( 0.24, 0.12, v ) );
      fil = mix( fil, mix( uni, uClair, smoothstep( 0.84, 0.94, v ) ), uLisere );
      // Ourlet cousu au ras d'une coupe.
      float ourlet = min( vAtelier.y - uCoupe.x, min( uCoupe.y - vAtelier.y, uCoupe.z - abs( vAtelier.x ) ) );
      fil *= mix( 1.0, 0.72, smoothstep( 0.0012, 0.0, abs( ourlet - 0.016 ) ) ) * mix( 0.8, 1.0, smoothstep( 0.0, 0.003, ourlet ) );
      fil *= mix( 1.0, 0.45, uMouille );
      diffuseColor.rgb *= fil;`,
    );
    f = remplacer(f, '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, 0.3, uMouille );');
    f = remplacer(
      f,
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
      {
        // Trame du tissu : elle s'efface dès qu'un fil devient plus fin que trois pixels.
        float pas = length( fwidth( vAtelier ) );
        float periode = uTrame < 1.5 ? 0.0009 : uTrame < 2.5 ? 0.0014 : uTrame < 3.5 ? 0.0015 : 0.0016;
        float pres = 1.0 - smoothstep( periode * 0.16, periode * 0.36, pas );
        if ( pres > 0.0 && uTrame > 0.5 ) {
          vec3 a = vAtelier; vec2 t = vec2( a.x + a.z * 0.9, a.y );
          vec2 g = vec2( 0.0 );
          if ( uTrame < 1.5 ) g = vec2( cos( t.x * 6980.0 ), sin( t.y * 5800.0 ) ) * 0.10;
          else if ( uTrame < 2.5 ) g = vec2( cos( ( t.x + t.y ) * 4490.0 ) ) * 0.22;
          else if ( uTrame < 3.5 ) g = vec2( cos( t.x * 4190.0 ) * step( 0.0, sin( t.y * 4190.0 ) ), sin( t.y * 4190.0 ) * step( 0.0, cos( t.x * 4190.0 ) ) ) * 0.18;
          else g = vec2( bruit3( a * 1250.0 ), bruit3( a * 1250.0 + 9.0 ) ) * 0.36 - 0.18;
          normal = incliner( normal, - vViewPosition, vAtelier.xy, g * pres );
        }
      }`,
    );
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'tissu';
  return m;
}
