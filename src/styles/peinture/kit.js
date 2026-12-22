/**
 * Style « Peinture » : gouache en volume.
 * Vocabulaire : une sous-couche sombre, puis des centaines de coups de brosse posés un par un
 * dans le sens de la forme. Un coup = plusieurs poils de longueurs inégales, une seule valeur
 * de lumière. On peut donc aussi peindre l'image sous les yeux du lecteur, coup après coup.
 */
import * as THREE from 'three';
import { Etabli } from '../../moteur/etabli.js';
import { borne, boite, courbe, ellipsoide, mix, placer, poutre, reperes, teinter, tube, V } from '../../moteur/geo.js';
import { bruit } from '../../moteur/bruit.js';
import { peser } from '../../moteur/peau.js';

/** Valeur d'une touche qui garde sa couleur quelle que soit la lumière : ciel, lointain, pluie, vapeur. */
export const CIEL = 10;

/** Couleurs de la lumière et de l'ombre, communes à toute la peinture : la scène les choisit (voir AMBIANCES). */
export const palette = {
  uOmbre: { value: new THREE.Color('#4a3f78') },
  uLumiere: { value: new THREE.Color('#fff1cf') },
  uPenombre: { value: 0.34 },
  uDiffus: { value: 0 },
};

function materiau({ coup, decoupe = null, voute = false, sansFin = false }) {
  const m = new THREE.ShaderMaterial({
    lights: true,
    fog: !voute,
    depthTest: !voute,
    depthWrite: !voute,
    vertexColors: true,
    side: THREE.DoubleSide,
    defines: { ...(coup && { COUP: 1 }), ...(decoupe && { DECOUPE: 1 }), ...(sansFin && { SANS_FIN: 1 }) },
    uniforms: {
      ...THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]),
      ...palette,
      ...(decoupe && { uDecoupe: { value: decoupe } }),
    },
    vertexShader: /* glsl */ `
      #include <common>
      #include <color_pars_vertex>
      #include <skinning_pars_vertex>
      #include <shadowmap_pars_vertex>
      #include <fog_pars_vertex>
      varying vec3 vN;
      #ifdef COUP
        attribute vec2 aCoup; // hasard du coup, valeur ajoutée
        varying vec2 vCoup;
      #endif
      #ifdef DECOUPE
        varying vec2 vDecoupe;
      #endif
      #ifdef SANS_FIN
        // Ne garde de la tige que les hauteurs y où a + b * y est positif : le bon côté d'un bord de l'image.
        void borner(inout vec2 garde, float a, float b) {
          if (b < 0.0) garde.y = min(garde.y, a / max(-b, 1e-6));
          else garde.x = max(garde.x, -a / max(b, 1e-6));
        }
      #endif
      void main() {
        #ifdef DECOUPE
          vDecoupe = uv;
        #endif
        #include <color_vertex>
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #ifdef COUP
          vCoup = aCoup;
        #endif
        #ifdef SANS_FIN
          mat4 vue = projectionMatrix * modelViewMatrix;
          #ifdef USE_INSTANCING
            vue *= instanceMatrix;
          #endif
          vec4 o = vue[3];
          vec4 d = vue[1];
          vec2 garde = vec2(-1e4, 1e4);
          // Les quatre bords, un tiers plus loin que l'image, puis le plan le plus proche de l'œil.
          borner(garde, 1.3 * o.w + o.x, 1.3 * d.w + d.x);
          borner(garde, 1.3 * o.w - o.x, 1.3 * d.w - d.x);
          borner(garde, 1.3 * o.w + o.y, 1.3 * d.w + d.y);
          borner(garde, 1.3 * o.w - o.y, 1.3 * d.w - d.y);
          borner(garde, o.w + o.z, d.w + d.z);
          transformed.y = clamp(transformed.y, garde.x, max(garde.x, garde.y));
        #endif
        #include <skinning_vertex>
        #include <project_vertex>
        #ifdef SANS_FIN
          if (garde.y <= garde.x) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // hors de l'image
        #endif
        #include <worldpos_vertex>
        #include <shadowmap_vertex>
        #include <fog_vertex>
        vN = normalize(transformedNormal);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uOmbre;
      uniform vec3 uLumiere;
      uniform float uPenombre;
      uniform float uDiffus;
      varying vec3 vN;
      #ifdef COUP
        varying vec2 vCoup;
      #endif
      #ifdef DECOUPE
        uniform sampler2D uDecoupe;
        varying vec2 vDecoupe;
      #endif
      #include <common>
      #include <color_pars_fragment>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      #include <fog_pars_fragment>
      void main() {
        #ifdef DECOUPE
          if (texture2D(uDecoupe, vDecoupe).a < 0.45) discard;
        #endif
        vec3 base = vColor.rgb;
        #if NUM_DIR_LIGHTS > 0
          float jour = dot(normalize(vN), directionalLights[0].direction);
        #else
          float jour = 0.3; // scène pas encore éclairée
        #endif
        #ifdef COUP
          jour += (vCoup.x - 0.5) * 0.3 + vCoup.y;
        #endif
        float libre = mix(0.0, 1.0, smoothstep(0.2, 0.8, getShadowMask()));
        float t = smoothstep(-0.55, 0.98, jour);
        t = min(t, mix(uPenombre + 0.1 * t, 1.0, libre));
        // Lumière diffuse : elle vient de partout, le modelé s'adoucit.
        t = mix(t, 0.6 + 0.2 * (t - 0.5), uDiffus);
        #ifdef COUP
          // Ciel, pluie, vapeur : leur couleur ne dépend ni de la lampe ni des ombres.
          if (vCoup.y > 5.0) t = 0.55 + (vCoup.x - 0.5) * 0.3;
        #endif
        // L'ombre se peint en froid, la lumière en chaud : jamais de noir ni de gris.
        // Les tons foncés prennent moins de voile : un brun reste brun, un bleu nuit reste bleu.
        float corps = smoothstep(0.0, 0.3, dot(base, vec3(0.333)));
        vec3 sombre = mix(base * 0.58, uOmbre * (0.42 + 1.1 * dot(base, vec3(0.33))), 0.06 + 0.32 * corps);
        vec3 clair = mix(base * 1.3, uLumiere, 0.035 + 0.165 * corps);
        vec3 c = t < 0.55 ? mix(sombre, base, t / 0.55) : mix(base, clair, (t - 0.55) / 0.45);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  m.userData.partage = true;
  return m;
}

let mats;
/** coup : touches ; fond : sous-couche ; voute : touches d'un fond sans fin, toujours derrière tout le reste. */
export const materiaux = () => (mats ??= { coup: materiau({ coup: true }), fond: materiau({ coup: false }), voute: materiau({ coup: true, voute: true }) });
let longue;
/**
 * Touches d'une tige dressée le long de y et bien plus haute que l'image : le tracé s'arrête juste au-delà du bord.
 * Sans cela, ses bouts passeraient derrière la caméra, ce que certains téléphones dessinent mal (voir moteur/demesure.js).
 */
export const sansFin = () => (longue ??= materiau({ coup: true, sansFin: true }));
const decoupes = new Map();
/** Sous-couche dont une image découpe le bord (pointes d'une chevelure). */
export function fondDecoupe(texture) {
  if (!decoupes.has(texture)) decoupes.set(texture, materiau({ coup: false, decoupe: texture }));
  return decoupes.get(texture);
}

const _t = V();
const _c = V();

export class KitPeinture extends Etabli {
  constructor(cible, graine) {
    super(cible, graine);
    this.coups = [];
    this.nbCoups = 0;
  }

  /** Sous-couche : volume sombre et chaud qui bouche les vides entre les touches et porte l'ombre. */
  fond(geo, couleur, { force = 0.62, voile = 0.3 } = {}) {
    const c = new THREE.Color(couleur).lerp(new THREE.Color('#5a3247'), voile).multiplyScalar(force);
    return this.poser(teinter(geo, c), materiaux().fond, { recoit: false });
  }

  /**
   * Un coup de brosse. points : ligne d'appui ; normales : une par point, ou une seule.
   * largeur en mètres ; valeur : éclaircit (+) ou assombrit (-) la touche ; CIEL : hors de la lumière et des ombres.
   */
  coup(points, normales, largeur, couleur, { varie = 1, valeur = 0, poils = 5, charge = 1, leve = null, franc = 0 } = {}) {
    const A = this.alea;
    const pts = points.map((p) => this.versCible(p));
    const m3 = new THREE.Matrix3().getNormalMatrix(this.matrice);
    const lireN = (n) => (n.isVector3 ? n.clone() : V(...n)).applyMatrix3(m3).normalize();
    const nors = Array.isArray(normales) && (normales[0]?.isVector3 || Array.isArray(normales[0])) ? normales.map(lireN) : null;
    const seule = nors ? null : lireN(normales);
    const moyenne = nors ? nors.reduce((s, n) => s.add(n), V()).normalize() : seule;
    // Teinte de la touche : la couleur du tube varie d'un coup à l'autre.
    const hsl = (couleur.isColor ? couleur : new THREE.Color(couleur)).getHSL({});
    const accent = A.chance(0.07 * varie);
    const teinte = new THREE.Color().setHSL(
      (hsl.h + A.entre(-0.018, 0.018) * varie + (accent ? A.signe() * 0.02 : 0) + 1) % 1,
      borne(hsl.s * (1 + A.entre(-0.14, 0.14) * varie)),
      borne(hsl.l * (1 + A.entre(-0.11, 0.11) * varie)),
    );
    this.coups.push({
      pts,
      nors,
      seule,
      moyenne,
      largeur,
      teinte,
      valeur,
      poils,
      hasard: A(),
      leve: leve ?? A.entre(0.0012, 0.0055) * charge,
      graine: A() * 100,
      franc,
      attache: this.suivi,
    });
    this.nbCoups++;
    return this;
  }

  /**
   * Couvre une surface paramétrée de touches. fn(u, v, p) écrit un point ; les coups suivent u.
   * largeur : brosse en mètres ; longueur : longueur moyenne d'un coup ; deborde : dépassement aux bords ;
   * charge : épaisseur de peinture (1 = meuble, 0.3 = petit objet vu de près) ; pas : finesse des courbes, en mètres.
   */
  couvrir(
    fn,
    couleur,
    {
      largeur = 0.04,
      longueur = 0.3,
      serre = 0.68,
      deborde = 0.012,
      penche = 0.25,
      inverser = false,
      varie = 1,
      u0 = 0,
      u1 = 1,
      v0 = 0,
      v1 = 1,
      valeur = 0,
      poils = 5,
      charge = 1,
      pas = 0.05,
      couleurPar = null,
      boucle = false,
    } = {},
  ) {
    const A = this.alea;
    const lire = (u, v) => {
      const p = V();
      fn(u, v, p);
      return p;
    };
    const normale = (u, v) => {
      const e = 0.004;
      const du = lire(u + e, v).sub(lire(u - e, v));
      const dv = lire(u, v + e).sub(lire(u, v - e));
      const n = du.cross(dv).normalize();
      return inverser ? n.negate() : n;
    };
    // Longueurs réelles, pour garder une brosse de taille constante.
    let H = 0;
    for (let i = 0; i < 12; i++) H += lire(0.5 * (u0 + u1), mix(v0, v1, i / 12)).distanceTo(lire(0.5 * (u0 + u1), mix(v0, v1, (i + 1) / 12)));
    const rangs = Math.max(1, Math.round(H / (largeur * serre)));
    const ordre = A.melanger(Array.from({ length: rangs }, (_, i) => i));
    for (const r of ordre) {
      const v = mix(v0, v1, (r + 0.5) / rangs);
      let L = 0;
      for (let i = 0; i < 12; i++) L += lire(mix(u0, u1, i / 12), v).distanceTo(lire(mix(u0, u1, (i + 1) / 12), v));
      if (L < largeur * 0.2) continue;
      const n = Math.max(1, Math.round((L / longueur) * A.entre(0.85, 1.2)));
      const d = deborde / L;
      for (let i = 0; i < n; i++) {
        const a = boucle ? i / n + A.entre(-0.1, 0.1) / n : mix(-d, 1 + d, i / n) + (i ? A.entre(-0.18, 0.05) / n : A.entre(-0.5, 0.5) * d);
        const b = boucle ? (i + 1.15) / n + A.entre(-0.1, 0.1) / n : mix(-d, 1 + d, (i + 1) / n) + (i < n - 1 ? A.entre(0, 0.2) / n : A.entre(-0.5, 0.5) * d);
        const dv = (A.entre(-0.5, 0.5) * penche * (v1 - v0)) / rangs;
        const K = Math.max(2, Math.min(pas < 0.05 ? 16 : 7, Math.ceil((L * (b - a)) / pas)));
        const pts = [];
        const nors = [];
        for (let k = 0; k <= K; k++) {
          const u = mix(u0, u1, mix(a, b, k / K));
          const vv = v + dv * (k / K - 0.5) * 2;
          pts.push(prolonger(lire, u, vv, u0, u1, boucle));
          nors.push(normale(boucle ? u : borne(u, u0 + 0.005, u1 - 0.005), borne(vv, v0 + 0.005, v1 - 0.005)));
        }
        const c = couleurPar ? couleurPar(mix(a, b, 0.5), (v - v0) / (v1 - v0)) : couleur;
        this.coup(pts, nors, largeur * A.entre(0.85, 1.2), c, { varie, valeur, poils, charge });
      }
    }
    return this;
  }

  /** Boîte peinte face par face, touches dans la longueur. */
  bloc(w, h, d, pos, couleur, { rot = [0, 0, 0], largeur = 0.045, longueur = 0.34, deborde = 0.01, cachees = [], ...o } = {}) {
    this.fond(placer(boite(w * 0.985, h * 0.985, d * 0.985, Math.min(w, h, d) * 0.12, { coin: 1 }), pos, rot), couleur);
    this.en(pos, rot, () => {
      const D = [w / 2, h / 2, d / 2];
      for (const [axe, s] of [
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [2, 1],
        [2, -1],
      ]) {
        const nom = 'xyz'[axe] + (s > 0 ? '+' : '-');
        if (cachees.includes(nom)) continue;
        let a = (axe + 1) % 3;
        let b = (axe + 2) % 3;
        if (D[b] > D[a]) [a, b] = [b, a];
        const n = [0, 0, 0];
        n[axe] = s;
        const fn = (u, v, p) => {
          const q = [0, 0, 0];
          q[axe] = s * D[axe];
          q[a] = (u * 2 - 1) * D[a];
          q[b] = (v * 2 - 1) * D[b];
          p.set(...q);
        };
        const pair = (a + 1) % 3 === b ? s : -s;
        this.couvrir(fn, couleur, { largeur: Math.min(largeur, D[b] * 2 * 1.15), longueur, deborde, inverser: pair < 0, ...o });
      }
    });
    return this;
  }

  /** Pièce droite peinte en longues touches, de a vers b. */
  barre(a, b, l, e, couleur, { largeur = 0.03, longueur = 0.3, avant, ...o } = {}) {
    const g = poutre(a, b, l, e, { r: 0.004, coin: 1, avant });
    const { repere, longueur: L } = g.userData;
    this.fond(g, couleur);
    const [l0, l1] = Array.isArray(l) ? l : [l, l];
    const [e0, e1] = Array.isArray(e) ? e : [e, e];
    this.pile.push(this.matrice);
    this.matrice = this.matrice.clone().multiply(repere);
    for (const [face, s] of [
      ['x', 1],
      ['x', -1],
      ['z', 1],
      ['z', -1],
    ]) {
      const fn = (u, v, p) => {
        const w = mix(l0, l1, u) / 2;
        const d = mix(e0, e1, u) / 2;
        const y = (u - 0.5) * L;
        if (face === 'x') p.set(s * w, y, (v * 2 - 1) * d);
        else p.set((v * 2 - 1) * w, y, s * d);
      };
      const large = face === 'x' ? Math.max(e0, e1) : Math.max(l0, l1);
      this.couvrir(fn, couleur, { largeur: Math.min(largeur, large * 1.2), longueur, deborde: 0.006, inverser: face === 'x' ? s < 0 : s > 0, ...o });
    }
    this.matrice = this.pile.pop();
    return this;
  }

  /** Tige ronde ou courbe : touches qui filent le long de la ligne. */
  tige(points, rayon, couleur, { tours = 6, largeur, longueur = 0.25, seg = 18, ...o } = {}) {
    const lire = typeof rayon === 'function' ? rayon : () => rayon;
    const rm = Math.max(lire(0), lire(0.5), lire(1));
    this.fond(
      tube(points, (t) => lire(t) * 0.93, { segL: seg, segR: 8, boutK: 2 }),
      couleur,
    );
    const c = courbe(points);
    const n = 40;
    const { pts, N, B } = reperes(c, n);
    const fn = (u, v, p) => {
      const x = borne(u) * n;
      const i = Math.min(n - 1, Math.floor(x));
      const f = x - i;
      const a = v * Math.PI * 2;
      const r = lire(borne(u));
      _c.copy(N[i])
        .lerp(N[i + 1], f)
        .normalize();
      _t.copy(B[i])
        .lerp(B[i + 1], f)
        .normalize();
      p.copy(pts[i])
        .lerp(pts[i + 1], f)
        .addScaledVector(_c, Math.cos(a) * r)
        .addScaledVector(_t, Math.sin(a) * r);
      if (u < 0 || u > 1) p.addScaledVector(c.getTangentAt(borne(u)), (u < 0 ? u : u - 1) * c.getLength());
    };
    const w = largeur ?? (Math.PI * 2 * rm) / tours / 0.68;
    return this.couvrir(fn, couleur, { largeur: w, longueur, deborde: rm * 0.5, inverser: true, ...o });
  }

  /** Volume rond (boule, coussin, tête) : touches qui tournent autour de la forme. */
  rond(rx, ry, rz, pos, couleur, { rot = [0, 0, 0], e1 = 1, e2 = 1, largeur = 0.04, longueur = 0.16, ...o } = {}) {
    this.fond(placer(ellipsoide(rx * 0.95, ry * 0.95, rz * 0.95, { e1, e2, nu: 18, nv: 12 }), pos, rot), couleur);
    const puis = (x, e) => Math.sign(x) * Math.abs(x) ** e;
    this.en(pos, rot, () => {
      this.couvrir(
        (u, v, p) => {
          const a = u * Math.PI * 2;
          const b = (v - 0.5) * Math.PI * 0.94;
          const c = puis(Math.cos(b), e1);
          p.set(rx * c * puis(Math.cos(a), e2), ry * puis(Math.sin(b), e1), rz * c * puis(Math.sin(a), e2));
        },
        couleur,
        { largeur, longueur, boucle: true, inverser: true, ...o },
      );
    });
    return this;
  }

  fin(squelette = null) {
    if (this.coups.length) {
      this.lots.set('coups', { geos: [touches(this.coups)], materiau: materiaux().coup, ombre: false, recoit: true, ordre: 0 });
      this.coups = [];
    }
    super.fin(squelette);
    this.cible.userData.coups = (this.cible.userData.coups || 0) + this.nbCoups;
    this.nbCoups = 0;
    return this.cible;
  }
}

/** Au-delà des bords, le coup file tout droit au lieu de suivre la surface. */
function prolonger(lire, u, v, u0, u1, boucle) {
  if (boucle || (u >= u0 && u <= u1)) return lire(u, v);
  const b = u < u0 ? u0 : u1;
  const e = u < u0 ? 0.01 : -0.01;
  const p = lire(b, v);
  const d = p
    .clone()
    .sub(lire(b + e, v))
    .divideScalar(Math.abs(e));
  return p.addScaledVector(d, Math.abs(u - b));
}

/** Construit la géométrie des touches : chaque poil est une bande, plus ou moins longue et chargée. */
function touches(coups) {
  const pos = [];
  const nor = [];
  const col = [];
  const info = [];
  const index = [];
  const os = [];
  const cote = V();
  const tan = V();
  const q = V();
  const nn = V();
  const c = new THREE.Color();
  /** Une bande de peinture entre deux rangs de deux sommets. */
  const relier = (a, b) => {
    index.push(a, a + 1, b, a + 1, b + 1, b);
    return b;
  };
  /** Un rang de plus entre deux rangs déjà posés. */
  const intercaler = (a, b, f) => {
    const n = pos.length / 3;
    for (const k of [0, 1]) {
      for (const l of [pos, nor, col]) for (let i = 0; i < 3; i++) l.push(mix(l[(a + k) * 3 + i], l[(b + k) * 3 + i], f));
      info.push(info[a * 2], info[a * 2 + 1]);
      if (os.length) os.push(os[a]);
    }
    return n;
  };
  for (const t of coups) {
    const K = t.pts.length - 1;
    const F = t.poils;
    let L = 0;
    for (let i = 1; i <= K; i++) L += t.pts[i].distanceTo(t.pts[i - 1]);
    const lire = (x) => {
      const y = borne(x) * K;
      const i = Math.min(K - 1, Math.floor(y));
      const f = y - i;
      q.copy(t.pts[i]).lerp(t.pts[i + 1], f);
      tan
        .copy(t.pts[i + 1])
        .sub(t.pts[i])
        .normalize();
      if (t.nors)
        nn.copy(t.nors[i])
          .lerp(t.nors[i + 1], f)
          .normalize();
      else nn.copy(t.seule);
      cote.crossVectors(nn, tan).normalize();
    };
    const flou = Math.min(0.32, (t.largeur * 0.75) / Math.max(L, 1e-4)) * (1 - t.franc);
    for (let f = 0; f < F; f++) {
      // Position du poil en travers : -1 à 1. Les poils de bord s'usent plus tôt.
      const x0 = (f / F) * 2 - 1;
      const x1 = ((f + 1) / F) * 2 - 1;
      const centre = Math.abs((x0 + x1) / 2);
      const h = bruit(t.graine, f * 1.7);
      const debut = flou * (0.55 * centre * centre + 0.35 * (0.5 + h));
      const fin = 1 - flou * (0.75 * centre * centre + 0.75 * (0.5 - h));
      const ton = 1 + 0.2 * bruit(t.graine + 7, f * 2.3) - 0.05 * centre;
      const releve = t.leve * (1 + 0.6 * bruit(t.graine + 3, f * 1.9));
      const S = Math.max(1, Math.round(K * (fin - debut)));
      // Un trait très long et très fin (joint, arête) se pose en morceaux d'un mètre : voir moteur/demesure.js.
      const pas = (L * (fin - debut)) / S;
      const M = pas > 1.5 && pas > (60 * t.largeur) / F ? Math.ceil(pas) : 1;
      let avant = 0;
      for (let s = 0; s <= S; s++) {
        const x = mix(debut, fin, s / S);
        lire(x);
        // La brosse s'écrase au milieu du geste.
        const w = (t.largeur / 2) * (0.82 + 0.26 * Math.sin(x * Math.PI));
        const ici = pos.length / 3;
        for (const e of [x0 - 0.03, x1 + 0.03]) {
          const p = q
            .clone()
            .addScaledVector(cote, e * w)
            .addScaledVector(nn, releve);
          pos.push(p.x, p.y, p.z);
          nor.push(t.moyenne.x, t.moyenne.y, t.moyenne.z);
          c.copy(t.teinte).multiplyScalar(ton * (1 - 0.07 * x));
          col.push(c.r, c.g, c.b);
          info.push(t.hasard, t.valeur);
          if (t.attache) os.push(t.attache);
        }
        if (s > 0) {
          let a = avant;
          for (let m = 1; m < M; m++) a = relier(a, intercaler(avant, ici, m / M));
          relier(a, ici);
        }
        avant = ici;
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aCoup', new THREE.Float32BufferAttribute(info, 2));
  g.setIndex(index);
  if (os.length) {
    let i = 0;
    peser(g, (p) => os[i++](p));
  }
  return g;
}
