// Cheveux, barbe, moustache et sourcils : pièces sculptées fixées à la tête.
// Repère de la tête (voir tete.js). Les mèches sont tracées par la matière.

import { Group, Mesh } from "three";
import { trait3D } from "../../moteur/formes.js";
import { encre } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { Sculpture } from "../../moteur/sculpture.js";
import { ATLAS } from "./squelette.js";

/**
 * Matière à mèches.
 *   sens  expression GLSL qui numérote les mèches à partir de la position vP
 */
export function matiereCheveux(couleur, sens, dissolution = null) {
  return encre({
    couleur,
    dissolution,
    decalage: ATLAS,
    hachure: 0.45,
    paliers: [-0.1, 0.42, 0.74],
    greffe: {
      sommetTete: "varying vec3 vP;",
      sommet: "vP = position;",
      fragmentTete: /* glsl */ `
        varying vec3 vP;
        float hMeche( float n ) { return fract( sin( n * 91.345 ) * 47453.5453 ); }
        float meche( float u, float largeur ) {
          float i = floor( u );
          float l = abs( fract( u ) - 0.5 ) * 2.0;
          float aa = fwidth( u ) * 2.0;
          float force = step( 0.3, hMeche( i ) ) * ( 1.0 - smoothstep( 0.25, 0.9, aa ) );
          return smoothstep( 1.0 - largeur * ( 0.5 + hMeche( i + 7.0 ) ), 1.0 - largeur * ( 0.5 + hMeche( i + 7.0 ) ) + aa, l ) * force;
        }`,
      couleur: /* glsl */ `
        float uM = ${sens};
        diffuseColor.rgb *= mix( 0.9, 1.08, hMeche( floor( uM * 0.5 ) ) );
        diffuseColor.rgb *= 1.0 - 0.62 * meche( uM, 0.34 );
        diffuseColor.rgb *= 1.0 - 0.3 * meche( uM * 2.3 + 4.0, 0.3 );`,
    },
  });
}

function cheveuxAnciens() {
  // Couronne ramenée en arrière, front dégarni, nuque longue
  const s = new Sculpture({ symetrique: true });
  s.ellipsoide([0, 0.124, -0.03], [0.0835, 0.094, 0.099], { fondu: 0 });
  s.ellipsoide([0.052, 0.085, -0.05], [0.036, 0.062, 0.052], { fondu: 0.02 });
  s.ellipsoide([0, 0.055, -0.088], [0.058, 0.052, 0.034], { fondu: 0.03 });
  s.capsule([0.079, 0.1, 0.004], [0.075, 0.066, 0.006], 0.0095, 0.007, { fondu: 0.012 });
  // Dégagement du front, du visage et des oreilles
  s.ellipsoide([0, 0.178, 0.072], [0.06, 0.082, 0.082], { creux: true, fondu: 0.01 });
  s.ellipsoide([0, 0.03, 0.09], [0.12, 0.1, 0.088], { creux: true, fondu: 0.008 });
  s.ellipsoide([0.092, 0.088, -0.006], [0.02, 0.026, 0.016], { creux: true, fondu: 0.004 });
  return s.mailler({ pas: 0.0034, lissage: 0.006 });
}

function cheveuxCourts() {
  // Cheveux coiffés en arrière, tempes fournies, nuque courte
  const s = new Sculpture({ symetrique: true });
  s.ellipsoide([0, 0.13, -0.02], [0.0845, 0.099, 0.105], { fondu: 0 });
  s.ellipsoide([0, 0.206, 0.03], [0.054, 0.03, 0.055], { fondu: 0.02 });
  s.ellipsoide([0.056, 0.17, 0.02], [0.032, 0.034, 0.05], { fondu: 0.02 });
  s.ellipsoide([0, 0.055, -0.086], [0.056, 0.046, 0.032], { fondu: 0.03 });
  s.capsule([0.079, 0.108, 0.012], [0.075, 0.052, 0.008], 0.0105, 0.0075, { fondu: 0.012 });
  // Raie de côté, front et oreilles dégagés
  s.ellipsoide([0, 0.142, 0.106], [0.058, 0.052, 0.05], { creux: true, fondu: 0.008 });
  s.ellipsoide([0, 0.03, 0.092], [0.12, 0.1, 0.086], { creux: true, fondu: 0.008 });
  s.ellipsoide([0.092, 0.088, -0.006], [0.02, 0.026, 0.016], { creux: true, fondu: 0.004 });
  return s.mailler({ pas: 0.0034, lissage: 0.006 });
}

function cheveuxChignon() {
  const s = new Sculpture({ symetrique: true });
  s.ellipsoide([0, 0.128, -0.014], [0.0835, 0.0945, 0.107], { fondu: 0 });
  // Bandeaux gonflés sur les tempes, raie au milieu
  s.ellipsoide([0.05, 0.142, 0.036], [0.04, 0.048, 0.044], { fondu: 0.02 });
  s.ellipsoide([0.062, 0.112, -0.02], [0.03, 0.036, 0.055], { fondu: 0.02 });
  s.capsule([0, 0.216, 0.075], [0, 0.236, -0.03], 0.006, 0.004, { creux: true, fondu: 0.01 });
  // Visage, oreilles et nuque dégagés
  s.ellipsoide([0, 0.07, 0.085], [0.0635, 0.092, 0.066], { creux: true, fondu: 0.004 });
  s.ellipsoide([0, 0.0, 0.0], [0.11, 0.07, 0.13], { creux: true, fondu: 0.008 });
  s.ellipsoide([0.09, 0.078, 0.0], [0.022, 0.03, 0.03], { creux: true, fondu: 0.006 });
  return s.mailler({ pas: 0.0034, lissage: 0.006 });
}

function chignon() {
  const s = new Sculpture({ symetrique: true });
  s.ellipsoide([0, 0.15, -0.128], [0.043, 0.043, 0.03], { fondu: 0 });
  s.tore([0, 0.15, -0.128], 0.034, 0.0135, { rot: [Math.PI / 2, 0, 0], fondu: 0.003 });
  return s.mailler({ pas: 0.0032, lissage: 0.004 });
}

function moustache() {
  const s = new Sculpture({ symetrique: true });
  s.cordon(
    [
      [0.001, 0.0395, 0.1015, 0.0062],
      [0.012, 0.0365, 0.1005, 0.0078],
      [0.0235, 0.0265, 0.0925, 0.0072],
      [0.0325, 0.0105, 0.082, 0.0052],
      [0.0375, -0.008, 0.076, 0.0022],
    ],
    { fondu: 0.004 },
  );
  s.capsule([0, 0.049, 0.108], [0, 0.03, 0.113], 0.0012, 0.0016, { creux: true, fondu: 0.003 });
  return s.mailler({ pas: 0.0022, lissage: 0.004 });
}

function barbe() {
  const s = new Sculpture({ symetrique: true });
  s.capsule([0.066, 0.062, 0.006], [0.052, 0.022, 0.022], 0.008, 0.014, { fondu: 0.004 });
  s.capsule([0.052, 0.022, 0.022], [0.022, -0.012, 0.07], 0.0165, 0.02, { fondu: 0.012 });
  s.ellipsoide([0, -0.022, 0.078], [0.032, 0.034, 0.023], { fondu: 0.018 });
  s.capsule([0.01, -0.03, 0.084], [0.006, -0.072, 0.08], 0.016, 0.0035, { fondu: 0.012 });
  s.ellipsoide([0, 0.024, 0.104], [0.026, 0.0185, 0.026], { creux: true, fondu: 0.004 });
  return s.mailler({ pas: 0.0028, lissage: 0.006 });
}

const PIVOT = [0.031, 0.1235, 0.088]; // milieu du sourcil

/**
 *   cheveux   "rares" | "courts" | "chignon" | null
 *   barbe, moustache, sourcils : booléens
 * Méthode : froncer(x), sourcils levés au milieu (1, peur ou peine) ou baissés (-1, effort).
 */
export function pilosite({ cheveux, barbe: b, moustache: m, sourcils, couleur = "#6b4a3a", dissolution = null } = {}) {
  const g = new Group();
  const ajoute = (geo, matiere) => {
    const mesh = new Mesh(geo, matiere);
    mesh.castShadow = true;
    g.add(mesh);
    return mesh;
  };
  if (cheveux === "rares")
    ajoute(
      memoriser("cheveuxAnciens", 0, cheveuxAnciens),
      matiereCheveux(couleur, "atan( vP.x, vP.y - 0.02 + ( vP.z + 0.1 ) * 0.4 ) * 15.0 + vP.z * 60.0", dissolution),
    );
  if (cheveux === "courts")
    ajoute(
      memoriser("cheveuxCourts", 0, cheveuxCourts),
      matiereCheveux(
        couleur,
        "atan( vP.x + 0.03, vP.y - 0.03 + ( vP.z + 0.1 ) * 0.5 ) * 16.0 + vP.z * 55.0",
        dissolution,
      ),
    );
  if (cheveux === "chignon") {
    ajoute(
      memoriser("cheveuxChignon", 0, cheveuxChignon),
      matiereCheveux(couleur, "atan( vP.x, vP.y - 0.148 + ( vP.z + 0.12 ) * 0.12 ) * 11.0", dissolution),
    );
    ajoute(
      memoriser("chignon", 0, chignon),
      matiereCheveux(
        couleur,
        "length( vP.xy - vec2( 0.0, 0.15 ) ) * 190.0 + atan( vP.x, vP.y - 0.15 ) * 1.2",
        dissolution,
      ),
    );
  }
  if (m)
    ajoute(
      memoriser("moustache", 0, moustache),
      matiereCheveux(couleur, "( vP.y + abs( vP.x ) * 0.95 ) * 330.0", dissolution),
    );
  if (b) ajoute(memoriser("barbe", 0, barbe), matiereCheveux(couleur, "vP.x * 230.0 + vP.z * 40.0", dissolution));
  const arcs = [];
  if (sourcils)
    for (const c of [1, -1]) {
      const s = ajoute(
        trait3D(
          [
            [0.012, 0.1205, 0.0975],
            [0.026, 0.1245, 0.093],
            [0.041, 0.1232, 0.0815],
            [0.051, 0.1165, 0.0685],
          ].map((q) => q.map((x, i) => x - PIVOT[i])),
          (u) => 0.0032 * (1 - 0.5 * u),
          { effile: 0.12 },
        ),
        encre({ couleur, hachure: 0.5, double: true, dissolution, decalage: ATLAS }),
      );
      s.scale.x = c;
      s.position.set(c * PIVOT[0], PIVOT[1], PIVOT[2]);
      s.material.color.multiplyScalar(0.8);
      arcs.push([s, c]);
    }
  g.froncer = (x) => {
    for (const [s, c] of arcs) {
      s.rotation.z = -c * (x > 0 ? 0.5 : 0.3) * x;
      s.position.y = PIVOT[1] + (x > 0 ? 0.0035 : 0.002) * x;
    }
  };
  return g;
}
