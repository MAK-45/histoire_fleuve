// Le port de Trieste vers 1890 : façades néoclassiques du front de mer, colline
// et château, vapeur, voiliers, réverbères, mouettes. La mer est du côté +z.

import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Shape,
  ExtrudeGeometry,
  SphereGeometry,
} from "three";
import { souder, tour, trait3D } from "../../moteur/formes.js";
import { encre } from "../../moteur/matieres.js";
import { alea } from "../../moteur/outils.js";
import { fumee } from "../effets/air.js";
import { halo } from "../effets/champ.js";

const boite = (x, y, z) => new BoxGeometry(x, y, z);
const maille = (geo, matiere, p, r) => {
  const m = new Mesh(geo, matiere);
  if (p) m.position.set(...p);
  if (r) m.rotation.set(...r);
  m.castShadow = m.receiveShadow = true;
  return m;
};

const TEINTES = ["#e6c79a", "#d9a87c", "#e9dcc0", "#c98f73", "#dfc9a6", "#cfb48f", "#e2b98e", "#d8cfb8"];

/** Façade néoclassique : fenêtres, corniche, balustrade, fronton facultatif. */
export function facade({ largeur = 8, etages = 4, couleur = "#e6c79a", fronton = false, graine = 1 } = {}) {
  const r = alea(graine);
  const E = 3;
  const H = etages * E + 0.6;
  const D = 6;
  const clair = "#f3ead6";
  const pieces = [{ geo: boite(largeur, H, D), p: [0, H / 2, -D / 2], couleur }];
  for (const [y, h, d] of [
    [0.25, 0.5, 0.16],
    [E + 0.5, 0.22, 0.24],
    [H - 0.15, 0.4, 0.42],
    [H + 0.3, 0.12, 0.3],
  ])
    pieces.push({ geo: boite(largeur + d, h, d), p: [0, y, d / 2 - 0.02], couleur: clair });
  const n = Math.max(2, Math.round(largeur / 1.7));
  const pas = largeur / n;
  for (let e = 0; e < etages; e++)
    for (let i = 0; i < n; i++) {
      const x = -largeur / 2 + pas * (i + 0.5);
      const y = e * E + 0.6;
      if (e === 0) {
        pieces.push({ geo: boite(pas * 0.58, 2.05, 0.1), p: [x, y + 0.95, 0.02], couleur: "#4a3a30" });
        pieces.push({
          geo: new CylinderGeometry(pas * 0.29, pas * 0.29, 0.1, 18, 1, false, 0, Math.PI),
          p: [x, y + 1.95, 0.02],
          r: [Math.PI / 2, Math.PI / 2, 0],
          couleur: "#4a3a30",
        });
      } else {
        const h = e === etages - 1 ? 1.35 : 1.75;
        pieces.push({ geo: boite(0.86, h + 0.2, 0.07), p: [x, y + 0.45 + h / 2, 0.02], couleur: clair });
        pieces.push({
          geo: boite(0.62, h, 0.1),
          p: [x, y + 0.45 + h / 2, 0.03],
          couleur: r() < 0.16 ? "#ffd98a" : "#3d4a57",
        });
        pieces.push({ geo: boite(1.02, 0.1, 0.26), p: [x, y + 0.6 + h, 0.1], couleur: clair });
        if (e === 1 || (e === 2 && r() < 0.4)) {
          pieces.push({ geo: boite(1.25, 0.09, 0.5), p: [x, y + 0.38, 0.22], couleur: clair });
          for (let k = -2; k <= 2; k++)
            pieces.push({ geo: boite(0.045, 0.42, 0.045), p: [x + k * 0.26, y + 0.62, 0.42], couleur: "#3a3a40" });
          pieces.push({ geo: boite(1.22, 0.05, 0.06), p: [x, y + 0.84, 0.42], couleur: "#3a3a40" });
        }
      }
    }
  for (let i = 0; i <= n * 3; i++)
    pieces.push({
      geo: boite(0.1, 0.42, 0.1),
      p: [-largeur / 2 + (largeur * i) / (n * 3), H + 0.52, 0.12],
      couleur: clair,
    });
  pieces.push({ geo: boite(largeur + 0.1, 0.1, 0.24), p: [0, H + 0.78, 0.12], couleur: clair });
  if (fronton) {
    const f = new Shape();
    f.moveTo(-largeur * 0.3, 0);
    f.lineTo(largeur * 0.3, 0);
    f.lineTo(0, 1.7);
    f.closePath();
    pieces.push({
      geo: new ExtrudeGeometry(f, { depth: 0.5, bevelEnabled: false }),
      p: [0, H + 0.1, 0.05],
      couleur: clair,
    });
    for (let i = 0; i < 6; i++)
      pieces.push({
        geo: new CylinderGeometry(0.24, 0.27, E * (etages - 1), 14),
        p: [-largeur * 0.27 + (i * largeur * 0.54) / 5, E + (E * (etages - 1)) / 2 + 0.6, 0.4],
        couleur: clair,
      });
  }
  // Toit
  pieces.push({ geo: boite(largeur - 0.4, 1.1, D - 1), p: [0, H + 0.7, -D / 2 - 0.4], couleur: "#a85a3c" });
  for (let i = 0; i < 2; i++)
    pieces.push({
      geo: boite(0.6, 1.3, 0.6),
      p: [(r() - 0.5) * largeur * 0.7, H + 1.8, -2 - r() * 2],
      couleur: "#8d5a45",
    });
  return maille(souder(pieces), encre({ sommets: true, hachure: 0.7 }));
}

/** Réverbère à gaz allumé. */
export function reverbere({ allume = true } = {}) {
  const g = new Group();
  g.add(
    maille(
      souder([
        {
          geo: tour(
            [
              [0, 0],
              [0.17, 0],
              [0.15, 0.2],
              [0.08, 0.32],
              [0.05, 0.6],
              [0.045, 2.5],
              [0.08, 2.55],
              [0.03, 2.66],
              [0, 2.66],
            ],
            14,
          ),
        },
        {
          geo: tour(
            [
              [0.1, 2.68],
              [0.02, 2.66],
              [0.02, 2.62],
            ],
            6,
          ),
        },
        {
          geo: tour(
            [
              [0, 3.32],
              [0.03, 3.28],
              [0.06, 3.18],
              [0.19, 3.08],
              [0.17, 3.06],
              [0, 3.06],
            ],
            6,
          ),
        },
        { geo: boite(0.5, 0.03, 0.03), p: [0, 2.35, 0] },
      ]),
      encre({ couleur: "#2c3138" }),
    ),
    maille(
      tour(
        [
          [0.1, 2.68],
          [0.165, 3.06],
        ],
        6,
      ),
      encre({ couleur: "#ffe2a0", lueur: allume ? 0.9 : 0, double: true, hachure: 0 }),
    ),
  );
  if (allume) {
    const h = halo({ couleur: "#ffcf80", rayon: 0.9, force: 0.6 });
    h.position.y = 2.88;
    g.add(h);
  }
  return g;
}

function coque(L, H, B, couleurs) {
  // Coque simple par sections
  const s = new Shape();
  s.moveTo(-L / 2, H);
  s.lineTo(L / 2 + H * 0.55, H * 1.12);
  s.quadraticCurveTo(L / 2, H * 0.3, L / 2 - H * 0.6, 0);
  s.lineTo(-L / 2 + H * 0.4, 0);
  s.quadraticCurveTo(-L / 2, H * 0.4, -L / 2, H);
  const geo = new ExtrudeGeometry(s, {
    depth: B,
    bevelEnabled: true,
    bevelSize: 0.12,
    bevelThickness: B * 0.32,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geo.translate(0, 0, -B / 2);
  return { geo, couleur: couleurs };
}

/** Voilier de commerce à deux mâts, voiles carguées ou hautes. */
export function voilier({ voiles = true } = {}) {
  const pieces = [coque(9, 1.5, 1.6, "#4b2f22")];
  const bois = "#6b4a32";
  for (const [x, h] of [
    [1.8, 9.5],
    [-1.9, 8.6],
  ]) {
    pieces.push({ geo: new CylinderGeometry(0.05, 0.11, h, 10), p: [x, h / 2 + 1, 0], couleur: bois });
    for (const [y, l] of [
      [0.5, 4],
      [0.7, 3.1],
      [0.87, 2.2],
    ]) {
      pieces.push({
        geo: new CylinderGeometry(0.04, 0.04, l, 8),
        p: [x, h * y + 1, 0.12],
        r: [Math.PI / 2, 0, 0],
        couleur: bois,
      });
      pieces.push({
        geo: new CylinderGeometry(0.1, 0.1, l * 0.94, 8),
        p: [x, h * y + 0.86, 0.12],
        r: [Math.PI / 2, 0, 0],
        couleur: "#e8dcc0",
      });
    }
  }
  pieces.push({ geo: new CylinderGeometry(0.03, 0.07, 3.6, 8), p: [6.1, 2.6, 0], r: [0, 0, -1.2], couleur: bois });
  pieces.push({ geo: boite(1.6, 0.7, 1.1), p: [-3, 1.8, 0], couleur: "#8a5d3c" });
  const g = new Group();
  g.add(maille(souder(pieces), encre({ sommets: true })));
  const cordages = encre({ couleur: "#3a2d26", hachure: 0 });
  for (const [a, b] of [
    [
      [1.8, 10, 0],
      [7.4, 3.2, 0],
    ],
    [
      [-1.9, 9.2, 0],
      [1.8, 6, 0],
    ],
    [
      [1.8, 9, 0],
      [0.6, 1.6, 0.9],
    ],
    [
      [1.8, 9, 0],
      [0.6, 1.6, -0.9],
    ],
    [
      [-1.9, 8.4, 0],
      [-3.4, 1.6, 0.9],
    ],
    [
      [-1.9, 8.4, 0],
      [-3.4, 1.6, -0.9],
    ],
    [
      [-1.9, 9, 0],
      [-4.6, 1.8, 0],
    ],
  ])
    g.add(new Mesh(trait3D([a, b], 0.018, { segments: 2, cotes: 5 }), cordages));
  if (voiles) {
    const v = new Shape();
    v.moveTo(0, 0);
    v.lineTo(4.4, 0.3);
    v.quadraticCurveTo(1.7, 2.4, 0, 5.4);
    v.closePath();
    const foc = maille(
      new ExtrudeGeometry(v, { depth: 0.02, bevelEnabled: false }),
      encre({ couleur: "#efe4cb", double: true }),
    );
    foc.position.set(2.4, 3.2, 0);
    foc.scale.set(0.98, 1.05, 1);
    g.add(foc);
  }
  return g;
}

/** Vapeur du Lloyd autrichien : cheminée noire et fumée. */
export function vapeur() {
  const g = new Group();
  g.add(
    maille(
      souder([
        coque(15, 2, 2.4, "#23262e"),
        { geo: boite(15.6, 0.18, 2.9), p: [0.2, 2.1, 0], couleur: "#a8392c" },
        { geo: boite(6, 1.1, 2.1), p: [-0.6, 2.75, 0], couleur: "#efe8d6" },
        { geo: boite(2.4, 1, 1.9), p: [1, 3.75, 0], couleur: "#efe8d6" },
        { geo: new CylinderGeometry(0.42, 0.46, 3.4, 20), p: [-1.4, 4.9, 0], couleur: "#1c1d24" },
        { geo: new CylinderGeometry(0.46, 0.47, 0.5, 20), p: [-1.4, 5.7, 0], couleur: "#c23a2a" },
        { geo: new CylinderGeometry(0.06, 0.1, 7.5, 8), p: [4.4, 5.6, 0], couleur: "#6b4a32" },
        { geo: new CylinderGeometry(0.06, 0.1, 7, 8), p: [-5, 5.4, 0], couleur: "#6b4a32" },
        ...Array.from({ length: 9 }, (_, i) => ({
          geo: new CylinderGeometry(0.13, 0.13, 0.1, 12),
          p: [-5 + i * 1.25, 1.35, 1.95],
          r: [Math.PI / 2, 0, 0],
          couleur: "#e7d9ae",
        })),
        ...Array.from({ length: 6 }, (_, i) => ({
          geo: boite(0.4, 0.4, 0.1),
          p: [-3.1 + i, 2.8, 1.06],
          couleur: "#3d4a57",
        })),
      ]),
      encre({ sommets: true }),
    ),
  );
  const f = fumee({
    hauteur: 7,
    largeur: 1.3,
    sens: [-1, 0.75, -0.2],
    couleur: "#6d6a70",
    nombre: 34,
    vitesse: 0.09,
    opacite: 0.8,
  });
  f.position.set(-1.4, 6.5, 0);
  g.add(f);
  return g;
}

/** Vol de mouettes : V qui battent des ailes. */
export function mouettes({ nombre = 9, etendue = [16, 4, 8] } = {}) {
  const g = new Group();
  const r = alea(8);
  const m = encre({ couleur: "#fbfbf6", lueur: 0.3, hachure: 0.4, double: true });
  const aile = (c) => {
    const s = new Shape();
    s.moveTo(0, 0.07);
    s.quadraticCurveTo(0.3 * c, 0.15, 0.68 * c, -0.02);
    s.quadraticCurveTo(0.3 * c, -0.02, 0, -0.09);
    s.closePath();
    const geo = new ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 6 });
    geo.rotateX(-Math.PI / 2);
    return geo;
  };
  const gG = aile(1);
  const gD = aile(-1);
  const corps = new SphereGeometry(1, 12, 8);
  const vols = Array.from({ length: nombre }, () => {
    const o = new Group();
    const a = new Mesh(gG, m);
    const b = new Mesh(gD, m);
    const c = new Mesh(corps, m);
    c.scale.set(0.05, 0.045, 0.17);
    o.add(a, b, c);
    o.userData = { a, b, p: [r(), r(), r()], v: 0.6 + r() * 0.5, f: 5 + r() * 2 };
    g.add(o);
    return o;
  });
  g.animer = (t) => {
    for (const o of vols) {
      const { a, b, p, v, f } = o.userData;
      const u = ((p[0] + (t * v) / etendue[0]) % 1) - 0.5;
      o.position.set(
        u * etendue[0],
        (p[1] - 0.5) * etendue[1] + Math.sin(t * 0.6 + p[2] * 9) * 0.4,
        (p[2] - 0.5) * etendue[2],
      );
      o.rotation.set(0, -Math.PI / 2, Math.sin(t * 0.5 + p[0] * 6) * 0.2);
      const h = Math.sin(t * f + p[1] * 7) * 0.5 * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.4 + p[0] * 5)));
      a.rotation.z = h;
      b.rotation.z = -h;
    }
  };
  g.animer(0);
  return g;
}

/** Eau stylisée : reflets en traits horizontaux. */
export function eau({ largeur = 120, profondeur = 90, couleur = "#3f7f8c" } = {}) {
  const u = { uT: { value: 0 } };
  const m = maille(
    new PlaneGeometry(largeur, profondeur),
    encre({
      couleur,
      hachure: 0,
      lueur: 0.25,
      greffe: {
        uniforms: u,
        sommetTete: "varying vec3 vP;",
        sommet: "vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz;",
        fragmentTete: `varying vec3 vP; uniform float uT;
          float hE( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }`,
        couleur: /* glsl */ `
          vec2 qE = vec2( vP.x * 0.32, vP.z * 2.1 );
          qE.x += sin( vP.z * 1.7 + uT * 0.6 ) * 0.35;
          float iE = floor( qE.y );
          qE.x += hE( vec2( iE, 1.0 ) ) * 9.0 + uT * ( hE( vec2( iE, 2.0 ) ) - 0.5 ) * 0.7;
          float cE = floor( qE.x );
          float hh = hE( vec2( cE, iE ) );
          vec2 fE = fract( qE ) - 0.5;
          float lE = smoothstep( 0.5, 0.42, abs( fE.x ) / ( 0.35 + 0.6 * hh ) ) * smoothstep( 0.16, 0.1, abs( fE.y + 0.1 * sin( fE.x * 6.0 + uT ) ) );
          lE *= step( 0.52, hh ) * ( 1.0 - smoothstep( 0.6, 1.6, fwidth( qE.y ) ) );
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.29, 0.55, 0.54 ), lE );`,
      },
    }),
    [0, 0, 0],
    [-Math.PI / 2, 0, 0],
  );
  m.castShadow = false;
  m.animer = (t) => {
    u.uT.value = t;
  };
  return m;
}

/** Le port entier. Quai à y = 0, eau à y = -1,2. */
export function trieste() {
  const g = new Group();
  const r = alea(21);
  let x = -34;
  let i = 0;
  while (x < 36) {
    const l = 6 + Math.round(r() * 5);
    const f = facade({
      largeur: l,
      etages: 3 + Math.round(r() * 1.4),
      couleur: TEINTES[i % TEINTES.length],
      fronton: i % 4 === 2,
      graine: i + 3,
    });
    f.position.set(x + l / 2, 0, -9);
    g.add(f);
    x += l + (i % 3 === 2 ? 1.6 : 0.12);
    i++;
  }
  // Rangées de toits sur la colline, instanciées
  const maison = souder([
    { geo: boite(1, 1, 1), p: [0, 0.5, 0], couleur: "#dcc09a" },
    { geo: new CylinderGeometry(0.02, 0.76, 0.42, 4), p: [0, 1.2, 0], r: [0, Math.PI / 4, 0], couleur: "#a8573a" },
    ...[-0.25, 0.25].flatMap((a) =>
      [0.35, 0.7].map((b) => ({ geo: boite(0.14, 0.18, 0.02), p: [a, b, 0.51], couleur: "#4a4a50" })),
    ),
  ]);
  const n = 210;
  const maisons = new InstancedMesh(maison, encre({ sommets: true, hachure: 0.6 }), n);
  const m = new Matrix4();
  const relief = (px, pz) =>
    17 * Math.exp(-(((px + 6) / 26) ** 2) - ((pz + 52) / 20) ** 2) +
    4 * Math.exp(-(((px - 26) / 20) ** 2) - ((pz + 46) / 16) ** 2);
  for (let k = 0; k < n; k++) {
    const pz = -19 - Math.sqrt(r()) * 34;
    const px = (r() - 0.5) * 90;
    const s = 2.6 + r() * 2.2;
    m.makeScale(s, s * (0.8 + r() * 0.7), s).setPosition(px, relief(px, pz) - 0.6, pz);
    maisons.setMatrixAt(k, m);
  }
  maisons.frustumCulled = false;
  g.add(maisons);
  const sol = new PlaneGeometry(200, 70, 70, 30);
  sol.rotateX(-Math.PI / 2);
  sol.translate(0, 0, -45);
  const ps = sol.attributes.position;
  for (let k = 0; k < ps.count; k++) ps.setY(k, relief(ps.getX(k), ps.getZ(k)) - 0.02);
  sol.computeVertexNormals();
  g.add(maille(sol, encre({ couleur: "#7f8f5e", hachure: 0.7 })));
  // Château et cathédrale au sommet
  g.add(
    maille(
      souder([
        { geo: boite(13, 3.4, 6), p: [0, 1.7, 0], couleur: "#c9b08a" },
        { geo: new CylinderGeometry(2, 2.4, 4.6, 18), p: [-6.4, 2.3, 2], couleur: "#bfa57e" },
        { geo: new CylinderGeometry(1.7, 2, 4.4, 18), p: [6.4, 2.2, 2], couleur: "#bfa57e" },
        ...Array.from({ length: 11 }, (_, k) => ({
          geo: boite(0.6, 0.6, 0.5),
          p: [-5 + k, 3.7, 2.9],
          couleur: "#c9b08a",
        })),
        { geo: boite(2.4, 7, 2.4), p: [11, 3.5, 0], couleur: "#d3bd98" },
        { geo: new CylinderGeometry(0.02, 1.8, 1.8, 4), p: [11, 7.9, 0], r: [0, Math.PI / 4, 0], couleur: "#a8573a" },
      ]),
      encre({ sommets: true }),
      [-7, relief(-7, -50) - 0.6, -50],
    ),
  );
  // Quai de pierre, bornes et réverbères
  const quai = maille(
    souder([
      { geo: boite(120, 1.6, 12), p: [0, -0.8, -3], couleur: "#b8ac98" },
      { geo: boite(120, 0.24, 0.5), p: [0, 0.06, 2.8], couleur: "#d8cdb6" },
      { geo: boite(4.6, 1.5, 17), p: [13, -0.75, 10], couleur: "#b8ac98" },
      ...Array.from({ length: 18 }, (_, k) => ({
        geo: tour(
          [
            [0, 0],
            [0.2, 0],
            [0.16, 0.3],
            [0.24, 0.42],
            [0, 0.5],
          ],
          12,
        ),
        p: [-34 + k * 4, 0.1, 2.3],
        couleur: "#4a4d55",
      })),
    ]),
    encre({ sommets: true, hachure: 0.7 }),
  );
  g.add(quai);
  for (let k = 0; k < 7; k++) {
    const l = reverbere();
    l.position.set(-21 + k * 7, 0, 1);
    g.add(l);
  }
  const mer = eau();
  mer.position.set(0, -1.2, 45);
  const v1 = voilier();
  v1.position.set(-7.5, -1.5, 9);
  v1.rotation.y = 0.35;
  const v2 = voilier({ voiles: false });
  v2.position.set(22, -1.5, 9.5);
  v2.rotation.y = -0.5;
  v2.scale.setScalar(0.9);
  const vap = vapeur();
  vap.position.set(6, -1.6, 24);
  vap.rotation.y = 2.75;
  const oiseaux = mouettes({ etendue: [22, 5, 10] });
  oiseaux.position.set(-2, 7.5, 11);
  g.add(mer, v1, v2, vap, oiseaux);
  g.animer = (t) => {
    mer.animer(t);
    oiseaux.animer(t);
    [v1, v2, vap].forEach((v, k) => {
      v.rotation.z = Math.sin(t * 0.7 + k * 2) * 0.012;
      v.position.y = -1.5 + Math.sin(t * 0.8 + k * 2.6) * 0.06;
    });
  };
  g.animer(0);
  return g;
}
