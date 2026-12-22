// L'encrage : transforme le rendu 3D en case de bande dessinée.
// Entrées : couleurs, normales + identifiants + ombre, profondeur.
// Sortie : aplats, traits de plume, hachures, brume, papier.

import { Color, Matrix3, ShaderMaterial, Vector2, Vector3, Vector4 } from "three";

/** Réglages d'ambiance disponibles pour chaque plan (champ « ambiance »). */
export const AMBIANCE = {
  // Fond : dégradé vertical selon la direction du regard
  haut: "#d9dcdc",
  milieu: "#eceeec",
  bas: "#cfd3d4",
  horizon: 0, // hauteur de la couleur du milieu, -1 à 1
  // Brume : distance de début, portée (m), dureté
  brume: [6, 30, 1.4],
  // Trait
  encre: "#1b1d28",
  epaisseur: 1.25,
  hachures: 0.55,
  pasHachures: 5,
  // Papier et finition
  grain: 0.05,
  vignette: 0.16,
  lavis: 0.05,
  saturation: 1,
  // Virage photographique : force 0 à 1, teinte des noirs, teinte des blancs
  virage: 0,
  virageSombre: "#2b1708",
  virageClair: "#f6e5c0",
  // Perception
  flou: 0, // 0 net, 1 très voilé
  flouDes: [0, 0], // mise au point : net jusqu'à cette distance (m), flou après [début, portée]
  eblouir: 0, // 0 à 1, blancheur aveuglante
  bouillir: 0.55, // tremblement du trait
  // Carte à jouer : la moitié basse est la moitié haute, tête-bêche
  carte: false,
  // Lignes de vitesse : force 0 à 1, sens ("centre" ou angle en degrés), foyer
  // [x, y] de 0 à 1, couleur, défilement ; vitesseFond : elles ne couvrent que ce
  // qui est plus loin que cette distance (m), le sujet reste intact
  vitesse: 0,
  vitesseFond: 0,
  vitesseSens: "centre",
  vitesseFoyer: [0.5, 0.5],
  vitesseCouleur: "#1b1d28",
  vitesseRythme: 0,
};

const SOMMET = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }
`;

const FRAGMENT = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tCouleur, tTrait, tProfondeur;
uniform vec2 uRT, uVue, uTan;
uniform mat3 uOrient;
uniform float uPx, uProche, uLoin, uGraine;
uniform vec3 uHaut, uMilieu, uBas, uEncre, uBrume, uFonduTeinte;
uniform float uHorizon, uEpaisseur, uHachures, uPas, uGrain, uVignette, uLavis;
uniform vec3 uVirageSombre, uVirageClair;
uniform float uVirage, uSaturation, uFlou, uEblouir, uBouillir, uFondu;
uniform vec4 uVitesse;
uniform vec3 uVitesseTeinte;
uniform float uVitesseTemps, uVitesseFond;
uniform float uCarte;
uniform vec2 uFlouDes;

float hachage( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float bruit( vec2 p ) {
  vec2 i = floor( p ), f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( hachage( i ), hachage( i + vec2( 1, 0 ) ), f.x ), mix( hachage( i + vec2( 0, 1 ) ), hachage( i + 1.0 ), f.x ), f.y );
}
float nuage( vec2 p ) { return bruit( p ) * 0.55 + bruit( p * 2.1 + 7.3 ) * 0.3 + bruit( p * 4.3 + 1.7 ) * 0.15; }

vec2 borner( vec2 p ) { return clamp( p, vec2( 0.5 ), uVue - 0.5 ); }
/**
 * Profondeur en un point. Un triangle plus fin qu'un pixel (foule au loin) donne
 * parfois une profondeur nulle, impossible ici : on lit alors le pixel voisin.
 */
float profondeur( vec2 p ) {
  vec2 b = borner( p );
  float d = texture2D( tProfondeur, b / uRT ).x;
  if ( d < 0.02 ) d = texture2D( tProfondeur, borner( b + vec2( 2.0, 1.0 ) ) / uRT ).x;
  return d < 0.02 ? 1.0 : d;
}
/** Inverse de la distance : varie linéairement sur un plan, d'où un trait sans fausses arêtes. */
float inverse_( vec2 p ) {
  float d = profondeur( p );
  return ( uLoin - d * ( uLoin - uProche ) ) / ( uProche * uLoin );
}
vec4 trait4( vec2 p ) { return texture2D( tTrait, borner( p ) / uRT ); }
vec3 normale( vec4 g ) {
  vec2 n = g.xy * 2.0 - 1.0;
  return vec3( n, sqrt( max( 0.0, 1.0 - dot( n, n ) ) ) );
}
vec3 fond( vec2 p ) {
  vec2 ndc = p / uVue * 2.0 - 1.0;
  vec3 dir = normalize( uOrient * vec3( ndc * uTan, -1.0 ) );
  float h = dir.y - uHorizon;
  return h > 0.0 ? mix( uMilieu, uHaut, smoothstep( 0.0, 0.75, h ) ) : mix( uMilieu, uBas, smoothstep( 0.0, 0.75, -h ) );
}

// Pour chaque critère on garde la deuxième plus forte des quatre directions :
// une vraie arête en traverse plusieurs, un pixel isolé une seule.
vec2 classer( vec2 m, float x ) { return x > m.x ? vec2( x, m.x ) : vec2( m.x, max( m.y, x ) ); }

float contour( vec2 p, float r, float pres ) {
  float c = inverse_( p );
  vec4 g = trait4( p );
  vec3 n = normale( g );
  vec2 eP = vec2( 0.0 ), eN = vec2( 0.0 ), eI = vec2( 0.0 );
  float isole = 1.0;
  for ( int i = 0; i < 4; i ++ ) {
    float a = float( i ) * 0.7854 + 0.2;
    vec2 o = vec2( cos( a ), sin( a ) ) * r;
    float da = inverse_( p + o ), db = inverse_( p - o );
    float pli = abs( da + db - 2.0 * c ) / max( c, max( da, db ) );
    eP = classer( eP, pli );
    vec4 ga = trait4( p + o ), gb = trait4( p - o );
    eN = classer( eN, 1.0 - min( dot( n, normale( ga ) ), dot( n, normale( gb ) ) ) );
    float ia = abs( ga.z - g.z ), ib = abs( gb.z - g.z );
    eI = classer( eI, max( ia, ib ) );
    // Grain isolé : les deux côtés s'accordent entre eux mais pas avec le centre.
    isole *= step( abs( da - db ) / max( da, db ), 0.02 ) * step( abs( ga.z - gb.z ), 0.004 )
      * step( 0.03, max( pli, min( ia, ib ) * 8.0 ) );
  }
  if ( isole > 0.5 ) return 0.0;
  bool vide = c < 1.5 / uLoin;
  float t = smoothstep( 0.014, 0.05, eP.y );
  if ( ! vide ) {
    t = max( t, smoothstep( 0.22, 0.62, eN.y ) * mix( 0.35, 0.95, pres ) );
    t = max( t, smoothstep( 0.006, 0.014, eI.y ) * mix( 0.45, 0.9, pres ) );
  }
  return t;
}

float plume( vec2 p, float angle, float force ) {
  vec2 d = vec2( cos( angle ), sin( angle ) );
  vec2 q = p / uPx;
  float u = dot( q, d ) / uPas + 0.5 * bruit( q * 0.02 + angle );
  float le = dot( q, vec2( - d.y, d.x ) );
  float l = abs( fract( u ) - 0.5 ) * 2.0;
  float largeur = force * ( 0.7 + 0.6 * bruit( vec2( floor( u ) * 3.1, le * 0.03 ) ) );
  float aa = 1.6 / ( uPas * uPx );
  float coupe = smoothstep( 0.12, 0.3, bruit( vec2( floor( u ) * 7.7, le * 0.045 ) ) + force * 0.35 );
  return smoothstep( 1.0 - largeur, 1.0 - largeur + aa * 2.0, l ) * coupe * smoothstep( 0.0, 0.12, force );
}

/** Part de flou à une distance : 1 partout si la mise au point n'est pas réglée. */
float flouA( float z ) { return uFlouDes.y > 0.0 ? smoothstep( uFlouDes.x, uFlouDes.x + uFlouDes.y, z ) : 1.0; }

vec3 couleurEn( vec2 p ) {
  float d = profondeur( p );
  vec3 f = fond( p );
  if ( d >= 0.999999 ) return f;
  float z = ( uProche * uLoin ) / ( uLoin - d * ( uLoin - uProche ) );
  float voile = 1.0 - exp( - pow( max( 0.0, z - uBrume.x ) / uBrume.y, uBrume.z ) );
  return mix( texture2D( tCouleur, borner( p ) / uRT ).rgb, f, voile );
}

/**
 * Lignes de vitesse, rayonnantes (uVitesse.y < 0) ou parallèles à un angle :
 * traits de plume effilés aux deux bouts, plus serrés vers les bords.
 * decalage : autre tirage, pour les rehauts blancs glissés entre les traits.
 */
float lignesVitesse( vec2 p, float decalage ) {
  float force = uVitesse.x;
  vec2 q = ( p - uVitesse.zw * uVue ) / uVue.y;
  float u, l, bord;
  if ( uVitesse.y < 0.0 ) {
    u = atan( q.y, q.x ) / 6.2832 * 110.0;
    l = length( q );
    bord = l - ( 0.62 - force * 0.3 );
  } else {
    vec2 d = vec2( cos( uVitesse.y ), sin( uVitesse.y ) );
    u = dot( q, vec2( - d.y, d.x ) ) * 58.0;
    l = dot( q, d );
    bord = abs( u ) / 58.0 - 0.13;
  }
  u += decalage;
  float n = floor( u );
  float h = hachage( vec2( n, 3.7 + decalage * 9.0 ) );
  float large = ( 0.1 + 0.62 * h * h ) * step( 0.42, h ) * force;
  float x = abs( fract( u ) - 0.5 );
  float aa = min( 0.5, fwidth( u ) ) + 0.01;
  float coupe;
  if ( uVitesse.y < 0.0 ) {
    float depart = ( h - 0.4 ) * 0.34;
    coupe = smoothstep( depart, depart + 0.4, bord );
  } else {
    float s = fract( l * 0.42 + h * 7.0 - uVitesseTemps * ( 0.6 + 0.6 * h ) );
    coupe = smoothstep( 0.0, 0.3, s ) * smoothstep( 0.72, 0.4, s ) * smoothstep( 0.0, 0.3, bord + h * 0.12 );
  }
  // La plume s'allège : le trait s'affine avant de disparaître
  large *= coupe;
  return smoothstep( large * 0.5 + aa * 0.5, large * 0.5 - aa * 0.5, x ) * smoothstep( 0.02, 0.1, large );
}

void main() {
  vec2 p = gl_FragCoord.xy;
  if ( uCarte > 0.5 && p.y < uVue.y * 0.5 ) p = uVue - p;
  // Le trait tremble légèrement, comme redessiné huit fois par seconde.
  vec2 q = p / uPx;
  vec2 tremble = vec2( bruit( q * 0.045 + uGraine ), bruit( q * 0.045 + 31.7 + uGraine ) ) - 0.5;
  vec2 pt = p + tremble * uPx * 2.4 * uBouillir;

  float inv = inverse_( pt );
  float z = 1.0 / inv;
  bool vide = profondeur( p ) >= 0.999999;
  float voile = 1.0 - exp( - pow( max( 0.0, z - uBrume.x ) / uBrume.y, uBrume.z ) );

  vec3 c = couleurEn( p );
  float flou = uFlou * flouA( 1.0 / inverse_( p ) );
  if ( flou > 0.001 ) {
    // Vision voilée : disque de prélèvements, grain de verre dépoli.
    vec4 s = vec4( 0.0 );
    float tour = hachage( floor( p / uPx ) ) * 6.2832;
    for ( int i = 0; i < 18; i ++ ) {
      float a = float( i ) * 2.39996 + tour;
      float r = sqrt( ( float( i ) + 0.5 ) / 18.0 ) * flou * uVue.y * 0.055;
      vec2 v = p + vec2( cos( a ), sin( a ) ) * r;
      // Un premier plan net ne bave pas sur le lointain.
      s += vec4( couleurEn( v ), 1.0 ) * ( 0.02 + flouA( 1.0 / inverse_( v ) ) );
    }
    c = s.rgb / s.a;
  }

  // Lavis : l'aplat n'est jamais parfaitement uni.
  c *= 1.0 + ( nuage( q * 0.012 ) - 0.5 ) * 2.0 * uLavis;

  // Épaisseur : plein près de la caméra, délié au loin.
  float pres = smoothstep( 14.0, 1.0, z );
  float r = uEpaisseur * uPx * mix( 0.55, 1.15, pres ) * ( 0.72 + 0.56 * bruit( q * 0.03 + 11.0 ) );
  float t = contour( pt, r, pres ) * 0.55 + contour( pt, r * 0.5, pres ) * 0.45;
  // Un trait devant le vide prend la distance de l'objet voisin.
  float zTrait = z;
  if ( t > 0.02 ) {
    float m = inv;
    for ( int i = 0; i < 4; i ++ ) {
      float a = float( i ) * 1.5708 + 0.785;
      m = max( m, inverse_( pt + vec2( cos( a ), sin( a ) ) * r ) );
    }
    zTrait = 1.0 / m;
  }
  float voileTrait = 1.0 - exp( - pow( max( 0.0, zTrait - uBrume.x ) / uBrume.y, uBrume.z ) );
  // Un trait net sur une forme floue ferait des pointillés : il s'efface d'abord.
  t *= ( 1.0 - voileTrait ) * ( 1.0 - smoothstep( 0.3, 1.6, uFlou * flouA( zTrait ) * uVue.y * 0.055 / uPx ) );

  // Hachures dans l'ombre.
  if ( ! vide && uHachures > 0.0 ) {
    float ombre = 1.0 - trait4( p ).w;
    float h1 = plume( p, 0.82, smoothstep( 0.34, 0.85, ombre ) * 0.62 );
    float h2 = plume( p, -0.62, smoothstep( 0.66, 0.97, ombre ) * 0.55 );
    float h = max( h1, h2 ) * uHachures * ( 1.0 - voile ) * ( 1.0 - min( 1.0, flou ) );
    c = mix( c, mix( uEncre, c, 0.18 ), h );
  }
  // Perspective aérienne : l'encre pâlit au loin.
  t *= mix( 0.5, 1.0, smoothstep( 26.0, 5.0, zTrait ) );
  c = mix( c, uEncre, t * ( 0.86 + 0.14 * bruit( q * 0.35 ) ) );

  // Éblouissement : le blanc mange les formes, surtout au centre.
  if ( uEblouir > 0.0 ) {
    vec2 u = ( p / uVue - 0.5 ) * vec2( uVue.x / uVue.y, 1.0 );
    float e = clamp( uEblouir * ( 1.25 - length( u ) * 0.8 ) + ( nuage( q * 0.01 + 3.0 ) - 0.5 ) * 0.25 * uEblouir, 0.0, 1.0 );
    c = mix( c, vec3( 1.0 ), e );
  }

  if ( uVitesse.x > 0.0 ) {
    float fondV = uVitesseFond > 0.0 ? smoothstep( uVitesseFond - 0.05, uVitesseFond + 0.05, 1.0 / inverse_( p ) ) : 1.0;
    c = mix( c, vec3( 1.0 ), lignesVitesse( p, 0.5 ) * 0.85 * fondV );
    c = mix( c, uVitesseTeinte, lignesVitesse( p, 0.0 ) * fondV );
  }

  float gris = dot( c, vec3( 0.299, 0.587, 0.114 ) );
  c = max( mix( vec3( gris ), c, uSaturation ), 0.0 );
  c = mix( c, mix( uVirageSombre, uVirageClair, pow( clamp( gris, 0.0, 1.0 ), 0.85 ) ), uVirage );

  // Papier et bords.
  vec2 v = p / uVue - 0.5;
  c *= 1.0 - uVignette * smoothstep( 0.32, 0.95, length( v * vec2( 1.0, 0.9 ) ) * 1.35 );
  float papier = ( hachage( floor( q * 1.3 ) + 0.5 ) - 0.5 ) * 0.7 + ( nuage( q * 0.22 ) - 0.5 ) * 0.9;
  c *= 1.0 + papier * uGrain;
  c = mix( c, uFonduTeinte, uFondu );

  gl_FragColor = vec4( c, 1.0 );
  #include <colorspace_fragment>
}
`;

export function matiereEncrage() {
  const u = {
    tCouleur: { value: null },
    tTrait: { value: null },
    tProfondeur: { value: null },
    uRT: { value: new Vector2() },
    uVue: { value: new Vector2() },
    uTan: { value: new Vector2() },
    uOrient: { value: new Matrix3() },
    uPx: { value: 1 },
    uProche: { value: 0.05 },
    uLoin: { value: 200 },
    uGraine: { value: 0 },
    uHaut: { value: new Color() },
    uMilieu: { value: new Color() },
    uBas: { value: new Color() },
    uEncre: { value: new Color() },
    uBrume: { value: new Vector3() },
    uFonduTeinte: { value: new Color("#f4f4f1") },
    uHorizon: { value: 0 },
    uEpaisseur: { value: 1 },
    uHachures: { value: 0 },
    uPas: { value: 5 },
    uGrain: { value: 0 },
    uVignette: { value: 0 },
    uLavis: { value: 0 },
    uSaturation: { value: 1 },
    uVirage: { value: 0 },
    uVirageSombre: { value: new Color() },
    uVirageClair: { value: new Color() },
    uFlou: { value: 0 },
    uEblouir: { value: 0 },
    uBouillir: { value: 0 },
    uFondu: { value: 0 },
    uVitesse: { value: new Vector4() },
    uVitesseTeinte: { value: new Color() },
    uVitesseTemps: { value: 0 },
    uVitesseFond: { value: 0 },
    uCarte: { value: 0 },
    uFlouDes: { value: new Vector2() },
  };
  return new ShaderMaterial({
    uniforms: u,
    vertexShader: SOMMET,
    fragmentShader: FRAGMENT,
    depthTest: false,
    depthWrite: false,
  });
}

/** Reporte une ambiance (voir AMBIANCE) dans les uniformes de l'encrage. */
export function regler(u, a) {
  u.uHaut.value.set(a.haut);
  u.uMilieu.value.set(a.milieu);
  u.uBas.value.set(a.bas);
  u.uEncre.value.set(a.encre);
  u.uBrume.value.set(...a.brume);
  u.uHorizon.value = a.horizon;
  u.uEpaisseur.value = a.epaisseur;
  u.uHachures.value = a.hachures;
  u.uPas.value = a.pasHachures;
  u.uGrain.value = a.grain;
  u.uVignette.value = a.vignette;
  u.uLavis.value = a.lavis;
  u.uSaturation.value = a.saturation;
  u.uVirage.value = a.virage;
  u.uVirageSombre.value.set(a.virageSombre);
  u.uVirageClair.value.set(a.virageClair);
  u.uFlou.value = a.flou;
  u.uFlouDes.value.set(...a.flouDes);
  u.uEblouir.value = a.eblouir;
  u.uBouillir.value = a.bouillir;
  const sens = a.vitesseSens === "centre" ? -1 : ((((a.vitesseSens % 360) + 360) % 360) * Math.PI) / 180;
  u.uVitesse.value.set(a.vitesse, sens, ...a.vitesseFoyer);
  u.uVitesseTeinte.value.set(a.vitesseCouleur);
  u.uVitesseFond.value = a.vitesseFond;
  u.uCarte.value = a.carte ? 1 : 0;
}
