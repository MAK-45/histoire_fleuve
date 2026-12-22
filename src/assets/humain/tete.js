// Têtes. Chaque visage est une sculpture paramétrée ; chaque expression est une
// « tête de rechange », comme en animation image par image.
// Repère : origine à l'articulation du cou, y vers le haut, z vers l'avant.

import { Color, CylinderGeometry, Group, Mesh, SphereGeometry } from "three";
import { trait3D } from "../../moteur/formes.js";
import { encre, nouvelId, teinte } from "../../moteur/matieres.js";
import { Sculpture } from "../../moteur/sculpture.js";
import { memoriser } from "../../moteur/memoire.js";
import { lisse, mel } from "../../moteur/outils.js";
import { ATLAS, OS } from "./squelette.js";

/** Traits par défaut. Une fiche personnage ne donne que ce qui diffère. */
export const VISAGE = {
  peau: "#e8b896",
  levres: "#cd8f78",
  iris: "#5b4a33",
  largeur: 1, // du crâne
  hauteur: 1, // de la face
  machoire: 1, // largeur de la mâchoire
  menton: 1, // avancée du menton
  pommettes: 1,
  joues: 1, // plein des joues
  arcade: 1, // relief de l'arcade
  nezLong: 1,
  nezLarge: 1,
  nezBosse: 0, // 0 droit, 1 busqué
  levresPleines: 1,
  yeux: 1, // taille des yeux
  yeuxPlis: 0, // inclinaison du regard, en radians
  yeuxEcart: 1,
  oreilles: 1,
  cou: 1,
  age: 0, // 0 jeune, 1 très âgé
  museau: 0, // 0 humain, 1 nez et lèvres de cuir noir, comme un chien
  oreillesPlis: 0, // 1 : pavillon aux circonvolutions étranges
  inacheve: 0, // 1 : visage de statue, sans traits (version tout public)
};

/** Expressions : ouverture de la bouche, coins des lèvres, dents, sourcils. */
export const EXPRESSIONS = {
  calme: { bouche: 0, coins: 0, sourcils: 0, fronce: 0 },
  resolu: { bouche: 0, coins: -0.25, sourcils: -0.9, fronce: 0.9 },
  peur: { bouche: 0.32, coins: -0.35, sourcils: 1, fronce: 0.3 },
  cri: { bouche: 1, coins: -0.2, sourcils: 1, fronce: 0.5 },
  souffle: { bouche: 0.6, coins: 0, sourcils: 0.55, fronce: 0.2 },
  effort: { bouche: 0.34, coins: 0.3, sourcils: -1, fronce: 1, dents: 1 },
  ironie: { bouche: 0, coins: 0.55, sourcils: 0.25, fronce: 0 },
  rire: { bouche: 0.6, coins: 0.95, sourcils: 0.3, fronce: 0, dents: 1 },
  tristesse: { bouche: 0, coins: -0.45, sourcils: 0.8, fronce: 0.4 },
};

const R_OEIL = 0.0122;
const Y_OEIL = 0.0975;
const Z_OEIL = 0.0732;

/**
 * Sculpte une tête et son cou. Avec poseSurCorps, la géométrie est placée dans
 * le repère du corps pour être articulée avec lui.
 */
export function sculpterTete(
  visage = {},
  expression = "calme",
  { pas = 0.0026, echelle = 1, poseSurCorps = false } = {},
) {
  const v = { ...VISAGE, ...visage };
  return memoriser("tete", [v, expression, pas, echelle, poseSurCorps], () =>
    modelerTete(v, EXPRESSIONS[expression], pas, echelle, poseSurCorps),
  );
}

function modelerTete(v, e, pas, echelle, poseSurCorps) {
  const peau = teinte(v.peau);
  const nuance = (c, k) => c.map((x) => x * k);
  const rougi = [peau[0] * 0.98, peau[1] * 0.9, peau[2] * 0.88];
  const levres = teinte(v.levres);
  const noir = [0.035, 0.016, 0.018];
  const L = v.largeur;
  const H = v.hauteur;
  const M = v.machoire;
  const o = e.bouche; // ouverture
  const chute = o * 0.017; // descente de la mâchoire
  const s = new Sculpture({ symetrique: true });
  const t = (os, fondu, plus) => ({ os, fondu, ...plus });

  // Crâne et masse du visage
  s.ellipsoide([0, 0.122, -0.012], [0.0765 * L, 0.09, 0.1], t("tete", 0));
  s.ellipsoide([0, 0.064, 0.029], [0.0595 * L, 0.076 * H, 0.057], t("tete", 0.032));
  // Pommettes et joues
  s.ellipsoide([0.0435 * L, 0.0765, 0.05], [0.0215 * v.pommettes, 0.015, 0.0235 * v.pommettes], t("tete", 0.024));
  s.ellipsoide([0.034 * L, 0.05, 0.05], [0.025 * v.joues, 0.027, 0.027 * v.joues], t("tete", 0.026));
  // Mâchoire et menton
  s.capsule(
    [0.0455 * M, 0.026 - chute * 0.3, 0.004],
    [0.015 * M, -0.005 - chute, 0.066],
    0.0178,
    0.016,
    t("tete", 0.028),
  );
  s.ellipsoide([0, -0.0068 - chute, 0.0745 + 0.004 * v.menton], [0.0205 * M, 0.0148, 0.0155], t("tete", 0.018));
  if (v.age > 0.3) {
    // Joues creusées, bajoues
    s.ellipsoide([0.054 * L, 0.045, 0.052], [0.013, 0.022, 0.018], t("tete", 0.024, { creux: true }));
    s.capsule([0.043, 0.012, 0.032], [0.03, -0.004, 0.05], 0.012, 0.01, t("tete", 0.016));
  }
  // Tempes
  s.ellipsoide([0.101 * L, 0.118, 0.056], [0.02, 0.036, 0.036], t("tete", 0.04, { creux: true }));
  if (v.inacheve) {
    // Masque lisse : creux des yeux à peine ébauchés, arête sans narines.
    s.ellipsoide([0.031, 0.1, 0.1], [0.021, 0.0145, 0.02], t("tete", 0.014, { creux: true }));
    s.capsule([0, 0.112, 0.081], [0, 0.064, 0.0915], 0.0085, 0.012, t("tete", 0.018));
    s.ellipsoide([0, 0.03, 0.07], [0.034, 0.03, 0.0245], t("tete", 0.016));
    oreilles(s, v, t, peau, nuance);
    cou(s, v, t);
    return finir(s, peau, pas, echelle, poseSurCorps);
  }
  // Arcade sourcilière
  const S = e.sourcils;
  s.capsule(
    [0.0105, 0.1165 + S * 0.0042, 0.0878],
    [0.047 * L, 0.119 - S * 0.0026, 0.0655],
    0.0072 * v.arcade,
    0.007 * v.arcade,
    t("tete", 0.014),
  );
  // Orbites, volume des paupières, ouverture des yeux
  const ox = 0.0315 * v.yeuxEcart;
  const re = R_OEIL * v.yeux;
  s.ellipsoide([ox, 0.099, 0.0985], [0.02, 0.0135, 0.0165], t("tete", 0.011, { creux: true }));
  s.boule([ox, Y_OEIL, Z_OEIL], re * 1.07, t("tete", 0.013));
  s.ellipsoide(
    [ox, Y_OEIL, Z_OEIL + re],
    [re * 1.0, re * 0.8, re * 0.75],
    t("tete", 0.0008, { creux: true, rot: [0, 0.1, v.yeuxPlis] }),
  );
  // Nez : racine large, arête, bout, ailes, narines
  const bout = 0.0605 - (v.nezLong - 1) * 0.02;
  const zBout = 0.1035 + (v.nezLong - 1) * 0.022;
  const bosse = 0.0062 * v.nezBosse;
  s.capsule([0, 0.108, 0.0805], [0, 0.06, 0.0885], 0.0082 * v.nezLarge, 0.0125 * v.nezLarge, t("tete", 0.013));
  s.cordon(
    [
      [0, 0.111, 0.0868, 0.0058],
      [0, 0.088, 0.0935 + bosse, 0.0062 + 0.001 * v.nezBosse],
      [0, bout + 0.001, zBout, 0.0082 * v.nezLarge],
    ],
    t("tete", 0.0085),
  );
  s.boule([0, bout, zBout + 0.0012], 0.0084 * v.nezLarge, t("tete", 0.006, { teinte: rougi }));
  s.ellipsoide(
    [0.0108 * v.nezLarge, 0.0555, 0.0945],
    [0.0062 * v.nezLarge, 0.0065, 0.0095],
    t("tete", 0.0065, { teinte: rougi }),
  );
  s.ellipsoide(
    [0.006 * v.nezLarge, 0.0492, 0.0985],
    [0.003 * v.nezLarge, 0.0032, 0.0055],
    t("tete", 0.0025, { creux: true, teinte: nuance(peau, 0.2) }),
  );
  // Rides du lion et du front
  if (e.fronce > 0.4)
    s.capsule(
      [0.0052, 0.112, 0.0965],
      [0.0068, 0.1255, 0.0945],
      0.0016 * e.fronce,
      0.0008,
      t("tete", 0.002, { creux: true }),
    );
  if (S > 0.6 || v.age > 0.3)
    for (const y of [0.139, 0.15])
      s.cordon(
        [
          [0, y + 0.001, 0.0895 - (y - 0.139) * 0.42, 0.0009],
          [0.018, y + 0.0022, 0.0862 - (y - 0.139) * 0.42, 0.0008],
          [0.034, y, 0.0762 - (y - 0.139) * 0.42, 0.0004],
        ],
        t("tete", 0.0018, { creux: true }),
      );
  // Arcade dentaire
  s.ellipsoide([0, 0.03 - chute * 0.4, 0.0685], [0.035, 0.032 + chute * 0.5, 0.0275], t("tete", 0.016));
  // Sillon entre lèvre et menton
  s.capsule(
    [0, 0.0072 - chute, 0.1005],
    [0.014, 0.0095 - chute, 0.0945],
    0.0062,
    0.004,
    t("tete", 0.011, { creux: true }),
  );
  // Lèvres
  const P = v.levresPleines;
  const coin = 0.0247 + e.coins * 0.0055 - chute * 0.45;
  const large = 0.0215 * (1 - o * 0.12) * (1 + Math.max(0, e.coins) * 0.12);
  const zl = -0.0012;
  s.cordon(
    [
      [0, 0.0297, 0.0965 + zl, 0.0038 * P],
      [0.006, 0.0309, 0.096 + zl, 0.004 * P],
      [0.0145, 0.0282, 0.0918 + zl, 0.0033 * P],
      [large, coin, 0.0862 + zl, 0.0019],
    ],
    t("tete", 0.004, { teinte: levres }),
  );
  s.cordon(
    [
      [0, 0.0195 - chute * 1.15, 0.0957 + zl, 0.0048 * P],
      [0.009, 0.0197 - chute * 1.1, 0.0944 + zl, 0.0045 * P],
      [large, coin, 0.0862 + zl, 0.0019],
    ],
    t("tete", 0.004, { teinte: levres }),
  );
  // Bouche : une fente (soulignée par un trait, voir assemblerTete) ou une cavité
  if (o < 0.05)
    s.cordon(
      [
        [0, 0.0248, 0.1012, 0.0014],
        [0.013, 0.0246 + e.coins * 0.001, 0.0956, 0.0014],
        [large, coin, 0.0885, 0.0011],
      ],
      t("tete", 0.002, { creux: true }),
    );
  else
    s.ellipsoide(
      [0, 0.0247 - chute * 0.62, 0.0895],
      [large * 0.93, 0.0028 + chute * 0.62, 0.0215],
      t("tete", 0.0025, { creux: true, teinte: noir }),
    );
  // Sillon du sourire ou de l'âge
  if (v.age > 0.3 || e.coins > 0.2)
    s.capsule(
      [0.0165, 0.0555, 0.0965],
      [0.0305, 0.028, 0.083],
      0.0026,
      0.0018,
      t("tete", 0.0055, { creux: true, teinte: nuance(peau, 0.8) }),
    );
  if (v.age > 0.3) {
    // Poches sous les yeux
    s.capsule(
      [0.02, 0.0835, 0.0885],
      [0.043, 0.0835, 0.0775],
      0.0022,
      0.0018,
      t("tete", 0.004, { creux: true, teinte: nuance(peau, 0.72) }),
    );
  }
  if (v.museau) museau(s, v, t, chute);
  oreilles(s, v, t, peau, nuance);
  cou(s, v, t);

  return finir(s, peau, pas, echelle, poseSurCorps);
}

function finir(s, peau, pas, echelle, poseSurCorps) {
  const geo = s.mailler({
    pas,
    os: OS,
    souplesse: 0.03,
    teinte: peau,
    nettete: 0.0016,
    lissage: 0.007,
  });
  if (echelle !== 1) geo.scale(echelle, echelle, echelle);
  if (poseSurCorps) geo.translate(...ATLAS);
  return geo;
}

function oreilles(s, v, t, peau, nuance) {
  const L = v.largeur;
  const g = v.oreilles;
  const incl = [-0.14, -0.4, -0.1];
  s.ellipsoide([0.0765 * L, 0.0905, -0.008], [0.0052, 0.0295 * g, 0.0172 * g], t("tete", 0.006, { rot: incl }));
  if (v.oreillesPlis) {
    // Volutes emboîtées, comme un coquillage
    const sombre = nuance(peau, 0.5);
    for (const [r, y, z] of [
      [0.0185, 0.094, -0.0085],
      [0.0115, 0.096, -0.0075],
      [0.0052, 0.0975, -0.0065],
    ])
      s.tore(
        [0.0818 * L, y, z],
        r * g,
        0.0021,
        t("tete", 0.0016, { rot: [0.1, 0, Math.PI / 2 - 0.35], creux: true, teinte: sombre }),
      );
    s.tore(
      [0.081 * L, 0.0735, -0.004],
      0.0068 * g,
      0.0019,
      t("tete", 0.0016, { rot: [0.1, 0, Math.PI / 2 - 0.35], creux: true, teinte: sombre }),
    );
    return;
  }
  s.ellipsoide(
    [0.0828 * L, 0.0935, -0.0075],
    [0.0052, 0.0195 * g, 0.0105 * g],
    t("tete", 0.0035, { rot: incl, creux: true, teinte: nuance(peau, 0.6) }),
  );
  s.boule([0.0772 * L, 0.0855, 0.0035], 0.004, t("tete", 0.0035));
}

function cou(s, v, t) {
  s.capsule([0, 0.018, -0.022], [0, -0.12, -0.028], 0.046 * v.cou, 0.048 * v.cou, t("cou", 0.03));
  s.capsule([0.044 * v.largeur, 0.035, -0.03], [0.013, -0.09, 0.0115 * v.cou], 0.009 * v.cou, 0.008, t("cou", 0.03));
  if (v.cou >= 1) s.boule([0, -0.045, 0.0155 * v.cou], 0.009, t("cou", 0.02));
}

/**
 * Couleurs du visage qui suivent une limite nette, dessinées par la matière :
 * truffe et babines de cuir noir, ou masque ivoire d'un visage encore à faire.
 * Renvoie une greffe pour matieres.js, ou null.
 */
export function maquillage(visage, echelle = 1) {
  if (!visage.museau && !visage.inacheve) return null;
  const [r, v, b] = ATLAS.map((x) => x.toFixed(4));
  return {
    sommetTete: "varying vec3 vVisage;",
    sommet: `vVisage = ( position - vec3( ${r}, ${v}, ${b} ) ) / ${echelle.toFixed(4)};`,
    fragmentTete: "varying vec3 vVisage;",
    couleur: visage.museau
      ? /* glsl */ `
        vec3 pV = vVisage;
        float axV = abs( pV.x );
        // Truffe, sillon sous la truffe, babines qui suivent la bouche
        float cuir = ( length( vec2( axV / 0.0215, ( pV.y - 0.0612 ) / 0.0135 ) ) - 1.0 ) * 0.0135 + 60.0 * max( 0.0, 0.098 - pV.z );
        cuir = min( cuir, max( axV - 0.0024, max( pV.y - 0.054, 0.022 - pV.y ) ) + 60.0 * max( 0.0, 0.088 - pV.z ) );
        float courbeV = 0.0212 - 0.0055 * min( 1.0, axV / 0.02 ) + max( 0.0, axV - 0.02 ) * 0.52;
        float bande = abs( pV.y - courbeV ) - 0.0076 * ( 1.0 - pow( min( 1.0, axV / 0.041 ), 3.0 ) );
        cuir = min( cuir, max( bande, axV - 0.0385 ) + 60.0 * max( 0.0, 0.05 - pV.z ) );
        float wV = fwidth( cuir ) + 0.00012;
        diffuseColor.rgb = mix( vec3( 0.0105, 0.0095, 0.013 ), diffuseColor.rgb, smoothstep( - wV, wV, cuir ) );`
      : /* glsl */ `
        vec3 pV = vVisage;
        vec2 qV = vec2( pV.x / 0.0605, ( pV.y - 0.066 ) / ( pV.y > 0.066 ? 0.082 : 0.079 ) );
        float dV = length( qV ) - 1.0 + sin( atan( qV.y, qV.x ) * 5.0 + 1.0 ) * 0.03;
        float wV = fwidth( dV ) + 0.002;
        // Courbes de niveau : le relief reste à sculpter
        float nV = abs( fract( pV.z / 0.0085 ) - 0.5 ) * 2.0;
        float wN = fwidth( pV.z / 0.0085 ) * 2.0 + 0.02;
        float traceV = max( smoothstep( -0.05 - wV, -0.05 + wV, dV ), smoothstep( 0.86 - wN, 0.86 + wN, nV ) * ( 1.0 - smoothstep( 0.3, 0.9, wN ) ) );
        vec3 masque = mix( vec3( 0.896, 0.831, 0.723 ), vec3( 0.485, 0.407, 0.292 ), traceV );
        diffuseColor.rgb = mix( masque, diffuseColor.rgb, max( smoothstep( - wV, wV, dV ), step( pV.z, 0.018 ) ) );`,
  };
}

/** Nez et lèvres comme du cuir noir, qui évoquent le museau d'un chien. */
function museau(s, v, t, chute) {
  const c = (fondu, p) => t("tete", fondu, p);
  s.capsule([0, 0.092, 0.084], [0, 0.0655, 0.098], 0.0145, 0.0185, c(0.02));
  s.ellipsoide([0, 0.0345, 0.081], [0.0335, 0.0265, 0.0275], c(0.02));
  // Truffe large et plate, deux narines en virgule
  s.ellipsoide([0, 0.0615, 0.1115], [0.0185, 0.0115, 0.0105], c(0.006));
  s.ellipsoide([0.0098, 0.0595, 0.1195], [0.0042, 0.0035, 0.007], c(0.002, { creux: true }));
  s.ellipsoide([0.0158, 0.0625, 0.114], [0.0028, 0.0024, 0.007], c(0.002, { creux: true }));
  // Sillon et bouche
  s.capsule([0, 0.052, 0.1165], [0, 0.026, 0.1115], 0.0013, 0.0013, c(0.002, { creux: true }));
  s.cordon(
    [
      [0, 0.0235 - chute, 0.1125, 0.0016],
      [0.011, 0.0185 - chute, 0.107, 0.0017],
      [0.0225, 0.0165 - chute * 0.8, 0.0935, 0.0015],
      [0.032, 0.0215 - chute * 0.4, 0.077, 0.0011],
    ],
    c(0.0025, { creux: true }),
  );
}

/** Globe oculaire : iris et pupille dessinés dans la matière. */
function matiereOeil(iris, dissolution = null, blanc = "#f4efe4") {
  const u = {
    uIris: { value: teinte(iris) },
    uPupille: { value: 0.2 },
  };
  const m = encre({
    couleur: blanc,
    lueur: 0.25,
    hachure: 0,
    dissolution,
    decalage: ATLAS,
    greffe: {
      uniforms: u,
      sommetTete: "varying vec3 vO;",
      sommet: "vO = position;",
      fragmentTete: "varying vec3 vO; uniform vec3 uIris; uniform float uPupille;",
      couleur: /* glsl */ `
        vec3 dO = normalize( vO );
        float aO = acos( clamp( dO.z, -1.0, 1.0 ) );
        float wO = fwidth( aO ) + 0.004;
        float ang = atan( dO.y, dO.x );
        float fibre = 0.82 + 0.25 * sin( ang * 23.0 + sin( ang * 7.0 ) * 2.0 ) * smoothstep( 0.2, 0.45, aO );
        vec3 cIris = uIris * fibre * mix( 1.5, 0.62, smoothstep( 0.28, 0.5, aO ) );
        diffuseColor.rgb *= mix( 0.7, 1.0, smoothstep( 0.62, 0.12, dO.y ) );
        diffuseColor.rgb = mix( cIris, diffuseColor.rgb, smoothstep( 0.5 - wO, 0.5 + wO, aO ) );
        diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.012 ), smoothstep( 0.05 + wO, 0.05 - wO, abs( aO - 0.5 ) ) * 0.85 );
        diffuseColor.rgb = mix( vec3( 0.008 ), diffuseColor.rgb, smoothstep( uPupille - wO, uPupille + wO, aO ) );
        float eclatO = dot( normalize( vNormal ), normalize( vec3( -0.34, 0.42, 0.84 ) ) );
        diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.6 ), smoothstep( 0.978, 0.984, eclatO ) );
      `,
    },
  });
  m.userData.pupille = u.uPupille;
  return m;
}

/**
 * Assemble les yeux d'un visage. Renvoie { groupe, ouvrir(x), regarder(x, y), dilater(r) }.
 * ouvrir : 0 fermé, 1 ouvert, 1.4 écarquillé.
 */
export function yeux(visage = {}, matierePeau, dissolution = null) {
  const v = { ...VISAGE, ...visage };
  const r = R_OEIL * v.yeux;
  const groupe = new Group();
  const mOeil = matiereOeil(v.iris, dissolution);
  const mCil = encre({
    couleur: "#1a1418",
    hachure: 0,
    dissolution,
    decalage: ATLAS,
    id: nouvelId(),
  });
  const gGlobe = new SphereGeometry(r, 40, 28);
  const paupiere = (rayon, debut) => {
    const g = new SphereGeometry(rayon, 40, 14, 0, Math.PI * 2, debut, Math.PI / 2);
    // Normales adoucies : la paupière se fond dans le visage, sans cerne.
    const n = g.attributes.normal;
    for (let i = 0; i < n.count; i++) {
      const x = n.getX(i) * 0.3;
      const y = n.getY(i) * 0.3;
      const z = Math.max(0, n.getZ(i)) * 0.3 + 0.7;
      const l = Math.hypot(x, y, z);
      n.setXYZ(i, x / l, y / l, z / l);
    }
    return g;
  };
  const gHaut = paupiere(r * 1.11, 0);
  const gBas = paupiere(r * 1.09, Math.PI / 2);
  const arc = (rayon, epais, demi, y = 0) =>
    trait3D(
      Array.from({ length: 13 }, (_, i) => {
        const a = (i / 12 - 0.5) * 2 * demi;
        return [Math.sin(a) * rayon, y, Math.cos(a) * rayon];
      }),
      epais,
      { effile: 0.22 },
    );
  const gCil = arc(r * 1.115, r * 0.062, 1.42);
  const gCilBas = arc(r * 1.09, r * 0.026, 1.3);
  const mPli = encre({ couleur: v.peau, hachure: 0, dissolution, decalage: ATLAS });
  mPli.color.multiplyScalar(0.42);
  const gPli = trait3D(
    Array.from({ length: 11 }, (_, i) => {
      const a = (i / 10 - 0.46) * 1.9;
      return [Math.sin(a) * r * 1.12, r * (0.84 + 0.1 * Math.cos(a * 1.4)), Math.cos(a) * r * 0.86];
    }),
    r * 0.024,
    { effile: 0.4 },
  );
  const cotes = [1, -1].map((c) => {
    const orbite = new Group();
    orbite.position.set(c * 0.0315 * v.yeuxEcart, Y_OEIL, Z_OEIL);
    orbite.rotation.z = c * v.yeuxPlis;
    orbite.rotation.y = c * 0.1;
    const globe = new Mesh(gGlobe, mOeil);
    const haut = new Mesh(gHaut, matierePeau);
    const bas = new Mesh(gBas, matierePeau);
    haut.add(new Mesh(gCil, mCil));
    bas.add(new Mesh(gCilBas, mCil));
    const pli = new Mesh(gPli, mPli);
    pli.scale.x = c;
    orbite.add(globe, haut, bas, pli);
    groupe.add(orbite);
    return { globe, haut, bas };
  });
  return {
    groupe,
    ouvrir(x) {
      // Élévation du bord des paupières, en radians
      const eh = x <= 1 ? mel(-0.36, 0.44, x) : mel(0.44, 0.74, (x - 1) / 0.4);
      const eb = x <= 1 ? mel(-0.36, -0.42, x) : mel(-0.42, -0.56, (x - 1) / 0.4);
      for (const { haut, bas } of cotes) {
        haut.rotation.x = -eh;
        bas.rotation.x = -eb;
      }
    },
    regarder(x, y) {
      for (const { globe } of cotes) globe.rotation.set(-y, x, 0);
    },
    dilater(a) {
      mOeil.userData.pupille.value = a;
    },
  };
}

/** Trait dessiné à même la peau : normales de face et même identifiant, donc sans cerne d'encre. */
function traitDePeau(points, rayon, options, couleur, id) {
  const geo = trait3D(points, rayon, options);
  const n = geo.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * 0.1, n.getY(i) * 0.1, 1);
  return new Mesh(geo, encre({ couleur, hachure: 0, ...(id !== null && { id }) }));
}

/** Relief du visage en (x, y) : z du point de peau le plus avancé autour de cette position. */
function relief(geo, x, y, rayon) {
  const p = geo.attributes.position;
  let z = -1;
  for (let r = rayon; z < 0 && r < rayon * 6; r *= 1.6)
    for (let i = 0; i < p.count; i++)
      if (p.getZ(i) > z && Math.abs(p.getX(i) - x) < r && Math.abs(p.getY(i) - y) < r) z = p.getZ(i);
  return z;
}

/** Coin externe des paupières closes : sans lui, un dormeur de profil semble éveillé. */
export function coinsClos(visage = {}, tete, echelle = 1, id = null) {
  const v = { ...VISAGE, ...visage };
  const g = new Group();
  if (v.inacheve) return g;
  for (const c of [1, -1]) {
    const points = Array.from({ length: 6 }, (_, i) => {
      const u = i / 5;
      const x = c * (0.0315 * v.yeuxEcart + (0.0102 + 0.0115 * u) * v.yeux);
      const y = Y_OEIL - 0.0024 - 0.0022 * u;
      const z = relief(tete, x * echelle + ATLAS[0], y * echelle + ATLAS[1], 0.0016 * echelle);
      return [x, y, (z - ATLAS[2]) / echelle + 0.0003];
    });
    g.add(traitDePeau(points, (u) => 0.0008 * (1 - 0.75 * u), { segments: 12 }, "#1a1418", id));
  }
  return g;
}

/** Rides du lion quand il fronce les sourcils, plis du front quand il les lève. */
function rides(g, e, visage, tete, echelle, id) {
  const plaquer = (points, rayon) => {
    const surPeau = points.map(([x, y]) => {
      const z = relief(tete, x * echelle + ATLAS[0], y * echelle + ATLAS[1], 0.0016 * echelle);
      return [x, y, (z - ATLAS[2]) / echelle + 0.0001];
    });
    const couleur = `#${new Color(visage.peau ?? VISAGE.peau).multiplyScalar(0.36).getHexString()}`;
    g.add(traitDePeau(surPeau, rayon, { effile: 0.45, segments: 16 }, couleur, id));
  };
  const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
  if (e.fronce > 0.4)
    for (const c of [1, -1])
      plaquer(
        serie(6, (u) => [c * (0.0056 + 0.0022 * u * u), 0.1125 + 0.0145 * e.fronce * u]),
        0.00075,
      );
  if (e.sourcils > 0.6 || (visage.age ?? 0) > 0.3)
    for (const [y, large] of [
      [0.1395, 0.034],
      [0.1505, 0.028],
    ])
      plaquer(
        serie(13, (u) => [(u * 2 - 1) * large, y + 0.0016 * Math.cos((u * 2 - 1) * 2.6)]),
        0.0006,
      );
}

/**
 * Trait de la bouche fermée, posé sur la peau ; ou dents et langue de la bouche
 * ouverte. « tete » est la géométrie rendue par sculpterTete (poseSurCorps).
 */
export function bouche(expression = "calme", visage = {}, tete = null, echelle = 1, id = null) {
  const e = EXPRESSIONS[expression];
  const g = new Group();
  if (visage.inacheve || visage.museau) return g;
  if (tete) rides(g, e, visage, tete, echelle, id);
  const o = e.bouche;
  const chute = o * 0.017;
  if (o < 0.05) {
    const large = 0.0215 * (1 + Math.max(0, e.coins) * 0.12) + 0.0012;
    const coin = 0.0247 + e.coins * 0.0055;
    const points = Array.from({ length: 15 }, (_, i) => {
      const u = i / 7 - 1;
      const a = Math.abs(u);
      // Arc de Cupidon : creux au milieu, coins relevés ou tombants
      const y = mel(0.0243, 0.0249 + e.coins * 0.001, lisse(0, 0.45, a)) + (coin - 0.0249) * a ** 3;
      const [X, Y, Z] = [u * large, y, 0.0966 - 0.0104 * a * a];
      if (!tete) return [X, Y, Z];
      const z = relief(tete, X * echelle + ATLAS[0], Y * echelle + ATLAS[1], 0.0017 * echelle);
      return [X, Y, (z - ATLAS[2]) / echelle + 0.0002];
    });
    g.add(traitDePeau(points, 0.00072, { effile: 0.36 }, "#4a2320", id));
    return g;
  }
  const email = encre({ couleur: "#efe9da", hachure: 0.2, double: true });
  const rangee = (y, h) => {
    const m = new Mesh(new CylinderGeometry(0.0225, 0.022, h, 28, 1, true, -0.95, 1.9), email);
    m.position.set(0, y, 0.0665);
    g.add(m);
  };
  rangee(0.0282 - (e.dents ? 0.001 : 0), 0.0085);
  if (e.dents) rangee(0.0195 - chute * 0.7, 0.0085);
  else if (o > 0.4) {
    const langue = new Mesh(new SphereGeometry(1, 20, 14), encre({ couleur: "#b5605a", hachure: 0.3 }));
    langue.scale.set(0.013, 0.0045, 0.014);
    langue.position.set(0, 0.0195 - chute * 1.05, 0.074);
    g.add(langue);
  }
  return g;
}
