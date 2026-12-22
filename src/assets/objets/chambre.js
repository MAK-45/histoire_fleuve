// Mobilier d'une chambre bourgeoise de 1890 : lit, chevet, lampe à pétrole,
// porte, fenêtre, murs. Unités : mètres, sol à y = 0.

import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { souder, tour, trait3D } from "../../moteur/formes.js";
import { effet, encre, enEffet } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { Sculpture } from "../../moteur/sculpture.js";
import { flamme, halo } from "../effets/importes.js";

const boite = (x, y, z) => new BoxGeometry(x, y, z);
const pose = (geo, matiere, p = [0, 0, 0], r = [0, 0, 0]) => {
  const m = new Mesh(geo, matiere);
  m.position.set(...p);
  m.rotation.set(...r);
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** Bois veiné : fibres le long de l'axe donné (x, y ou z). */
export const bois = (couleur = "#5d3a25", axe = "y") =>
  encre({
    couleur,
    hachure: 0.8,
    greffe: {
      sommetTete: "varying vec3 vP;",
      sommet: "vP = position;",
      fragmentTete: /* glsl */ `
        varying vec3 vP;
        float hB( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
        float nB( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
          return mix( mix( hB( i ), hB( i + vec2( 1, 0 ) ), f.x ), mix( hB( i + vec2( 0, 1 ) ), hB( i + 1.0 ), f.x ), f.y ); }`,
      couleur: /* glsl */ `
        vec3 qB = ${axe === "x" ? "vP.yxz" : axe === "z" ? "vP.yzx" : "vP"};
        float vB = ( qB.x + qB.z ) * 26.0 + nB( vec2( ( qB.x + qB.z ) * 9.0, qB.y * 1.7 ) ) * 5.0;
        float aB = fwidth( vB );
        float fB = smoothstep( 0.72, 0.72 + aB + 0.05, abs( fract( vB ) - 0.5 ) * 2.0 ) * ( 1.0 - smoothstep( 0.4, 1.0, aB ) );
        diffuseColor.rgb *= 1.0 - 0.34 * fB;`,
    },
  });

/** Lit à hautes boiseries. Tête vers -x, pieds vers +x, centré sur z = 0. */
export function lit({ longueur = 2.05, largeur = 1.5, drap = "#ece6d8", couverture = null } = {}) {
  const g = new Group();
  const b = bois("#5a3622");
  const L = longueur;
  const W = largeur;
  // Tête de lit chantournée
  const tete = memoriser("tete-de-lit", W, () => {
    const s = new Sculpture();
    s.boite([0, 0.7, 0], [0.035, 0.55, W / 2], 0.015, { fondu: 0 });
    s.ellipsoide([0, 1.2, 0], [0.036, 0.3, W * 0.36], { fondu: 0.05 });
    s.tore([0, 1.32, 0], 0.13, 0.03, { rot: [0, 0, Math.PI / 2], fondu: 0.02 });
    s.boite([0.03, 0.82, 0], [0.02, 0.27, W * 0.39], 0.02, { fondu: 0.004, creux: true });
    s.capsule([0.02, 1.13, -W * 0.36], [0.02, 1.13, W * 0.36], 0.016, 0.016, { fondu: 0.01 });
    return s.mailler({ pas: 0.018, lissage: 0.012 });
  });
  g.add(pose(tete, b, [-L / 2 - 0.05, 0, 0]));
  const pied = memoriser("pied-de-lit", W, () => {
    const s = new Sculpture();
    s.boite([0, 0.52, 0], [0.032, 0.3, W / 2], 0.015, { fondu: 0 });
    s.capsule([0, 0.84, -W / 2 + 0.05], [0, 0.84, W / 2 - 0.05], 0.04, 0.04, { fondu: 0.02 });
    s.boite([0.03, 0.55, 0], [0.02, 0.18, W * 0.4], 0.02, { fondu: 0.004, creux: true });
    return s.mailler({ pas: 0.02, lissage: 0.012 });
  });
  g.add(pose(pied, b, [L / 2 + 0.05, 0, 0]));
  const montants = souder(
    [-1, 1].flatMap((c) => [
      {
        geo: tour(
          [
            [0, 0],
            [0.05, 0],
            [0.04, 0.08],
            [0.055, 0.12],
            [0.045, 1.15],
            [0.06, 1.2],
            [0.03, 1.26],
            [0.055, 1.33],
            [0, 1.4],
          ],
          18,
        ),
        p: [-L / 2 - 0.05, 0, (c * W) / 2],
      },
      {
        geo: tour(
          [
            [0, 0],
            [0.05, 0],
            [0.04, 0.08],
            [0.055, 0.12],
            [0.045, 0.82],
            [0.06, 0.87],
            [0.03, 0.92],
            [0.05, 0.98],
            [0, 1.04],
          ],
          18,
        ),
        p: [L / 2 + 0.05, 0, (c * W) / 2],
      },
      { geo: boite(L, 0.2, 0.045), p: [0, 0.36, (c * W) / 2] },
    ]),
  );
  g.add(pose(montants, b));
  // Matelas, drap et oreillers
  const linge = encre({ couleur: drap, hachure: 0.9 });
  const matelas = memoriser("matelas", [L, W], () => {
    const s = new Sculpture();
    s.boite([0, 0.5, 0], [L / 2 - 0.02, 0.13, W / 2 - 0.03], 0.07, { fondu: 0 });
    for (let i = 0; i < 9; i++) {
      const x = -L / 2 + 0.25 + i * 0.2;
      s.capsule([x, 0.6, W / 2 - 0.05], [x + 0.05, 0.42, W / 2 + 0.005], 0.014, 0.03, { fondu: 0.03 });
    }
    return s.mailler({ pas: 0.024, lissage: 0.016 });
  });
  g.add(pose(matelas, linge));
  const oreiller = memoriser("oreiller", 1, () => {
    const s = new Sculpture();
    s.boite([0, 0, 0], [0.2, 0.05, 0.31], 0.05, { fondu: 0 });
    s.ellipsoide([0, 0.02, 0], [0.22, 0.1, 0.32], { fondu: 0.06 });
    for (const [x, z] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ])
      s.capsule([x * 0.12, 0.02, z * 0.22], [x * 0.215, 0, z * 0.33], 0.05, 0.012, { fondu: 0.04 });
    s.capsule([-0.06, 0.125, -0.2], [0.05, 0.11, 0.05], 0.012, 0.004, { creux: true, fondu: 0.03 });
    s.capsule([0.08, 0.12, 0.2], [-0.02, 0.125, 0.02], 0.01, 0.004, { creux: true, fondu: 0.03 });
    return s.mailler({ pas: 0.014, lissage: 0.01 });
  });
  g.add(
    pose(oreiller, linge, [-L / 2 + 0.24, 0.75, 0.34], [0, 0.1, 0.62]),
    pose(oreiller, linge, [-L / 2 + 0.24, 0.76, -0.36], [0, -0.12, 0.7]),
  );
  if (couverture) {
    // Couverture qui dessine les jambes d'un gisant étendu vers +x
    const geo = memoriser("couverture", [L, W], () => {
      const s = new Sculpture();
      s.boite([0.42, 0.655, 0], [L / 2 - 0.42, 0.03, W / 2 + 0.01], 0.03, { fondu: 0 });
      s.boite([0.42, 0.5, W / 2 + 0.005], [L / 2 - 0.44, 0.17, 0.025], 0.025, { fondu: 0.05 });
      s.boite([0.42, 0.5, -W / 2 - 0.005], [L / 2 - 0.44, 0.17, 0.025], 0.025, { fondu: 0.05 });
      for (const c of [0.1, -0.1]) {
        s.capsule([-0.12, 0.745, c], [0.35, 0.745, c * 1.1], 0.118, 0.092, { fondu: 0.09 });
        s.capsule([0.35, 0.745, c * 1.1], [0.82, 0.715, c * 0.9], 0.092, 0.07, { fondu: 0.09 });
        s.capsule([0.8, 0.72, c * 0.9], [0.86, 0.85, c * 0.9], 0.066, 0.045, { fondu: 0.08 });
      }
      // Plis tendus vers les pieds et le bord
      for (let i = 0; i < 8; i++) {
        const x = -0.02 + i * 0.12;
        const c = i % 2 ? 1 : -1;
        s.capsule([x, 0.7, c * 0.2], [x + 0.13, 0.66, c * (W / 2 - 0.04)], 0.018, 0.03, { fondu: 0.05 });
        s.capsule([x + 0.13, 0.64, c * (W / 2)], [x + 0.15, 0.38, c * (W / 2 + 0.02)], 0.026, 0.034, { fondu: 0.04 });
      }
      // Revers du drap
      s.capsule([-0.2, 0.68, -W / 2 + 0.03], [-0.24, 0.8, -0.12], 0.045, 0.055, { fondu: 0.06 });
      s.capsule([-0.24, 0.8, -0.12], [-0.24, 0.8, 0.12], 0.055, 0.055, { fondu: 0.06 });
      s.capsule([-0.24, 0.8, 0.12], [-0.19, 0.68, W / 2 - 0.02], 0.055, 0.045, { fondu: 0.06 });
      s.ellipsoide([-0.08, 0.72, 0], [0.18, 0.135, 0.27], { fondu: 0.08 });
      s.ellipsoide([-0.1, 0.68, 0], [0.16, 0.07, W / 2 - 0.05], { fondu: 0.05 });
      return s.mailler({ pas: 0.018, lissage: 0.018 });
    });
    g.add(pose(geo, encre({ couleur: couverture, hachure: 1 })));
  }
  return g;
}

/** Table de chevet, dessus à y = 0,72. Fioles, livre et mouchoir. */
export function chevet({ garni = true } = {}) {
  const g = new Group();
  const b = bois("#54321f");
  g.add(
    pose(
      souder([
        { geo: boite(0.46, 0.035, 0.42), p: [0, 0.705, 0] },
        { geo: boite(0.4, 0.17, 0.36), p: [0, 0.6, 0] },
        ...[
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ].map(([x, z]) => ({
          geo: tour(
            [
              [0, 0],
              [0.018, 0],
              [0.028, 0.16],
              [0.02, 0.24],
              [0.03, 0.52],
              [0, 0.52],
            ],
            12,
          ),
          p: [x * 0.17, 0, z * 0.15],
        })),
      ]),
      b,
    ),
    pose(new SphereGeometry(0.016, 12, 10), encre({ couleur: "#d8a94a" }), [0, 0.6, 0.19]),
  );
  if (garni) {
    const fiole = (h, r) =>
      tour(
        [
          [0, 0],
          [r, 0],
          [r, h * 0.62],
          [r * 0.4, h * 0.76],
          [r * 0.4, h * 0.9],
          [r * 0.55, h * 0.92],
          [r * 0.5, h],
          [0, h],
        ],
        18,
      );
    g.add(
      pose(fiole(0.15, 0.028), encre({ couleur: "#5d7a56" }), [0.15, 0.7225, 0.1]),
      pose(fiole(0.12, 0.024), encre({ couleur: "#8a4a2a" }), [0.18, 0.7225, 0.0]),
      pose(fiole(0.1, 0.02), encre({ couleur: "#3f5f7d" }), [0.1, 0.7225, 0.14]),
      pose(
        souder([
          { geo: boite(0.17, 0.028, 0.12), p: [-0.02, 0.014, 0], couleur: "#7c2f2a" },
          { geo: boite(0.165, 0.02, 0.123), p: [-0.017, 0.014, 0], couleur: "#efe5cc" },
        ]),
        encre({ sommets: true }),
        [-0.1, 0.7225, 0.12],
        [0, 0.4, 0],
      ),
    );
  }
  return g;
}

/** Lampe à pétrole allumée, posée à l'origine. .regler(vie) de 0 à 1. */
export function lampe({ couleur = "#ffc873" } = {}) {
  const g = new Group();
  const laiton = encre({ couleur: "#c08a3a", paliers: [0, 0.5, 0.55] });
  g.add(
    pose(
      tour(
        [
          [0, 0],
          [0.065, 0],
          [0.06, 0.018],
          [0.03, 0.03],
          [0.022, 0.07],
          [0.055, 0.1],
          [0.062, 0.135],
          [0.03, 0.165],
          [0.032, 0.185],
          [0, 0.185],
        ],
        26,
      ),
      laiton,
    ),
  );
  const feu = flamme({ hauteur: 0.075 });
  feu.position.y = 0.186;
  const verre = new Mesh(
    tour(
      [
        [0.026, 0.186],
        [0.045, 0.225],
        [0.03, 0.285],
        [0.024, 0.37],
      ],
      26,
    ),
    effet({
      couleur: "#fff2d2",
      marge: 0.0001,
      fragment: "float rV = 1.0 - abs( normalize( vNormale ).z ); alpha = 0.06 + 0.7 * pow( rV, 3.0 );",
    }),
  );
  enEffet(verre);
  const lueur = halo({ couleur, rayon: 0.75, force: 0.75 });
  lueur.position.y = 0.23;
  g.add(feu, verre, lueur);
  g.regler = (vie, souffle = 0) => {
    feu.regler(vie, souffle);
    lueur.material.uniforms.uOpacite.value = 0.75 * vie;
  };
  g.animer = (t) => g.regler(0.94 + 0.06 * Math.sin(t * 9) * Math.sin(t * 5.3));
  return g;
}

/**
 * Porte à panneaux dans son chambranle. Passage dans le plan x = 0, centrée sur
 * z = 0, charnières côté -z. .ouvrir(angle en radians) : vers -x (la chambre).
 */
export function porte({ largeur = 1.25, hauteur = 2.75, couleur = "#6b4630" } = {}) {
  const g = new Group();
  const b = bois(couleur);
  const W = largeur;
  const H = hauteur;
  g.add(
    pose(
      souder([
        { geo: boite(0.2, H + 0.14, 0.13), p: [0, (H + 0.14) / 2, W / 2 + 0.065] },
        { geo: boite(0.2, H + 0.14, 0.13), p: [0, (H + 0.14) / 2, -W / 2 - 0.065] },
        { geo: boite(0.22, 0.16, W + 0.36), p: [0, H + 0.08, 0] },
        { geo: boite(0.26, 0.05, W + 0.44), p: [0, H + 0.185, 0] },
        { geo: boite(0.24, 0.02, W), p: [0, 0.01, 0] },
      ]),
      b,
    ),
  );
  const pivot = new Group();
  pivot.position.set(-0.06, 0, -W / 2);
  const panneaux = [];
  for (const z of [0.27, 0.73])
    for (const [y, h] of [
      [0.2, 0.26],
      [0.53, 0.3],
      [0.85, 0.2],
    ]) {
      panneaux.push({ geo: boite(0.062, H * h, W * 0.34), p: [0, H * y, W * z] });
      panneaux.push({ geo: boite(0.074, H * h - 0.12, W * 0.34 - 0.12), p: [0, H * y, W * z] });
    }
  const vantail = pose(souder([{ geo: boite(0.045, H - 0.01, W - 0.01), p: [0, H / 2, W / 2] }, ...panneaux]), b);
  const poignee = pose(new SphereGeometry(0.036, 18, 14), encre({ couleur: "#d8a94a" }), [-0.075, H * 0.38, W - 0.09]);
  const poignee2 = poignee.clone();
  poignee2.position.x = 0.075;
  pivot.add(vantail, poignee, poignee2);
  g.add(pivot);
  g.ouvrir = (angle) => {
    pivot.rotation.y = -angle;
  };
  g.vantail = pivot;
  g.animer = (t) => g.ouvrir(0.55 - 0.45 * Math.cos(t * 0.8));
  g.ouvrir(0);
  return g;
}

/** Fenêtre à croisillons donnant sur la nuit, dans le plan z = 0, face à +z. */
export function fenetre({ largeur = 1.1, hauteur = 1.7, nuit = "#27385c" } = {}) {
  const g = new Group();
  const blanc = encre({ couleur: "#b9ad9b" });
  const W = largeur;
  const H = hauteur;
  g.add(
    pose(
      souder([
        ...[-1, 1].map((c) => ({ geo: boite(0.09, H + 0.12, 0.12), p: [(c * W) / 2, H / 2, 0] })),
        { geo: boite(W + 0.16, 0.1, 0.14), p: [0, H + 0.02, 0] },
        { geo: boite(W + 0.3, 0.06, 0.22), p: [0, -0.03, 0.05] },
        { geo: boite(0.05, H, 0.07), p: [0, H / 2, 0.01] },
        ...[0.34, 0.67].map((y) => ({ geo: boite(W, 0.035, 0.05), p: [0, H * y, 0.01] })),
      ]),
      blanc,
    ),
  );
  const ciel = new Mesh(
    new PlaneGeometry(W, H),
    encre({
      couleur: nuit,
      lueur: 0.85,
      hachure: 0,
      greffe: {
        sommetTete: "varying vec2 vU;",
        sommet: "vU = uv;",
        fragmentTete: "varying vec2 vU;",
        couleur: /* glsl */ `
          vec2 qL = ( vU - vec2( 0.7, 0.74 ) ) * vec2( ${(W / H).toFixed(3)}, 1.0 );
          float lune = smoothstep( 0.075, 0.07, length( qL ) );
          float ombreL = smoothstep( 0.068, 0.074, length( qL - vec2( 0.03, 0.012 ) ) );
          diffuseColor.rgb = mix( diffuseColor.rgb * mix( 1.5, 0.75, vU.y ), vec3( 0.95, 0.93, 0.8 ), lune * ombreL );
          vec2 cE = floor( vU * vec2( 15.0, 23.0 ) );
          float hE = fract( sin( dot( cE, vec2( 12.98, 78.23 ) ) ) * 43758.54 );
          float dE = length( fract( vU * vec2( 15.0, 23.0 ) ) - 0.5 - ( hE - 0.5 ) * 0.5 );
          diffuseColor.rgb += step( 0.86, hE ) * smoothstep( 0.1, 0.05, dE ) * vec3( 0.75, 0.78, 0.7 ) * step( 0.35, vU.y );`,
      },
    }),
  );
  ciel.position.set(0, H / 2, -0.035); // en avant du mur, sinon les deux plans se mélangent
  g.add(ciel);
  // Rideaux lourds
  const rideau = memoriser("rideau", [W, H], () => {
    const s = new Sculpture();
    for (let i = 0; i < 6; i++) {
      const x = i * 0.065;
      s.cordon(
        [
          [x, H + 0.12, 0, 0.034],
          [x + 0.02 * Math.sin(i * 2), H * 0.6, 0.02 * (i % 2), 0.04],
          [x * 0.55, H * 0.36, 0.02, 0.032],
          [x * 0.9 + 0.015, -0.35, 0.015 * (i % 2), 0.045],
        ],
        { fondu: 0.03 },
      );
    }
    s.tore([0.09, H * 0.36, 0.02], 0.085, 0.016, { fondu: 0.004 });
    return s.mailler({ pas: 0.018, lissage: 0.012 });
  });
  const tissu = encre({ couleur: "#7c3140", hachure: 1 });
  const gauche = pose(rideau, tissu, [-W / 2 - 0.2, 0, 0.12]);
  const droite = pose(rideau, encre({ couleur: "#7c3140", hachure: 1, double: true }), [W / 2 + 0.2, 0, 0.12]);
  droite.scale.x = -1;
  g.add(gauche, droite);
  g.add(
    pose(
      new CylinderGeometry(0.022, 0.022, W + 0.75, 12),
      encre({ couleur: "#c08a3a" }),
      [0, H + 0.17, 0.13],
      [0, 0, Math.PI / 2],
    ),
  );
  return g;
}

/** Papier peint à rayures et médaillons. */
export const papierPeint = (fond = "#5c5f66", motif = "#747a80") =>
  encre({
    couleur: fond,
    hachure: 0.9,
    greffe: {
      uniforms: {},
      sommetTete: "varying vec3 vP;",
      sommet: "vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz;",
      fragmentTete: "varying vec3 vP; const vec3 MOTIF = " + couleurGlsl(motif) + ";",
      couleur: /* glsl */ `
        float xP = vP.x + vP.z;
        vec2 cP = vec2( xP / 0.24, vP.y / 0.36 );
        cP.y += mod( floor( cP.x ), 2.0 ) * 0.5;
        vec2 fP = ( fract( cP ) - 0.5 ) * vec2( 0.24, 0.36 );
        float raie = smoothstep( 0.012, 0.008, abs( abs( fP.x ) - 0.11 ) );
        float angP = atan( fP.x, fP.y );
        float rP = length( fP * vec2( 1.0, 0.72 ) );
        float fleur = smoothstep( 0.004, 0.0, rP - 0.04 - 0.017 * cos( angP * 6.0 ) ) * smoothstep( 0.0, 0.004, rP - 0.014 );
        float loinP = 1.0 - smoothstep( 0.02, 0.07, fwidth( cP.x ) );
        diffuseColor.rgb = mix( diffuseColor.rgb, MOTIF, max( raie * 0.75, fleur ) * loinP );`,
    },
  });

function couleurGlsl(c) {
  const m = encre({ couleur: c });
  const { r, g, b } = m.color;
  return `vec3( ${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)} )`;
}

/**
 * Murs, sol et plafond de la chambre. Porte dans le mur x = x1, fenêtre au fond.
 * Le quatrième mur (z positif) et le plafond ne se voient que de l'intérieur :
 * la caméra peut reculer au travers, comme au studio.
 */
export function murs({
  x0 = -2.45,
  x1 = 2.7,
  z0 = -2.05,
  z1 = 3,
  h = 4.1,
  porteL = 1.25,
  porteH = 2.75,
  porteZ = 0,
} = {}) {
  const g = new Group();
  const papier = papierPeint();
  const plinthe = bois("#4b2d1c", "x");
  const W = x1 - x0;
  const D = z1 - z0;
  const mur = (l, haut, p, ry) => {
    const m = pose(new PlaneGeometry(l, haut), papier, p, [0, ry, 0]);
    return m;
  };
  g.add(mur(W, h, [(x0 + x1) / 2, h / 2, z0], 0), mur(D, h, [x0, h / 2, (z0 + z1) / 2], Math.PI / 2));
  const devant = mur(W, h, [(x0 + x1) / 2, h / 2, z1], Math.PI);
  const plafond = pose(
    new PlaneGeometry(W, D),
    encre({ couleur: "#7d776c", hachure: 0.9 }),
    [(x0 + x1) / 2, h, (z0 + z1) / 2],
    [Math.PI / 2, 0, 0],
  );
  devant.castShadow = plafond.castShadow = false;
  g.add(devant, plafond);
  // Mur de la porte, épais pour arrêter la lumière du dehors
  const zg = porteZ - porteL / 2;
  const zd = porteZ + porteL / 2;
  g.add(
    pose(boite(0.16, h, zg - z0), papier, [x1 + 0.08, h / 2, (z0 + zg) / 2]),
    pose(boite(0.16, h, z1 + 2 - zd), papier, [x1 + 0.08, h / 2, (z1 + 2 + zd) / 2]),
    pose(boite(0.16, h - porteH, porteL), papier, [x1 + 0.08, (h + porteH) / 2, porteZ]),
  );
  g.add(
    pose(boite(W, 0.17, 0.03), plinthe, [(x0 + x1) / 2, 0.085, z0 + 0.015]),
    pose(boite(0.03, 0.17, D), bois("#4b2d1c", "z"), [x0 + 0.015, 0.085, (z0 + z1) / 2]),
  );
  // Parquet
  const parquet = encre({
    couleur: "#6e4a30",
    hachure: 0.8,
    greffe: {
      sommetTete: "varying vec3 vP;",
      sommet: "vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz;",
      fragmentTete: "varying vec3 vP;",
      couleur: /* glsl */ `
        vec2 cS = vec2( vP.z / 0.13, vP.x / 1.15 );
        cS.y += fract( sin( floor( cS.x ) * 91.7 ) * 437.5 );
        vec2 fS = abs( fract( cS ) - 0.5 ) * 2.0;
        float jS = max( smoothstep( 0.93, 0.97, fS.x ), smoothstep( 0.985, 0.992, fS.y ) );
        diffuseColor.rgb *= 0.82 + 0.3 * fract( sin( dot( floor( cS ), vec2( 12.9, 78.2 ) ) ) * 437.5 );
        diffuseColor.rgb *= 1.0 - 0.6 * jS;`,
    },
  });
  g.add(pose(new PlaneGeometry(W + 0.1, D + 2), parquet, [(x0 + x1) / 2, 0, (z0 + z1) / 2 + 1], [-Math.PI / 2, 0, 0]));
  return g;
}

/** Cadre ovale accroché au mur (portrait effacé). */
export function cadre({ rayon = 0.2 } = {}) {
  const g = new Group();
  const c = pose(new TorusGeometry(rayon, 0.022, 10, 40), encre({ couleur: "#b98a3c" }));
  const f = pose(new CircleGeometry(rayon, 36), encre({ couleur: "#40454c" }), [0, 0, 0.002]);
  g.add(c, f);
  g.scale.y = 1.28;
  return g;
}

/** Tapis à bordure. */
export function tapis({ largeur = 2.2, profondeur = 1.5 } = {}) {
  const m = pose(
    boite(largeur, 0.016, profondeur),
    encre({
      couleur: "#6d2b31",
      greffe: {
        sommetTete: "varying vec3 vP;",
        sommet: "vP = position;",
        fragmentTete: "varying vec3 vP;",
        couleur: /* glsl */ `
          vec2 bT = vec2( ${(largeur / 2).toFixed(3)}, ${(profondeur / 2).toFixed(3)} ) - abs( vP.xz );
          float dT = min( bT.x, bT.y );
          float lT = smoothstep( 0.008, 0.004, abs( dT - 0.09 ) ) + smoothstep( 0.008, 0.004, abs( dT - 0.16 ) );
          vec2 mT = abs( fract( vP.xz / 0.21 ) - 0.5 );
          lT += smoothstep( 0.02, 0.0, abs( mT.x + mT.y - 0.3 ) ) * step( 0.2, dT ) * 0.8;
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.62, 0.45, 0.24 ), min( 1.0, lT ) );`,
      },
    }),
    [0, 0.008, 0],
  );
  return m;
}

/** Fil rouge réutilisable : cordon de sonnette, cordelière… */
export const cordon = (points, rayon = 0.008, couleur = "#a52a22") =>
  pose(trait3D(points, rayon, { segments: 40, cotes: 8 }), encre({ couleur }));
