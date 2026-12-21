/**
 * Personnages de film d'animation : peau sculptée d'un seul tenant, vrais globes oculaires sous
 * des paupières, lèvres en volume, mèches filées, vêtements tramés avec plis, ourlets et boutons.
 */
import * as THREE from 'three';
import { borne, boite, deformer, ellipsoide, grille, lisse, mix, normalesSoudees, placer, teinter, tube, V } from '../../moteur/geo.js';
import { bruit, fbm } from '../../moteur/bruit.js';
import { creerAlea } from '../../moteur/alea.js';
import { M } from '../../styles/cinema/kit.js';
import { chaussure, relief } from '../gabarit.js';
import { dessinMain, gaine, paroi, pastille } from '../vetements.js';

const cache = new Map();
const une = (cle, fn) => {
  if (!cache.has(cle)) {
    const m = fn();
    m.userData.partage = true;
    cache.set(cle, m);
  }
  return cache.get(cle);
};
const ton = (c, l, s = 0) => {
  const x = new THREE.Color(c);
  const h = x.getHSL({});
  return x.setHSL(h.h, borne(h.s + s), borne(h.l + l));
};
/** Teint de peau, éclairci pour compenser la lumière chaude du plateau. */
const teint = (c) => new THREE.Color(c).lerp(new THREE.Color('#fff6f0'), 0.2);
const hex = (c) => `#${new THREE.Color(c).getHexString()}`;
const COTES = [['G', 1], ['D', -1]];

/** Peau : la lumière diffuse sous la surface, l'ombre reste chaude. La couleur est portée par les sommets. */
const peau = () =>
  une('peau', () => {
    const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.52, clearcoat: 0.12, clearcoatRoughness: 0.5, sheen: 0.25, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffd3c4'), side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.16, 0.105, 0.095);`);
    };
    return m;
  });

/** Texture de mèche : filaments clairs et sombres dans la longueur. */
function filaments() {
  return une('filaments', () => {
    const n = 256;
    const t = document.createElement('canvas');
    t.width = n;
    t.height = n;
    const c = t.getContext('2d');
    c.fillStyle = '#9a9a9a';
    c.fillRect(0, 0, n, n);
    const A = creerAlea('filaments');
    for (let i = 0; i < 520; i++) {
      const x = A() * n;
      c.strokeStyle = A.chance(0.5) ? `rgba(255,255,255,${A.entre(0.1, 0.5)})` : `rgba(0,0,0,${A.entre(0.1, 0.45)})`;
      c.lineWidth = A.entre(0.6, 2);
      c.beginPath();
      c.moveTo(x, 0);
      c.bezierCurveTo(x + A.entre(-5, 5), n * 0.3, x + A.entre(-5, 5), n * 0.7, x, n);
      c.stroke();
    }
    const x = new THREE.CanvasTexture(t);
    x.wrapS = x.wrapT = THREE.RepeatWrapping;
    x.repeat.set(34, 3);
    x.anisotropy = 8;
    x.userData = {};
    return x;
  });
}
const cheveu = (couleur) =>
  une(`cheveu${couleur}`, () => {
    // L'éclairage chaud du plateau sature les blonds : on les désature d'avance.
    const c = ton(couleur, 0.01, -0.12);
    return new THREE.MeshPhysicalMaterial({ color: c, bumpMap: filaments(), bumpScale: 0.9, roughness: 0.5, specularIntensity: 0.5, sheen: 0.5, sheenRoughness: 0.4, sheenColor: c.clone().lerp(new THREE.Color('#fff'), 0.45), side: THREE.DoubleSide });
  });

/** Œil peint : blanc rosé, iris rayonné, pupille et cerne sombre. */
function matiereOeil(couleur) {
  return une(`oeil${couleur}`, () => {
    const n = 512;
    const t = document.createElement('canvas');
    t.width = t.height = n;
    const c = t.getContext('2d');
    const fond = c.createRadialGradient(n / 2, n / 2, n * 0.1, n / 2, n / 2, n * 0.5);
    fond.addColorStop(0, '#fffdf8');
    fond.addColorStop(0.7, '#f6eee6');
    fond.addColorStop(1, '#dcbcb0');
    c.fillStyle = fond;
    c.fillRect(0, 0, n, n);
    const R = n * 0.222;
    const base = new THREE.Color(couleur);
    const A = creerAlea(`iris${couleur}`);
    const g = c.createRadialGradient(n / 2, n / 2, R * 0.2, n / 2, n / 2, R);
    g.addColorStop(0, hex(ton(couleur, 0.16)));
    g.addColorStop(0.62, hex(base));
    g.addColorStop(1, hex(ton(couleur, -0.2)));
    c.fillStyle = g;
    c.beginPath();
    c.arc(n / 2, n / 2, R, 0, 7);
    c.fill();
    for (let i = 0; i < 90; i++) {
      const a = A() * 6.283;
      c.strokeStyle = A.chance(0.5) ? 'rgba(255,240,210,.25)' : 'rgba(0,0,0,.22)';
      c.lineWidth = A.entre(1, 2.4);
      c.beginPath();
      c.moveTo(n / 2 + Math.cos(a) * R * 0.45, n / 2 + Math.sin(a) * R * 0.45);
      c.lineTo(n / 2 + Math.cos(a) * R * A.entre(0.7, 0.95), n / 2 + Math.sin(a) * R * A.entre(0.7, 0.95));
      c.stroke();
    }
    c.strokeStyle = 'rgba(20,12,16,.75)';
    c.lineWidth = n * 0.016;
    c.beginPath();
    c.arc(n / 2, n / 2, R, 0, 7);
    c.stroke();
    c.fillStyle = '#0d0a10';
    c.beginPath();
    c.arc(n / 2, n / 2, R * 0.46, 0, 7);
    c.fill();
    const x = new THREE.CanvasTexture(t);
    x.colorSpace = THREE.SRGBColorSpace;
    x.anisotropy = 8;
    return new THREE.MeshPhysicalMaterial({ map: x, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03 });
  });
}
const sombre = (c = '#2a1518') => une(`mat${c}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.6, side: THREE.DoubleSide }));
const humide = (c) => une(`hum${c}`, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide }));

const ETOFFE = {
  tshirt: (c) => M.tissu(c, { fil: 0.0016, relief: 0.6, face: THREE.DoubleSide }),
  mariniere: (c) => M.tissu(c, { fil: 0.0018, relief: 0.8, face: THREE.DoubleSide }),
  chemise: (c) => M.tissu(c, { fil: 0.0015, relief: 0.7, rugosite: 0.8, face: THREE.DoubleSide }),
  pull: (c) => M.maille(c, { pas: 0.011, relief: 3 }),
  roule: (c) => M.maille(c, { pas: 0.007, relief: 2.4 }),
  jean: (c) => M.tissu(c, { fil: 0.0018, relief: 1, face: THREE.DoubleSide }),
  drap: (c) => M.tissu(c, { fil: 0.0022, relief: 0.9, face: THREE.DoubleSide }),
  cire: (c) => M.laque(c, { rugosite: 0.4, vernis: 0.55 }),
};

/** Plis : relief large et doux, plus serré près des articulations. */
const froisser = (geo, force, freq, s) => deformer(geo, (p, n) => p.addScaledVector(n, (fbm(p.x * freq + s, p.y * freq * 1.6, p.z * freq, 3) * 1.6) * force));

function corps(k, c) {
  const { m, v, att, adn, h } = c;
  const { u, haut, bas, jupe, veste } = v;
  const C = m.C;
  const A = k.alea;
  const P = peau();
  const chair = (geo) => teinter(geo, teint(v.peau));
  const etoffe = ETOFFE[haut.type](haut.couleur);
  const ourlet = (pts, r, mat) => k.poser(tube(pts, r, { segL: Math.max(18, pts.length * 2), segR: 8 }), mat, { piece: false });
  const cercle = (fn, n = 25) => Array.from({ length: n }, (_, i) => fn((i / (n - 1)) * Math.PI * 2));

  k.suivre(att.rigide('cou'), () => k.poser(chair(tube([[0, m.yCou - C * 0.05, -C * 0.01], [0, m.yCou, -C * 0.008], [0, C + h * 0.17, m.teteZ - h * 0.06]], (t) => m.r.cou * (1.04 - 0.08 * Math.sin(t * Math.PI)), { segL: 14, segR: 22 })), P));

  for (const [q] of COTES) {
    k.suivre(att.jambe(q), () => {
      const mb = v.jambes[q];
      if (v.nues.jambes) k.poser(chair(gaine(mb, { t0: 0.02, t1: 0.99, nu: 20, nv: 30, enfle: (t) => 0.006 * u * Math.exp(-(((t - 0.7) / 0.1) ** 2)) })), P);
      if (!bas) return;
      const s = A() * 40;
      const e = (t, a) => bas.ample(t) + 0.0045 * u * Math.sin(t * 95 + Math.sin(a * 2) * 1.4 + s) * (Math.exp(-(((t - 0.5) / 0.075) ** 2)) + (bas.rentre ? 0 : 0.8 * Math.exp(-(((t - bas.jambe) / 0.07) ** 2)))) + fbm(t * 9 + s, Math.sin(a) * 1.3, Math.cos(a) * 1.3, 2) * 0.007 * u;
      const mat = ETOFFE.jean(bas.couleur);
      k.poser(gaine(mb, { t0: 0, t1: bas.jambe, enfle: e, nu: 26, nv: 60, dome: true }), mat);
      if (!bas.rentre) ourlet(cercle((a) => mb.point(a, bas.jambe - 0.002, V(), e(bas.jambe, a) - 0.001 * u)), 0.0042 * u, mat);
    });
  }
  if (bas) k.suivre(att.torse, () => k.poser(froisser(paroi(m.torse, { y0: bas.y0, y1: bas.y1, enfle: bas.enfle * 0.8, nu: 40, nv: 14 }), 0.002 * u, 14, A() * 30), ETOFFE.jean(bas.couleur)));
  if (jupe) {
    k.suivre(jupe.attache, () => {
      const s = A() * 20;
      const n = 13;
      const plis = (a, y) => {
        const t = lisse(jupe.y1, jupe.y0, y);
        return (0.02 * u * Math.sin(a * n + Math.sin(a * 3 + s) * 0.7) + 0.006 * u * Math.sin(a * 5 + s)) * t;
      };
      const mat = jupe.robe ? etoffe : ETOFFE.drap(jupe.couleur);
      k.poser(paroi(jupe.vol, { y0: jupe.y0, y1: jupe.y1, enfle: plis, nu: 130, nv: 26 }), mat);
      ourlet(cercle((a) => jupe.vol.point(a, jupe.y0, V(), plis(a, jupe.y0)), 80), 0.0035 * u, mat);
      const ceinture = jupe.robe ? M.cuir(hex(v.accent)) : mat;
      k.poser(tube(cercle((a) => m.torse.point(a, m.yTaille + C * 0.004, V(), 0.017 * u), 33), () => [0.005 * u, 0.013 * u], { segL: 60, segR: 10, haut: V(0, 0, 1) }), ceinture);
    });
  }

  const s0 = A() * 60;
  const eh = (a, y) => haut.enfle + haut.evase(y) + fbm(Math.sin(a) * 2 + s0, y * 9, Math.cos(a) * 2, 3) * 0.008 * u + 0.0035 * u * Math.sin(y * 120 / u + Math.sin(a) * 3) * Math.exp(-(((y - m.yTaille) / (C * 0.045)) ** 2));
  k.suivre(att.torse, () => {
    const S = (a, y, e = 0) => m.torse.point(a, y, V(), eh(a, y) + e);
    k.poser(paroi(m.torse, { y0: haut.y0, y1: haut.y1, enfle: eh, nu: 64, nv: 48 }), etoffe);
    if (haut.type === 'mariniere') {
      for (let i = 0; i < 9; i++) k.poser(paroi(m.torse, { y0: mix(haut.y0, m.yEpaule + C * 0.01, (i + 0.35) / 9), y1: mix(haut.y0, m.yEpaule + C * 0.01, (i + 0.72) / 9), enfle: (a, y) => eh(a, y) + 0.0012 * u, nu: 64, nv: 4 }), ETOFFE.mariniere(haut.second), { piece: false });
    }
    if (haut.type === 'pull' || haut.type === 'roule') {
      const cote = (a, y) => eh(a, y) + 0.003 * u + 0.0022 * u * Math.sign(Math.sin(a * 34));
      k.poser(paroi(m.torse, { y0: haut.y0 - C * 0.002, y1: haut.y0 + C * 0.03, enfle: cote, nu: 136, nv: 4 }), etoffe);
    } else ourlet(cercle((a) => S(a, haut.y0, -0.001 * u), 33), 0.0035 * u, etoffe);
    if (haut.type === 'chemise') {
      k.poser(grille(6, 40, (x, t, p) => S((x - 0.5) * 0.24, mix(haut.y0 + C * 0.002, haut.y1 - C * 0.012, t), 0.0035 * u * (1 - (2 * x - 1) ** 4)).toArray().forEach((q, i) => p.setComponent(i, q))), etoffe);
      for (let i = 0; i < 6; i++) k.poser(placer(ellipsoide(0.0062 * u, 0.0062 * u, 0.0026 * u, { nu: 14, nv: 8 }), S(0, mix(haut.y0, haut.y1, 0.08 + i * 0.165), 0.0055 * u).toArray()), M.ceramique('#efe7d6'));
      k.poser(grille(10, 10, (x, t, p) => S(mix(0.36, 0.78, x), m.yPoitrine + C * (0.022 - 0.062 * t), 0.004 * u * Math.min(1, 6 * x, 6 * (1 - x), 6 * t, 6 * (1 - t))).toArray().forEach((q, i) => p.setComponent(i, q)), { inverser: true }), etoffe);
    }
    const yc = haut.y1;
    if (haut.col === 'rond') k.poser(tube(cercle((a) => m.torse.point(a, yc - C * 0.004 - C * 0.012 * Math.cos(a), V(), haut.enfle * 0.8), 21), () => [0.0065 * u, 0.0095 * u], { segL: 48, segR: 10, haut: V(0, 0, 1) }), haut.type === 'mariniere' ? ETOFFE.mariniere(haut.second) : etoffe);
    if (haut.col === 'roule') k.poser(grille(70, 14, (x, t, p) => {
      const a = x * Math.PI * 2;
      const e = m.r.cou * 1.18 + (0.013 + 0.007 * Math.sin(t * Math.PI) + 0.0012 * Math.sign(Math.sin(a * 30))) * u + 0.003 * u * Math.sin(t * 13 + a);
      p.set(Math.sin(a) * e, yc - C * 0.022 + t * C * 0.056, -C * 0.006 + Math.cos(a) * e);
    }), etoffe);
    if (haut.col === 'chemise') {
      for (const s of [-1, 1]) {
        k.poser(normalesSoudees(grille(18, 8, (x, t, p) => {
          const a = s * mix(0.13, Math.PI, x);
          const pli = Math.sin(Math.min(1, t * 2.4) * Math.PI * 0.5);
          const ec = m.r.cou * 1.2 + (0.008 + t * 0.02) * u;
          const y = t < 0.32 ? yc - C * 0.006 + (t / 0.32) * C * 0.032 : yc + C * 0.026 - ((t - 0.32) / 0.68) * C * (0.03 + 0.032 * (1 - x) ** 3);
          p.set(Math.sin(a) * ec, y, -C * 0.006 + Math.cos(a) * ec + 0.004 * u * pli);
        }, { inverser: s < 0 })), etoffe);
      }
    }
    if (bas?.type === 'salopette') {
      const y1 = m.yPoitrine + C * 0.028;
      const mat = ETOFFE.jean(bas.couleur);
      k.poser(paroi(m.torse, { y0: m.yTaille - C * 0.03, y1, a0: -0.62, a1: 0.62, enfle: (a, y) => eh(a, y) + 0.006 * u, nu: 24, nv: 22 }), mat);
      k.poser(paroi(m.torse, { y0: y1 - C * 0.085, y1: y1 - C * 0.03, a0: -0.3, a1: 0.3, enfle: (a, y) => eh(a, y) + 0.0095 * u, nu: 12, nv: 10 }), mat);
      for (const s of [-1, 1]) {
        const pts = [S(s * 0.52, y1 - C * 0.008, 0.009 * u), S(s * 0.66, m.yEpaule - C * 0.02, 0.009 * u), S(s * 1.3, mix(m.yEpaule, m.yCou, 0.5), 0.008 * u), S(s * 2.4, m.yEpaule - C * 0.03, 0.009 * u), S(s * 2.75, m.yTaille, 0.009 * u)];
        k.poser(tube(pts, () => [0.003 * u, 0.015 * u], { segL: 40, segR: 8, haut: V(0, 0, 1) }), mat);
        k.poser(placer(ellipsoide(0.012 * u, 0.012 * u, 0.005 * u, { nu: 16, nv: 8 }), S(s * 0.52, y1 - C * 0.01, 0.014 * u).toArray()), M.laiton());
      }
    }
  });

  for (const [q] of COTES) {
    k.suivre(att.bras(q), () => {
      const mb = v.bras[q];
      if (v.nues.bras) k.poser(chair(gaine(mb, { t0: 0.05, t1: 1, nu: 18, nv: 26 })), P);
      const manche = (t1, e0, mat, maille) => {
        const s = A() * 50;
        const e = (t, a) => e0 * (1 + 0.35 * lisse(0.4, 0, t)) + (t1 < 0.5 ? 0.006 * u : 0) + 0.0038 * u * Math.sin(t * 80 + Math.sin(a + s) * 1.6) * (Math.exp(-(((t - 0.54) / 0.09) ** 2)) + 0.5 * Math.exp(-(((t - 0.93) / 0.07) ** 2)) * (t1 > 0.5 ? 1 : 0)) + fbm(t * 8 + s, Math.sin(a) * 1.2, Math.cos(a) * 1.2, 2) * 0.006 * u;
        k.poser(gaine(mb, { t0: 0, t1, enfle: e, nu: 24, nv: 50, dome: true }), mat);
        if (maille) k.poser(gaine(mb, { t0: t1 - 0.07, t1: t1 + 0.004, enfle: (t, a) => e(t, a) + 0.0022 * u + 0.0018 * u * Math.sign(Math.sin(a * 16)), nu: 64, nv: 4 }), mat);
        else ourlet(cercle((a) => mb.point(a, t1 - 0.002, V(), e(t1, a) - 0.001 * u), 21), 0.0038 * u, mat);
        return (a, t) => mb.point(a, t, V(), e(t, a) + 0.003 * u);
      };
      const tricot = haut.type === 'pull' || haut.type === 'roule';
      if (!(veste && veste.manche > haut.manche)) manche(haut.manche, haut.enfle, etoffe, tricot);
      if (haut.type === 'mariniere' && !veste?.manche) for (let i = 0; i < 9; i++) k.poser(gaine(mb, { t0: mix(0.08, 0.9, (i + 0.35) / 9), t1: mix(0.08, 0.9, (i + 0.72) / 9), enfle: (t) => haut.enfle * (1 + 0.35 * lisse(0.4, 0, t)) + 0.0062 * u, nu: 24, nv: 3 }), ETOFFE.mariniere(haut.second), { piece: false });
      if (veste?.manche) {
        const Q = manche(veste.manche, veste.enfle, veste.type === 'cire' ? ETOFFE.cire(veste.couleur) : ETOFFE.drap(veste.couleur), false);
        for (const t of [0.885, 0.925]) k.poser(placer(ellipsoide(0.0068 * u, 0.0068 * u, 0.0035 * u, { nu: 12, nv: 8 }), Q(-0.7, t).toArray()), M.cuir('#4a2f22'));
      }
    });
  }

  if (veste) {
    k.suivre(veste.attache, () => {
      const mat = veste.type === 'cire' ? ETOFFE.cire(veste.couleur) : ETOFFE.drap(veste.couleur);
      const s = A() * 40;
      const o = veste.ouverture;
      const ouvre = (y) => o * (1 + 0.9 * lisse(m.yTaille, m.yCou, y) * (veste.type === 'cire' ? 0 : 1) + 0.35 * lisse(m.yHanche, veste.y0, y));
      const plis = (a, y) => 0.009 * u * Math.sin(a * 6 + s) * lisse(m.yTaille, veste.y0, y) * (veste.y0 < m.yHanche - C * 0.06 ? 1 : 0.2) + fbm(Math.sin(a) * 2 + s, y * 7, Math.cos(a) * 2, 3) * 0.008 * u;
      const S = (a, y, e = 0) => veste.vol.point(a, y, V(), plis(a, y) + e);
      const ep = 0.0055 * u;
      const pan = (e, inv) => grille(80, 46, (x, t, p) => {
        const y = mix(veste.y0, veste.y1, t);
        const w = ouvre(y);
        const a = mix(w, Math.PI * 2 - w, x);
        veste.vol.point(a, y, p, plis(a, y) + e);
      }, { inverser: inv });
      k.poser(pan(0, false), mat);
      k.poser(pan(-ep, true), mat, { piece: false });
      // Tranche du tissu tout autour de l'ouverture et de l'ourlet.
      const bordure = [];
      for (let i = 0; i <= 24; i++) bordure.push(S(ouvre(mix(veste.y1, veste.y0, i / 24)), mix(veste.y1, veste.y0, i / 24), -ep / 2));
      for (let i = 1; i <= 40; i++) bordure.push(S(mix(ouvre(veste.y0), Math.PI * 2 - ouvre(veste.y0), i / 40), veste.y0, -ep / 2));
      for (let i = 1; i <= 24; i++) bordure.push(S(-ouvre(mix(veste.y0, veste.y1, i / 24)), mix(veste.y0, veste.y1, i / 24), -ep / 2));
      k.poser(tube(bordure, ep * 0.78, { segL: 200, segR: 8 }), mat, { piece: false });
      for (const c2 of [-1, 1]) {
        if (veste.type === 'veste' || veste.type === 'manteau') {
          const yb = m.yPoitrine - C * 0.02;
          k.poser(grille(10, 20, (x, t, p) => {
            const y = mix(yb, m.yCou - C * 0.008, t);
            const large = 0.62 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62);
            S(c2 * (ouvre(y) + (x - 0.04) * large), y, (0.004 + 0.007 * Math.sin(Math.min(1, x * 1.1) * Math.PI * 0.9)) * u).toArray().forEach((q, i) => p.setComponent(i, q));
          }, { inverser: c2 < 0 }), mat);
        }
        const yp = veste.type === 'gilet' ? m.yTaille - C * 0.01 : m.yHanche + C * 0.012;
        k.poser(grille(12, 4, (x, t, p) => S(c2 * mix(0.7, 1.16, x), yp + C * (0.012 * x + 0.016 * (t - 0.5)), 0.005 * u * Math.sin(Math.min(1, 5 * x, 5 * (1 - x)) * Math.PI * 0.5) * (0.6 + 0.4 * Math.sin(t * Math.PI))).toArray().forEach((q, i) => p.setComponent(i, q)), { inverser: c2 < 0 }), mat);
      }
      const nb = veste.type === 'cire' ? 5 : 3;
      for (let i = 0; i < nb; i++) {
        const y = veste.type === 'cire' ? mix(veste.y0 + C * 0.05, veste.y1 - C * 0.03, i / (nb - 1)) : mix(m.yHanche + C * 0.02, m.yPoitrine - C * 0.05, i / (nb - 1));
        k.poser(placer(ellipsoide(0.0105 * u, 0.0105 * u, 0.0045 * u, { nu: 18, nv: 10 }), S(ouvre(y) + 0.09, y, 0.004 * u).toArray()), veste.type === 'cire' ? M.laiton() : M.cuir('#4a2f22'));
      }
      if (veste.capuche) {
        k.poser(grille(44, 16, (x, t, p) => {
          const a = mix(0.7, Math.PI * 2 - 0.7, x);
          const e = m.r.cou * 1.5 + (0.03 + 0.05 * Math.sin(t * Math.PI) + 0.004 * Math.sin(a * 7)) * u * (1 - 0.35 * Math.cos(a));
          p.set(Math.sin(a) * e * 1.25, m.yCou - C * 0.03 + t * C * 0.075 - 0.02 * u * (1 - Math.cos(a)), -C * 0.03 + Math.cos(a) * e);
        }), mat);
      } else if (veste.type !== 'gilet') {
        k.poser(grille(40, 10, (x, t, p) => {
          const a = mix(0.92, Math.PI * 2 - 0.92, x);
          const e = m.r.cou * 1.3 + (0.01 + 0.034 * t - 0.012 * Math.sin(t * Math.PI)) * u;
          p.set(Math.sin(a) * e * 1.05, m.yCou + C * (0.004 + 0.028 * Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5) - 0.045 * t * t), -C * 0.01 + Math.cos(a) * e);
        }, { inverser: true }), mat);
      }
    });
  }
  if (v.echarpe) {
    const mat = M.maille(hex(v.echarpe.couleur), { pas: 0.012, relief: 3 });
    k.suivre(att.rigide('poitrine'), () => {
      const e = m.r.cou * 1.45 + 0.013 * u;
      for (const [y, d, r] of [[0, 0, 0.024], [0.026, 0.4, 0.021]]) k.poser(froisser(tube(cercle((a) => V(Math.sin(a + d) * e, m.yCou + C * (0.004 + y) - C * 0.012 * Math.cos(a + d), -C * 0.006 + Math.cos(a + d) * e), 17), r * u, { segL: 60, segR: 14 }), 0.004 * u, 40, d * 9), mat);
      const d = (veste ? veste.enfle : haut.enfle) + 0.012 * u;
      for (const [a, l] of [[0.34, 0.2], [0.12, 0.27]]) {
        const pts = [0, 0.33, 0.66, 1].map((t) => m.torse.point(a + t * 0.12, m.yCou - C * 0.01 - t * C * l, V(), d + 0.007 * u));
        k.poser(froisser(tube(pts, () => [0.007 * u, 0.034 * u], { segL: 26, segR: 14, bouts: 'plats' }), 0.003 * u, 40, l * 90), mat);
        for (let i = 0; i < 9; i++) {
          const x = (i / 8 - 0.5) * 0.062 * u;
          k.poser(tube([[pts[3].x + x, pts[3].y + 0.002, pts[3].z], [pts[3].x + x * 1.05, pts[3].y - 0.017 * u, pts[3].z + 0.003 * u], [pts[3].x + x * 1.1 + A.entre(-0.003, 0.003) * u, pts[3].y - 0.034 * u, pts[3].z - 0.002 * u]], 0.0028 * u, { segL: 5, segR: 5, boutK: 1 }), mat, { piece: false });
        }
      }
    });
  }

  const type = v.chaussures.type;
  const S = chaussure(m, type);
  for (const [q] of COTES) {
    const pied = m.jambe[q][2];
    k.suivre(att.rigide(`pied${q}`), () => k.en([pied.x, 0, pied.z], [0, 0, 0], () => {
      const cuir = type === 'baskets' ? M.tissu(hex(v.chaussures.couleur), { fil: 0.002, relief: 1.2 }) : type === 'bottes' ? M.laque(hex(v.chaussures.couleur), { rugosite: 0.35, vernis: 0.6 }) : M.cuir(hex(v.chaussures.couleur));
      const semelle = type === 'baskets' ? M.ceramique('#efe9dc') : M.cuir('#2c1f1b');
      k.poser(grille(44, 12, (x, t, p) => {
        const e = t < 0.16 ? t / 0.16 : t > 0.84 ? 1 - ((t - 0.84) / 0.16) * 0.25 : 1;
        const y = t < 0.16 ? 0 : t > 0.84 ? S.semelle : mix(0, S.semelle, (t - 0.16) / 0.68);
        S.vol.point(-Math.PI + x * Math.PI * 2, y, p, 0.0035 * u * Math.sin(borne((t - 0.16) / 0.68) * Math.PI));
        p.set(p.x * e, y, mix(S.L * 0.22, p.z, e));
      }), semelle);
      k.poser(froisser(paroi(S.vol, { y0: S.semelle * 0.9, y1: S.haut, nu: 44, nv: 30, enfle: (a, y) => 0.0025 * u * Math.sin(y * 190 / u) * Math.exp(-(((y - S.cou * 1.05) / (S.cou * 0.2)) ** 2)) * (type === 'baskets' ? 0.3 : 1) }), 0.0012 * u, 22, 3), cuir);
      k.poser(tube(cercle((a) => S.vol.point(a, S.haut, V(), -0.001 * u), 21), 0.0055 * u, { segL: 40, segR: 8 }), cuir);
      const Q = (a, y, e = 0.003) => S.vol.point(a, y, V(), e * u);
      if (type !== 'bottes') {
        const lacet = type === 'baskets' ? M.tissu('#fbf4e4', { fil: 0.001, relief: 0.6 }) : M.cuir('#5a3a28');
        for (let i = 0; i < 5; i++) {
          const y = mix(S.semelle + (S.cou - S.semelle) * 0.45, S.cou * 0.97, i / 4);
          k.poser(tube([Q(-0.45, y), Q(0, y + 0.005 * u, 0.006), Q(0.45, y)], 0.0032 * u, { segL: 12, segR: 7 }), lacet, { piece: false });
        }
        for (const s of [-1, 1]) k.poser(tube([Q(0, S.cou * 0.98, 0.007), Q(s * 0.5, S.cou * 1.06, 0.012), Q(s * 0.75, S.cou * 0.95, 0.014), Q(0.03 * s, S.cou * 0.96, 0.007)], 0.0028 * u, { segL: 18, segR: 6 }), lacet, { piece: false });
      }
      if (type === 'baskets') k.poser(tube(Array.from({ length: 13 }, (_, i) => Q(mix(-1.05, 1.05, i / 12), S.semelle * 1.06 + S.semelle * 0.9 * Math.sin((i / 12) * Math.PI), 0.001)), 0.0035 * u, { segL: 30, segR: 7 }), semelle, { piece: false });
    }));
  }
}

function tete(k, c) {
  const { m, T, h, adn, v } = c;
  const f = m.face;
  const P = peau();
  const base = teint(v.peau);
  const rouge = base.clone().lerp(new THREE.Color('#c93f30'), 0.34);
  const A = k.alea;
  const roux = Array.from({ length: Math.round(46 * adn.signes.rousseur) }, () => [A.signe() * A.entre(0.02, 0.24), f.nezBas + A.entre(-0.02, 0.12), A.entre(0.0035, 0.0065)]);
  const tacher = (p, n, col) => {
    const x = p.x / h;
    const y = p.y / h;
    const X = Math.abs(x);
    const g = (dx, dy, a, b) => Math.exp(-((dx / a) ** 2) - (dy / b) ** 2);
    const r = p.z > 0 ? (0.25 + 0.55 * adn.peau.rougeur) * g(X - f.oeilX * 1.2, y - f.nezBas - 0.012, 0.085, 0.06) + 0.45 * g(x, y - f.nezBas - 0.02, 0.05, 0.035) + 0.12 * g(x, y - 0.05, 0.08, 0.04) : 0;
    col.copy(base).lerp(rouge, borne(r * 0.75));
    // Paupières et creux un peu plus sombres : la peau y est plus fine.
    if (p.z > 0) col.multiplyScalar(1 - 0.09 * g(X - f.oeilX, y - f.oeilY, f.oeilR * 1.3, f.oeilR * 1.25));
    for (const [a, b, q] of roux) if (Math.abs(x - a) < q * 2 && Math.abs(y - b) < q * 2) col.multiplyScalar(1 - 0.42 * Math.exp(-(((x - a) ** 2 + (y - b) ** 2) / (q * q))));
    if (adn.signes.grain && Math.hypot(x - adn.signes.grain * 0.18, y - f.boucheY - 0.07) < 0.011) col.multiplyScalar(0.35);
  };
  const vieux = adn.signes.rides;
  const g = grille(150, 130, (a01, t, p) => {
    // Maillage resserré sur le visage, là où se trouvent les traits.
    const w = a01 * 2 - 1;
    const a = Math.PI * (0.42 * w + 0.58 * w ** 3);
    const y = (0.5 - 0.5 * Math.cos(Math.PI * (t * 0.92 + 0.08 * t * t))) * h;
    T.point(a, y, p);
    if (Math.cos(a) <= 0) return;
    const e = relief(m, adn, p.x / h, y / h) * lisse(0, 0.35, Math.cos(a));
    p.z += e * h;
    p.x *= 1 + e * 0.25;
    // L'orbite s'ouvre derrière les paupières pour loger le globe.
    const R = f.oeilR * RE;
    const d = Math.hypot(Math.abs(p.x / h) - f.oeilX, y / h - f.oeilY) / R;
    p.z -= 0.1 * h * lisse(0.86, 0.68, d);
    if (vieux > 0.25) {
      const X = Math.abs(p.x / h);
      const Y = y / h;
      const sillon = (d, l) => Math.exp(-((d / l) ** 2));
      let r = 0;
      const xs = mix(0.085, 0.135, borne((f.nezBas - Y) / 0.13));
      if (Y < f.nezBas + 0.01 && Y > f.boucheY - 0.03) r += 0.011 * sillon(X - xs, 0.011);
      if (Y > 0.64 && Y < 0.75) r += 0.0045 * sillon(((Y * 34) % 1) - 0.5, 0.22) * sillon(X, 0.2);
      if (Math.abs(Y - f.oeilY) < 0.07 && X > f.oeilX + 0.08) r += 0.005 * sillon((((Y - f.oeilY) / (X - f.oeilX)) * 5) % 1, 0.3);
      p.z -= r * h * vieux;
    }
  });
  k.poser(teinter(g, tacher), P);

  for (const s of [-1, 1]) {
    const p = T.point(s * 1.66, f.oreilleY * h, V(), 0.008 * h);
    const o = f.oreilleH * h;
    const rot = [0.12, s * (0.3 + 0.35 * (adn.oreilles.decolle * 0.5 + 0.5)), s * -0.12];
    const oreille = grille(30, 22, (x, t, q) => {
      const a = x * Math.PI * 2;
      const b = (t - 0.5) * Math.PI;
      const r = Math.cos(b);
      const y = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      const large = 0.62 * (y > 0 ? 1 : 1 + 0.42 * y);
      let ex = Math.sin(b) * 0.3;
      const d = Math.hypot(y * 0.9 - 0.02, z);
      // Pavillon : bord roulé, conque creusée, tragus.
      if (Math.sin(b) > 0) ex += 0.09 * Math.exp(-(((d - 0.76) / 0.15) ** 2)) - 0.26 * Math.exp(-((d / 0.42) ** 2));
      q.set(s * ex * o, y * o, (z * large - 0.08) * o);
    }, { ferme: true });
    placer(oreille, p.toArray(), rot);
    k.poser(teinter(oreille, (q, n, col) => col.copy(base).lerp(rouge, 0.22)), P);
  }
  cheveux(k, c);
  barbe(k, c);
  lunettes(k, c);
  coiffe(k, c);
}

/** Mèche filée : plusieurs brins épais, torsadés l'un contre l'autre. */
function meche(k, q, mat, h, { brins = 3, large = 1 } = {}) {
  const centre = V(0, 0.5 * h, 0);
  const haut = q.pts[0].clone().sub(centre).normalize();
  const profil = (t) => Math.min(1, 0.5 + t * 2.4) * (1 - lisse(0.6, 1, t) * 0.94);
  const cote = V();
  for (let b = 0; b < brins; b++) {
    const d = brins === 1 ? 0 : (b / (brins - 1) - 0.5) * 2;
    const pts = q.pts.map((p, i) => {
      const suiv = q.pts[Math.min(q.pts.length - 1, i + 1)];
      const prec = q.pts[Math.max(0, i - 1)];
      const n = p.clone().sub(centre).normalize();
      cote.crossVectors(n, suiv.clone().sub(prec)).normalize();
      const t = i / (q.pts.length - 1);
      return p.clone().addScaledVector(cote, d * q.l * 0.3 * large * (1 - 0.45 * t)).addScaledVector(n, (k.alea.entre(-0.1, 0.22) + 0.12 * (1 - Math.abs(d))) * q.e);
    });
    if (k.alea.chance(0.5)) pts[pts.length - 1].add(V(k.alea.entre(-0.02, 0.02) * h, k.alea.entre(-0.02, 0.02) * h, k.alea.entre(-0.01, 0.02) * h));
    k.poser(tube(pts, (t) => [q.e * 0.42 * profil(t), q.l * 0.27 * large * profil(t)], { segL: 18, segR: 9, haut, boutK: 2 }), mat, { piece: b === 0 });
  }
}

function cheveux(k, c) {
  const { coiffure: { calotte, meches, boules }, T, h, adn } = c;
  if (!calotte) return;
  const couleur = adn.cheveux.couleur;
  const mat = cheveu(couleur);
  const { coupe } = adn.cheveux;
  const couvre = c.v.coiffe && c.v.coiffe.type !== 'chapeau';
  const g = grille(coupe === 'afro' ? 130 : 70, coupe === 'afro' ? 60 : 24, (x, t, p) => {
    const a = -Math.PI + x * Math.PI * 2;
    const y0 = calotte.bord(a);
    const y = mix(y0, h, 1 - Math.cos((t * Math.PI) / 2));
    T.point(a, Math.min(y, h), p, calotte.epaisseur * lisse(0, coupe === 'afro' ? 0.2 : 0.12, t));
    if (coupe === 'afro') p.y += calotte.epaisseur * 0.5 * t;
  });
  if (coupe === 'afro') deformer(g, (p, n) => p.addScaledVector(n, (Math.abs(bruit(p.x * 62 / h * 0.28, p.y * 62 / h * 0.28, p.z * 62 / h * 0.28)) * 0.045 + bruit(p.x * 9 / h, p.y * 9 / h, p.z * 9 / h) * 0.02) * h * lisse(0.3, 0.55, p.y / h)));
  if (!couvre || coupe === 'rase') k.poser(g, coupe === 'rase' ? cheveu(hex(new THREE.Color(c.v.peau).lerp(new THREE.Color(couleur), 0.7))) : coupe === 'afro' ? cheveu(couleur) : cheveu(hex(ton(couleur, -0.04))));
  for (const q of meches) {
    if (couvre && (q.zone === 'frange' || (q.zone === 'front' && q.rang === 0) || q.pts[q.pts.length - 1].y > 0.5 * h)) continue;
    if (q.zone === 'tresse') {
      const cr = new THREE.CatmullRomCurve3(q.pts);
      for (let b = 0; b < 3; b++) {
        const pts = Array.from({ length: 40 }, (_, i) => {
          const t = i / 39;
          const a = t * 26 + (b * Math.PI * 2) / 3;
          const r = q.l * 0.26 * (1 - 0.3 * t);
          return cr.getPoint(t).add(V(Math.cos(a) * r, 0, Math.sin(2 * a) * r * 0.55));
        });
        k.poser(tube(pts, (t) => q.l * 0.24 * (1 - 0.35 * t), { segL: 90, segR: 9 }), mat, { piece: b === 0 });
      }
    } else meche(k, q, mat, h, { large: q.zone === 'tiree' ? 1.25 : 1.1 });
  }
  for (const b of boules) {
    if (b.genre === 'lien') k.poser(placer(ellipsoide(b.r, b.r * 0.62, b.r, { nu: 20, nv: 14 }), b.c.toArray()), M.tissu(hex(c.v.accent), { fil: 0.0015 }));
    else if (b.genre === 'boucle') {
      if (couvre && b.c.y > 0.55 * h) continue;
      // Anglaise : ressort serré qui s'enroule vers l'extérieur.
      const n = b.c.clone().sub(V(0, 0.55 * h, -0.02 * h)).normalize();
      const x = V().crossVectors(V(0, 1, 0), n).normalize();
      if (x.lengthSq() < 0.1) x.set(1, 0, 0);
      const y = V().crossVectors(n, x);
      const pts = Array.from({ length: 14 }, (_, i) => {
        const t = i / 13;
        const a = b.sens * t * 8.2 + b.a * 3;
        const r = b.r * (0.8 - 0.5 * t);
        return b.c.clone().addScaledVector(x, Math.cos(a) * r).addScaledVector(y, Math.sin(a) * r).addScaledVector(n, (t - 0.8) * b.r * 0.95);
      });
      k.poser(tube(pts, (t) => b.r * 0.5 * (0.75 + 0.35 * Math.sin(t * 2.6)) * (1 - 0.45 * t ** 3), { segL: 30, segR: 8, boutK: 3 }), mat);
    } else if (!couvre || b.c.y < 0.72 * h) {
      const pts = [];
      for (let i = 0; i < 60; i++) {
        const t = i / 59;
        const a = t * 17;
        const r = b.r * (0.78 * (1 - t) + 0.1);
        pts.push(V(b.c.x + Math.cos(a) * r, b.c.y + Math.sin(a) * r, b.c.z - t * b.r * 0.62));
      }
      k.poser(placer(ellipsoide(b.r * 0.85, b.r * 0.85, b.r * 0.62, { nu: 20, nv: 14 }), b.c.toArray()), mat, { piece: false });
      k.poser(tube(pts, (t) => b.r * 0.3 * (1 - 0.35 * t), { segL: 130, segR: 10 }), mat);
    }
  }
}

function barbe(k, c) {
  const { type, couleur } = c.adn.pilosite;
  if (type === 'aucune') return;
  const { T, h, m, adn } = c;
  const by = m.face.boucheY;
  const R = (x, y, e = 0) => T.sur(x * h, y * h, 0).add(V(0, 0, (relief(m, adn, x, y) + e) * h));
  const mat = cheveu(couleur);
  const moustache = () => {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const pts = [R(s * (0.008 + 0.05 * t), by + 0.066 - 0.012 * t, 0.012), R(s * (0.04 + 0.075 * t), by + 0.052 - 0.018 * t, 0.026), R(s * (0.075 + 0.085 * t), by + 0.022 - 0.03 * t - (type === 'longue' ? 0.03 : 0), 0.014)];
        k.poser(tube(pts, (x) => 0.0105 * h * (1 - 0.8 * x), { segL: 8, segR: 6, boutK: 1 }), mat, { piece: i === 0 });
      }
    }
  };
  if (type === 'moustache') return moustache();
  const a1 = type === 'bouc' ? 0.42 : 1.42;
  const long = { naissante: 0.006, bouc: 0.05, barbe: 0.045, longue: 0.06 }[type];
  const pend = { naissante: 0, bouc: 0.09, barbe: 0.05, longue: 0.34 }[type];
  const hautDe = (a) => {
    const x = Math.abs(a);
    return x < 0.42 ? by - 0.035 : mix(by - 0.035, x < 1 ? by + 0.09 : 0.42, x < 1 ? lisse(0.42, 0.62, x) : lisse(1, 1.42, x));
  };
  if (type === 'naissante') {
    const teinte = new THREE.Color(c.v.peau).lerp(new THREE.Color(couleur), 0.42);
    const g = grille(60, 26, (x, t, p) => {
      const a = mix(-a1, a1, x);
      T.point(a, mix(hautDe(a) * h, 0.004 * h, t), p);
      p.z += (relief(m, adn, p.x / h, p.y / h) + 0.004) * h * lisse(0, 0.35, Math.cos(a));
    }, { inverser: true });
    k.poser(teinter(g, teinte), peau(), { ombre: false });
    return;
  }
  // Barbe : rangées de mèches courtes couchées vers le bas.
  const rangs = type === 'bouc' ? 4 : 5;
  for (let r = 0; r < rangs; r++) {
    const nb = Math.round((type === 'bouc' ? 9 : 25) * (1 - r * 0.05));
    for (let i = 0; i < nb; i++) {
      const a = mix(-a1, a1, (i + 0.5 + k.alea.entre(-0.2, 0.2)) / nb);
      const y0 = mix(hautDe(a), 0.03, r / rangs);
      const L = (0.11 + pend * lisse(0.5, 1, 1 - y0 * 2.4) * Math.cos((a / a1) * 1.35)) * k.alea.entre(0.85, 1.1);
      const p0 = T.point(a, y0 * h, V(), 0.006 * h);
      const n = V(Math.sin(a), 0, Math.cos(a));
      const p1 = p0.clone().add(V(0, -L * 0.45 * h, 0)).addScaledVector(n, long * 0.62 * h);
      const p2 = p0.clone().add(V(-n.x * 0.03 * h, -L * h, 0)).addScaledVector(n, long * 0.2 * h);
      if (y0 > 0.12) {
        const q = T.point(a, Math.max(0.02, y0 - L * 0.45) * h, V(), long * 0.8 * h);
        p1.x = q.x;
        p1.z = q.z;
      }
      k.poser(tube([p0, p1, p2], (t) => 0.03 * h * (1 - 0.85 * t ** 1.6), { segL: 8, segR: 7, boutK: 1 }), mat, { piece: i % 5 === 0 });
    }
  }
  if (type !== 'bouc' || adn.age > 30) moustache();
}

function lunettes(k, c) {
  const { lunettes: l } = c.adn.signes;
  if (l === 'aucune') return;
  const { T, h, m } = c;
  const f = m.face;
  const r = Math.max(0.095, f.oeilR * 1.36) * h;
  const x0 = f.oeilX * 1.03 * h;
  const y0 = (f.oeilY - 0.008) * h;
  const z = T.sur(0, y0, 0).z + 0.075 * h;
  const mat = l === 'rondes' ? M.laiton() : M.laque('#2b1d1a');
  const creux = (x) => z - 0.5 * (x / h) ** 2 * h;
  for (const s of [-1, 1]) {
    const p = l === 'rondes' ? 1 : 0.42;
    const q = (v) => Math.sign(v) * Math.abs(v) ** p;
    const pts = Array.from({ length: 41 }, (_, i) => {
      const a = (i / 40) * 6.283;
      const x = s * x0 + q(Math.cos(a)) * r;
      return V(x, y0 + q(Math.sin(a)) * r * (l === 'rondes' ? 1 : 0.74), creux(x));
    });
    k.poser(tube(pts, (l === 'rondes' ? 0.0062 : 0.011) * h, { segL: 90, segR: 9 }), mat);
    const bout = V(s * (x0 + r), y0 + 0.02 * h, creux(x0 + r));
    const oreille = T.point(s * 1.62, (f.oreilleY + 0.06) * h, V(), 0.03 * h);
    k.poser(tube([bout, bout.clone().lerp(oreille, 0.5).add(V(s * 0.02 * h, 0.004 * h, 0)), oreille, oreille.clone().add(V(-s * 0.012 * h, -0.05 * h, -0.05 * h))], 0.0058 * h, { segL: 24, segR: 8 }), mat);
    const verre = une('verre', () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false }));
    k.poser(grille(24, 4, (x, t, p2) => {
      const a = x * 6.283;
      const px = s * x0 + q(Math.cos(a)) * r * (1 - t);
      p2.set(px, y0 + q(Math.sin(a)) * r * (l === 'rondes' ? 1 : 0.74) * (1 - t), creux(px));
    }), verre, { ombre: false, recoit: false, ordre: 2, piece: false });
  }
  k.poser(tube([[-x0 + r * 0.95, y0 + r * 0.2, creux(x0 - r)], [0, y0 + r * 0.36, z + 0.012 * h], [x0 - r * 0.95, y0 + r * 0.2, creux(x0 - r)]], 0.0062 * h, { segL: 16, segR: 8 }), mat);
}

function coiffe(k, c) {
  const o = c.v.coiffe;
  if (!o) return;
  const { T, h } = c;
  const e = 0.05 * h;
  const calot = (y0, fn, nu = 90, nv = 34) => grille(nu, nv, (x, t, p) => {
    const a = -Math.PI + x * Math.PI * 2;
    T.point(a, mix(y0(a), h, 1 - Math.cos((t * Math.PI) / 2)), p, e + fn(a, t));
    p.y += e * 0.6 * t;
  });
  if (o.type === 'bonnet') {
    const mat = M.maille(hex(o.couleur), { pas: 0.013, relief: 3.4 });
    const bas = (a) => (0.66 - 0.2 * lisse(0.6, 2.4, Math.abs(a))) * h;
    const g = calot(bas, (a, t) => 0.0035 * h * Math.sin(a * 26) * (1 - t));
    deformer(g, (p) => {
      p.y += 0.085 * h * lisse(0.85 * h, 1.05 * h, p.y);
    });
    k.poser(g, mat);
    k.poser(grille(180, 12, (x, t, p) => {
      const a = -Math.PI + x * Math.PI * 2;
      T.point(a, bas(a) + (t - 0.12) * 0.14 * h, p, e + 0.024 * h * Math.sin((0.08 + t * 0.84) * Math.PI) + 0.004 * h * Math.sign(Math.sin(a * 36)));
    }), mat);
    const A = k.alea;
    for (let i = 0; i < 60; i++) {
      const d = V(A.entre(-1, 1), A.entre(-1, 1), A.entre(-1, 1)).normalize();
      const o2 = V(0, h + 0.17 * h, -0.05 * h);
      k.poser(tube([o2, o2.clone().addScaledVector(d, 0.075 * h)], 0.011 * h, { segL: 2, segR: 5, boutK: 1 }), mat, { piece: i === 0 });
    }
  } else if (o.type === 'casquette') {
    const mat = M.tissu(hex(o.couleur), { fil: 0.002, relief: 1.2, face: THREE.DoubleSide });
    k.poser(calot(() => 0.72 * h, (a, t) => -0.004 * h * Math.exp(-(((((((a / 1.047) % 1) + 1) % 1) - 0.5) / 0.06) ** 2)) * (1 - t)), mat);
    for (const [e2, inv] of [[0, true], [-0.014, false]]) k.poser(grille(34, 14, (x, t, p) => {
      const a = mix(-1.02, 1.02, x);
      T.point(a, 0.728 * h, p, e * 0.92);
      p.z += t * 0.32 * h * Math.max(0, Math.cos(a * 1.25)) ** 0.7;
      p.y += -(t * t) * 0.055 * h - 0.022 * h * a * a * t + e2 * h;
    }, { inverser: inv }), mat);
    k.poser(placer(ellipsoide(0.022 * h, 0.014 * h, 0.022 * h, { nu: 14, nv: 8 }), [0, h + 0.082 * h, -0.045 * h]), mat);
  } else if (o.type === 'chapeau') {
    const mat = M.tissu(hex(o.couleur), { fil: 0.0036, relief: 0.8, face: THREE.DoubleSide });
    const y0 = 0.76 * h;
    for (const [d, inv] of [[0, true], [-0.012, false]]) k.poser(grille(90, 16, (x, t, p) => {
      const a = -Math.PI + x * Math.PI * 2;
      T.point(a, y0, p, e * 0.9 + t * 0.25 * h);
      p.y += (0.02 * Math.cos(2 * a) * t - 0.03 * t * t + 0.05 * Math.abs(Math.sin(a)) ** 3 * t + d) * h;
    }, { inverser: inv }), mat);
    k.poser(grille(80, 34, (x, t, p) => {
      const a = -Math.PI + x * Math.PI * 2;
      T.point(a, y0, p, e * 0.9);
      const r = t < 0.68 ? 1 - 0.12 * (t / 0.68) : 0.88 * Math.cos(((t - 0.68) / 0.32) * Math.PI * 0.5) ** 0.55;
      p.x *= r;
      p.z = (p.z + 0.04 * h) * r - 0.04 * h;
      p.y += (t < 0.68 ? t / 0.68 : 1 + 0.07 * Math.sin(((t - 0.68) / 0.32) * Math.PI) - 0.13 * lisse(0.82, 1, t)) * 0.4 * h;
    }), mat);
    k.poser(grille(70, 5, (x, t, p) => T.point(-Math.PI + x * Math.PI * 2, y0, p, e * 0.9 + 0.007 * h * Math.sin((0.1 + t * 0.8) * Math.PI) - 0.02 * h * t * 0.4).add(V(0, (0.012 + t * 0.075) * h, 0))), M.tissu(hex(ton(o.couleur, -0.3)), { fil: 0.0012 }));
  } else {
    const mat = M.tissu(hex(o.couleur), { fil: 0.004, relief: 1.4, face: THREE.DoubleSide });
    const y0 = 0.76 * h;
    k.poser(grille(80, 34, (x, t, p) => {
      const a = -Math.PI + x * Math.PI * 2;
      T.point(a, y0, p, e * 0.7);
      const r = t < 0.5 ? 1 + 0.27 * Math.sin(Math.min(1, t * 1.8) * Math.PI * 0.5) : 1.27 * Math.cos(((t - 0.5) / 0.5) * Math.PI * 0.5);
      p.x = p.x * r + 0.09 * h * t;
      p.z = (p.z + 0.04 * h) * r - 0.04 * h;
      p.y += 0.17 * h * Math.sin(t * Math.PI * 0.5) - 0.05 * h * t * Math.sin(a) + 0.005 * h * Math.sin(a * 11) * Math.sin(t * Math.PI);
    }), mat);
    k.poser(tube([[0.088 * h, y0 + 0.17 * h, -0.04 * h], [0.092 * h, y0 + 0.225 * h, -0.04 * h]], 0.011 * h, { segL: 4, segR: 8 }), mat);
  }
}

const RE = 1.12; // rayon du globe, en rayons d'œil
const pivotRegard = (c, { x, y, r }) => {
  const p = c.T.sur(x, y, 0);
  return p.add(V(0, 0, relief(c.m, c.adn, x / c.h, y / c.h) * c.h - r * RE * 0.7));
};
/** Bord d'une paupière : angle autour de l'axe des yeux, en radians. [supérieure, inférieure] */
const PAUPIERES = { ouvert: [0.56, -0.6], mi: [0.1, -0.5], large: [0.86, -0.78], ferme: [-0.42, -0.44], plisse: [-0.06, -0.08] };

function oeil(k, c, o) {
  const { h, adn, v } = c;
  const { cote, etat, r } = o;
  const p0 = pivotRegard(c, o);
  const R = r * RE;
  const P = peau();
  const teinte = teint(v.peau).multiplyScalar(0.93);
  const [ph, pb] = PAUPIERES[etat];
  const inc = c.m.face.inclinaison * cote * 0.6;
  const lacet = cote * 0.16;
  const paupiere = (de, a, e) => grille(26, 9, (x, t, p) => {
    const lat = (x - 0.5) * Math.PI;
    const phi = mix(de, a, t);
    const rr = R * (1 + e * (0.55 + 0.45 * Math.cos(lat)));
    const c2 = Math.cos(lat);
    p.set(Math.sin(lat) * rr, Math.sin(phi) * c2 * rr, Math.cos(phi) * c2 * rr);
  });
  k.en(p0.toArray(), [0, lacet, inc], () => {
    k.poser(teinter(paupiere(ph, 2.0, 0.1), teinte), P);
    k.poser(teinter(paupiere(-1.9, pb, 0.07), teinte), P);
    const bord = (phi, e, n = 15) => Array.from({ length: n }, (_, i) => {
      const lat = (i / (n - 1) - 0.5) * Math.PI * 0.94;
      return V(Math.sin(lat) * R * (1 + e), Math.sin(phi) * Math.cos(lat) * R * (1 + e), Math.cos(phi) * Math.cos(lat) * R * (1 + e));
    });
    const femme = adn.genre === 'f';
    k.poser(tube(bord(ph, 0.09), (t) => R * (femme ? 0.05 : 0.034) * (0.4 + 0.75 * Math.sin(t * Math.PI)), { segL: 30, segR: 7 }), sombre('#24161a'), { ombre: false });
    k.poser(teinter(tube(bord(pb, 0.06), R * 0.032, { segL: 26, segR: 7 }), new THREE.Color(v.peau).lerp(new THREE.Color('#a8483c'), 0.3)), P, { ombre: false, piece: false });
    // Cils.
    const nb = femme ? 11 : 6;
    for (let i = 0; i < nb; i++) {
      const lat = mix(-0.75, 1.15, i / (nb - 1)) * cote;
      const L = R * (femme ? 0.34 : 0.17) * (0.7 + 0.5 * (i / nb));
      const b = V(Math.sin(lat) * R * 1.1, Math.sin(ph) * Math.cos(lat) * R * 1.1, Math.cos(ph) * Math.cos(lat) * R * 1.1);
      const d = V(Math.sin(lat) * 0.8, etat === 'ferme' || etat === 'plisse' ? -0.45 : 0.55, Math.cos(lat)).normalize();
      k.poser(tube([b, b.clone().addScaledVector(d, L * 0.5), b.clone().addScaledVector(d, L * 0.9).add(V(0, L * 0.3, 0))], (t) => R * 0.022 * (1 - 0.8 * t), { segL: 5, segR: 5, boutK: 1 }), sombre('#24161a'), { ombre: false, piece: false });
    }
  });
  void h;
}

function regard(k, c, o) {
  const R = o.r * RE;
  const g = grille(40, 30, (u, w, p) => {
    const a = u * Math.PI * 2;
    const b = w * Math.PI * 0.72;
    // La cornée dépasse légèrement devant l'iris.
    const bosse = 1 + 0.045 * lisse(0.62, 0.2, b);
    p.set(Math.sin(b) * Math.cos(a) * R * bosse, Math.sin(b) * Math.sin(a) * R * bosse, Math.cos(b) * R * bosse);
  }, { inverser: true });
  const uv = g.attributes.uv;
  const pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    const d = Math.atan2(Math.hypot(pos.getX(i), pos.getY(i)), pos.getZ(i));
    const a = Math.atan2(pos.getY(i), pos.getX(i));
    const q = (d / Math.PI) * 1.02 * (o.etat === 'large' ? 1.18 : 1);
    uv.setXY(i, 0.5 + Math.cos(a) * Math.min(0.495, q), 0.5 + Math.sin(a) * Math.min(0.495, q));
  }
  k.poser(g, matiereOeil(c.adn.yeux.couleur), { ombre: false });
  k.poser(placer(ellipsoide(R * 0.1, R * 0.1, R * 0.02, { nu: 10, nv: 6 }), [R * 0.2, R * 0.27, R * 1.0], [-0.25, 0.2, 0]), une('eclat', () => new THREE.MeshBasicMaterial({ color: '#ffffff' })), { ombre: false, piece: false });
}

function sourcil(k, c, { cote, origine }) {
  const { T, h, m, adn } = c;
  const f = m.face;
  const mat = cheveu(hex(ton(adn.cheveux.couleur, adn.cheveux.couleur === '#dcd9d4' ? -0.2 : -0.1)));
  const e = 0.0118 * h * (1 + 0.5 * adn.sourcils.epaisseur);
  const arc = 0.03 + 0.014 * adn.sourcils.arc;
  const P = (t, d = 0) => {
    const x = origine.x / h + cote * t * f.sourcilL;
    const y = origine.y / h + arc * (1 - (t - 0.25) ** 2) - 0.022 + d;
    return T.sur(x * h, y * h, 0).add(V(0, 0, (relief(m, adn, x, y) + 0.004) * h)).sub(origine);
  };
  // Poils couchés vers la tempe, sur une base continue.
  k.poser(tube([-1, -0.5, 0, 0.5, 1].map((t) => P(t)), (t) => [e * 0.42 * (1 - 0.7 * t), e * (1.02 - 0.75 * t ** 2)], { segL: 20, segR: 8, haut: V(0, 0, 1) }), mat, { ombre: false });
  for (let i = 0; i < 15; i++) {
    const t = -1 + (i / 14) * 1.75;
    k.poser(tube([P(t, -0.012 * (1 - t * 0.4)), P(t + 0.13, 0.004), P(t + 0.32, 0.01 - 0.008 * t)], (x) => e * 0.24 * (1 - 0.8 * x), { segL: 5, segR: 5, boutK: 1 }), mat, { ombre: false, piece: false });
  }
}

function bouche(k, c, { nom, ligne, contour, dents, langue, fossettes, l, y }) {
  const { T, h, m, adn, v } = c;
  const P = ([a, b], e = 0) => T.sur(a, b, 0).add(V(0, 0, (relief(m, adn, a / h, b / h) + e) * h));
  const levre = teint(v.peau).lerp(new THREE.Color('#b0403c'), 0.36 + 0.16 * Math.max(0, adn.bouche.levres));
  const mat = peau();
  const plein = 0.013 * (1 + 0.55 * adn.bouche.levres) * h;
  if (contour) {
    const pts = new THREE.CatmullRomCurve3(contour.map(([a, b]) => V(a, b, 0)), true).getPoints(48).slice(0, 48).map((p) => [p.x, p.y]);
    const ys = pts.map((q) => q[1]);
    const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
    const cy = (y0 + y1) / 2;
    const plaque = (liste, e, matiere, centreY = cy) => {
      const g = pastille(T, [0, centreY], liste, 0);
      deformer(g, (p) => {
        p.z += (relief(m, adn, p.x / h, p.y / h) + e) * h;
      });
      k.poser(g, matiere, { ombre: false, piece: false });
    };
    plaque(pts, 0.0035, sombre('#3a0f16'));
    const rogne = (a, b) => pts.map(([x, q]) => [x * 0.93, borne(q, a, b)]);
    if (langue) plaque(rogne(y0 + 0.006 * h, mix(y0, y1, 0.42)).map(([x, q]) => [x * 0.8, q]), 0.0075, humide('#c0504a'), y0 + 0.014 * h);
    if (dents) plaque(rogne(mix(y0, y1, nom === 'crispee' ? 0.12 : 0.7), y1 - 0.002 * h), 0.009, humide('#fbf5ea'), y1 - 0.01 * h);
    if (nom === 'crispee') k.poser(tube([[-l * 0.85, cy], [0, cy], [l * 0.85, cy]].map((q) => P(q, 0.0105)), 0.0018 * h, { segL: 16, segR: 5 }), sombre('#8a5a50'), { ombre: false, piece: false });
    k.poser(teinter(tube([...pts, pts[0]].map((q) => P(q, 0.005)), plein * 0.78, { segL: 90, segR: 9 }), levre), mat, { ombre: false });
  } else {
    const n = 25;
    const cr = new THREE.CatmullRomCurve3(ligne.map(([a, b]) => V(a, b, 0)));
    const L = Array.from({ length: n }, (_, i) => cr.getPoint(i / (n - 1)));
    const galbe = (t) => Math.sin(t * Math.PI) ** 0.7;
    k.poser(teinter(tube(L.map((p, i) => P([p.x * 0.96, p.y + plein * 0.62 * galbe(i / (n - 1))], 0.002)), (t) => [plein * (0.18 + 0.62 * galbe(t)), plein * (0.12 + (0.62 - 0.14 * Math.exp(-(((t - 0.5) / 0.09) ** 2))) * galbe(t))], { segL: 40, segR: 10, haut: V(0, 0, 1) }), levre.clone().multiplyScalar(0.94)), mat, { ombre: false });
    k.poser(teinter(tube(L.map((p, i) => P([p.x * 0.9, p.y - plein * 0.78 * galbe(i / (n - 1))], 0.002)), (t) => [plein * (0.18 + 0.85 * galbe(t)), plein * (0.14 + 0.82 * galbe(t))], { segL: 40, segR: 10, haut: V(0, 0, 1) }), levre), mat, { ombre: false });
    k.poser(tube(L.map((p) => P([p.x, p.y], 0.0095)), (t) => 0.0042 * h * (0.45 + 0.55 * galbe(t)), { segL: 40, segR: 6 }), sombre('#5a2020'), { ombre: false, piece: false });
    if (fossettes) for (const s of [-1, 1]) k.poser(tube([[s * l * 1.14, y + l * 0.34], [s * l * 1.24, y + l * 0.2], [s * l * 1.17, y + l * 0.05]].map((q) => P(q, -0.001)), (t) => 0.0042 * h * Math.sin(t * Math.PI), { segL: 10, segR: 6 }), sombre(hex(new THREE.Color(v.peau).multiplyScalar(0.62))), { ombre: false, piece: false });
  }
}

function main(k, c, { cote, forme }) {
  const D = dessinMain(c.m, cote, forme);
  const { M: L } = D;
  const base = teint(c.v.peau);
  const rouge = base.clone().lerp(new THREE.Color('#c93f30'), 0.2);
  const chair = (g) => teinter(g, (p, n, col) => col.copy(base).lerp(rouge, lisse(-0.45 * L, -0.95 * L, p.y)));
  const P = peau();
  const paume = boite(D.paume.demi[0] * 2.05, D.paume.demi[1] * 2.05, D.paume.demi[2] * 2.05, 0.084 * L, { coin: 6, plat: 2 });
  deformer(paume, (p) => {
    const t = p.y / D.paume.demi[1];
    p.z *= 1 - 0.16 * lisse(0, 1, t);
    p.x += cote * 0.012 * L * (1 - t * t);
  });
  k.poser(chair(placer(paume, D.paume.centre)), P);
  k.poser(chair(tube([[0, 0.1 * L, 0], [0, -0.14 * L, 0]], (t) => [0.11 * L, 0.095 * L * (1 + 0.2 * t)], { segL: 6, segR: 16, haut: V(0, 0, 1) })), P, { piece: false });
  for (const d of [...D.doigts, D.pouce]) {
    k.poser(chair(tube(d.pts, (t) => d.r * (1.02 - 0.2 * t + 0.05 * Math.cos(t * 12.5)), { segL: 20, segR: 12, boutK: 5 })), P);
    const bout = V(...d.pts[d.pts.length - 1]);
    const avant = V(...d.pts[d.pts.length - 2]);
    const dir = bout.clone().sub(avant).normalize();
    const n = V(cote, 0, 0).addScaledVector(dir, -cote * dir.x).normalize();
    const g = ellipsoide(d.r * 0.62, d.r * 0.9, d.r * 0.2, { nu: 12, nv: 8, e2: 0.8 });
    g.applyMatrix4(new THREE.Matrix4().makeBasis(V().crossVectors(dir, n), dir, n).setPosition(bout.clone().addScaledVector(n, d.r * 0.72).addScaledVector(dir, d.r * 0.12)));
    k.poser(teinter(g, base.clone().lerp(new THREE.Color('#ffd9cc'), 0.45)), P, { ombre: false, piece: false });
  }
}

export default {
  silhouette: { tete: 1.5, membres: 0.98, mains: 1.12, pieds: 1.12, yeux: 1.24 },
  coiffure: { densite: 1.15 },
  corps, tete, oeil, regard, sourcil, bouche, main, pivotRegard,
};
