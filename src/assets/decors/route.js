// Route qui défile sans fin : chaussée, bas-côtés, sapins et collines à des
// vitesses différentes. Le véhicule reste à l'origine et roule vers +x.

import { ConeGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Vector3 } from "three";
import { souder } from "../../moteur/formes.js";
import { encre } from "../../moteur/matieres.js";
import { alea } from "../../moteur/outils.js";

const vs = new Vector3();
const LONG = 72; // longueur d'une boucle de décor, en mètres

function rangee({ geo, matiere, nombre, z0, z1, echelle, graine }) {
  // Deux exemplaires bout à bout : la boucle est invisible.
  const r = alea(graine);
  const m = new Matrix4();
  const mesh = new InstancedMesh(geo, matiere, nombre * 2);
  for (let i = 0; i < nombre; i++) {
    const x = ((i + r() * 0.8) / nombre) * LONG - LONG / 2;
    const z = z0 + r() * (z1 - z0);
    const s = echelle[0] + r() * (echelle[1] - echelle[0]);
    for (const k of [0, 1]) {
      m.makeRotationY(i).scale(vs.set(s, s * (0.9 + 0.25 * ((i * 0.37) % 1)), s));
      m.setPosition(x + k * LONG, 0, z);
      mesh.setMatrixAt(i * 2 + k, m);
    }
  }
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  return mesh;
}

export const sapin = () =>
  souder([
    { geo: new CylinderGeometry(0.12, 0.17, 1, 8), p: [0, 0.5, 0], couleur: "#6b4630" },
    { geo: new ConeGeometry(1.15, 1.9, 9), p: [0, 1.7, 0], couleur: "#2f5d47" },
    { geo: new ConeGeometry(0.92, 1.7, 9), p: [0, 2.7, 0], r: [0, 0.4, 0], couleur: "#387053" },
    { geo: new ConeGeometry(0.64, 1.5, 9), p: [0, 3.7, 0], r: [0, 0.8, 0], couleur: "#448262" },
  ]);

/** .defiler(metres) : distance parcourue. */
export function route({ vitesse = 11, arbres = true } = {}) {
  const g = new Group();
  const u = { uM: { value: 0 } };
  const chaussee = new Mesh(
    new PlaneGeometry(150, 7),
    encre({
      couleur: "#5a5d66",
      hachure: 0.5,
      greffe: {
        uniforms: u,
        sommetTete: "varying vec3 vP;",
        sommet: "vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz;",
        fragmentTete:
          "varying vec3 vP; uniform float uM; float hR( vec2 p ) { return fract( sin( dot( p, vec2( 12.98, 78.23 ) ) ) * 43758.54 ); }",
        couleur: /* glsl */ `
          float xR = vP.x + uM;
          float tiret = step( fract( xR / 6.0 ), 0.5 ) * smoothstep( 0.1, 0.06, abs( vP.z ) );
          float rive = smoothstep( 0.09, 0.05, abs( abs( vP.z ) - 3.1 ) );
          vec2 cR = vec2( xR * 1.3, vP.z * 3.1 );
          float gR = step( 0.93, hR( floor( cR ) ) ) * ( 1.0 - smoothstep( 0.3, 0.9, fwidth( cR.x ) ) );
          diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 0.75, gR );
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.88, 0.85, 0.74 ), max( tiret, rive ) );`,
      },
    }),
  );
  chaussee.rotation.x = -Math.PI / 2;
  chaussee.receiveShadow = true;
  const herbe = new Mesh(
    new PlaneGeometry(220, 160),
    encre({
      couleur: "#7f9a5b",
      hachure: 0.4,
      greffe: {
        uniforms: u,
        sommetTete: "varying vec3 vP;",
        sommet: "vP = ( modelMatrix * vec4( position, 1.0 ) ).xyz;",
        fragmentTete:
          "varying vec3 vP; uniform float uM; float hH( vec2 p ) { return fract( sin( dot( p, vec2( 12.98, 78.23 ) ) ) * 43758.54 ); }",
        couleur: /* glsl */ `
          vec2 cH = vec2( ( vP.x + uM ) * 1.1, vP.z * 1.6 );
          float bH = step( 0.8, hH( floor( cH ) ) ) * ( 1.0 - smoothstep( 0.3, 0.9, fwidth( cH.x ) ) );
          vec2 fH = fract( cH ) - 0.5;
          diffuseColor.rgb *= 1.0 - 0.28 * bH * smoothstep( 0.1, 0.05, abs( fH.x + fH.y * 0.3 ) );`,
      },
    }),
  );
  herbe.rotation.x = -Math.PI / 2;
  herbe.position.y = -0.03;
  herbe.receiveShadow = true;
  g.add(chaussee, herbe);
  const plans = [];
  const matiere = encre({ sommets: true, hachure: 0.7 });
  if (arbres) {
    const geo = sapin();
    plans.push(
      [rangee({ geo, matiere, nombre: 16, z0: -9, z1: -6, echelle: [0.9, 1.4], graine: 2 }), 1],
      [rangee({ geo, matiere, nombre: 30, z0: -20, z1: -11, echelle: [1.2, 1.9], graine: 3 }), 0.8],
      [rangee({ geo, matiere, nombre: 34, z0: -36, z1: -23, echelle: [1.5, 2.6], graine: 4 }), 0.5],
    );
    // Poteaux télégraphiques
    plans.push([
      rangee({
        geo: souder([
          { geo: new CylinderGeometry(0.08, 0.1, 6, 8), p: [0, 3, 0], couleur: "#7a5a42" },
          { geo: new CylinderGeometry(0.04, 0.04, 1.6, 6), p: [0, 5.6, 0], r: [Math.PI / 2, 0, 0], couleur: "#7a5a42" },
        ]),
        matiere,
        nombre: 4,
        z0: -4.6,
        z1: -4.6,
        echelle: [1, 1],
        graine: 5,
      }),
      1,
    ]);
  }
  const colline = souder([
    { geo: new ConeGeometry(9, 8, 18), p: [0, 3, 0], couleur: "#8aa3a0" },
    { geo: new ConeGeometry(12, 6, 18), p: [9, 2, -3], couleur: "#9fb5b2" },
  ]);
  plans.push([rangee({ geo: colline, matiere, nombre: 5, z0: -70, z1: -56, echelle: [1.1, 1.7], graine: 6 }), 0.12]);
  for (const [m] of plans) g.add(m);
  g.defiler = (metres) => {
    u.uM.value = metres % 6000;
    for (const [m, k] of plans) m.position.x = -(((metres * k) % LONG) + LONG) % LONG;
  };
  g.animer = (t) => g.defiler(t * vitesse);
  g.animer(0);
  return g;
}
