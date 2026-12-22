// Foule de dormeurs instanciée : quatre niveaux de détail, roulis calculé par la
// carte graphique. Chaque dormeur est couché le long de x, tête vers +x, visage
// vers +y quand son roulis est nul.

import {
  BufferAttribute,
  CapsuleGeometry,
  CylinderGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  SphereGeometry,
} from "three";
import { souder } from "../../moteur/formes.js";
import { encre, teinte } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { alea, TAU } from "../../moteur/outils.js";
import { Sculpture } from "../../moteur/sculpture.js";

/** Carnations de la foule : toute l'humanité. */
export const CARNATIONS = [
  "#f1d6c5",
  "#e8b896",
  "#d9a27c",
  "#c68a62",
  "#a86d48",
  "#8a5638",
  "#6b4029",
  "#523020",
  "#e3c19c",
  "#cf9b6e",
];

const PEAU = [1, 1, 1];
const TISSU = [0, 0, 0];

// Couche la géométrie debout (y vers la tête) et recentre le corps.
function coucher(geo) {
  geo.translate(0, -0.9, 0);
  // (x, y, z) → (y, z, x) : tête vers +x, visage vers +y
  geo.applyMatrix4(new Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1));
  const c = geo.attributes.color;
  const masque = new Float32Array(c.count);
  for (let i = 0; i < c.count; i++) masque[i] = c.getX(i) > 0.5 ? 1 : 0;
  geo.deleteAttribute("color");
  geo.setAttribute("aPeau", new BufferAttribute(masque, 1));
  geo.computeBoundingSphere();
  return geo;
}

function sculpte(pas) {
  const s = new Sculpture({ symetrique: true });
  const T = (fondu, p) => ({ fondu, teinte: TISSU, ...p });
  const P = (fondu, p) => ({ fondu, teinte: PEAU, ...p });
  s.ellipsoide([0, 0.965, 0], [0.14, 0.115, 0.1], T(0));
  s.ellipsoide([0, 1.1, 0], [0.126, 0.14, 0.09], T(0.055));
  s.ellipsoide([0, 1.29, 0], [0.152, 0.17, 0.11], T(0.055));
  s.ellipsoide([0.07, 1.35, 0.062], [0.09, 0.06, 0.036], T(0.045));
  s.capsule([0.03, 1.448, -0.01], [0.17, 1.43, -0.01], 0.05, 0.058, T(0.03));
  s.capsule([0.183, 1.42, 0], [0.222, 1.14, 0], 0.05, 0.04, T(0.02));
  s.capsule([0.222, 1.14, 0], [0.222, 0.885, 0.012], 0.041, 0.029, T(0.02));
  s.capsule([0.07, 0.93, 0], [0.05, 0.505, 0.008], 0.08, 0.052, T(0.035));
  s.capsule([0.05, 0.505, 0.008], [0.04, 0.1, -0.01], 0.05, 0.036, T(0.02));
  s.ellipsoide([0.05, 0.37, -0.03], [0.045, 0.1, 0.04], T(0.02));
  // Peau : main, pied, cou, tête
  s.capsule([0.222, 0.86, 0.012], [0.22, 0.755, 0.022], 0.027, 0.017, P(0.004));
  s.capsule([0.04, 0.085, -0.01], [0.044, -0.02, 0.1], 0.036, 0.021, P(0.01));
  s.boule([0.04, 0.055, -0.03], 0.033, P(0.02));
  s.capsule([0, 1.5, -0.022], [0, 1.6, -0.02], 0.05, 0.047, P(0.006));
  s.ellipsoide([0, 1.695, -0.014], [0.076, 0.091, 0.1], P(0.02));
  s.ellipsoide([0, 1.637, 0.028], [0.06, 0.075, 0.06], P(0.03));
  s.capsule([0, 1.682, 0.086], [0, 1.638, 0.1], 0.009, 0.011, P(0.012));
  s.ellipsoide([0, 1.602, 0.072], [0.03, 0.022, 0.026], P(0.015));
  s.ellipsoide([0.031, 1.675, 0.094], [0.016, 0.01, 0.014], P(0.012, { creux: true }));
  s.ellipsoide([0.077, 1.665, -0.008], [0.007, 0.03, 0.018], P(0.006));
  return coucher(s.mailler({ pas, teinte: TISSU, nettete: 0.0008 }));
}

function simple() {
  const cap = (r, l) => new CapsuleGeometry(r, l, 2, 6);
  const B = "#ffffff";
  const N = "#000000";
  return coucher(
    souder([
      { geo: cap(0.12, 0.42), p: [0, 1.2, 0], s: [1.28, 1, 0.9], couleur: N },
      { geo: cap(0.042, 0.52), p: [0.21, 1.15, 0], couleur: N },
      { geo: cap(0.042, 0.52), p: [-0.21, 1.15, 0], couleur: N },
      { geo: cap(0.062, 0.72), p: [0.055, 0.52, 0], couleur: N },
      { geo: cap(0.062, 0.72), p: [-0.055, 0.52, 0], couleur: N },
      { geo: new SphereGeometry(0.1, 8, 6), p: [0, 1.68, 0], s: [0.8, 1.15, 1], couleur: B },
      { geo: cap(0.026, 0.08), p: [0.215, 0.8, 0.01], couleur: B },
      { geo: cap(0.026, 0.08), p: [-0.215, 0.8, 0.01], couleur: B },
      { geo: cap(0.03, 0.1), p: [0.045, 0.03, 0.05], r: [0.75, 0, 0], couleur: B },
      { geo: cap(0.03, 0.1), p: [-0.045, 0.03, 0.05], r: [0.75, 0, 0], couleur: B },
    ]),
  );
}

// Silhouette lointaine : une centaine de triangles, ronde sous tous les angles
function minimale() {
  const cone = (haut, bas, l) => new CylinderGeometry(haut, bas, l, 6, 1);
  const B = "#ffffff";
  const N = "#000000";
  return coucher(
    souder([
      { geo: cone(0.2, 0.15, 0.62), p: [0, 1.18, 0], s: [1.2, 1, 0.55], couleur: N },
      { geo: cone(0.13, 0.055, 0.85), p: [0, 0.46, 0], s: [1.1, 1, 0.7], couleur: N },
      { geo: new SphereGeometry(0.108, 7, 4), p: [0, 1.67, 0], s: [0.8, 1.15, 1], couleur: B },
      { geo: new SphereGeometry(0.06, 5, 3), p: [0, 0.02, 0.04], couleur: B },
    ]),
  );
}

const geometrie = (niveau) =>
  memoriser("dormeur", niveau, () =>
    niveau === 3 ? minimale() : niveau === 2 ? simple() : sculpte(niveau === 0 ? 0.018 : 0.036),
  );

/** Matière partagée par toutes les foules. Régler uTour avant chaque rendu. */
export const roulisFoule = { value: 0 };
let matiere;
export function matiereDormeurs(couleurTissu = "#dfe3e2") {
  return (matiere ??= encre({
    couleur: 0xffffff,
    idInstance: true,
    hachure: 0.8,
    paliers: [-0.12, 0.3, 0.8],
    greffe: {
      uniforms: { uTour: roulisFoule, uTissu: { value: teinte(couleurTissu) } },
      sommetTete: /* glsl */ `
        attribute float aPeau;
        attribute vec4 aCorps; // carnation, phase du roulis
        uniform float uTour;
        varying float vPeau;
        varying vec3 vCarnation;
        vec3 rouler( vec3 p, float a ) {
          float c = cos( a ), s = sin( a );
          return vec3( p.x, c * p.y - s * p.z, s * p.y + c * p.z );
        }`,
      normale: `objectNormal = rouler( objectNormal, ${TAU.toFixed(6)} * ( uTour + aCorps.w ) );`,
      sommet: `
        transformed = rouler( transformed, ${TAU.toFixed(6)} * ( uTour + aCorps.w ) );
        vPeau = aPeau; vCarnation = aCorps.xyz;`,
      fragmentTete: "varying float vPeau; varying vec3 vCarnation; uniform vec3 uTissu;",
      couleur: "diffuseColor.rgb = mix( uTissu, vCarnation, smoothstep( 0.45, 0.55, vPeau ) );",
    },
  }));
}

/**
 * Foule de dormeurs.
 *   places : [{ p: [x, y, z], phase, niveau 0 (proche) à 3 (lointain), echelle, carnation }]
 */
export function foule(places) {
  const g = new Group();
  const m = new Matrix4();
  for (const niveau of [0, 1, 2, 3]) {
    const liste = places.filter((q) => (q.niveau ?? 0) === niveau);
    if (!liste.length) continue;
    // Géométrie partagée, attributs propres à cette foule.
    const geo = geometrie(niveau).clone();
    const corps = new Float32Array(liste.length * 4);
    const ids = new Float32Array(liste.length);
    const mesh = new InstancedMesh(geo, matiereDormeurs(), liste.length);
    liste.forEach(({ p, phase = 0, echelle = 1, carnation }, i) => {
      m.makeScale(echelle, echelle, echelle).setPosition(...p);
      mesh.setMatrixAt(i, m);
      corps.set([...teinte(carnation ?? CARNATIONS[i % CARNATIONS.length]), phase], i * 4);
      ids[i] = ((i * 53) % 241) / 255;
    });
    geo.setAttribute("aCorps", new InstancedBufferAttribute(corps, 4));
    geo.setAttribute("aId", new InstancedBufferAttribute(ids, 1));
    mesh.frustumCulled = false;
    g.add(mesh);
  }
  g.liberer = () => {
    for (const mesh of g.children) {
      mesh.geometry.dispose();
      mesh.dispose();
    }
  };
  return g;
}

/** Tirage stable de l'apparence du dormeur de la case (i, j, k). */
export function apparence(i, j, k) {
  const r = alea((i * 73856093) ^ (j * 19349663) ^ (k * 83492791) ^ 0x5bd1);
  const enfant = r() < 0.16;
  return {
    carnation: CARNATIONS[Math.floor(r() * CARNATIONS.length)],
    echelle: enfant ? 0.62 + r() * 0.14 : 0.9 + r() * 0.12,
    // Onde de roulis qui traverse les rangs
    phase: i * 0.043 + j * 0.031 - k * 0.057 + (r() - 0.5) * 0.05,
  };
}
