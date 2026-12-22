// Effets d'air, d'eau et de feu : poussière, vent de sable, pluie, flammes,
// propulseur, fumée, transpiration, étincelles.

import { Color, ConeGeometry, CylinderGeometry, Group, Mesh, PlaneGeometry, SphereGeometry } from "three";
import { effet, encre, enEffet } from "../../moteur/matieres.js";
import { nuee } from "../../moteur/particules.js";
import { alea } from "../../moteur/outils.js";
import { halo } from "./champ.js";

const vec = (v) => `vec3( ${v.map((x) => x.toFixed(4)).join(", ")} )`;

/** Poussière en suspension dans une boîte [largeur, hauteur, profondeur]. */
export function poussiere({
  boite = [3, 2, 3],
  nombre = 70,
  couleur = "#ffffff",
  taille = 0.006,
  opacite = 0.7,
  addition = false,
} = {}) {
  return nuee({
    nombre,
    largeur: taille,
    couleur,
    opacite,
    addition,
    marge: 0.02,
    sommet: /* glsl */ `
      vec3 d = vec3( sin( uTemps * 0.21 + g.w * 20.0 ), sin( uTemps * 0.17 + g.x * 20.0 ), cos( uTemps * 0.19 + g.y * 20.0 ) ) * 0.12;
      centre = ( g.xyz - 0.5 ) * ${vec(boite)} + d;
      vie = 0.35 + 0.65 * abs( sin( uTemps * 0.7 + g.w * 40.0 ) );
      taille = 0.5 + g.w;`,
  });
}

/** Vent brûlant : traînées de sable qui filent selon une direction. */
export function ventDeSable({
  boite = [10, 3, 6],
  sens = [-1, 0.03, 0],
  vitesse = 6,
  nombre = 160,
  couleur = "#ffce8a",
  opacite = 0.75,
  longueur = 0.34,
  largeur = 0.006,
} = {}) {
  return nuee({
    nombre,
    largeur,
    longueur,
    couleur,
    opacite,
    marge: 0.05,
    sommet: /* glsl */ `
      vec3 s = normalize( ${vec(sens)} );
      float L = ${boite[0].toFixed(2)};
      float av = fract( g.x + uTemps * ${(vitesse / boite[0]).toFixed(4)} * ( 0.6 + 0.8 * g.w ) );
      centre = s * ( av - 0.5 ) * L + vec3( 0.0, ( g.y * g.y - 0.3 ) * ${boite[1].toFixed(2)}, ( g.z - 0.5 ) * ${boite[2].toFixed(2)} );
      centre.y += sin( av * 9.0 + g.w * 30.0 ) * 0.09;
      axe = s * ( 0.4 + g.w );
      vie = smoothstep( 0.0, 0.15, av ) * smoothstep( 1.0, 0.8, av );`,
  });
}

/** Pluie : gouttes filantes et impacts au sol (y = 0). */
export function pluie({
  boite = [8, 5, 8],
  densite = 4, // gouttes par mètre cube : 1 bruine, 4 averse, 9 déluge
  nombre = Math.min(6000, Math.round(boite[0] * boite[1] * boite[2] * densite)),
  couleur = "#dfeaf2",
  vitesse = 9,
  inclinaison = 0.12,
  opacite = 0.75,
} = {}) {
  const g = new Group();
  g.add(
    nuee({
      nombre,
      largeur: 0.0035,
      longueur: 0.2,
      mini: 1.5,
      couleur,
      opacite,
      sommet: /* glsl */ `
        vec3 s = normalize( vec3( ${inclinaison.toFixed(3)}, -1.0, 0.0 ) );
        float av = fract( g.y + uTemps * ${(vitesse / boite[1]).toFixed(4)} * ( 0.85 + 0.3 * g.w ) );
        centre = vec3( ( g.x - 0.5 ) * ${boite[0].toFixed(2)}, ${boite[1].toFixed(2)}, ( g.z - 0.5 ) * ${boite[2].toFixed(2)} ) + s * av * ${boite[1].toFixed(2)};
        axe = s;
        vie = 0.4 + 0.6 * g.w;`,
    }),
    nuee({
      nombre: Math.round(nombre / 4),
      graine: 9,
      largeur: 0.05,
      couleur,
      opacite: opacite * 0.9,
      sommet: /* glsl */ `
        float av = fract( g.w + uTemps * 1.9 );
        float n = floor( g.w + uTemps * 1.9 );
        centre = vec3( fract( g.x + n * 0.37 ) - 0.5, 0.0, fract( g.z + n * 0.71 ) - 0.5 ) * ${vec([boite[0], 0, boite[2]])};
        centre.y = 0.015;
        taille = 0.25 + av;
        vie = 1.0 - av;`,
      fragment: "float rp = length( vUv * vec2( 1.0, 2.6 ) ); alpha = smoothstep( 0.18, 0.04, abs( rp - 0.72 ) );",
    }),
  );
  return g;
}

/** Flamme de bougie ou de lampe : trois aplats qui dansent. */
export function flamme({ hauteur = 0.06, vent = 0 } = {}) {
  const u = { uVent: { value: vent }, uVie: { value: 1 } };
  const f = new Mesh(
    new PlaneGeometry(1, 1, 1, 12),
    effet({
      uniforms: u,
      panneau: true,
      marge: 0.0001,
      tete: "uniform float uVent; uniform float uVie;",
      sommet:
        "float hF = uv.y; p.x += hF * hF * ( sin( uTemps * 7.0 + hF * 3.0 ) * 0.06 + uVent ); p.y = ( p.y + 0.5 ) * uVie;",
      fragment: /* glsl */ `
        vec2 q = vec2( ( vUv.x - 0.5 ) * 2.0, vUv.y );
        float bord = 0.62 * sqrt( max( 0.0, q.y ) ) * pow( 1.0 - q.y, 0.75 ) * 1.6;
        bord += ( bruit( vec2( q.y * 5.0 - uTemps * 5.0, 3.0 ) ) - 0.5 ) * 0.12 * q.y;
        float d = bord - abs( q.x );
        float aa = fwidth( d );
        alpha = smoothstep( 0.0, aa * 1.5, d );
        teinte = vec3( 1.0, 0.36, 0.06 );
        teinte = mix( teinte, vec3( 1.0, 0.72, 0.2 ), smoothstep( 0.1, 0.1 + aa, d ) );
        teinte = mix( teinte, vec3( 1.0, 0.97, 0.82 ), smoothstep( 0.24, 0.24 + aa, d ) * smoothstep( 0.75, 0.6, q.y ) );`,
    }),
  );
  f.scale.set(hauteur * 0.62, hauteur, 1);
  enEffet(f);
  f.regler = (vie, souffle = 0) => {
    u.uVie.value = vie;
    u.uVent.value = souffle;
  };
  return f;
}

/** Braises et étincelles qui montent. */
export function braises({
  boite = [1, 1.6, 1],
  nombre = 50,
  couleur = "#ff8a2a",
  taille = 0.007,
  vitesse = 0.35,
  opacite = 1,
} = {}) {
  return nuee({
    nombre,
    largeur: taille,
    couleur,
    opacite,
    addition: true,
    marge: 0.01,
    sommet: /* glsl */ `
      float av = fract( g.y + uTemps * ${vitesse.toFixed(3)} * ( 0.6 + 0.8 * g.w ) );
      centre = vec3( ( g.x - 0.5 ) * ${boite[0].toFixed(2)}, av * ${boite[1].toFixed(2)}, ( g.z - 0.5 ) * ${boite[2].toFixed(2)} );
      centre.x += sin( av * 11.0 + g.w * 30.0 ) * 0.05;
      vie = smoothstep( 0.0, 0.1, av ) * ( 1.0 - av );
      taille = 0.5 + g.w;`,
  });
}

/** Fumée en volutes (cheminée de vapeur, bougie qui s'éteint). */
export function fumee({
  hauteur = 2,
  largeur = 0.5,
  sens = [0.4, 1, 0],
  couleur = "#8d8f96",
  nombre = 26,
  vitesse = 0.12,
  opacite = 0.55,
} = {}) {
  return nuee({
    nombre,
    largeur,
    couleur,
    opacite,
    marge: 0.1,
    sommet: /* glsl */ `
      float av = fract( g.x + uTemps * ${vitesse.toFixed(3)} );
      centre = normalize( ${vec(sens)} ) * av * ${hauteur.toFixed(2)};
      centre.xz += ( g.yz - 0.5 ) * av * ${(largeur * 1.4).toFixed(3)};
      taille = 0.2 + av * ( 0.7 + 0.5 * g.w );
      vie = smoothstep( 0.0, 0.08, av ) * pow( 1.0 - av, 1.2 );`,
    fragment: /* glsl */ `
      float r = length( vUv ) + ( bruit( vUv * 3.0 + vVariante * 9.0 ) - 0.5 ) * 0.5;
      alpha = smoothstep( 0.92, 0.8, r );
      teinte *= mix( 0.8, 1.15, smoothstep( -0.5, 0.6, vUv.y - vUv.x * 0.5 ) );`,
  });
}

/**
 * Propulseur : tuyère et jet de flammes attaché au moteur (axe -y).
 * .pousser(x) règle ensemble la longueur, l'éclat et les étincelles (0 à 1).
 */
export function propulseur({ rayon = 0.25, longueur = 1.6 } = {}) {
  const g = new Group();
  const u = { uPoussee: { value: 1 } };
  const tuyere = new Mesh(
    new ConeGeometry(rayon * 1.25, rayon * 1.7, 32, 1, true),
    encre({ couleur: "#6d7480", double: true }),
  );
  tuyere.position.y = rayon * 0.75;
  // Trois nappes emboîtées, de l'orange au blanc : une flamme de bande dessinée
  const galbe = new CylinderGeometry(1, 1, 1, 40, 28, true);
  const nappes = [
    { large: 1, long: 1, couleur: "#ff6a22", pointe: "#c22f14", opacite: 0.9 },
    { large: 0.74, long: 0.76, couleur: "#ffc13d", pointe: "#ff8a26", opacite: 1 },
    { large: 0.47, long: 0.56, couleur: "#fff4cf", pointe: "#ffe08a", opacite: 1, losanges: true },
  ].map(({ large, long, couleur, pointe, opacite, losanges }, i) => {
    const m = new Mesh(
      galbe,
      effet({
        couleur,
        opacite,
        double: false,
        marge: 0.05,
        uniforms: { ...u, uPointe: { value: new Color(pointe) } },
        tete: "uniform float uPoussee; uniform vec3 uPointe;",
        // Part du col de la tuyère, se gonfle un peu puis finit en pointe
        sommet: /* glsl */ `
          float hJ = 1.0 - uv.y;
          float onde = 0.06 * sin( hJ * 17.0 - uTemps * 26.0 ) + 0.05 * sin( hJ * 29.0 - uTemps * 41.0 + ${i}.0 );
          p.xz *= ( 1.0 + 0.55 * hJ ) * pow( 1.0 - hJ, 0.62 ) * ( 1.0 + onde * smoothstep( 0.05, 0.6, hJ ) );`,
        fragment: /* glsl */ `
          float h = 1.0 - vUv.y;
          float n = bruit( vec2( vNormale.x * 3.2 + 20.0, h * 4.0 - uTemps * 9.0 ) );
          teinte = mix( uCouleur, uPointe, smoothstep( 0.25, 0.95, h ) );
          ${
            losanges
              ? `float l = abs( vNormale.z ) - abs( fract( h * 3.5 - 0.1 ) * 2.0 - 1.0 ) - 0.25;
          teinte = mix( teinte, vec3( 0.86, 0.95, 1.0 ), smoothstep( 0.0, fwidth( l ) * 1.5, l ) * ( 1.0 - h ) * uPoussee );`
              : ""
          }
          float d = 1.0 - h - n * 0.42 * smoothstep( 0.3, 1.0, h );
          alpha = smoothstep( 0.0, max( 0.02, fwidth( d ) * 1.5 ), d );`,
      }),
    );
    m.renderOrder = 1 + i;
    m.userData = { large, long };
    return m;
  });
  const lueur = halo({ couleur: "#ff7a30", rayon: 1, force: 0.5 });
  const etincelles = nuee({
    nombre: 60,
    largeur: 0.012,
    longueur: 0.09,
    couleur: "#ffb35a",
    addition: true,
    uniforms: u,
    tete: "uniform float uPoussee;",
    sommet: /* glsl */ `
      float av = fract( g.x + uTemps * ( 1.4 + g.w ) );
      float a = g.y * 6.2832;
      vec3 s = normalize( vec3( cos( a ) * 0.18 * g.z, -1.0, sin( a ) * 0.18 * g.z ) );
      centre = s * av * ${(longueur * 1.5).toFixed(2)} * ( 0.4 + 0.6 * uPoussee );
      axe = s;
      vie = ( 1.0 - av ) * uPoussee;`,
  });
  const flamme = enEffet(new Group().add(...nappes));
  g.add(tuyere, lueur, flamme, etincelles);
  g.pousser = (x) => {
    u.uPoussee.value = x;
    flamme.visible = x > 0.01;
    for (const m of nappes) {
      const { large, long } = m.userData;
      const l = longueur * long * (0.2 + 0.8 * x);
      m.scale.set(rayon * large * (0.75 + 0.25 * x), l, rayon * large * (0.75 + 0.25 * x));
      m.position.y = -l / 2;
    }
    lueur.position.y = -longueur * 0.25 * x;
    lueur.scale.setScalar(rayon * (2 + 4 * x));
    lueur.material.uniforms.uOpacite.value = 0.55 * x;
  };
  g.animer = (t) => g.pousser(0.72 + 0.2 * Math.sin(t * 1.7) + 0.08 * Math.sin(t * 23));
  g.animer(0);
  return g;
}

/** Gouttes de sueur qui perlent et coulent sur la peau, et gouttelettes qui s'envolent. */
export function sueur({ points = [], taille = 0.0075, envol = true, etendue = 0.35 } = {}) {
  const g = new Group();
  const plan = new PlaneGeometry(2, 2);
  const r = alea(12);
  const perles = points.map((p) => {
    const u = { uVie: { value: 1 } };
    const m = new Mesh(
      plan,
      effet({
        panneau: true,
        marge: 0.0004,
        avance: 0.012,
        uniforms: u,
        tete: "uniform float uVie;",
        fragment: /* glsl */ `
          // Larme : disque en bas, pointe en haut
          vec2 q = vUv * 2.0 - 1.0;
          float y = q.y + 0.3;
          float l = y < 0.18 ? sqrt( max( 0.0, 0.3 - y * y ) ) : 0.517 * pow( max( 0.0, ( 1.15 - y ) / 0.97 ), 1.25 );
          float bord = abs( q.x ) - l;
          float w = fwidth( q.x ) * 1.2;
          float dedans = smoothstep( w, - w, max( bord, abs( y + 0.02 ) - 1.14 ) );
          float trait = smoothstep( - 0.17 - w, - 0.17 + w, max( bord, - y - 0.38 ) );
          teinte = mix( vec3( 0.80, 0.90, 0.95 ), vec3( 0.09, 0.17, 0.25 ), trait );
          teinte = mix( teinte, vec3( 1.0 ), smoothstep( 0.16 + w, 0.16 - w, length( q - vec2( - 0.17, - 0.32 ) ) ) );
          alpha = dedans * uVie;`,
      }),
    );
    m.renderOrder = 2;
    const s = taille * (0.65 + r() * 0.75);
    m.userData = { p, s, phase: r(), course: 0.008 + r() * 0.02, u };
    g.add(m);
    return m;
  });
  if (envol)
    g.add(
      nuee({
        nombre: 26,
        largeur: 0.0035,
        longueur: 0.016,
        couleur: "#7fa6bd",
        opacite: 0.95,
        sommet: /* glsl */ `
          float av = fract( g.x + uTemps * 0.45 * ( 0.7 + 0.6 * g.w ) );
          float a = g.y * 6.2832; float b = ( g.z - 0.35 ) * 2.2;
          vec3 s = normalize( vec3( cos( a ), b, sin( a ) ) );
          centre = s * ( 0.1 + av * ${etendue.toFixed(2)} );
          axe = s;
          vie = smoothstep( 0.0, 0.1, av ) * ( 1.0 - av );`,
      }),
    );
  enEffet(g);
  g.animer = (t) => {
    for (const m of perles) {
      const { p, s, phase, course, u } = m.userData;
      const av = (t * 0.25 + phase) % 1;
      // La goutte gonfle, puis glisse
      m.position.set(p[0], p[1] - course * av ** 3, p[2]);
      m.scale.setScalar(s * Math.min(1, 0.25 + av * 3));
      u.uVie.value = Math.min(1, (1 - av) * 8, av * 10);
    }
  };
  g.animer(0);
  return g;
}

/** Souffle : filets d'air aspirés vers l'origine (sens 1) ou expirés (sens -1). */
export function souffle({
  axe = [0, 0, 1],
  portee = 0.4,
  ouverture = 0.55,
  nombre = 46,
  couleur = "#5f7f94",
  rythme = 0.8,
  sens = 1,
  opacite = 0.8,
} = {}) {
  return nuee({
    nombre,
    largeur: 0.0016,
    longueur: 0.05,
    couleur,
    opacite,
    marge: 0.004,
    sommet: /* glsl */ `
      vec3 aS = normalize( ${vec(axe)} );
      vec3 uS = normalize( cross( aS, vec3( 0.31, 0.87, 0.12 ) ) );
      vec3 wS = cross( aS, uS );
      float av = fract( g.x + uTemps * ${rythme.toFixed(3)} * ( 0.7 + 0.6 * g.w ) );
      float d = ${sens > 0 ? "( 1.0 - av )" : "av"};
      float r = ${ouverture.toFixed(3)} * sqrt( g.z ) * d;
      float a = g.y * 6.2832 + d * 0.8;
      centre = ( aS * ( 0.03 + d ) + ( uS * cos( a ) + wS * sin( a ) ) * r ) * ${portee.toFixed(3)};
      axe = normalize( aS + ( uS * cos( a ) + wS * sin( a ) ) * ${ouverture.toFixed(3)} * sqrt( g.z ) );
      vie = smoothstep( 0.0, 0.2, av ) * smoothstep( 1.0, 0.7, av );`,
  });
}
