// Sol neutre et seuil de lumière : de quoi poser une scène sans construire de décor.

import { CircleGeometry, Group, Mesh, PlaneGeometry } from "three";
import { effet, encre, enEffet } from "../../moteur/matieres.js";

/** Sol plat. dessin : "uni", "parquet", "dalles", "table" (bois large). */
export function sol({ rayon = 14, couleur = "#8d8a86", dessin = "uni", pas = 0.6 } = {}) {
  const MOTIFS = {
    uni: "float trait = 0.0;",
    parquet: /* glsl */ `
      float rangee = floor( vPs.y / LARGE );
      float lame = fract( vPs.y / LARGE );
      float bout = fract( vPs.x / ( LARGE * 7.0 ) + fract( sin( rangee * 91.7 ) * 437.5 ) );
      float ton = fract( sin( rangee * 12.9 + floor( vPs.x / ( LARGE * 7.0 ) + fract( sin( rangee * 91.7 ) * 437.5 ) ) * 78.2 ) * 437.5 );
      diffuseColor.rgb *= 0.9 + 0.18 * ton;
      float trait = max( trace( lame, vPs.y / LARGE ), trace( bout, vPs.x / ( LARGE * 7.0 ) ) );`,
    dalles: /* glsl */ `
      vec2 q = vPs.xy / LARGE;
      float trait = max( trace( fract( q.x ), q.x ), trace( fract( q.y ), q.y ) );`,
    table: /* glsl */ `
      float fil = sin( vPs.x * 2.1 + sin( vPs.y * 26.0 ) * 0.35 + sin( vPs.y * 7.0 ) * 1.4 );
      diffuseColor.rgb *= 0.93 + 0.07 * fil;
      float veine = abs( fract( vPs.y * 9.0 + sin( vPs.x * 1.7 ) * 0.35 ) - 0.5 ) * 2.0;
      float trait = smoothstep( 0.97, 1.0, veine ) * 0.45;`,
  };
  const g = new CircleGeometry(rayon, 64);
  const m = new Mesh(
    g,
    encre({
      couleur,
      hachure: 0.5,
      greffe: {
        sommetTete: "varying vec3 vPs;",
        sommet: "vPs = position;",
        fragmentTete: /* glsl */ `
          varying vec3 vPs;
          #define LARGE ${pas.toFixed(3)}
          float trace( float u, float x ) {
            float d = min( u, 1.0 - u );
            float l = fwidth( x );
            return ( 1.0 - smoothstep( l * 0.7, l * 1.6, d ) ) * ( 1.0 - smoothstep( 0.12, 0.4, l ) );
          }`,
        couleur: `${MOTIFS[dessin]}
          diffuseColor.rgb *= 1.0 - 0.6 * trait;`,
      },
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  const o = new Group();
  o.add(m);
  return o;
}

/**
 * Seuil de lumière : panneau éblouissant dans le plan z = 0, rayons vers +z et
 * nappe de lumière au sol. .regler(force 0 à 1). À placer derrière une porte.
 */
export function seuilDeLumiere({ largeur = 1.25, hauteur = 2.75, couleur = "#fffdf4", portee = 5 } = {}) {
  const g = new Group();
  const panneau = new Mesh(new PlaneGeometry(largeur, hauteur), effet({ couleur, fragment: "alpha = 1.0;", marge: 0 }));
  panneau.position.y = hauteur / 2;
  // Rayons : plans qui s'évasent vers l'avant, en éventail
  const rayons = [];
  for (let i = 0; i < 5; i++) {
    const x = (i / 4 - 0.5) * largeur * 0.92;
    const geo = new PlaneGeometry(1, 1, 1, 1);
    const p = geo.attributes.position;
    const evase = 1.5 + Math.abs(i - 2) * 0.35;
    // Bord proche de la porte, bord lointain plus haut et plus écarté
    p.setXYZ(0, x, hauteur * 0.98, 0);
    p.setXYZ(1, x * evase, hauteur * 1.12, portee);
    p.setXYZ(2, x, 0.02, 0);
    p.setXYZ(3, x * evase, 0.02, portee);
    const r = new Mesh(
      geo,
      effet({
        couleur,
        opacite: 0.2,
        addition: true,
        marge: 0.02,
        fragment: /* glsl */ `
          float loin = 1.0 - vUv.x;
          alpha = loin * loin * smoothstep( 0.0, 0.12, vUv.y ) * smoothstep( 1.0, 0.8, vUv.y )
            * ( 0.75 + 0.25 * sin( uTemps * 0.6 + ${i}.0 * 1.7 ) );`,
      }),
    );
    rayons.push(r);
  }
  const nappe = new PlaneGeometry(1, 1, 1, 1);
  const q = nappe.attributes.position;
  q.setXYZ(0, -largeur / 2, 0.012, 0);
  q.setXYZ(1, largeur / 2, 0.012, 0);
  q.setXYZ(2, -largeur * 1.25, 0.012, portee);
  q.setXYZ(3, largeur * 1.25, 0.012, portee);
  const lueur = new Mesh(
    nappe,
    effet({
      couleur,
      opacite: 0.8,
      addition: true,
      marge: 0,
      double: true,
      fragment: "alpha = pow( vUv.y, 1.6 ) * smoothstep( 0.0, 0.08, vUv.x ) * smoothstep( 1.0, 0.92, vUv.x );",
    }),
  );
  g.add(panneau, ...rayons, lueur);
  enEffet(g);
  g.regler = (force) => {
    panneau.material.uniforms.uOpacite.value = Math.min(1, force * 1.4);
    for (const r of rayons) r.material.uniforms.uOpacite.value = 0.2 * force;
    lueur.material.uniforms.uOpacite.value = 0.8 * force;
  };
  g.regler(1);
  return g;
}
