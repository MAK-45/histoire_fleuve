// Fenêtre de verre dépoli qui se fend puis vole en éclats.

import { BoxGeometry, BufferAttribute, BufferGeometry, Group, Mesh } from "three";
import { souder } from "../../moteur/formes.js";
import { effet, encre, enEffet } from "../../moteur/matieres.js";
import { alea, borne, lisse } from "../../moteur/outils.js";

/**
 *   largeur, hauteur   taille de la vitre, dans le plan xy
 *   impact             point de départ des fissures, de -1 à 1
 *   cadre              true : deux battants de fenêtre autour de la vitre
 * .regler({ fissure, envol, voile, ouverture }) : chaque réglage va de 0 à 1.
 */
export function verreDepoli({ largeur = 2, hauteur = 1.4, impact = [0.08, 0.05], graine = 5, cadre = false } = {}) {
  const r = alea(graine);
  const g = new Group();
  const cx = (impact[0] * largeur) / 2;
  const cy = (impact[1] * hauteur) / 2;
  const portee = Math.hypot(largeur, hauteur) * 0.62;
  const SECTEURS = 17;
  const ANNEAUX = [0, 0.07, 0.17, 0.32, 0.52, 0.78, 1.15];
  // Toile d'araignée irrégulière : rayons et anneaux déplacés au hasard
  const angles = Array.from({ length: SECTEURS }, (_, i) => ((i + (r() - 0.5) * 0.7) / SECTEURS) * Math.PI * 2);
  const noeud = ANNEAUX.map((a, i) =>
    angles.map((t) => {
      const d = i === 0 ? 0 : a * portee * (1 + (r() - 0.5) * 0.35);
      const w = t + (i ? (r() - 0.5) * 0.09 : 0);
      return [
        Math.max(-largeur / 2, Math.min(largeur / 2, cx + Math.cos(w) * d)),
        Math.max(-hauteur / 2, Math.min(hauteur / 2, cy + Math.sin(w) * d)),
        a,
      ];
    }),
  );

  const pos = [];
  const centre = [];
  const alea4 = [];
  const bord = [];
  const idx = [];
  const pointsLigne = [];
  const infoLigne = [];
  const idxLigne = [];
  const ligne = (a, b, e = 0.0022) => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy);
    if (l < 1e-4) return;
    const nx = (-dy / l) * e;
    const ny = (dx / l) * e;
    const k = pointsLigne.length / 3;
    const ep = 0.35 + r();
    pointsLigne.push(
      a[0] - nx * ep,
      a[1] - ny * ep,
      0,
      a[0] + nx * ep,
      a[1] + ny * ep,
      0,
      b[0] + nx * ep * 0.5,
      b[1] + ny * ep * 0.5,
      0,
      b[0] - nx * ep * 0.5,
      b[1] - ny * ep * 0.5,
      0,
    );
    infoLigne.push(a[2], a[2], b[2], b[2]);
    idxLigne.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  for (let i = 0; i + 1 < ANNEAUX.length; i++)
    for (let j = 0; j < SECTEURS; j++) {
      const j2 = (j + 1) % SECTEURS;
      const poly =
        i === 0
          ? [noeud[0][j], noeud[1][j], noeud[1][j2]]
          : [noeud[i][j], noeud[i + 1][j], noeud[i + 1][j2], noeud[i][j2]];
      const aire = Math.abs(
        poly.reduce((s, p, k) => {
          const q = poly[(k + 1) % poly.length];
          return s + p[0] * q[1] - q[0] * p[1];
        }, 0),
      );
      ligne(noeud[i][j], noeud[i + 1][j], 0.0052);
      if (r() < 0.82) ligne([...noeud[i + 1][j]], [...noeud[i + 1][j2]], 0.0042);
      if (aire < 1e-5) continue;
      const mx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
      const my = poly.reduce((s, p) => s + p[1], 0) / poly.length;
      const h = [r(), r(), r(), ANNEAUX[i]];
      const k = pos.length / 3;
      poly.forEach((p) => {
        pos.push(p[0] - mx, p[1] - my, 0);
        centre.push(mx, my, 0);
        alea4.push(...h);
      });
      poly.forEach((_, q) => bord.push(q % 2));
      for (let q = 1; q + 1 < poly.length; q++) idx.push(k, k + q, k + q + 1);
    }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute(
    "normal",
    new BufferAttribute(
      new Float32Array(pos.length).fill(0).map((_, i) => (i % 3 === 2 ? 1 : 0)),
      3,
    ),
  );
  geo.setAttribute("uv", new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  geo.setAttribute("milieu", new BufferAttribute(new Float32Array(centre), 3));
  geo.setAttribute("sort", new BufferAttribute(new Float32Array(alea4), 4));
  geo.setIndex(idx);
  const u = { uEnvol: { value: 0 }, uVoile: { value: 1 }, uFissure: { value: 0 } };
  const vitre = new Mesh(
    geo,
    effet({
      uniforms: u,
      marge: 0.0001,
      tete: "uniform float uEnvol; uniform float uVoile; varying float vEclat;",
      fragment: /* glsl */ `
        vec3 n = normalize( vNormale );
        vec3 l = normalize( vec3( -0.5, 0.8, 0.7 ) );
        float reflet = pow( abs( dot( n, l ) ), 6.0 );
        float grain = bruit( vLocal.xy * 90.0 ) * 0.5 + bruit( vLocal.xy * 23.0 ) * 0.5;
        teinte = mix( vec3( 0.80, 0.86, 0.88 ), vec3( 1.0 ), reflet * 0.8 + grain * 0.25 );
        alpha = mix( 0.52 + grain * 0.12, 0.3 + reflet * 0.7, min( 1.0, uEnvol * 3.0 ) ) * uVoile;
        alpha *= 1.0 - smoothstep( 0.6, 1.0, uEnvol );`,
    }),
  );
  // Chaque éclat s'éloigne et tourne autour de son centre
  vitre.material.vertexShader = vitre.material.vertexShader
    .replace("void main() {", "attribute vec3 milieu; attribute vec4 sort;\n      void main() {")
    .replace(
      "vLocal = p;",
      `float eE = clamp( uEnvol * 1.35 - sort.w * 0.3, 0.0, 1.0 );
        vec3 axeE = normalize( sort.xyz - 0.5 + 0.001 );
        float aE = eE * ( 2.0 + 5.0 * sort.x );
        float cE = cos( aE ), sE = sin( aE );
        vec3 tourne = p * cE + cross( axeE, p ) * sE + axeE * dot( axeE, p ) * ( 1.0 - cE );
        vLocal = p + milieu;
        vec3 dE = normalize( vec3( milieu.xy * 1.4 + ( sort.xy - 0.5 ) * 0.5, 0.35 + sort.z ) );
        p = tourne + milieu + dE * eE * ( 0.6 + 1.7 * sort.y ) - vec3( 0.0, 0.5 * eE * eE, 0.0 );`,
    )
    .replace(
      "vNormale = normalize( normalMatrix * normal );",
      "vNormale = normalize( normalMatrix * ( normal * cE + cross( axeE, normal ) * sE + axeE * dot( axeE, normal ) * ( 1.0 - cE ) ) );",
    );
  const geoL = new BufferGeometry();
  geoL.setAttribute("position", new BufferAttribute(new Float32Array(pointsLigne), 3));
  geoL.setAttribute("normal", new BufferAttribute(new Float32Array(pointsLigne.length), 3));
  geoL.setAttribute("uv", new BufferAttribute(new Float32Array(infoLigne.flatMap((x) => [x, 0])), 2));
  geoL.setIndex(idxLigne);
  const fissures = new Mesh(
    geoL,
    effet({
      couleur: "#22303a",
      uniforms: u,
      marge: 0.0001,
      tete: "uniform float uFissure; uniform float uEnvol;",
      fragment:
        "alpha = step( vUv.x, uFissure * 1.25 ) * step( 0.001, uFissure ) * ( 1.0 - min( 1.0, uEnvol * 6.0 ) );",
    }),
  );
  fissures.position.z = 0.002;
  g.add(vitre, fissures);
  enEffet(g);
  // Battants : montants et traverses, articulés sur les bords extérieurs
  const battants = cadre
    ? [-1, 1].map((c) => {
        const b = new Group();
        const l = largeur / 2;
        const [e, p] = [0.042, 0.05];
        const barre = (w, h, x, y) => ({ geo: new BoxGeometry(w, h, p), p: [-c * x, y, 0], couleur: "#57616d" });
        const m = new Mesh(
          souder([
            barre(e, hauteur, e / 2, 0),
            barre(e, hauteur, l - e / 2, 0),
            barre(l, e, l / 2, hauteur / 2 - e / 2),
            barre(l, e, l / 2, -hauteur / 2 + e / 2),
            barre(l, e * 0.7, l / 2, 0),
          ]),
          encre({ sommets: true }),
        );
        b.add(m);
        b.position.set(c * l, 0, 0);
        b.userData.sens = c;
        g.add(b);
        return b;
      })
    : [];
  g.regler = ({ fissure = 0, envol = 0, voile = 1, ouverture = 0 }) => {
    u.uFissure.value = borne(fissure);
    u.uEnvol.value = borne(envol);
    u.uVoile.value = voile;
    for (const b of battants) b.rotation.y = b.userData.sens * ouverture * 1.9;
  };
  g.animer = (t) => {
    const c = t % 6;
    g.regler({ fissure: lisse(0.8, 1.6, c), envol: lisse(2.4, 5.2, c) });
  };
  return g;
}
