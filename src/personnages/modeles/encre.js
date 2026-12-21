/**
 * Personnages à l'encre : volumes francs à deux tons, visages tracés à la plume
 * (cils, sourcils, bouche, arête du nez), plis et mèches repassés un par un.
 */
import * as THREE from 'three';
import { borne, boite, ellipsoide, grille, lisse, mix, placer, tube, V } from '../../moteur/geo.js';
import { chaussure } from '../gabarit.js';
import { dessinMain, dessinNez, gaine, paroi, pastille } from '../vetements.js';

const ton = (c, l, s = 0) => {
  const x = new THREE.Color(c);
  const h = x.getHSL({});
  return x.setHSL(h.h, borne(h.s + s), borne(h.l + l));
};
const vers = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const COTES = [['G', 1], ['D', -1]];

/** Tranches de couleur nette posées sur un volume : rayures d'une marinière. */
function rayures(k, surface, n, couleur) {
  for (let i = 0; i < n; i++) k.aplat(surface((i + 0.32) / n, (i + 0.72) / n), couleur, { cerne: false, ombre: false });
}

function corps(k, c) {
  const { m, v, att, adn } = c;
  const { u, haut, bas, jupe, veste } = v;
  const C = m.C;
  const peau = { materiau: 'peau' };

  k.suivre(att.rigide('cou'), () => k.aplat(tube([[0, m.yCou - C * 0.05, -C * 0.01], [0, m.yCou, -C * 0.008], [0, C + m.hT * 0.16, m.teteZ - m.hT * 0.05]], m.r.cou, { segL: 8, segR: 14 }), v.peau, peau));

  // Jambes, puis bassin.
  for (const [q] of COTES) {
    k.suivre(att.jambe(q), () => {
      const mb = v.jambes[q];
      if (v.nues.jambes) k.aplat(gaine(mb, { t0: 0.02, t1: 0.99, nu: 14, nv: 18 }), v.peau, peau);
      if (!bas) return;
      const t1 = bas.jambe;
      const { ample } = bas;
      k.aplat(gaine(mb, { t0: 0.0, t1, enfle: ample, nu: 16, nv: 20, dome: true }), bas.couleur);
      // Pli de genou, ourlet et couture.
      const P = (a, t, e = 0.001) => mb.point(a, t, V(), ample(t) + e);
      if (t1 > 0.6) {
        for (const [a0, a1, t] of [[-0.9, 0.5, 0.47], [-0.3, 1.0, 0.525], [2.3, 3.6, 0.5]]) k.trait([P(a0, t), P((a0 + a1) / 2, t + 0.018), P(a1, t - 0.004)], 0.005 * u, { plume: [0.9, 0] });
        if (!bas.rentre) k.trait([P(-1.1, 0.9), P(-0.2, 0.925), P(0.7, 0.9)], 0.0045 * u, { plume: [0.7, 0] });
      }
      if (!bas.rentre) k.trait([0, 1, 2, 3, 4, 5, 6].map((i) => P((i / 6) * 5.6 - 2.8, t1 - 0.028)), 0.0035 * u, { plume: [0.2, 0.2], tremble: 0.0006 });
    });
  }
  if (bas) {
    k.suivre(att.torse, () => {
      k.aplat(paroi(m.torse, { y0: bas.y0, y1: bas.y1, enfle: bas.enfle * 0.8, nu: 28, nv: 8 }), bas.couleur);
      const y = m.yHanche - C * 0.03;
      k.trait([m.torse.point(0, m.yHanche + C * 0.03, V(), bas.enfle), m.torse.point(0.02, y, V(), bas.enfle), m.torse.point(0, bas.y0 + C * 0.006, V(), bas.enfle * 0.7)], 0.004 * u, { plume: [0.8, 0.4] });
    });
  }
  if (jupe) {
    k.suivre(jupe.attache, () => {
      const plis = (a, y) => 0.012 * u * Math.sin(a * 9) * lisse(jupe.y1, jupe.y0, y);
      k.aplat(paroi(jupe.vol, { y0: jupe.y0, y1: jupe.y1, enfle: plis, nu: 64, nv: 14 }), jupe.couleur);
      for (let i = 0; i < 9; i++) {
        const a = ((i + 0.75) / 9) * Math.PI * 2;
        const y1 = mix(jupe.y0, jupe.y1, k.alea.entre(0.45, 0.8));
        k.trait([0, 0.35, 0.7, 1].map((t) => jupe.vol.point(a, mix(jupe.y0 + C * 0.006, y1, t), V(), plis(a, mix(jupe.y0, y1, t)) + 0.001)), 0.005 * u, { plume: [0.9, 0] });
      }
      if (jupe.robe) k.trait(Array.from({ length: 15 }, (_, i) => m.torse.point((i / 14) * 5.4 - 2.7, m.yTaille + C * 0.006, V(), 0.017 * u)), 0.006 * u, { plume: [0.3, 0.3] });
    });
  }

  // Haut.
  const eh = (a, y) => haut.enfle + haut.evase(y);
  k.suivre(att.torse, () => {
    const S = (a, y, e = 0.0015) => m.torse.point(a, y, V(), eh(a, y) + e);
    k.aplat(paroi(m.torse, { y0: haut.y0, y1: haut.y1, enfle: eh, nu: 36, nv: 20 }), haut.couleur);
    if (haut.type === 'mariniere') rayures(k, (a, b) => paroi(m.torse, { y0: mix(haut.y0, m.yEpaule, a), y1: mix(haut.y0, m.yEpaule, b), enfle: (x, y) => eh(x, y) + 0.002 * u, nu: 36, nv: 5 }), 8, haut.second);
    if (haut.type === 'pull' || haut.type === 'roule') {
      const y = haut.y0 + C * 0.022;
      k.trait(Array.from({ length: 13 }, (_, i) => S((i / 12) * 5.6 - 2.8, y)), 0.004 * u, { plume: [0.3, 0.3] });
      for (let i = 0; i < 26; i++) k.trait([S((i / 26) * 6.283, haut.y0 + C * 0.003), S((i / 26) * 6.283, y - C * 0.002)], 0.003 * u, { plume: [0.6, 0.6], n: 2 });
    }
    // Plis de taille et tirant d'aisselle.
    for (const s of [-1, 1]) {
      k.trait([S(s * 1.25, m.yTaille + C * 0.02), S(s * 0.9, m.yTaille + C * 0.005), S(s * 0.62, m.yTaille + C * 0.012)], 0.0048 * u, { plume: [0.9, 0] });
      k.trait([S(s * 1.12, m.yPoitrine + C * 0.055), S(s * 0.86, m.yPoitrine + C * 0.02), S(s * 0.72, m.yPoitrine - C * 0.02)], 0.0045 * u, { plume: [0.9, 0] });
    }
    if (haut.type === 'chemise') {
      for (const x of [-0.055, 0.055]) k.trait([0, 0.33, 0.66, 1].map((t) => S(x * 2.4, mix(haut.y0 + 0.004, haut.y1 - C * 0.03, t))), 0.0035 * u, { plume: [0.6, 0.6] });
      for (let i = 0; i < 5; i++) {
        const q = S(0, mix(haut.y0, haut.y1, 0.1 + i * 0.185), 0.004 * u);
        k.aplat(placer(ellipsoide(0.0068 * u, 0.0068 * u, 0.003 * u, { nu: 10, nv: 6 }), q.toArray()), ton(haut.couleur, -0.28));
      }
      const y = m.yPoitrine + C * 0.02;
      k.trait([S(0.38, y), S(0.4, y - C * 0.045), S(0.55, y - C * 0.055), S(0.74, y - C * 0.045), S(0.76, y), S(0.38, y)], 0.0035 * u, { doux: false, plume: [0.8, 0.8] });
    }
    // Col.
    const yc = haut.y1;
    if (haut.col === 'rond') k.aplat(tube(Array.from({ length: 17 }, (_, i) => m.torse.point((i / 16) * 6.283, yc - C * 0.004 - C * 0.012 * Math.cos((i / 16) * 6.283), V(), haut.enfle * 0.8)), 0.0085 * u, { segL: 32, segR: 8 }), haut.type === 'mariniere' ? haut.second : ton(haut.couleur, -0.07));
    if (haut.col === 'roule') {
      const g = grille(26, 5, (x, t, p) => {
        const a = x * Math.PI * 2;
        const e = m.r.cou * 1.2 + (0.012 + 0.006 * Math.sin(t * Math.PI)) * u;
        p.set(Math.sin(a) * e, yc - C * 0.02 + t * C * 0.052, -C * 0.006 + Math.cos(a) * e);
      });
      k.aplat(g, haut.couleur);
      k.trait(Array.from({ length: 12 }, (_, i) => V(Math.sin((i / 11) * 5 - 2.5) * (m.r.cou * 1.2 + 0.018 * u), yc + C * 0.006, -C * 0.006 + Math.cos((i / 11) * 5 - 2.5) * (m.r.cou * 1.2 + 0.018 * u))), 0.004 * u, { plume: [0.2, 0.2] });
    }
    if (haut.col === 'chemise') {
      for (const s of [-1, 1]) {
        const e = m.r.cou * 1.22 + 0.01 * u;
        const col = grille(10, 3, (x, t, p) => {
          const a = s * mix(0.12, Math.PI, x);
          const ec = e + t * 0.02 * u;
          p.set(Math.sin(a) * ec, yc + C * 0.022 - t * C * (0.03 + 0.03 * (1 - x) ** 3), -C * 0.006 + Math.cos(a) * ec + 0.004 * u);
        }, { inverser: s > 0 });
        k.aplat(col, ton(haut.couleur, 0.05), { materiau: 'feuille' });
      }
    }
    if (bas?.type === 'salopette') {
      const y1 = m.yPoitrine + C * 0.028;
      k.aplat(paroi(m.torse, { y0: m.yTaille - C * 0.03, y1, a0: -0.62, a1: 0.62, enfle: (a, y) => eh(a, y) + 0.006 * u, nu: 12, nv: 10 }), bas.couleur);
      k.trait([[-0.3, 0], [-0.3, -0.05], [0, -0.062], [0.3, -0.05], [0.3, 0], [-0.3, 0]].map(([a, d]) => S(a, y1 - C * 0.03 + d * C, 0.009 * u)), 0.0035 * u, { doux: false });
      for (const s of [-1, 1]) {
        const pts = [S(s * 0.52, y1 - C * 0.008, 0.009 * u), S(s * 0.66, m.yEpaule - C * 0.02, 0.008 * u), S(s * 1.3, mix(m.yEpaule, m.yCou, 0.5), 0.006 * u), S(s * 2.4, m.yEpaule - C * 0.03, 0.008 * u), S(s * 2.75, m.yTaille, 0.008 * u)];
        k.aplat(tube(pts, () => [0.003 * u, 0.016 * u], { segL: 26, segR: 6, haut: V(0, 0, 1) }), ton(bas.couleur, -0.04));
        k.aplat(placer(ellipsoide(0.012 * u, 0.012 * u, 0.005 * u, { nu: 10, nv: 6 }), S(s * 0.52, y1 - C * 0.01, 0.014 * u).toArray()), v.accent);
      }
    }
  });

  // Bras et manches.
  for (const [q] of COTES) {
    k.suivre(att.bras(q), () => {
      const mb = v.bras[q];
      if (v.nues.bras) k.aplat(gaine(mb, { t0: 0.05, t1: 1, nu: 12, nv: 14 }), v.peau, peau);
      const manche = (t1, e, couleur, pliure = true) => {
        const ample = (t) => e * (1 + 0.35 * lisse(0.4, 0, t)) + (t1 < 0.5 ? 0.006 * u : 0);
        k.aplat(gaine(mb, { t0: 0, t1, enfle: ample, nu: 14, nv: 18, dome: true }), couleur);
        const P = (a, t) => mb.point(a, t, V(), ample(t) + 0.001);
        k.trait([0, 1, 2, 3, 4, 5, 6].map((i) => P((i / 6) * 5.8, t1 - (t1 < 0.5 ? 0.025 : 0.05))), 0.0038 * u, { plume: [0.3, 0.3], tremble: 0.0006 });
        if (pliure && t1 > 0.6) for (const [a, t, d] of [[2.4, 0.5, 1.2], [2.9, 0.55, 1.1], [0.1, 0.52, 0.9], [1.4, 0.2, 0.8]]) k.trait([P(a, t), P(a + d / 2, t + 0.018), P(a + d, t - 0.008)], 0.0046 * u, { plume: [0.9, 0] });
        return P;
      };
      if (!(veste && veste.manche > haut.manche)) manche(haut.manche, haut.enfle, haut.couleur);
      if (haut.type === 'mariniere' && !(veste && veste.manche)) rayures(k, (a, b) => gaine(mb, { t0: mix(0.1, 0.88, a), t1: mix(0.1, 0.88, b), enfle: (t) => haut.enfle * (1 + 0.35 * lisse(0.4, 0, t)) + 0.0018 * u, nu: 14, nv: 2 }), 7, haut.second);
      if (veste?.manche) {
        const P = manche(veste.manche, veste.enfle, veste.couleur);
        if (veste.type !== 'cire') k.aplat(placer(ellipsoide(0.0075 * u, 0.0075 * u, 0.004 * u, { nu: 8, nv: 6 }), P(-0.7, 0.93).toArray()), v.accent);
      }
    });
  }

  if (veste) {
    k.suivre(veste.attache, () => {
      const o = veste.ouverture;
      const ouvre = (y) => o * (1 + 0.9 * lisse(m.yTaille, m.yCou, y) * (veste.type === 'cire' ? 0 : 1) + 0.35 * lisse(m.yHanche, veste.y0, y));
      const S = (a, y, e = 0.0015) => veste.vol.point(a, y, V(), e);
      const g = grille(44, 24, (x, t, p) => {
        const y = mix(veste.y0, veste.y1, t);
        const w = ouvre(y);
        veste.vol.point(mix(w, Math.PI * 2 - w, x), y, p, 0);
      });
      k.aplat(g, veste.couleur, { materiau: 'feuille' });
      for (const s of [-1, 1]) {
        const L = (t0, t1, d = 0) => Array.from({ length: 9 }, (_, i) => S(s * (ouvre(mix(veste.y0, veste.y1, mix(t0, t1, i / 8))) + d), mix(veste.y0, veste.y1, mix(t0, t1, i / 8))));
        k.trait(L(0, 1), 0.0065 * u, { plume: [0.8, 0.8] });
        // Revers, poches, boutons.
        if (veste.type === 'veste' || veste.type === 'manteau') {
          const yb = m.yPoitrine - C * 0.02;
          const rev = grille(4, 8, (x, t, p) => {
            const y = mix(yb, m.yCou - C * 0.012, t);
            const large = 0.62 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62);
            S(s * (ouvre(y) + x * large), y, 0.005 * u + 0.003 * u * x).toArray().forEach((q, i) => p.setComponent(i, q));
          }, { inverser: s < 0 });
          k.aplat(rev, ton(veste.couleur, 0.045), { materiau: 'feuille' });
        }
        const yp = veste.type === 'gilet' ? m.yTaille - C * 0.01 : m.yHanche + C * 0.012;
        k.trait([S(s * 0.72, yp), S(s * 1.12, yp + C * 0.012)], 0.006 * u, { plume: [0.8, 0.6] });
        k.trait([S(s * 1.35, m.yTaille + C * 0.05), S(s * 1.1, m.yTaille + C * 0.02), S(s * 0.95, m.yTaille + C * 0.03)], 0.005 * u, { plume: [0.9, 0] });
      }
      const nb = veste.type === 'cire' ? 5 : 3;
      for (let i = 0; i < nb; i++) {
        const y = veste.type === 'cire' ? mix(veste.y0 + C * 0.05, veste.y1 - C * 0.03, i / (nb - 1)) : mix(m.yHanche + C * 0.02, m.yPoitrine - C * 0.05, i / (nb - 1));
        const q = S(ouvre(y) + 0.09, y, 0.004 * u);
        k.aplat(placer(ellipsoide(0.011 * u, 0.011 * u, 0.005 * u, { nu: 12, nv: 6 }), q.toArray()), v.accent);
      }
      if (veste.capuche) {
        const g2 = grille(26, 8, (x, t, p) => {
          const a = mix(0.75, Math.PI * 2 - 0.75, x);
          const e = m.r.cou * 1.5 + (0.03 + 0.05 * Math.sin(t * Math.PI)) * u * (1 - 0.35 * Math.cos(a));
          p.set(Math.sin(a) * e * 1.25, m.yCou - C * 0.03 + t * C * 0.075 - 0.02 * u * (1 - Math.cos(a)), -C * 0.03 + Math.cos(a) * e);
        });
        k.aplat(g2, ton(veste.couleur, -0.03), { materiau: 'feuille' });
      } else if (veste.type !== 'gilet') {
        const g2 = grille(22, 3, (x, t, p) => {
          const a = mix(0.95, Math.PI * 2 - 0.95, x);
          const e = m.r.cou * 1.32 + (0.012 + 0.03 * t) * u;
          p.set(Math.sin(a) * e * 1.05, m.yCou + C * 0.02 - t * C * 0.035, -C * 0.01 + Math.cos(a) * e);
        }, { inverser: true });
        k.aplat(g2, ton(veste.couleur, 0.045), { materiau: 'feuille' });
      }
    });
  }
  if (v.echarpe) {
    k.suivre(att.rigide('poitrine'), () => {
      const e = m.r.cou * 1.45 + 0.012 * u;
      for (const [y, d] of [[0, 0], [0.026, 0.4]]) k.aplat(tube(Array.from({ length: 13 }, (_, i) => V(Math.sin((i / 12) * 6.283 + d) * e, m.yCou + C * (0.004 + y) - C * 0.012 * Math.cos((i / 12) * 6.283 + d), -C * 0.006 + Math.cos((i / 12) * 6.283 + d) * e)), 0.021 * u, { segL: 36, segR: 9 }), v.echarpe.couleur);
      const d = (veste ? veste.enfle : haut.enfle) + 0.012 * u;
      for (const [a, l] of [[0.34, 0.2], [0.12, 0.27]]) {
        const pts = [0, 0.33, 0.66, 1].map((t) => m.torse.point(a + t * 0.12, m.yCou - C * 0.01 - t * C * l, V(), d + 0.006 * u));
        k.aplat(tube(pts, () => [0.007 * u, 0.034 * u], { segL: 14, segR: 8, bouts: 'plats' }), v.echarpe.couleur);
        const b = pts[3];
        for (let i = 0; i < 5; i++) k.trait([V(b.x + (i - 2) * 0.013 * u, b.y, b.z + 0.002), V(b.x + (i - 2) * 0.015 * u, b.y - 0.03 * u, b.z)], 0.005 * u, { n: 2 });
      }
    });
  }

  // Chaussures.
  const S = chaussure(m, v.chaussures.type);
  for (const [q] of COTES) {
    const pied = m.jambe[q][2];
    k.suivre(att.rigide(`pied${q}`), () => k.en([pied.x, 0, pied.z], [0, 0, 0], () => {
      const semelle = v.chaussures.type === 'baskets' ? '#f4efe4' : '#3a2a28';
      k.aplat(grille(26, 6, (x, t, p) => {
        const e = t < 0.2 ? t / 0.2 : 1;
        const y = t < 0.2 ? 0 : t > 0.8 ? S.semelle : mix(0, S.semelle, (t - 0.2) / 0.6);
        S.vol.point(-Math.PI + x * Math.PI * 2, y, p, 0.002 * u);
        if (t < 0.2) p.set(p.x * e, y, mix(S.L * 0.22, p.z, e));
        if (t > 0.8) p.set(mix(p.x, p.x * 0.8, (t - 0.8) / 0.2), y, mix(p.z, S.L * 0.2 + (p.z - S.L * 0.2) * 0.8, (t - 0.8) / 0.2));
      }), semelle);
      k.aplat(paroi(S.vol, { y0: S.semelle * 0.9, y1: S.haut, nu: 26, nv: 16 }), v.chaussures.couleur, { materiau: v.chaussures.type === 'bottes' ? 'brillant' : 'mat' });
      const P = (a, y) => S.vol.point(a, y, V(), 0.0015);
      if (v.chaussures.type !== 'bottes') {
        for (let i = 0; i < 4; i++) {
          const y = mix(S.semelle + (S.cou - S.semelle) * 0.42, S.cou * 0.97, i / 3);
          k.trait([P(-0.42, y), P(0, y + 0.004 * u), P(0.42, y)], 0.0055 * u, { plume: [0.4, 0.4], couleur: v.chaussures.type === 'baskets' ? '#fbf6ea' : undefined });
        }
        k.trait([P(-1.5, S.semelle * 1.1), P(-0.9, S.semelle * 1.9), P(0, S.semelle * 2.2), P(0.9, S.semelle * 1.9), P(1.5, S.semelle * 1.1)], 0.004 * u, { plume: [0.4, 0.4] });
      } else for (const y of [0.93, 0.36]) k.trait([-2, -1, 0, 1, 2].map((a) => P(a * 1.3, S.haut * y)), 0.005 * u, { plume: [0.3, 0.3] });
    }));
  }
}

function tete(k, c) {
  const { m, T, h, adn, v, coiffure } = c;
  const f = m.face;
  const peau = { materiau: 'peau' };
  k.aplat(paroi(T, { nu: 44, nv: 34, pole: true }), v.peau, peau);
  // Oreilles.
  for (const s of [-1, 1]) {
    const p = T.point(s * 1.66, f.oreilleY * h, V(), 0.012 * h);
    const o = f.oreilleH * h;
    const rot = [0.1, s * (0.35 + 0.35 * (adn.oreilles.decolle * 0.5 + 0.5)), s * -0.14];
    k.aplat(placer(ellipsoide(o * 0.3, o, o * 0.62, { nu: 16, nv: 12 }), p.toArray(), rot), v.peau, peau);
    k.en(p.toArray(), rot, () => k.trait([[s * o * 0.3, o * 0.5, o * 0.28], [s * o * 0.34, o * 0.55, -o * 0.12], [s * o * 0.34, 0, -o * 0.3], [s * o * 0.3, -o * 0.42, -o * 0.02]], 0.016 * h, { plume: [0.2, 0.2] }));
  }
  // Nez : volume clair, contour seulement sous la pointe et sur l'arête.
  const nez = dessinNez(c);
  k.aplat(grille(12, 14, (x, t, p) => nez(x, t, p)), v.peau, { ...peau, cerne: false });
  k.trait([0.12, 0.35, 0.6, 0.78].map((t) => nez(0.42, t).add(V(0, 0, 0.002 * h))), 0.0085 * h, { plume: [0, 0.8] });
  k.trait([[0.02, 0.7], [0.03, 0.84], [0.22, 0.93], [0.5, 0.86], [0.78, 0.93], [0.97, 0.84], [0.98, 0.7]].map(([x, t]) => nez(x, t).add(V(0, -0.003 * h, 0.004 * h))), 0.013 * h, { plume: [0.1, 0.1] });
  // Pommettes et taches de rousseur.
  const rouge = vers(v.peau, '#d9503f', 0.06 + 0.13 * adn.peau.rougeur);
  for (const s of [-1, 1]) {
    const x = s * f.oeilX * 1.18 * h;
    const y = (f.nezBas + 0.004) * h;
    const r = 0.06 * h;
    k.aplat(pastille(T, [x, y], Array.from({ length: 20 }, (_, i) => [x + Math.cos((i / 20) * 6.283) * r, y + Math.sin((i / 20) * 6.283) * r * 0.72]), 0.0025 * h), rouge, { ...peau, cerne: false, ombre: false });
    if (adn.signes.rousseur) {
      for (let i = 0; i < Math.round(9 * adn.signes.rousseur); i++) {
        const px = x + k.alea.entre(-0.085, 0.05) * h * s;
        const py = y + k.alea.entre(-0.03, 0.055) * h;
        k.trait([T.sur(px, py, 0.004 * h), T.sur(px + 0.008 * h, py, 0.004 * h)], 0.011 * h, { couleur: vers(v.peau, '#8a3b1c', 0.62), n: 2, plume: [1, 1], tremble: 0 });
      }
    }
  }
  const rides = adn.signes.rides;
  const S = (x, y, e = 0.004) => T.sur(x * h, y * h, e * h);
  if (rides > 0.25) {
    const e = 0.0055 * h * (0.6 + rides * 0.6);
    for (const s of [-1, 1]) {
      k.trait([S(s * 0.085, f.nezBas + 0.005), S(s * 0.122, f.boucheY + 0.07), S(s * 0.13, f.boucheY + 0.005)], e, { plume: [0.4, 0] });
      if (rides > 0.45) {
        k.trait([S(s * (f.oeilX + 0.09), f.oeilY + 0.01), S(s * (f.oeilX + 0.125), f.oeilY + 0.03)], e, { plume: [0.7, 0] });
        k.trait([S(s * (f.oeilX + 0.09), f.oeilY - 0.018), S(s * (f.oeilX + 0.128), f.oeilY - 0.03)], e, { plume: [0.7, 0] });
        k.trait([S(s * (f.oeilX - 0.05), f.oeilY - 0.085), S(s * f.oeilX, f.oeilY - 0.1), S(s * (f.oeilX + 0.05), f.oeilY - 0.08)], e, { plume: [0, 0.4] });
      }
    }
    if (rides > 0.55) for (const y of [0.675, 0.715]) k.trait([S(-0.14, y), S(0, y + 0.01), S(0.14, y)], e, { plume: [0, 0] });
  }
  if (adn.signes.grain) k.aplat(placer(ellipsoide(0.009 * h, 0.009 * h, 0.005 * h, { nu: 8, nv: 6 }), S(adn.signes.grain * 0.18, f.boucheY + 0.07, 0.002).toArray()), '#4a2a22', { cerne: false });
  if (adn.signes.cicatrice) k.trait([S(0.17, 0.66), S(0.2, 0.58), S(0.19, 0.36)], 0.012 * h, { couleur: vers(v.peau, '#a8433a', 0.55), plume: [0, 0] });

  cheveux(k, c);
  barbe(k, c);
  lunettes(k, c);
  coiffe(k, c);
  void coiffure;
}

/** Une mèche : ruban effilé, bombé, posé à plat sur le crâne. */
function meche(k, q, couleur, h, { large = 1, trait = true } = {}) {
  const centre = V(0, 0.5 * h, 0);
  const haut = q.pts[0].clone().sub(centre).normalize();
  const profil = (t) => Math.min(1, 0.42 + t * 3) * (1 - lisse(0.55, 1, t) * 0.96);
  k.aplat(tube(q.pts, (t) => [q.e * 0.5 * profil(t), q.l * 0.5 * large * profil(t)], { segL: 12, segR: 8, haut, boutK: 2 }), couleur);
  if (trait) {
    const c = q.pts.map((p) => p.clone().addScaledVector(p.clone().sub(centre).setY(Math.max(0, p.y - centre.y)).normalize(), q.e * 0.55));
    k.trait(c, 0.007 * h, { plume: [0, 0], tremble: 0.001 });
  }
}

function cheveux(k, c) {
  const { coiffure: { calotte, meches, boules }, T, h, adn } = c;
  const couleur = adn.cheveux.couleur;
  if (!calotte) return;
  const sombre = ton(couleur, -0.05);
  const couvre = c.v.coiffe && c.v.coiffe.type !== 'chapeau';
  const g = grille(48, 14, (x, t, p) => {
    const a = -Math.PI + x * Math.PI * 2;
    const y0 = calotte.bord(a);
    const y = mix(y0, h, 1 - Math.cos((t * Math.PI) / 2) * (1 - 0));
    const e = calotte.epaisseur * lisse(0, 0.16, t);
    T.point(a, Math.min(y, h), p, e);
    if (adn.cheveux.coupe === 'afro') {
      const o = 1 + 0.05 * Math.sin(a * 9 + t * 7) * Math.sin(t * 16);
      p.x *= o;
      p.z = (p.z + 0.05 * h) * o - 0.05 * h;
      p.y += e * 0.5 * t;
    }
  });
  if (!couvre || adn.cheveux.coupe === 'rase') k.aplat(g, adn.cheveux.coupe === 'rase' ? vers(c.v.peau, couleur, 0.62) : adn.cheveux.coupe === 'afro' ? couleur : sombre);
  if (adn.cheveux.coupe === 'afro' && !couvre) {
    for (let i = 0; i < 46; i++) {
      const a = k.alea.entre(-3.1, 3.1);
      const y = mix(calotte.bord(a) + 0.08 * h, h * 0.98, k.alea());
      const q = T.point(a, y, V(), calotte.epaisseur * 1.02 + 0.01 * h);
      q.y += calotte.epaisseur * 0.3;
      const r = 0.03 * h;
      const d = k.alea.entre(0, 6);
      k.trait([0, 1, 2, 3].map((j) => q.clone().add(V(Math.cos(d + j * 1.3) * r * Math.cos(a), Math.sin(d + j * 1.3) * r, -Math.cos(d + j * 1.3) * r * Math.sin(a)))), 0.008 * h, { plume: [0, 0] });
    }
  }
  const pasDeDessus = (q) => couvre && (q.zone === 'frange' || (q.zone === 'front' && q.rang === 0) || (c.v.coiffe && q.pts[q.pts.length - 1].y > 0.5 * h));
  for (const q of meches) {
    if (pasDeDessus(q)) continue;
    if (q.zone === 'tresse') {
      const n = 9;
      const courbe = new THREE.CatmullRomCurve3(q.pts);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const p = courbe.getPoint(t);
        const r = q.l * 0.5 * (1 - 0.3 * t);
        k.aplat(placer(ellipsoide(r, r * 0.85, r * 0.85, { nu: 14, nv: 10 }), p.toArray(), [0, 0, (i % 2 ? 1 : -1) * 0.5]), couleur);
        k.trait([[p.x - r * 0.7, p.y + r * 0.35, p.z + r * 0.62], [p.x, p.y - r * 0.1, p.z + r * 0.95], [p.x + r * 0.7, p.y + (i % 2 ? 0.5 : -0.5) * r, p.z + r * 0.6]], 0.007 * h, { plume: [0.4, 0] });
      }
    } else meche(k, q, q.rang === 1 ? ton(couleur, 0.035) : couleur, h, { large: q.zone === 'tiree' ? 1.2 : 1.12, trait: k.alea.chance(0.7) });
  }
  for (const b of boules) {
    if (b.genre === 'boucle') {
      if (couvre && b.c.y > 0.55 * h) continue;
      k.aplat(placer(ellipsoide(b.r, b.r * 0.92, b.r * 0.92, { nu: 12, nv: 8 }), b.c.toArray()), k.alea.chance(0.3) ? ton(couleur, 0.035) : couleur);
      // Une virgule de plume par boucle.
      const x = V(Math.cos(b.a), 0, -Math.sin(b.a));
      const o = b.c.clone().addScaledVector(b.c.clone().sub(V(0, 0.55 * h, 0)).normalize(), b.r * 0.9);
      const d = k.alea.entre(0, 6);
      if (k.alea.chance(0.75)) k.trait([0, 1, 2, 3, 4].map((j) => o.clone().addScaledVector(x, Math.cos(d + b.sens * j * 0.95) * b.r * (0.62 - j * 0.09)).add(V(0, Math.sin(d + b.sens * j * 0.95) * b.r * (0.62 - j * 0.09), 0))), 0.0085 * h, { plume: [0.1, 0.5], tremble: 0 });
    } else if (b.genre === 'lien') k.aplat(placer(ellipsoide(b.r, b.r * 0.62, b.r, { nu: 14, nv: 10 }), b.c.toArray()), c.v.accent);
    else if (!couvre || b.c.y < 0.72 * h) {
      k.aplat(placer(ellipsoide(b.r, b.r * 0.92, b.r * 0.92, { nu: 24, nv: 16 }), b.c.toArray()), couleur);
      for (let j = 0; j < 3; j++) k.trait(Array.from({ length: 12 }, (_, i) => V(b.c.x + Math.cos(i * 0.5 + j) * b.r * (1 - j * 0.27), b.c.y + Math.sin(i * 0.5 + j) * b.r * 0.92 * (1 - j * 0.27), b.c.z - b.r * 0.92 * Math.sqrt(Math.max(0, 1 - (1 - j * 0.27) ** 2)) - 0.004)), 0.008 * h, { plume: [0, 0] });
    }
  }
}

function barbe(k, c) {
  const { type, couleur } = c.adn.pilosite;
  if (type === 'aucune') return;
  const { T, h, m } = c;
  const by = m.face.boucheY;
  const teinte = type === 'naissante' ? vers(c.v.peau, couleur, 0.34) : couleur;
  const moustache = () => {
    for (const s of [-1, 1]) {
      const P = (x, y, e) => T.sur(s * x * h, y * h, e * h);
      k.aplat(tube([P(0.004, by + 0.062, 0.02), P(0.05, by + 0.06, 0.028), P(0.1, by + 0.035, 0.02), P(0.145, by + 0.005 - (type === 'longue' ? 0.03 : 0), 0.012)], (t) => [0.013 * h * (1 - 0.75 * t), 0.026 * h * (1 - 0.8 * t ** 1.5)], { segL: 10, segR: 8, haut: V(0, 0, 1), boutK: 2 }), teinte);
    }
  };
  if (type === 'moustache') return moustache();
  const a1 = type === 'bouc' ? 0.42 : 1.42;
  const long = { naissante: 0.004, bouc: 0.045, barbe: 0.04, longue: 0.06 }[type];
  const pend = { naissante: 0, bouc: 0.09, barbe: 0.045, longue: 0.36 }[type];
  const hautDe = (a) => {
    const x = Math.abs(a);
    return x < 0.42 ? by - 0.035 : mix(by - 0.035, x < 1 ? by + 0.09 : 0.42, x < 1 ? lisse(0.42, 0.62, x) : lisse(1, 1.42, x));
  };
  const g = grille(34, 14, (x, t, p) => {
    const a = mix(-a1, a1, x);
    const y1 = hautDe(a) * h;
    const y = mix(y1, 0.004 * h, t);
    const bord = Math.sin(Math.min(1, t * 5) * (Math.PI / 2)) * lisse(1, 0.86, Math.abs(a) / a1);
    T.point(a * (1 - 0.1 * t), y, p, long * h * bord);
    p.y -= pend * h * lisse(0.45, 1, t) * Math.cos((a / a1) * 1.3) ** 1.4;
    p.z += pend * h * 0.16 * lisse(0.5, 1, t) * Math.cos(a);
  }, { inverser: true });
  k.aplat(g, teinte, { cerne: type !== 'naissante', materiau: type === 'naissante' ? 'peau' : 'feuille' });
  if (type !== 'naissante') {
    const P = g.attributes.position;
    for (let i = 3; i < 32; i += 3) k.trait([9, 11, 13].map((j) => V().fromBufferAttribute(P, j * 35 + i).add(V(0, 0, 0.003 * h))), 0.007 * h, { plume: [0, 0.6] });
    if (type !== 'bouc' || c.adn.age > 30) moustache();
  }
}

function lunettes(k, c) {
  const { lunettes: l } = c.adn.signes;
  if (l === 'aucune') return;
  const { T, h, m } = c;
  const f = m.face;
  const r = Math.max(0.092, f.oeilR * 1.32) * h;
  const x0 = f.oeilX * 1.02 * h;
  const y0 = (f.oeilY - 0.008) * h;
  const z = T.sur(0, y0, 0).z + 0.05 * h;
  const couleur = '#2a2430';
  for (const s of [-1, 1]) {
    const pts = Array.from({ length: 25 }, (_, i) => {
      const a = (i / 24) * 6.283;
      const p = l === 'rondes' ? 1 : 0.45;
      const q = (v) => Math.sign(v) * Math.abs(v) ** p;
      const x = s * x0 + q(Math.cos(a)) * r * (l === 'rondes' ? 1 : 1.04);
      return V(x, y0 + q(Math.sin(a)) * r * (l === 'rondes' ? 1 : 0.74), z - 0.55 * (x / h) ** 2 * h);
    });
    k.aplat(tube(pts, 0.0085 * h, { segL: 48, segR: 7 }), couleur);
    const bout = V(s * (x0 + r), y0 + 0.02 * h, z - 0.55 * ((x0 + r) / h) ** 2 * h);
    const oreille = T.point(s * 1.62, (f.oreilleY + 0.055) * h, V(), 0.03 * h);
    k.aplat(tube([bout, bout.clone().lerp(oreille, 0.5).add(V(s * 0.02 * h, 0, 0)), oreille], 0.0075 * h, { segL: 12, segR: 6 }), couleur);
    k.trait([[s * x0 - r * 0.35, y0 + r * 0.42, z - 0.02 * h], [s * x0 - r * 0.02, y0 + r * 0.62, z - 0.02 * h]], 0.012 * h, { couleur: '#ffffff', plume: [0.2, 0.2] });
  }
  k.aplat(tube([[-x0 + r * 0.92, y0 + r * 0.2, z], [0, y0 + r * 0.36, z + 0.012 * h], [x0 - r * 0.92, y0 + r * 0.2, z]], 0.008 * h, { segL: 10, segR: 6 }), couleur);
}

function coiffe(k, c) {
  const o = c.v.coiffe;
  if (!o) return;
  const { T, h } = c;
  const e = 0.045 * h;
  const calot = (y0, enfle, fn = () => 0) => grille(40, 14, (x, t, p) => {
    const a = -Math.PI + x * Math.PI * 2;
    const b = y0(a);
    T.point(a, mix(b, h, 1 - Math.cos((t * Math.PI) / 2)), p, enfle);
    p.y += fn(a, t) + enfle * 0.6 * t;
  });
  if (o.type === 'bonnet') {
    const bas = (a) => (0.66 - 0.2 * lisse(0.6, 2.4, Math.abs(a))) * h;
    k.aplat(calot(bas, e, (a, t) => 0.09 * h * t ** 3), o.couleur);
    const bord = grille(40, 5, (x, t, p) => {
      const a = -Math.PI + x * Math.PI * 2;
      T.point(a, bas(a) + (t - 0.12) * 0.13 * h, p, e + 0.022 * h * Math.sin((0.1 + t * 0.8) * Math.PI));
    });
    k.aplat(bord, ton(o.couleur, -0.06));
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * 6.283;
      k.trait([0.05, 0.5, 0.95].map((t) => T.point(a, bas(a) + (t - 0.12) * 0.13 * h, V(), e + 0.026 * h)), 0.006 * h, { plume: [0.4, 0.4], n: 3 });
    }
    k.aplat(placer(ellipsoide(0.07 * h, 0.065 * h, 0.07 * h, { nu: 14, nv: 10 }), [0, h + 0.155 * h, -0.05 * h]), ton(o.couleur, 0.12));
  } else if (o.type === 'casquette') {
    const bas = () => 0.72 * h;
    k.aplat(calot(bas, e, (a, t) => 0.02 * h * t), o.couleur);
    k.aplat(grille(20, 6, (x, t, p) => {
      const a = mix(-1.0, 1.0, x);
      T.point(a, 0.725 * h, p, e * 0.9);
      p.z += t * 0.3 * h * Math.cos(a * 1.25) ** 0.7;
      p.y -= t * t * 0.055 * h + 0.02 * h * (a * a) * t;
    }, { inverser: true }), ton(o.couleur, -0.05), { materiau: 'feuille' });
    for (const a of [0, 1.05, 2.1, 3.14, -1.05, -2.1]) k.trait([0.02, 0.3, 0.6, 0.98].map((t) => { const p = T.point(a, mix(bas(a), h, 1 - Math.cos((t * Math.PI) / 2)), V(), e + 0.004 * h); p.y += 0.02 * h * t + e * 0.6 * t; return p; }), 0.006 * h, { plume: [0.3, 0.3] });
    k.aplat(placer(ellipsoide(0.022 * h, 0.014 * h, 0.022 * h, { nu: 10, nv: 6 }), [0, h + 0.09 * h, -0.045 * h]), o.couleur);
  } else if (o.type === 'chapeau') {
    const y0 = 0.76 * h;
    k.aplat(grille(44, 8, (x, t, p) => {
      const a = -Math.PI + x * Math.PI * 2;
      T.point(a, y0, p, e * 0.9 + t * 0.24 * h);
      p.y += 0.02 * h * Math.cos(2 * a) * t - 0.03 * h * t * t + 0.05 * h * Math.abs(Math.sin(a)) ** 3 * t;
    }, { inverser: true }), o.couleur, { materiau: 'feuille' });
    k.aplat(grille(40, 12, (x, t, p) => {
      const a = -Math.PI + x * Math.PI * 2;
      T.point(a, y0, p, e * 0.9);
      const r = t < 0.7 ? 1 - 0.12 * (t / 0.7) : 0.88 * Math.cos(((t - 0.7) / 0.3) * Math.PI * 0.5) ** 0.6;
      p.x *= r;
      p.z = (p.z + 0.04 * h) * r - 0.04 * h;
      p.y += (t < 0.7 ? t / 0.7 : 1 + 0.08 * Math.sin(((t - 0.7) / 0.3) * Math.PI) - 0.1 * lisse(0.85, 1, t)) * 0.4 * h;
    }), o.couleur);
    k.aplat(grille(40, 2, (x, t, p) => T.point(-Math.PI + x * Math.PI * 2, y0, p, e * 0.9 + 0.006 * h).add(V(0, (0.015 + t * 0.07) * h, 0))), ton(o.couleur, -0.24));
  } else {
    const y0 = 0.76 * h;
    k.aplat(grille(40, 12, (x, t, p) => {
      const a = -Math.PI + x * Math.PI * 2;
      T.point(a, y0, p, e * 0.7);
      const g = Math.sin(Math.min(1, t * 1.7) * Math.PI * 0.5);
      const r = t < 0.5 ? 1 + 0.26 * g : 1.26 * Math.cos(((t - 0.5) / 0.5) * Math.PI * 0.5);
      p.x = p.x * r + 0.09 * h * t * (t < 0.95 ? 1 : 1);
      p.z = (p.z + 0.04 * h) * r - 0.04 * h;
      p.y += 0.17 * h * Math.sin(t * Math.PI * 0.5) - 0.05 * h * t * Math.sin(a);
    }), o.couleur);
    k.aplat(placer(ellipsoide(0.014 * h, 0.035 * h, 0.014 * h, { nu: 8, nv: 6 }), [0.09 * h, y0 + 0.2 * h, -0.04 * h]), o.couleur);
  }
}

/** Blanc de l'œil et paupières tracées. */
function oeil(k, c, { cote, etat, ouverture, x, y, r, dessin }) {
  const { T, h, adn } = c;
  const P = ([dx, dy], e = 0.006) => T.sur(x + cote * dx * h, y + dy * h, e * h);
  const femme = adn.genre === 'f';
  const fort = 0.017 * h;
  if (ouverture > 0) {
    k.aplat(pastille(T, [x, y], dessin.contour.map(([a, b]) => [x + cote * a * h, y + b * h]), 0.004 * h), '#fffdf6', { cerne: false, materiau: 'peau', ombre: false });
    const cil = dessin.haut.map((q) => P(q, 0.012));
    k.trait(cil, fort * (femme ? 1.25 : 1), { plume: [0.35, 0.75], tremble: 0 });
    if (femme || adn.age < 12) {
      const q = dessin.haut[dessin.haut.length - 2];
      k.trait([P(q, 0.012), P([q[0] + 0.03, q[1] + 0.026], 0.012)], fort * 0.9, { plume: [1, 0], n: 3, tremble: 0 });
    }
    k.trait(dessin.bas.slice(6, 17).map((q) => P(q, 0.01)), fort * 0.42, { plume: [0, 0.5], tremble: 0 });
    k.trait(dessin.haut.slice(3, 17).map(([a, b]) => P([a, b + 0.026 + (etat === 'mi' ? 0.012 : 0)], 0.008)), fort * 0.34, { plume: [0, 0.2], tremble: 0 });
  } else {
    const n = 9;
    const s = etat === 'plisse' ? 1 : -1;
    const arc = Array.from({ length: n }, (_, i) => {
      const t = (i / (n - 1)) * 2 - 1;
      return P([(t * r * 1.1) / h, ((s > 0 ? 0.12 : -0.18) * r + s * (1 - t * t) * r * 0.42) / h], 0.012);
    });
    k.trait(arc, fort * 1.05, { plume: [0.3, 0.5], tremble: 0 });
    if (femme && s < 0) for (const i of [5, 6, 7]) k.trait([arc[i], arc[i].clone().add(V(cote * (i - 4) * 0.009 * h, -0.026 * h, 0.004 * h))], fort * 0.6, { plume: [1, 0], n: 3 });
  }
}

/** Iris et pupille, rognés par les paupières. */
function regard(k, c, { x, y, r, cote, etat, dessin }) {
  const { T, h, adn } = c;
  const lire = (liste, dx) => {
    const t = borne((dx / (r * 1.12 / h) + 1) / 2) * (liste.length - 1);
    const i = Math.min(liste.length - 2, Math.floor(t));
    return mix(liste[i][1], liste[i + 1][1], t - i);
  };
  const disque = (rr, e, couleur, dx = 0, dy = 0) => {
    const pts = Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * 6.283;
      const px = cote * dx + Math.cos(a) * rr;
      const py = dy + Math.sin(a) * rr;
      const local = (cote * px) / h;
      return [x + px, y + borne(py, lire(dessin.bas, local) * h, lire(dessin.haut, local) * h)];
    });
    k.aplat(pastille(T, [x + cote * dx, y + dy * 0.6], pts, e * h, { anneaux: 2 }), couleur, { cerne: false, materiau: 'peau', ombre: false });
  };
  const ri = r * (etat === 'large' ? 0.5 : 0.62);
  const cy = etat === 'mi' ? -r * 0.12 : 0.02 * r;
  disque(ri * 1.12, 0.0062, '#1b1a2e', 0, cy);
  disque(ri * 0.94, 0.0076, adn.yeux.couleur, 0, cy);
  disque(ri * 0.52, 0.009, '#15131f', 0, cy);
  const ec = 0.0108;
  const g = ellipsoide(ri * 0.26, ri * 0.26, 0.002 * h, { nu: 10, nv: 6 });
  k.aplat(placer(g, T.sur(x + ri * 0.34, y + cy + ri * (etat === 'mi' ? 0.08 : 0.36), ec * h).toArray()), '#ffffff', { cerne: false, materiau: 'brillant', ombre: false });
}

function sourcil(k, c, { cote, origine }) {
  const { T, h, m, adn } = c;
  const f = m.face;
  const ep = 0.021 * h * (1 + 0.5 * adn.sourcils.epaisseur);
  const arc = 0.026 + 0.012 * adn.sourcils.arc;
  const couleur = adn.cheveux.couleur === '#dcd9d4' ? '#8f8a89' : ton(adn.cheveux.couleur, -0.17);
  const pts = [-1, -0.5, 0, 0.5, 1].map((t) => T.sur(origine.x + cote * t * f.sourcilL * h, origine.y + (arc * (1 - (t - 0.25) ** 2) - 0.02) * h, 0.012 * h).sub(origine));
  k.trait(pts, ep, { couleur, plume: [0.75, 0.05], tremble: 0 });
}

function bouche(k, c, { nom, ligne, contour, dents, langue, fossettes, epais = 1, l, y }) {
  const { T, h, adn, v } = c;
  const P = ([a, b], e = 0.01) => T.sur(a, b, e * h);
  const ep = 0.0125 * h * epais;
  const levre = vers(v.peau, '#b23a3a', 0.26 + 0.2 * Math.max(0, adn.bouche.levres));
  if (contour) {
    const cy = contour.reduce((s, q) => s + q[1], 0) / contour.length;
    const lisse2 = new THREE.CatmullRomCurve3(contour.map(([a, b]) => V(a, b, 0)), true).getPoints(36).slice(0, 36).map((p) => [p.x, p.y]);
    k.aplat(pastille(T, [0, cy], lisse2, 0.006 * h), '#5a1c2a', { cerne: false, materiau: 'peau', ombre: false });
    const ys = lisse2.map((q) => q[1]);
    const [ymin, ymax] = [Math.min(...ys), Math.max(...ys)];
    const rogne = (a, b) => lisse2.map(([x, yy]) => [x * 0.94, borne(yy, a, b)]);
    if (langue) k.aplat(pastille(T, [0, ymin + 0.012 * h], rogne(ymin + 0.004 * h, mix(ymin, ymax, 0.42)).map(([x, q]) => [x * 0.82, q]), 0.0085 * h), '#d3645f', { cerne: false, materiau: 'peau', ombre: false });
    if (dents) k.aplat(pastille(T, [0, ymax - 0.008 * h], rogne(mix(ymin, ymax, nom === 'crispee' ? 0.1 : 0.7), ymax), 0.0095 * h), '#fffaf0', { cerne: false, materiau: 'peau', ombre: false });
    if (nom === 'crispee') k.trait([[-l * 0.85, cy], [0, cy + 0.003 * h], [l * 0.85, cy]].map((q) => P(q, 0.0135)), ep * 0.4, { plume: [0.4, 0.4] });
    k.trait([...lisse2, lisse2[0], lisse2[1]].map((q) => P(q, 0.0125)), ep * 0.9, { plume: [1, 1], tremble: 0, n: 40 });
  } else {
    if (adn.bouche.levres > 0.05) {
      const e = 0.02 + 0.022 * adn.bouche.levres;
      const bas = ligne.map(([a, b]) => [a * 0.8, b - e * h * (1 - (a / (l * 1.15)) ** 2)]);
      const haut = ligne.map(([a, b], i) => [a * 0.8, b + e * 0.62 * h * (1 - (a / (l * 1.15)) ** 2) * (i === 2 ? 0.8 : 1.1)]);
      k.aplat(pastille(T, [0, y], [...haut, ...[...bas].reverse()], 0.005 * h), levre, { cerne: false, materiau: 'peau', ombre: false });
    }
    k.trait(ligne.map((q) => P(q)), ep, { plume: [0.25, 0.25], tremble: 0 });
    if (fossettes) for (const s of [-1, 1]) k.trait([[s * l * 1.17, y + l * 0.33], [s * l * 1.27, y + l * 0.2], [s * l * 1.2, y + l * 0.03]].map((q) => P(q)), ep * 0.62, { plume: [0, 0] });
  }
  k.trait([[-l * 0.32, y - 0.068 * h], [0, y - 0.075 * h], [l * 0.32, y - 0.068 * h]].map((q) => P(q, 0.006)), ep * 0.42, { plume: [0, 0] });
}

function main(k, c, { cote, forme }) {
  const D = dessinMain(c.m, cote, forme);
  const peau = { materiau: 'peau' };
  const { M } = D;
  k.aplat(tube([[0, 0.09 * M, 0], [0, -0.12 * M, 0]], 0.115 * M, { segL: 4, segR: 12 }), c.v.peau, peau);
  k.aplat(placer(boite(D.paume.demi[0] * 2, D.paume.demi[1] * 2, D.paume.demi[2] * 2, 0.08 * M, { coin: 3 }), D.paume.centre), c.v.peau, peau);
  for (const d of [...D.doigts, D.pouce]) k.aplat(tube(d.pts, (t) => d.r * (1 - 0.18 * t), { segL: 10, segR: 8 }), c.v.peau, peau);
}

export default {
  silhouette: { tete: 1.3, membres: 1, mains: 1.06, pieds: 1.08 },
  coiffure: { densite: 0.8 },
  corps, tete, oeil, regard, sourcil, bouche, main,
};
