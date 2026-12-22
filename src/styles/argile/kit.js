/**
 * Style « Argile » : pâte à modeler, animée image par image.
 * Vocabulaire : boudins roulés, boules aplaties, pavés pressés à la main, sillons gravés à
 * l'ébauchoir. Tout est trop épais, jamais tout à fait droit, et garde la trace des doigts.
 */
import * as THREE from 'three';
import { Etabli } from '../../moteur/etabli.js';
import { boite, borne, cloche, courbe, coussin, deformer, ellipsoide, mix, placer, teinter, tube, V } from '../../moteur/geo.js';
import { bruit, fbm } from '../../moteur/bruit.js';
import { creerAlea } from '../../moteur/alea.js';

/** Relief de la pâte : bosses molles, rayures d'outil et empreintes digitales. Tuile de 0,36 m. */
function reliefPate() {
  const n = 768;
  const toile = document.createElement('canvas');
  toile.width = toile.height = n;
  const ctx = toile.getContext('2d');
  const image = ctx.createImageData(n, n);
  const A = creerAlea('empreintes');
  const doigts = Array.from({ length: 13 }, () => ({
    x: A(),
    y: A(),
    r: A.entre(0.07, 0.11),
    a: A.entre(0, 6.28),
    f: A.entre(150, 190),
    s: A() * 50,
    k: A.entre(0.5, 1),
  }));
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = i / n;
      const y = j / n;
      // Bruit périodique : on lit le bruit sur un tore pour que la tuile se raccorde.
      const cx = Math.cos(x * 6.2832) * 1.6;
      const sx = Math.sin(x * 6.2832) * 1.6;
      const cy = Math.cos(y * 6.2832) * 1.6;
      const sy = Math.sin(y * 6.2832) * 1.6;
      let h = 0.55 + 0.3 * fbm(cx + sy * 0.7, sx + cy * 0.7, sy - cx * 0.4, 2);
      h += 0.018 * bruit(cx * 7 + cy, sx * 7, sy * 7 - cy);
      for (const d of doigts) {
        let dx = x - d.x;
        let dy = y - d.y;
        dx -= Math.round(dx);
        dy -= Math.round(dy);
        const u = dx * Math.cos(d.a) + dy * Math.sin(d.a);
        const v = (-dx * Math.sin(d.a) + dy * Math.cos(d.a)) * 0.72;
        const r = Math.hypot(u, v);
        const w = borne(1 - r / d.r) ** 0.5;
        if (w <= 0) continue;
        const boucle = Math.hypot(u, v + 0.018 + 0.25 * Math.max(0, u) ** 1.2);
        h += (0.09 * Math.sin(boucle * d.f * 3.2 + bruit(u * 30 + d.s, v * 30) * 1.6) - 0.05) * w * d.k;
      }
      const k = (j * n + i) * 4;
      image.data[k] = image.data[k + 1] = image.data[k + 2] = borne(h) * 255;
      image.data[k + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const t = new THREE.CanvasTexture(toile);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 0.36, 1 / 0.36);
  t.anisotropy = 8;
  return t;
}

let relief;
const cache = new Map();
/** Pâte mate, légèrement translucide. Une seule matière par finition, la couleur est portée par les sommets. */
export function pate({ brillant = false } = {}) {
  relief ??= reliefPate();
  const cle = brillant ? 'brillant' : 'mat';
  if (!cache.has(cle)) {
    const m = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      vertexColors: true,
      roughness: brillant ? 0.22 : 0.52,
      bumpMap: relief,
      bumpScale: brillant ? 0.4 : 3,
      specularIntensity: 0.55,
      clearcoat: brillant ? 0.8 : 0.16,
      clearcoatRoughness: 0.42,
      sheen: brillant ? 0 : 0.25,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color('#ffd9c4'),
    });
    // Lumière qui diffuse un peu dans la masse : l'ombre propre garde de la couleur.
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse += diffuseColor.rgb * mix(vec3(1.0), diffuseColor.rgb, 0.7) * 0.13;`,
      );
    };
    m.userData.partage = true;
    cache.set(cle, m);
  }
  return cache.get(cle);
}

/** La matière « vit » : l'empreinte change à chaque reprise en main, 6 fois par seconde. */
export function fremir(t) {
  if (!relief) return;
  const pas = Math.floor(t * 6) % 4;
  relief.offset.set([0, 0.37, 0.71, 0.18][pas], [0, 0.53, 0.22, 0.81][pas]);
}

export class KitArgile extends Etabli {
  /**
   * Presse une géométrie : bosses molles, quelques coups de pouce, couleur mal mélangée.
   * bosse en mètres ; pouces : nombre d'enfoncements.
   */
  presser(geo, couleur, { bosse = 0.006, freq = 8, pouces = 2, profond = 0.006, rayonPouce = 0.032, brillant = false, melange = 0.05, sillons = null } = {}) {
    const A = this.alea;
    const s = A() * 80;
    geo.computeBoundingBox();
    const b = geo.boundingBox;
    const taille = b.getSize(V());
    const creux = [];
    const pos = geo.attributes.position;
    for (let i = 0; i < pouces; i++) {
      const k = Math.floor(A() * pos.count);
      creux.push({ p: V().fromBufferAttribute(pos, k), r: rayonPouce * A.entre(0.8, 1.3), d: profond * A.entre(0.6, 1.2) });
    }
    deformer(geo, (p, n) => {
      let e = fbm(p.x * freq + s, p.y * freq, p.z * freq - s, 2) * bosse * 2;
      for (const c of creux) {
        const d = c.p.distanceTo(p);
        // Un bourrelet se forme autour de l'enfoncement.
        e -= c.d * cloche(d, c.r) - c.d * 0.35 * cloche(d - c.r * 1.45, c.r * 0.45);
      }
      if (sillons) e -= sillons(p, n);
      p.addScaledVector(n, e);
    });
    const base = new THREE.Color(couleur);
    const hsl = base.getHSL({});
    teinter(geo, (p, n, c) => {
      const m = fbm(p.x * 5 + s, p.y * 9, p.z * 5, 3);
      c.setHSL(hsl.h + m * 0.01, borne(hsl.s * (1 + m * 0.12)), borne(hsl.l * (1 + m * melange * 2.6)));
    });
    this.poser(geo, pate({ brillant }));
    return taille;
  }

  /** Pavé pressé, coins très ronds. */
  pave(w, h, d, pos, couleur, { r = Math.min(w, h, d) * 0.38, rot = [0, 0, 0], plat = 3, coin = 5, galbe = 0.04, ...o } = {}) {
    const g = boite(w, h, d, r, { coin, plat });
    // Les faces se bombent, comme un pain de pâte qu'on tapote.
    deformer(g, (p) => {
      const a = 1 - ((2 * p.x) / w) ** 2;
      const b = 1 - ((2 * p.y) / h) ** 2;
      const c = 1 - ((2 * p.z) / d) ** 2;
      p.x *= 1 + galbe * b * c;
      p.y *= 1 + galbe * a * c;
      p.z *= 1 + galbe * a * b;
    });
    placer(g, pos, rot);
    return this.presser(g, couleur, o);
  }

  /** Boudin roulé entre les paumes : épaisseur irrégulière, bouts ronds. */
  boudin(points, r, couleur, { segL = 26, segR = 14, irreg = 0.07, haut, ...o } = {}) {
    const s = this.alea() * 60;
    const lire = typeof r === 'function' ? r : () => r;
    const g = tube(
      points,
      (t) => {
        const k = 1 + irreg * 2 * bruit(s, t * 7);
        const x = lire(t);
        return Array.isArray(x) ? [x[0] * k, x[1] * k] : x * k;
      },
      { segL, segR, boutK: 5, haut },
    );
    return this.presser(g, couleur, { pouces: 1, bosse: 0.0035, ...o });
  }

  boule(rx, ry, rz, pos, couleur, { rot = [0, 0, 0], e1 = 1, e2 = 1, nu = 26, nv = 18, ...o } = {}) {
    return this.presser(placer(ellipsoide(rx, ry, rz, { e1, e2, nu, nv }), pos, rot), couleur, { pouces: 1, bosse: 0.004, ...o });
  }

  coussin(w, h, d, pos, couleur, { rot = [0, 0, 0], ...o } = {}) {
    const g = coussin(w, h, d, { nu: 34, nv: 34, gonfle: 0.32, pince: 0.14 });
    placer(g, pos, rot);
    return this.presser(g, couleur, { bosse: 0.006, pouces: 4, ...o });
  }

  /** Petite boule écrasée à la jonction de deux pièces, comme on soude l'argile au doigt. */
  soudure(pos, r, couleur, ech = [1, 0.7, 1]) {
    return this.boule(r * ech[0], r * ech[1], r * ech[2], pos, couleur, { bosse: 0.003, pouces: 2, profond: r * 0.18, rayonPouce: r * 0.55, nu: 18, nv: 12 });
  }

  /** Sillons de bois gravés à la pointe sur une face. axe : direction du fil ('x', 'y' ou 'z'). */
  static veines(axe, travers, pas = 0.03, profond = 0.0045, face = 'y') {
    return (p, n) => {
      if (Math.abs(n[face]) < 0.6) return 0;
      const long = p[axe];
      const t = p[travers] + Math.sin(long * 7 + p[travers] * 20) * 0.006;
      const c = Math.abs(((((t / pas) % 1) + 1) % 1) - 0.5) * 2;
      const interrompu = borne(1.5 + 2.4 * bruit(long * 5, Math.floor(t / pas) * 3.7, 2));
      return profond * Math.max(0, 1 - (1 - c) * 5.5) * interrompu;
    };
  }
}
export { courbe, mix };
