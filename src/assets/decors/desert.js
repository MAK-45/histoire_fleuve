// Désert brûlant : dunes striées par le vent et soleil énorme.

import { CircleGeometry, Group, Mesh, PlaneGeometry } from "three";
import { encre } from "../../moteur/matieres.js";
import { ventDeSable } from "../effets/air.js";
import { halo } from "../effets/champ.js";

const bosse = (x, z, cx, cz, l, h, p) => {
  const u = (x - cx) / l;
  const v = (z - cz) / (l * p);
  return h * Math.exp(-(u * u + v * v)) * (1 + 0.35 * Math.sin(u * 2.2 + v));
};

/** Dunes : plan de 90 m, plat autour de l'origine. */
export function dunes({ couleur = "#e2a65c" } = {}) {
  const geo = new PlaneGeometry(90, 90, 110, 110);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const y =
      bosse(x, z, 26, -14, 13, 6, 0.7) +
      bosse(x, z, 30, 15, 12, 4.6, 0.8) +
      bosse(x, z, 40, 0, 16, 5, 1.2) +
      bosse(x, z, 13, -17, 7, 2.6, 0.9) +
      bosse(x, z, 15, 17, 8, 2.2, 0.9) +
      0.05 * Math.sin(x * 1.3 + z * 0.4);
    p.setY(i, y);
  }
  geo.computeVertexNormals();
  const m = new Mesh(
    geo,
    encre({
      couleur,
      hachure: 0.5,
      paliers: [0.12, 0.42, 0.66],
      greffe: {
        sommetTete: "varying vec3 vP;",
        sommet: "vP = position;",
        fragmentTete: "varying vec3 vP;",
        couleur: /* glsl */ `
          float rD = vP.x * 1.7 + sin( vP.z * 0.55 ) * 1.5 + sin( vP.z * 1.9 + vP.x * 0.6 ) * 0.35;
          float aD = fwidth( rD );
          float lD = smoothstep( 0.8, 0.8 + aD * 2.0 + 0.04, abs( fract( rD ) - 0.5 ) * 2.0 );
          diffuseColor.rgb *= 1.0 - 0.3 * lD * ( 1.0 - smoothstep( 0.25, 0.7, aD ) );`,
      },
    }),
  );
  m.receiveShadow = true;
  return m;
}

/** Soleil : disque net et halo. */
export function soleil({ rayon = 5, couleur = "#fff0c2", halo: couleurHalo = "#ffb347" } = {}) {
  const g = new Group();
  const disque = new Mesh(new CircleGeometry(rayon, 56), encre({ couleur, lueur: 1.2, hachure: 0 }));
  disque.lookAt(-1, 0, 0);
  const h = halo({ couleur: couleurHalo, rayon: rayon * 3.4, force: 0.9 });
  h.material.uniforms.uOpacite.value = 0.85;
  g.add(disque, h);
  return g;
}

/** Désert complet : dunes, soleil bas à +x, vent de sable. */
export function desert() {
  const g = new Group();
  const s = soleil({ rayon: 6.5 });
  s.position.set(58, 9, 3);
  const vent = ventDeSable({
    boite: [16, 4, 9],
    sens: [-1, 0.02, 0.15],
    vitesse: 7,
    nombre: 190,
    longueur: 0.42,
    largeur: 0.007,
  });
  vent.position.set(8.6, 1.4, 0); // commence au-delà du seuil
  g.add(dunes(), s, vent);
  g.soleil = s;
  return g;
}
