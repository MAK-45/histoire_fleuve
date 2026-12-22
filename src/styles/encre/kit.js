/**
 * Style « Encre » : ligne claire en volume.
 * Vocabulaire : pièces franches à deux tons, silhouettes cernées et vrais traits de plume
 * modelés un par un (arêtes, veines, plis), avec pleins, déliés et ruptures.
 */
import * as THREE from 'three';
import { Etabli } from '../../moteur/etabli.js';
import { ecran } from '../../moteur/studio.js';
import { V, courbe, normalesSoudees, poutre, teinter, boite, deformer, mix } from '../../moteur/geo.js';
import { bruit } from '../../moteur/bruit.js';
import { peser } from '../../moteur/peau.js';

export const ENCRE = new THREE.Color('#1b1a2e');

const commun = (uniforms) => ({
  ...THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog, uniforms]),
  uTaille: ecran.uTaille,
  uDpr: ecran.uDpr,
});

function materiauAplat({ eclat = 0, hachures = 1, seuil = 0.16, face = THREE.FrontSide } = {}) {
  const m = new THREE.ShaderMaterial({
    lights: true,
    fog: true,
    vertexColors: true,
    side: face,
    uniforms: commun({
      uOmbre: { value: new THREE.Color('#8b83bd') },
      uEncre: { value: ENCRE },
      uEclat: { value: eclat },
      uHachures: { value: hachures },
      uSeuil: { value: seuil },
    }),
    vertexShader: /* glsl */ `
      #include <common>
      #include <color_pars_vertex>
      #include <skinning_pars_vertex>
      #include <shadowmap_pars_vertex>
      #include <fog_pars_vertex>
      varying vec3 vN;
      void main() {
        #include <color_vertex>
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        #include <worldpos_vertex>
        #include <shadowmap_vertex>
        #include <fog_vertex>
        vN = normalize(transformedNormal);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uOmbre;
      uniform vec3 uEncre;
      uniform float uEclat;
      uniform float uHachures;
      uniform float uSeuil;
      uniform float uDpr;
      varying vec3 vN;
      #include <common>
      #include <color_pars_fragment>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      #include <fog_pars_fragment>
      void main() {
        vec3 base = vColor.rgb;
        vec3 N = normalize(vN);
        if (!gl_FrontFacing) N = -N;
        float jour = dot(N, directionalLights[0].direction);
        float libre = smoothstep(0.35, 0.65, getShadowMask());
        jour = min(jour, mix(uSeuil - 0.3, 1.0, libre));
        float af = max(fwidth(jour), 0.004);
        float clair = smoothstep(uSeuil - af, uSeuil + af, jour);
        vec3 c = mix(base * uOmbre, base, clair);
        // Second ton, plus lumineux, sur les pièces brillantes.
        float vif = smoothstep(0.9 - af, 0.9 + af, jour);
        c = mix(c, min(vec3(1.0), base * 1.25 + 0.1), vif * uEclat);
        // Hachures de plume, seulement dans l'ombre, plus serrées quand elle s'épaissit.
        vec2 q = gl_FragCoord.xy / uDpr;
        float onde = sin(q.y * 0.045) * 1.1 + sin(q.x * 0.031 + q.y * 0.017) * 0.9;
        float ligne = abs(fract((q.x + q.y + onde) / 6.0) - 0.5) * 2.0;
        float profond = clamp((uSeuil - 0.06 - jour) / 0.75, 0.0, 1.0);
        float ep = mix(0.10, 0.34, profond);
        float h = 1.0 - smoothstep(ep - 0.13, ep + 0.13, ligne);
        c = mix(c, c * 0.42 + uEncre * 0.18, h * (1.0 - clair) * step(0.001, profond) * uHachures);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  m.userData.partage = true;
  return m;
}

const materiauCerne = () => {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    fog: true,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uEncre: { value: ENCRE }, uTaille: ecran.uTaille, uDpr: ecran.uDpr, uEp: { value: 0.0085 } },
    vertexShader: /* glsl */ `
      uniform vec2 uTaille;
      uniform float uDpr;
      uniform float uEp;
      #include <common>
      #include <skinning_pars_vertex>
      #include <fog_pars_vertex>
      void main() {
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        vec3 nVue = normalMatrix * objectNormal;
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        vec2 d = normalize(nVue.xy + 1e-6);
        float px = uEp * projectionMatrix[1][1] * uTaille.y * 0.5 / gl_Position.w;
        px = clamp(px, 1.1 * uDpr, 4.2 * uDpr);
        gl_Position.xy += d * px * 2.0 / uTaille * gl_Position.w;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uEncre;
      #include <common>
      #include <fog_pars_fragment>
      void main() {
        gl_FragColor = vec4(uEncre, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  m.userData.partage = true;
  return m;
};

const materiauTrait = () => {
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexColors: true,
    fog: true,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTaille: ecran.uTaille, uDpr: ecran.uDpr, uDecal: { value: 0.0035 } },
    vertexShader: /* glsl */ `
      attribute vec3 aPrec;
      attribute vec3 aSuiv;
      attribute vec3 aTrait; // côté, largeur en mètres, plume (0 au bout, 1 au plein)
      uniform vec2 uTaille;
      uniform float uDpr;
      uniform float uDecal;
      #include <common>
      #include <color_pars_vertex>
      #include <skinning_pars_vertex>
      #include <fog_pars_vertex>
      vec4 vue(vec3 p) {
        vec4 v = modelViewMatrix * vec4(p, 1.0);
        v.xyz += normalize(-v.xyz) * uDecal;
        return projectionMatrix * v;
      }
      void main() {
        #include <color_vertex>
        #include <skinbase_vertex>
        #ifdef USE_SKINNING
          #define PLIER(p) (bindMatrixInverse * ((boneMatX * skinWeight.x + boneMatY * skinWeight.y + boneMatZ * skinWeight.z) * (bindMatrix * vec4(p, 1.0)))).xyz
        #else
          #define PLIER(p) p
        #endif
        vec4 C = vue(PLIER(position));
        vec4 P = vue(PLIER(aPrec));
        vec4 S = vue(PLIER(aSuiv));
        vec2 e = uTaille * 0.5;
        vec2 c = C.xy / C.w * e;
        vec2 d1 = c - P.xy / P.w * e;
        vec2 d2 = S.xy / S.w * e - c;
        float l1 = length(d1);
        float l2 = length(d2);
        vec2 d = (l1 > 1e-3 ? d1 / l1 : vec2(0.0)) + (l2 > 1e-3 ? d2 / l2 : vec2(0.0));
        d = normalize(d + 1e-6);
        float px = aTrait.y * projectionMatrix[1][1] * e.y / C.w;
        px = clamp(px, 0.8 * uDpr, 5.0 * uDpr) * aTrait.z;
        C.xy += vec2(-d.y, d.x) * aTrait.x * px * 0.5 / e * C.w;
        gl_Position = C;
        vec4 mvPosition = vec4(0.0, 0.0, -C.w, 1.0);
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <color_pars_fragment>
      #include <fog_pars_fragment>
      void main() {
        gl_FragColor = vec4(vColor.rgb, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  m.userData.partage = true;
  return m;
};

let mats;
export const materiaux = () =>
  (mats ??= {
    mat: materiauAplat(),
    brillant: materiauAplat({ eclat: 1 }),
    peau: materiauAplat({ hachures: 0.55, seuil: 0.02 }),
    feuille: materiauAplat({ face: THREE.DoubleSide }),
    cerne: materiauCerne(),
    trait: materiauTrait(),
  });

export class KitEncre extends Etabli {
  constructor(cible, graine) {
    super(cible, graine);
    this.traits = [];
    this.nbTraits = 0;
  }

  /** Volume à l'aplat, cerné. materiau : 'mat', 'brillant', 'peau' ou 'feuille' (surface ouverte). */
  aplat(geo, couleur, { cerne = true, materiau = 'mat', ombre = true } = {}) {
    const M = materiaux();
    if (cerne) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', geo.attributes.position.clone());
      if (geo.index) g.setIndex(geo.index.clone());
      this.poser(normalesSoudees(g), M.cerne, { ombre: false, recoit: false, piece: false });
    }
    this.poser(teinter(geo, couleur), M[materiau], { ombre });
    return geo;
  }

  /**
   * Trait de plume le long d'une ligne de points. ep : largeur en mètres.
   * plume : [début, fin], 0 = pointe fine, 1 = trait plein.
   */
  trait(points, ep = 0.005, { couleur = ENCRE, tremble = 0.0012, plume = [0.15, 0.15], doux = true, pas = 0.035, n } = {}) {
    const c = courbe(
      points.map((p) => this.versCible(p)),
      doux,
    );
    const L = c.getLength();
    if (L < 1e-5) return this;
    const N = n ?? Math.max(3, Math.min(48, Math.round(L / pas)));
    const s = this.alea() * 100;
    const pts = [];
    const pl = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = c.getPointAt(t);
      const e = tremble * Math.sin(Math.PI * Math.min(1, t * 6, (1 - t) * 6) * 0.5);
      p.x += bruit(s, t * L * 9) * e * 2;
      p.y += bruit(s + 9, t * L * 9) * e * 2;
      p.z += bruit(s + 18, t * L * 9) * e * 2;
      pts.push(p);
      const bout = Math.min(mix(plume[0], 1, Math.min(1, t * 4)), mix(plume[1], 1, Math.min(1, (1 - t) * 4)));
      pl.push(bout * (0.82 + 0.3 * (0.5 + bruit(s + 40, t * L * 7))));
    }
    this.traits.push({ pts, pl, ep, couleur: couleur.isColor ? couleur : new THREE.Color(couleur), attache: this.suivi });
    this.nbTraits++;
    return this;
  }

  /** Pièce de bois droite de a vers b, arêtes repassées à la plume, veines tracées sur les grandes faces. */
  barre(a, b, l, e, couleur, { veines = 2, ep = 0.0042, avant, r = 0.003, gauchi = 0.0018 } = {}) {
    const g = poutre(a, b, l, e, { r, coin: 1, avant });
    const { repere, longueur: L } = g.userData;
    this.aplat(g, couleur);
    const [l0, l1] = Array.isArray(l) ? l : [l, l];
    const [e0, e1] = Array.isArray(e) ? e : [e, e];
    this.pile.push(this.matrice);
    this.matrice = this.matrice.clone().multiply(repere);
    const A = this.alea;
    const coin = (sx, t, sz) => V((sx * mix(l0, l1, t)) / 2, (t - 0.5) * L, (sz * mix(e0, e1, t)) / 2);
    for (const [sx, sz] of [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      // Le trait se rompt parfois, comme une plume qui se lève.
      if (L > 0.25 && A.chance(0.35)) {
        const c = A.entre(0.25, 0.75);
        this.trait([coin(sx, 0, sz), coin(sx, c - 0.03, sz)], ep, { tremble: gauchi, plume: [0.8, 0.1] });
        this.trait([coin(sx, c + 0.03, sz), coin(sx, 1, sz)], ep, { tremble: gauchi, plume: [0.1, 0.8] });
      } else this.trait([coin(sx, 0, sz), coin(sx, 1, sz)], ep, { tremble: gauchi, plume: [0.7, 0.7] });
    }
    for (const t of [0, 1]) {
      this.trait([coin(-1, t, 1), coin(1, t, 1)], ep, { plume: [0.7, 0.7] });
      this.trait([coin(-1, t, -1), coin(1, t, -1)], ep, { plume: [0.7, 0.7] });
      this.trait([coin(-1, t, -1), coin(-1, t, 1)], ep, { plume: [0.7, 0.7] });
      this.trait([coin(1, t, -1), coin(1, t, 1)], ep, { plume: [0.7, 0.7] });
    }
    for (const [face, large] of [
      ['z', l0 + l1 >= e0 + e1],
      ['x', e0 + e1 > (l0 + l1) * 0.6],
    ]) {
      if (!large) continue;
      for (const s of [-1, 1]) for (let i = 0; i < veines; i++) this.#veine(face, s, l0, l1, e0, e1, L, (i + 1) / (veines + 1));
    }
    this.matrice = this.pile.pop();
    return this;
  }

  #veine(face, s, l0, l1, e0, e1, L, pos) {
    const A = this.alea;
    const t0 = A.entre(0.03, 0.4);
    const t1 = Math.min(0.97, t0 + A.entre(0.25, 0.6));
    const w = (t) => (face === 'z' ? mix(l0, l1, t) : mix(e0, e1, t));
    const d = (t) => ((face === 'z' ? mix(e0, e1, t) : mix(l0, l1, t)) / 2) * s;
    const x = pos - 0.5 + A.entre(-0.06, 0.06);
    const pts = [];
    const f = A.entre(5, 9);
    const ph = A() * 6;
    for (let i = 0; i <= 5; i++) {
      const t = mix(t0, t1, i / 5);
      const o = (x + Math.sin(t * f + ph) * 0.05) * w(t);
      const y = (t - 0.5) * L;
      pts.push(face === 'z' ? V(o, y, d(t)) : V(d(t), y, o));
    }
    this.trait(pts, 0.0026, { tremble: 0.0006, plume: [0, 0] });
  }

  /** Planche posée à plat ou debout, centrée sur pos. */
  planche(w, h, d, pos, couleur, { rot = [0, 0, 0], veines = 2, r = 0.003, tordu = 0.003, ...o } = {}) {
    const dims = [w, h, d];
    const axe = dims.indexOf(Math.max(...dims));
    const demi = dims[axe] / 2;
    const a = [0, 0, 0];
    const b = [0, 0, 0];
    a[axe] = -demi;
    b[axe] = demi;
    const autres = [0, 1, 2].filter((k) => k !== axe);
    const mince = dims[autres[0]] < dims[autres[1]] ? autres[0] : autres[1];
    const large = mince === autres[0] ? autres[1] : autres[0];
    const avant = [0, 0, 0];
    avant[mince] = 1;
    const j = () => this.alea.entre(-tordu, tordu);
    a[large] += j();
    b[large] += j();
    return this.en(pos, rot, () => this.barre(a, b, [dims[large] + j(), dims[large] + j()], dims[mince], couleur, { veines, r, avant, ...o }));
  }

  /** Volume mou (coussin, sac, oreiller) avec quelques plis tracés. */
  mou(geo, couleur, { bosse = 0.006, freq = 9, plis = [], ep = 0.004 } = {}) {
    const s = this.alea() * 50;
    deformer(geo, (p, n) => p.addScaledVector(n, bruit(p.x * freq + s, p.y * freq, p.z * freq) * bosse));
    this.aplat(geo, couleur);
    for (const pli of plis) this.trait(pli, ep, { plume: [0.9, 0], tremble: 0.002 });
    return geo;
  }

  bloc(w, h, d, r, couleur, o = {}) {
    return this.aplat(boite(w, h, d, r, { coin: 3 }), couleur, o);
  }

  fin(squelette = null) {
    if (this.traits.length) {
      this.lots.set('traits', {
        geos: [rubans(this.traits)],
        materiau: materiaux().trait,
        ombre: false,
        recoit: false,
        ordre: 1,
      });
      this.traits = [];
    }
    super.fin(squelette);
    this.cible.userData.traits = (this.cible.userData.traits || 0) + this.nbTraits;
    this.nbTraits = 0;
    return this.cible;
  }
}

/** Transforme les lignes en rubans tournés vers la caméra par le shader. */
function rubans(traits) {
  const total = traits.reduce((s, t) => s + t.pts.length, 0);
  const pos = new Float32Array(total * 6);
  const prec = new Float32Array(total * 6);
  const suiv = new Float32Array(total * 6);
  const info = new Float32Array(total * 6);
  const col = new Float32Array(total * 6);
  const index = [];
  let k = 0;
  for (const { pts, pl, ep, couleur } of traits) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      for (const c of [-1, 1]) {
        pts[i].toArray(pos, k * 3);
        a.toArray(prec, k * 3);
        b.toArray(suiv, k * 3);
        info.set([c, ep, pl[i]], k * 3);
        couleur.toArray(col, k * 3);
        k++;
      }
      if (i > 0) index.push(k - 4, k - 3, k - 2, k - 3, k - 1, k - 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aPrec', new THREE.BufferAttribute(prec, 3));
  g.setAttribute('aSuiv', new THREE.BufferAttribute(suiv, 3));
  g.setAttribute('aTrait', new THREE.BufferAttribute(info, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(index);
  if (traits[0].attache) {
    // Chaque trait suit les os de la pièce sur laquelle il a été tracé.
    const dernier = [];
    let total2 = 0;
    for (const t of traits) dernier.push((total2 += t.pts.length * 2));
    let i = 0;
    let q = 0;
    peser(g, (p) => {
      while (i >= dernier[q]) q++;
      i++;
      return traits[q].attache(p);
    });
  }
  return g;
}
