// Effets de champ : cocon d'air, lignes de force, onde du cœur, irradiation.

import {
  ConeGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { trait3D } from "../../moteur/formes.js";
import { effet, encre, enEffet, teinte } from "../../moteur/matieres.js";
import { alea, battement } from "../../moteur/outils.js";

/**
 * Cocon d'air invisible : une bulle de savon à peine visible sur les bords.
 * Renvoie un groupe avec .regler({ presence, eclat }) : presence 0 à 1,
 * eclat 0 (intact) à 1 (éclaté en gouttelettes).
 */
export function cocon({ rayon = 1 } = {}) {
  const u = { uEclat: { value: 0 }, uPresence: { value: 1 } };
  const bulle = new Mesh(
    new IcosahedronGeometry(1, 24),
    effet({
      uniforms: u,
      double: false,
      marge: 0.05,
      tete: "uniform float uEclat; uniform float uPresence;",
      sommet:
        "p += normal * ( sin( p.x * 5.0 + uTemps * 1.1 ) + sin( p.y * 6.0 - uTemps * 0.9 ) ) * 0.008 + normal * uEclat * 0.22;",
      fragment: /* glsl */ `
        vec3 n = normalize( vNormale );
        vec3 v = normalize( vec3( - vVue.xy, vVue.z ) );
        float rasant = 1.0 - abs( dot( n, v ) );
        float ruban = vLocal.y * 7.0 + sin( vLocal.x * 4.0 + uTemps * 0.5 ) * 1.6 + uTemps * 0.35 + rasant * 5.0;
        vec3 iris = 0.55 + 0.45 * cos( ruban + vec3( 0.0, 2.1, 4.2 ) );
        teinte = mix( vec3( 0.2, 0.32, 0.42 ), iris * vec3( 0.75, 0.88, 1.0 ), 0.55 );
        float filet = smoothstep( 0.82, 0.97, sin( ruban * 2.0 ) ) * 0.16;
        alpha = pow( rasant, 2.6 ) * 0.75 + filet * rasant;
        alpha += smoothstep( 0.9, 0.99, dot( reflect( - v, n ), normalize( vec3( -0.4, 0.7, 0.6 ) ) ) ) * 0.5;
        float trou = bruit( vLocal.xy * 6.0 + vLocal.z * 5.0 ) * 0.6 + bruit( vLocal.yz * 15.0 ) * 0.4;
        alpha *= smoothstep( uEclat * 1.25 - 0.06, uEclat * 1.25 + 0.02, trou + 0.02 );
        alpha *= uPresence * nettete();`,
    }),
  );
  bulle.scale.set(1.22 * rayon, 0.62 * rayon, 0.62 * rayon);
  const g = new Group();
  g.add(bulle);
  enEffet(g);
  g.regler = ({ presence = 1, eclat = 0 }) => {
    u.uPresence.value = presence;
    u.uEclat.value = eclat;
    g.visible = presence > 0.001 && eclat < 1;
  };
  return g;
}

/**
 * Lignes de force entre deux points, comme un aimant qui repousse.
 * .tendre(a, b) déplace les extrémités ; .regler(force) de 0 à 1.
 */
export function lignesDeForce({ nombre = 13, ouverture = 0.2, couleur = "#2f6f9d", rayon = 0.0024 } = {}) {
  const g = new Group();
  const u = { uForce: { value: 1 } };
  const matiere = effet({
    couleur,
    uniforms: u,
    marge: 0.004,
    tete: "uniform float uForce;",
    fragment: /* glsl */ `
      float onde = fract( vUv.x * 2.2 + uTemps * 0.75 );
      alpha = ( 0.5 + 0.5 * smoothstep( 0.0, 0.5, onde ) * smoothstep( 1.0, 0.6, onde ) );
      alpha *= smoothstep( 0.0, 0.12, vUv.x ) * smoothstep( 1.0, 0.86, vUv.x ) * uForce;
      teinte = mix( teinte, vec3( 1.0 ), 0.35 * smoothstep( 0.4, 0.6, onde ) );`,
  });
  // Courbes dans un repère unité : de (0,0,0) à (0,0,1), écartées au milieu
  for (let i = 0; i < nombre; i++) {
    const a = (i / nombre) * Math.PI * 2;
    const e = ouverture * (0.35 + 0.65 * ((i * 0.618) % 1));
    const pts = [0, 0.2, 0.5, 0.8, 1].map((s) => {
      const r = e * Math.sin(Math.PI * Math.pow(s, 0.8)) + 0.012;
      return [Math.cos(a) * r, Math.sin(a) * r, s];
    });
    g.add(new Mesh(trait3D(pts, rayon, { segments: 28, cotes: 5 }), matiere));
  }
  enEffet(g);
  const va = new Vector3();
  const vb = new Vector3();
  g.tendre = (a, b) => {
    va.set(...(a.toArray?.() ?? a));
    vb.set(...(b.toArray?.() ?? b));
    g.position.copy(va);
    g.up.set(0, 1, 0);
    // lookAt d'un groupe oriente +z vers la cible
    g.lookAt(g.parent ? g.parent.localToWorld(vb.clone()) : vb);
    g.scale.set(1, 1, Math.max(0.01, va.distanceTo(vb)));
    return g;
  };
  g.regler = (force) => {
    u.uForce.value = force;
    g.visible = force > 0.002;
  };
  return g;
}

/** Ondes de puissance qui partent du cœur au rythme des battements. */
export function ondeCoeur({ couleur = "#d8231c", rayon = 0.9, rythme = 72 } = {}) {
  const g = new Group();
  const u = { uRythme: { value: rythme / 60 }, uForce: { value: 1 } };
  const plan = new Mesh(
    new PlaneGeometry(2, 2),
    effet({
      couleur,
      panneau: true,
      uniforms: u,
      marge: 0.0001,
      tete: "uniform float uRythme; uniform float uForce;",
      fragment: /* glsl */ `
        vec2 q = vUv * 2.0 - 1.0;
        float r = length( q );
        if ( r > 1.0 ) discard;
        float b = uTemps * uRythme;
        float f = fract( b );
        alpha = 0.0;
        for ( int i = 0; i < 3; i ++ ) {
          float age = ( f + float( i ) ) / 3.0;
          float rayon = 0.06 + age * 0.94;
          float e = 0.012 + 0.02 * age;
          alpha += smoothstep( e, e * 0.4, abs( r - rayon ) ) * pow( 1.0 - age, 1.4 );
        }
        float pouls = exp( - pow( ( f - 0.08 ) / 0.07, 2.0 ) ) + 0.6 * exp( - pow( ( f - 0.3 ) / 0.08, 2.0 ) );
        alpha += smoothstep( 0.3, 0.0, r ) * ( 0.2 + 0.5 * pouls );
        alpha *= uForce;`,
    }),
  );
  plan.scale.setScalar(rayon);
  g.add(plan);
  enEffet(g);
  g.regler = (force, parMinute = rythme) => {
    u.uForce.value = force;
    u.uRythme.value = parMinute / 60;
  };
  g.pouls = (t) => battement(t, u.uRythme.value * 60);
  return g;
}

/** Halo lumineux doux (bougie, porte, soleil). */
export function halo({ couleur = "#ffd9a0", rayon = 1, force = 0.8, addition = true } = {}) {
  const h = new Mesh(
    new PlaneGeometry(2, 2),
    effet({
      couleur,
      opacite: force,
      panneau: true,
      addition,
      marge: 0.35,
      fragment: /* glsl */ `
        float r = length( vUv * 2.0 - 1.0 );
        alpha = pow( max( 0.0, 1.0 - r ), 2.2 );`,
    }),
  );
  h.scale.setScalar(rayon);
  return enEffet(h);
}

/** Irradiation : anneaux d'énergie qui s'élargissent autour d'une tige verticale. */
export function irradiation({ longueur = 8, rayon = 0.6, couleur = "#ff4a2a", nombre = 13 } = {}) {
  const g = new Group();
  const geo = new TorusGeometry(1, 0.036, 10, 64);
  geo.rotateX(Math.PI / 2);
  const anneaux = Array.from({ length: nombre }, (_, i) => {
    const m = new Mesh(geo, effet({ couleur, marge: 0.03, fragment: "alpha = nettete();" }));
    m.userData.phase = (i * 0.618) % 1;
    m.position.y = (i / (nombre - 1) - 0.5) * longueur;
    g.add(m);
    return m;
  });
  enEffet(g);
  g.animer = (t) => {
    for (const m of anneaux) {
      const p = (((t * 0.22 + m.userData.phase) % 1) + 1) % 1;
      const r = rayon * (0.08 + 0.92 * p);
      m.scale.set(r, rayon, r);
      m.material.uniforms.uOpacite.value = (1 - p) ** 1.3 * Math.min(1, p * 8);
    }
  };
  g.animer(0);
  return g;
}

/** Remous visqueux qui s'enroulent autour d'un corps couché le long de x. */
export function remous({ longueur = 2.3, rayon = 0.5, couleur = "#8a6a3c", nombre = 5, opacite = 0.55 } = {}) {
  const g = new Group();
  const matiere = effet({
    couleur,
    opacite,
    marge: 0.05,
    fragment: /* glsl */ `
      float onde = fract( vUv.x * 1.5 - uTemps * 0.09 + vLocal.x );
      alpha = smoothstep( 0.0, 0.35, onde ) * smoothstep( 1.0, 0.55, onde ) * smoothstep( 0.0, 0.1, vUv.x ) * smoothstep( 1.0, 0.9, vUv.x );
      float rR = abs( normalize( vNormale ).z );
      teinte = mix( teinte * 0.75, teinte * 1.5, smoothstep( 0.5, 0.95, rR ) );
      alpha *= 0.35 + 0.65 * rR;`,
  });
  const r = alea(17);
  for (let i = 0; i < nombre; i++) {
    const x0 = (i / (nombre - 1) - 0.5) * longueur;
    const pts = Array.from({ length: 22 }, (_, k) => {
      const u = k / 21;
      const a = u * Math.PI * 2.1 + i * 1.9;
      const e = rayon * (0.82 + 0.22 * Math.sin(u * 5 + i));
      return [x0 + (u - 0.5) * 0.35 + Math.sin(a * 2) * 0.03, Math.cos(a) * e, Math.sin(a) * e];
    });
    g.add(
      new Mesh(
        trait3D(pts, (u) => 0.006 + 0.02 * Math.sin(Math.PI * u) * (0.6 + r() * 0.05), {
          segments: 70,
          cotes: 7,
          effile: 0.2,
        }),
        matiere,
      ),
    );
  }
  enEffet(g);
  g.animer = (t) => {
    g.children.forEach((m, i) => {
      m.rotation.x = t * (0.32 + 0.05 * i);
    });
  };
  return g;
}

/** Flèches de rotation autour de l'axe x, et axe en pointillé (notation de BD). */
export function flecheRotation({
  rayon = 0.52,
  longueur = 2.6,
  couleur = "#1b1d28",
  axe = true,
  position = 0,
  broche = false,
} = {}) {
  const g = new Group();
  const encreFleche = effet({ couleur, marge: 0.01, opacite: 0.85 });
  const tourne = new Group();
  for (const d of [0, Math.PI]) {
    const pts = Array.from({ length: 14 }, (_, k) => {
      const a = d + (k / 13) * Math.PI * 0.72;
      return [position, Math.cos(a) * rayon, Math.sin(a) * rayon];
    });
    tourne.add(
      new Mesh(
        trait3D(pts, (u) => 0.003 + 0.007 * u, { segments: 34, cotes: 6 }),
        encreFleche,
      ),
    );
    const bout = d + Math.PI * 0.72;
    const pointe = new Mesh(new ConeGeometry(0.036, 0.1, 14), encreFleche);
    pointe.position.set(position, Math.cos(bout + 0.07) * rayon, Math.sin(bout + 0.07) * rayon);
    pointe.rotation.x = bout + Math.PI / 2;
    tourne.add(pointe);
  }
  g.add(tourne);
  if (axe)
    g.add(
      new Mesh(
        trait3D(
          [
            [-longueur / 2, 0, 0],
            [0, 0, 0],
            [longueur / 2, 0, 0],
          ],
          0.0038,
          { segments: 4, cotes: 6 },
        ),
        effet({
          couleur,
          marge: 0.004,
          fragment: "float dA = fract( vUv.x * 26.0 ); alpha = step( dA, 0.55 ) * 0.8;",
        }),
      ),
    );
  enEffet(g);
  // Image du texte : une broche, avec ses fourches et sa manivelle.
  let manivelle = null;
  if (broche) {
    const fer = encre({ couleur: "#4a4d58", hachure: 0.8 });
    const bois = encre({ couleur: "#9a6a3e", hachure: 0.8 });
    const L = longueur / 2;
    const barre = (points, r, m = fer) => new Mesh(trait3D(points, r, { segments: 24, cotes: 10 }), m);
    manivelle = new Group();
    manivelle.add(
      barre(
        [
          [-L - 0.1, 0, 0],
          [0, 0, 0],
          [L, 0, 0],
        ],
        0.012,
      ),
    );
    manivelle.add(
      barre(
        [
          [L, 0, 0],
          [L + 0.05, 0.02, 0],
          [L + 0.06, 0.13, 0],
          [L + 0.06, 0.24, 0],
        ],
        0.012,
      ),
    );
    manivelle.add(
      barre(
        [
          [L + 0.06, 0.24, 0],
          [L + 0.13, 0.24, 0],
          [L + 0.24, 0.24, 0],
        ],
        0.02,
        bois,
      ),
    );
    g.add(manivelle);
    for (const x of [-L + 0.02, L - 0.16]) {
      const fourche = new Group();
      fourche.position.x = x;
      fourche.add(
        barre(
          [
            [0, -1.6, 0],
            [0, -0.7, 0],
            [0, -0.16, 0],
          ],
          0.016,
          bois,
        ),
      );
      for (const s of [-1, 1])
        fourche.add(
          barre(
            [
              [0, -0.17, 0],
              [0, -0.07, 0.05 * s],
              [0, 0.07, 0.085 * s],
            ],
            0.013,
            bois,
          ),
        );
      g.add(fourche);
    }
  }
  g.animer = (t) => {
    tourne.rotation.x = (t / 10) * Math.PI * 2;
    if (manivelle) manivelle.rotation.x = tourne.rotation.x;
  };
  return g;
}

/** Cote de dessin technique : double flèche entre deux points. */
export function cote({ de = [0, 0, 0], a = [0, 1, 0], couleur = "#1b1d28", epaisseur = 0.004 } = {}) {
  const g = new Group();
  const m = effet({ couleur, marge: 0.004, opacite: 0.9 });
  const va = new Vector3(...de);
  const vb = new Vector3(...a);
  const d = vb.clone().sub(va);
  const l = d.length();
  d.normalize();
  const milieu = va.clone().addScaledVector(d, l / 2);
  g.add(new Mesh(trait3D([va.toArray(), milieu.toArray(), vb.toArray()], epaisseur, { segments: 2, cotes: 6 }), m));
  for (const [p, s] of [
    [va, -1],
    [vb, 1],
  ]) {
    const cone = new Mesh(new ConeGeometry(epaisseur * 5, epaisseur * 15, 12), m);
    cone.position.copy(p).addScaledVector(d, -s * epaisseur * 7.5);
    cone.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.clone().multiplyScalar(s));
    const butee = new Mesh(new SphereGeometry(epaisseur * 1.6, 8, 6), m);
    butee.position.copy(p);
    g.add(cone, butee);
  }
  return enEffet(g);
}

/** Pulsation du sang sous la peau : filets rouges parcourus par des battements. */
export function pouls({ traces, couleur = "#c8201a", rayon = 0.0016, rythme = 72 } = {}) {
  const g = new Group();
  const chemins = traces ?? [
    [
      [0, 0, 0],
      [0.03, 0.02, 0.01],
      [0.05, 0.06, 0],
    ],
  ];
  const matiere = effet({
    couleur,
    marge: 0.0012,
    uniforms: { uRythme: { value: rythme / 60 } },
    tete: "uniform float uRythme;",
    fragment: /* glsl */ `
      float av = fract( vUv.x * 0.9 - uTemps * uRythme );
      alpha = 0.32 + 0.68 * exp( - pow( ( av - 0.5 ) / 0.16, 2.0 ) );
      alpha *= smoothstep( 0.0, 0.1, vUv.x ) * smoothstep( 1.0, 0.8, vUv.x );`,
  });
  for (const pts of chemins) g.add(new Mesh(trait3D(pts, rayon, { segments: 30, cotes: 6, effile: 0.2 }), matiere));
  return enEffet(g);
}

/**
 * Cicatrices : petits traits pâles dessinés sur une matière encre(), qui
 * s'effacent un à un. À passer en « greffe » ; reste.value va de 1 (toutes) à 0.
 */
export function cicatrices({ reste = { value: 1 }, couleur = "#fff4ea", maille = 0.085 } = {}) {
  return {
    uniforms: { uCicatrices: reste, uCicatrice: { value: teinte(couleur) } },
    sommetTete: "varying vec3 vRepC; varying vec3 vNorC;",
    sommet: "vRepC = position; vNorC = normal;",
    fragmentTete: /* glsl */ `
      varying vec3 vRepC;
      varying vec3 vNorC;
      uniform float uCicatrices;
      uniform vec3 uCicatrice;
      vec3 hC( vec3 p ) {
        p = vec3( dot( p, vec3( 127.1, 311.7, 74.7 ) ), dot( p, vec3( 269.5, 183.3, 246.1 ) ), dot( p, vec3( 113.5, 271.9, 124.6 ) ) );
        return fract( sin( p ) * 43758.5453 );
      }
      // Distance à un trait tiré au hasard dans chaque maille ; x : trait, y : points de suture
      vec2 cicatrice( vec3 p, vec3 n ) {
        vec3 i = floor( p );
        vec2 r = vec2( 9.0 );
        for ( int x = -1; x <= 1; x ++ ) for ( int y = -1; y <= 1; y ++ ) for ( int z = -1; z <= 1; z ++ ) {
          vec3 c = i + vec3( float( x ), float( y ), float( z ) );
          vec3 h = hC( c );
          vec3 g = hC( c + 41.3 );
          if ( g.x > 0.5 || g.y > uCicatrices ) continue;
          // Trait rabattu sur la peau : on retire ce qui sort de la surface
          vec3 d = h - 0.5 + 0.001;
          d = normalize( d - n * dot( d, n ) ) * ( 0.2 + 0.34 * g.z );
          vec3 o = p - ( c + 0.25 + 0.5 * h );
          float hors = dot( o, n );
          if ( abs( hors ) > 0.42 ) continue;
          o -= n * hors;
          float u = clamp( dot( o, d ) / dot( d, d ), -1.0, 1.0 );
          float l = length( o - d * u );
          r.x = min( r.x, l );
          float pas = abs( fract( u * 3.0 + 0.5 ) - 0.5 );
          if ( abs( u ) < 0.98 ) r.y = min( r.y, max( pas * length( d ) / 3.0 * 1.6, l - 0.075 ) );
        }
        return r;
      }`,
    couleur: /* glsl */ `
      vec2 cC = cicatrice( vRepC / ${maille.toFixed(4)}, normalize( vNorC ) );
      float aC = min( fwidth( cC.x ), 0.03 ) + 0.004;
      diffuseColor.rgb = mix( diffuseColor.rgb, uCicatrice * 0.55 + diffuseColor.rgb * 0.1, ( 1.0 - smoothstep( 0.012, 0.012 + aC, cC.y ) ) * 0.75 );
      diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.42, 0.1, 0.08 ), 1.0 - smoothstep( 0.022, 0.022 + aC, cC.x ) );`,
  };
}
