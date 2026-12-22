/**
 * Personnages peints : une ébauche sombre donne la silhouette, puis chaque coup de brosse décrit
 * un plan du visage, un pli, une mèche. Rien n'est dessiné au trait : tout est touche.
 */
import * as THREE from 'three';
import { clarte, fois, ton, vers } from '../../moteur/couleurs.js';
import { borne, courbe, ellipsoide, grille, lisse, mix, placer, reperes, tube, V } from '../../moteur/geo.js';
import { chaussure } from '../gabarit.js';
import { dessinMain, dessinNez, gaine, paroi } from '../vetements.js';
import { COTES, encolure, patronBarbe, patronBavette, patronCalotte, patronCoiffe, patronCol, patronEcharpe, patronLunettes, patronOreille, patronSemelle, patronSourcil, patronVeste, surface } from '../patrons.js';

const CHAIR = { force: 0.93, voile: 0.1 };
const POIL = { force: 0.7, voile: 0.12 };
/** Touches du visage : épaisseur constante, pour que l'ordre de superposition reste celui du peintre. */
const FIN = 0.00035;

/** Un seul coup le long d'une ligne. dehors(p) : normale en ce point. */
const filer = (k, pts, dehors, largeur, couleur, o = {}) => {
  const n = o.n ?? Math.max(3, pts.length);
  const c = courbe(pts);
  const l = Array.from({ length: n + 1 }, (_, i) => c.getPoint(i / n));
  k.coup(l, typeof dehors === 'function' ? l.map((p) => dehors(p)) : dehors, largeur, couleur, { varie: 0.6, ...o });
};

function corps(k, c) {
  const { m, v, att } = c;
  const { u, haut, bas, jupe, veste } = v;
  const C = m.C;
  const chairs = { largeur: 0.03 * u, longueur: 0.2 * u, varie: 0.7, valeur: 0.05 };
  const etoffe = { largeur: 0.042 * u, longueur: 0.3 * u, serre: 0.6 };

  /** Membre : touches qui descendent le long de l'os. */
  const membrer = (mb, t0, t1, e, couleur, o = {}, force) => {
    const E = typeof e === 'function' ? e : () => e;
    k.fond(gaine(mb, { t0, t1, enfle: (t) => E(t) - 0.003 * u, nu: 12, nv: 14, dome: t0 === 0 }), couleur, force);
    k.couvrir((x, a, p) => mb.point(a * Math.PI * 2, mix(t0, t1, x), p, E(borne(mix(t0, t1, x)))), couleur, { inverser: true, deborde: 0.008 * u, ...etoffe, ...o });
    if (t0 === 0) k.couvrir((x, a, p) => mb.point(a * Math.PI * 2, -0.92 + x * 0.98, p, E(0)), couleur, { ...etoffe, longueur: 0.1 * u, inverser: true, deborde: 0, ...o });
  };

  k.suivre(att.rigide('cou'), () => {
    const lire = (x, a, p) => {
      const b = a * Math.PI * 2;
      const y = mix(C + m.hT * 0.13, m.yCou - C * 0.04, x);
      p.set(Math.sin(b) * m.r.cou, y, mix(m.teteZ - m.hT * 0.05, -C * 0.01, x) + Math.cos(b) * m.r.cou);
    };
    k.fond(grille(16, 3, (a, x, p) => { lire(1 - x, a, p); p.x *= 0.96; }), v.peau, { force: 0.8, voile: 0.1 });
    k.couvrir(lire, fois(v.peau, 0.9), { ...chairs, serre: 0.45, valeur: -0.03 });
  });

  for (const [q] of COTES) {
    k.suivre(att.jambe(q), () => {
      const mb = v.jambes[q];
      if (v.nues.jambes) membrer(mb, 0.02, 0.99, 0, v.peau, chairs, CHAIR);
      if (!bas) return;
      membrer(mb, 0, bas.jambe, (t) => bas.ample(t) + 0.002 * u, bas.couleur, { couleurPar: (x) => ton(bas.couleur, 0.035 * Math.sin(x * 17 + k.alea() * 2)) });
      // Quelques plis francs derrière le genou et sur la cuisse.
      for (const [t, a, l] of [[0.45, 0.6, 0.05], [0.2, 0.3, 0.09]]) if (t < bas.jambe - 0.05) filer(k, [0, 0.5, 1].map((x) => mb.point(a + x * 1.1, t + x * l, V(), bas.ample(t) + 0.007 * u)), V(Math.sin(-a - 0.5), 0.1, Math.cos(a + 0.5)), 0.02 * u, ton(bas.couleur, -0.035), { valeur: -0.12, poils: 4 });
    });
  }
  const tour = (vol, y0, y1, E) => (x, a, p) => {
    const b = a * Math.PI * 2 - Math.PI;
    const y = mix(y1, y0, x);
    vol.point(b, y, p, E(b, y));
  };
  if (bas) k.suivre(att.torse, () => {
    k.fond(paroi(m.torse, { y0: bas.y0, y1: bas.y1, enfle: bas.enfle * 0.7, nu: 26, nv: 6 }), bas.couleur);
    k.couvrir(tour(m.torse, bas.y0, bas.y1, () => bas.enfle), bas.couleur, { ...etoffe, longueur: 0.16 * u });
  });
  if (jupe) {
    k.suivre(jupe.attache, () => {
      const plis = (a, y) => 0.013 * u * Math.sin(a * 11) * lisse(jupe.y1, jupe.y0, y);
      k.fond(paroi(jupe.vol, { y0: jupe.y0, y1: jupe.y1, enfle: (a, y) => plis(a, y) - 0.003 * u, nu: 66, nv: 8 }), jupe.couleur);
      // De la taille à l'ourlet, un coup par pli : clair sur l'arête, sombre dans le creux.
      const n = 52;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k.alea.entre(-0.03, 0.03);
        const creux = Math.sin(a * 11);
        const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => { const y = mix(jupe.y1, jupe.y0 - 0.008 * u, t); return jupe.vol.point(a, y, V(), plis(a, y) + 0.003 * u); });
        filer(k, pts, (p) => V(p.x, 0.05, p.z).normalize(), (0.044 + k.alea.entre(0, 0.014)) * u, ton(jupe.couleur, 0.045 * creux), { valeur: 0.16 * creux, poils: 5, n: 5 });
      }
      if (jupe.robe) k.couvrir((a, x, p) => m.torse.point(a * Math.PI * 2 - Math.PI, mix(m.yTaille - C * 0.012, m.yTaille + C * 0.02, x), p, 0.02 * u), v.accent, { largeur: 0.03 * u, longueur: 0.2 * u, boucle: true });
    });
  }

  const eh = (a, y) => haut.enfle + haut.evase(y) + 0.002 * u;
  const raye = haut.type === 'mariniere';
  k.suivre(att.torse, () => {
    const S = (a, y, e = 0) => m.torse.point(a, y, V(), eh(a, y) + e);
    k.fond(paroi(m.torse, { y0: haut.y0, y1: haut.y1, enfle: (a, y) => eh(a, y) - 0.005 * u, nu: 30, nv: 16 }), haut.couleur);
    k.couvrir(tour(m.torse, haut.y0, haut.y1, eh), haut.couleur, { ...etoffe, couleurPar: (x, w) => ton(haut.couleur, 0.03 * Math.sin(w * 40 + x * 5)) });
    // Une seconde passe plus claire sur le haut du buste, là où tombe la lumière.
    k.couvrir(tour(m.torse, m.yPoitrine, m.yEpaule, (a, y) => eh(a, y) + 0.003 * u), ton(haut.couleur, 0.05), { ...etoffe, serre: 1.5, longueur: 0.17 * u, v0: 0.3, v1: 0.75, valeur: 0.12 });
    if (raye) for (let i = 0; i < 9; i++) k.couvrir((a, x, p) => { const y = mix(haut.y0, m.yEpaule, (i + 0.4 + x * 0.42) / 9); m.torse.point(a * Math.PI * 2 - Math.PI, y, p, eh(a, y) + 0.0095 * u); }, haut.second, { largeur: 0.032 * u, longueur: 0.3 * u, boucle: true, varie: 0.35, penche: 0.1, v0: 0.2, v1: 0.8, poils: 6 });
    if (haut.type === 'pull' || haut.type === 'roule') {
      // Mailles : courtes virgules posées en quinconce.
      for (let i = 0; i < 130; i++) {
        const a = k.alea.entre(-Math.PI, Math.PI);
        const y = mix(haut.y0 + C * 0.02, m.yEpaule, k.alea());
        filer(k, [S(a, y, 0.005 * u), S(a + 0.04, y - C * 0.012, 0.006 * u), S(a + 0.03, y - C * 0.026, 0.005 * u)], V(Math.sin(a), 0, Math.cos(a)), 0.012 * u, ton(haut.couleur, k.alea.signe() * 0.07), { poils: 3 });
      }
      k.couvrir((a, x, p) => m.torse.point(a * Math.PI * 2 - Math.PI, mix(haut.y0, haut.y0 + C * 0.024, x), p, eh(a, haut.y0) + 0.004 * u), haut.type === 'pull' ? haut.second : ton(haut.couleur, -0.06), { largeur: 0.03 * u, longueur: 0.18 * u, boucle: true });
    }
    if (haut.type === 'chemise') {
      filer(k, [0, 0.33, 0.66, 1].map((t) => S(0.07, mix(haut.y1 - C * 0.02, haut.y0, t), 0.006 * u)), V(0.1, 0, 1), 0.009 * u, ton(haut.couleur, -0.07), { poils: 3, n: 8, valeur: -0.08 });
      for (let i = 0; i < 5; i++) {
        const y = mix(haut.y0, haut.y1, 0.1 + i * 0.185);
        if (!v.sousBavette(y)) k.coup([S(-0.07, y, 0.009 * u), S(0.02, y + 0.002 * u, 0.01 * u)], [0, 0, 1], 0.014 * u, haut.second, { poils: 3, varie: 0.3 });
      }
      for (const s of [-1, 1]) {
        const f = patronCol(c, s);
        k.fond(surface(f, 8, 3, { inverser: s < 0 }), haut.couleur);
        k.couvrir((x, t, p) => { f(x, t, p); p.y += 0.002 * u; p.z += 0.003 * u; }, ton(haut.couleur, 0.07), { largeur: 0.022 * u, longueur: 0.16 * u, inverser: s > 0, valeur: 0.06 });
      }
    }
    if (haut.col === 'rond') filer(k, encolure(c, 17), (p) => V(p.x, 0.35 * m.r.cou, p.z).normalize(), 0.022 * u, haut.type === 'tshirt' ? ton(haut.couleur, -0.07) : haut.second, { n: 22, poils: 4 });
    if (haut.col === 'roule') {
      const R = m.r.cou * 1.16 + 0.014 * u;
      const f = (a, t, p) => { const b = a * Math.PI * 2; p.set(Math.sin(b) * R, haut.y1 - C * 0.02 + t * C * 0.052, -C * 0.006 + Math.cos(b) * R); };
      k.fond(surface(f, 18, 2), haut.couleur);
      k.couvrir(f, ton(haut.couleur, 0.03), { largeur: 0.026 * u, longueur: 0.1 * u, boucle: true });
    }
    if (bas?.type === 'salopette') {
      const B = patronBavette(c, eh);
      k.fond(paroi(m.torse, { y0: B.y0, y1: B.y1, a0: -B.a, a1: B.a, enfle: (a, y) => eh(a, y) + 0.004 * u, nu: 12, nv: 8 }), bas.couleur);
      k.couvrir((x, w, p) => { const a = mix(-B.a, B.a, w); const y = mix(B.y1, B.y0, x); m.torse.point(a, y, p, eh(a, y) + 0.008 * u); }, bas.couleur, { ...etoffe, longueur: 0.2 * u, largeur: 0.034 * u });
      filer(k, B.poche, V(0, 0, 1), 0.009 * u, ton(bas.couleur, 0.06), { poils: 3, n: 16 });
      for (const b of B.bretelles) {
        k.fond(tube(b, [0.003 * u, 0.014 * u], { segL: 18, segR: 6, haut: V(0, 0, 1) }), bas.couleur);
        filer(k, b.map((p) => p.clone().add(V(0, 0.001 * u, 0))), (p) => V(p.x * 0.5, Math.max(0, p.y - m.yEpaule + C * 0.03) * 8, p.z).normalize(), 0.036 * u, ton(bas.couleur, 0.03), { n: 14, poils: 5 });
      }
      for (const p of B.boutons) k.coup([p.clone().add(V(-0.011 * u, 0, 0.004 * u)), p.clone().add(V(0.012 * u, 0.002 * u, 0.004 * u))], [0, 0, 1], 0.026 * u, v.accent, { poils: 4, valeur: 0.15 });
    }
  });

  for (const [q] of COTES) {
    k.suivre(att.bras(q), () => {
      const mb = v.bras[q];
      if (v.nues.bras) membrer(mb, 0.05, 1, 0, v.peau, chairs, CHAIR);
      const manche = (t1, e0, couleur, rayures) => {
        const e = (t) => e0 * (1 + 0.35 * lisse(0.4, 0, t)) + (t1 < 0.5 ? 0.008 * u : 0.001 * u);
        membrer(mb, 0, t1, e, couleur, { couleurPar: (x, w) => ton(couleur, 0.03 * Math.sin(w * 25 + x * 9)) });
        if (rayures) for (let i = 0; i < 8; i++) k.couvrir((a, x, p) => mb.point(-a * Math.PI * 2, mix(0.12, 0.9, (i + x * 0.45) / 8), p, e(0.3) + 0.011 * u), rayures, { largeur: 0.03 * u, longueur: 0.2 * u, boucle: true, varie: 0.35, penche: 0.1, v0: 0.2, v1: 0.8, inverser: true, poils: 6 });
        if (t1 > 0.5) for (const [t, a] of [[0.5, 0.5], [0.57, -0.4]]) filer(k, [0, 0.5, 1].map((x) => mb.point(a + x * 1.2, t + x * 0.03, V(), e(t) + 0.005 * u)), V(-Math.sin(a + 0.6), 0, Math.cos(a + 0.6)), 0.018 * u, ton(couleur, -0.045), { poils: 4, valeur: -0.12 });
      };
      if (!(veste && veste.manche > haut.manche)) manche(haut.manche, haut.enfle, haut.couleur, raye ? haut.second : null);
      if (veste?.manche) manche(veste.manche, veste.enfle, veste.couleur);
    });
  }

  if (veste) {
    k.suivre(veste.attache, () => {
      const N = patronVeste(c);
      k.fond(surface(N.pan(-0.003 * u), 40, 16), veste.couleur);
      k.fond(surface(N.pan(-0.008 * u), 40, 12, { inverser: true }), ton(veste.couleur, -0.06), { force: 0.5 });
      const pan = N.pan(0.003 * u);
      k.couvrir((x, w, p) => pan(w, 1 - x, p), veste.couleur, { ...etoffe, largeur: 0.05 * u, longueur: 0.36 * u, serre: 0.58, couleurPar: (x, w) => ton(veste.couleur, 0.035 * Math.sin(w * 34 + x * 3)) });
      for (const s of [-1, 1]) filer(k, N.bord(s, 9, 0.004 * u).reverse(), V(s * 0.25, 0, 1), 0.017 * u, ton(veste.couleur, 0.06), { n: 14, poils: 4, valeur: 0.1 });
      if (N.aRevers) for (const s of [-1, 1]) {
        const f = N.revers(s);
        k.fond(surface((x, t, p) => { f(x, t, p); p.z += 0.003 * u; }, 5, 8, { inverser: s < 0 }), veste.couleur);
        k.couvrir((x, w, p) => { f(w, 1 - x, p); p.z += 0.008 * u; }, ton(veste.couleur, 0.06), { largeur: 0.028 * u, longueur: 0.16 * u, inverser: s < 0, valeur: 0.08 });
      }
      if (N.aCol) {
        k.fond(surface(N.col, 20, 2), veste.couleur);
        k.couvrir((x, t, p) => { N.col(x, t, p); p.y += 0.004 * u; }, ton(veste.couleur, 0.05), { largeur: 0.026 * u, longueur: 0.14 * u });
      }
      if (veste.capuche) {
        k.fond(surface(N.capuche, 24, 8), veste.couleur);
        k.couvrir((x, t, p) => { N.capuche(x, t, p); p.multiplyScalar(1.002); }, ton(veste.couleur, 0.03), { largeur: 0.036 * u, longueur: 0.18 * u });
      }
      for (const p of N.boutons) k.coup([p.clone().add(V(-0.01 * u, 0, 0.006 * u)), p.clone().add(V(0.011 * u, 0.003 * u, 0.006 * u))], [p.x * 3, 0, 1], 0.024 * u, v.accent, { poils: 4, valeur: 0.12 });
      for (const p of N.poches) filer(k, p.map((q) => q.clone().multiplyScalar(1)), V(p[1].x, 0, p[1].z).normalize(), 0.016 * u, ton(veste.couleur, -0.1), { poils: 3, leve: 0.007 * u });
    });
  }
  if (v.echarpe) {
    k.suivre(att.rigide('poitrine'), () => {
      const E = patronEcharpe(c);
      for (const [i, t] of E.tours.entries()) {
        k.fond(tube(t, E.r * 1.15, { segL: 28, segR: 9 }), v.echarpe.couleur);
        for (const [dy, dr, val] of [[-0.012, 0.98, -0.12], [0, 1.16, 0.05], [0.013, 1.05, 0.16]]) filer(k, t.map((p) => V(p.x * (1 + (dr * E.r) / (m.r.cou * 1.45)), p.y + dy * u, (p.z + C * 0.006) * (1 + (dr * E.r) / (m.r.cou * 1.45)) - C * 0.006)), (p) => V(p.x, 0, p.z).normalize(), 0.024 * u, ton(v.echarpe.couleur, 0.03 * i), { n: 26, valeur: val, poils: 5 });
      }
      for (const p of E.pans) {
        k.fond(tube(p, [0.005 * u, E.large * 0.9], { segL: 12, segR: 8, haut: V(0, 0, 1) }), v.echarpe.couleur);
        for (const d of [-0.6, 0, 0.6]) filer(k, [...p, p[3].clone().add(V(0, -0.03 * u, 0))].map((q) => q.clone().add(V(d * E.large, 0, 0.008 * u))), V(d * 0.3, 0, 1), E.large * 0.85, ton(v.echarpe.couleur, 0.05 * d), { n: 8, poils: 6 });
      }
    });
  }

  const S = chaussure(m, v.chaussures.type);
  for (const [q] of COTES) {
    const pied = m.jambe[q][2];
    k.suivre(att.pied(q), () => k.en([pied.x, 0, pied.z], [0, 0, 0], () => {
      const cuir = v.chaussures.couleur;
      const claire = v.chaussures.type === 'baskets' ? '#efe4cf' : ton(cuir, -0.1);
      k.fond(surface(patronSemelle(S, u), 24, 5), claire);
      k.fond(paroi(S.vol, { y0: S.semelle * 0.8, y1: S.haut, enfle: -0.001 * u, nu: 24, nv: 12 }), cuir);
      k.couvrir((a, t, p) => S.vol.point(a * Math.PI * 2 - Math.PI, mix(0.004, S.semelle, t), p, 0.003 * u), claire, { largeur: 0.026 * u, longueur: 0.15 * u, boucle: true, varie: 0.4 });
      k.couvrir((a, t, p) => S.vol.point(a * Math.PI * 2 - Math.PI, mix(S.semelle, S.haut, t), p, 0.003 * u), cuir, { largeur: 0.036 * u, longueur: 0.16 * u, serre: 0.42, boucle: true, varie: 0.5 });
      filer(k, [-0.7, -0.2, 0.3].map((a) => S.vol.point(a, S.semelle * 1.9, V(), 0.007 * u)), V(0, 0.6, 0.8), 0.018 * u, ton(cuir, 0.16), { valeur: 0.25, poils: 4 });
      if (v.chaussures.type !== 'bottes') for (let i = 0; i < 3; i++) {
        const y = mix(S.semelle + (S.cou - S.semelle) * 0.6, S.cou * 0.98, i / 2);
        k.coup([-0.4, 0, 0.4].map((a) => S.vol.point(a, y + a * 0.006 * u, V(), 0.008 * u)), [0, 0.6, 0.8], 0.0085 * u, v.chaussures.type === 'baskets' ? v.accent : '#e8d8b6', { poils: 3, varie: 0.3 });
      }
    }));
  }
}

const touche = (k, pts, n, largeur, couleur, o = {}) => k.coup(pts, n, largeur, couleur, { leve: FIN, ...o });
const filerFin = (k, pts, n, largeur, couleur, o = {}) => filer(k, pts, n, largeur, couleur, { leve: FIN, ...o });

function tete(k, c) {
  const { m, T, h, adn, v, coiffure } = c;
  const f = m.face;
  k.fond(paroi(T, { nu: 34, nv: 26, pole: true, enfle: -0.004 * h }), v.peau, CHAIR);
  const rose = vers(v.peau, '#d4513b', 0.4);
  const froid = vers(fois(v.peau, 0.84), '#8a5f80', 0.1);
  const chaud = vers(fois(v.peau, 1.12), '#ffe2b0', 0.12);
  const S = (x, y, e = 0) => T.sur(x * h, y * h, e * h);
  const N = (p) => { const a = T.angleDe(p.x, p.y); return V(Math.sin(a), 0.05, Math.cos(a)); };
  // Première passe : les grands plans, en tournant autour du crâne.
  k.couvrir((a, t, p) => T.point(a * Math.PI * 2 - Math.PI, mix(0.02, 0.96, t) * h, p), v.peau, {
    largeur: 0.115 * h, longueur: 0.26 * h, boucle: true, serre: 0.36, varie: 0.38, poils: 7, valeur: 0.06,
    couleurPar: (u, w) => {
      const a = (((u % 1) + 1) % 1) * Math.PI * 2 - Math.PI;
      const y = mix(0.02, 0.96, w);
      const x = Math.abs(Math.sin(a)) * 0.36;
      if (Math.cos(a) < 0) return fois(v.peau, 0.9);
      const joue = Math.exp(-(((x - f.oeilX * 1.3) / 0.1) ** 2) - ((y - f.nezBas - 0.01) / 0.09) ** 2);
      const orbite = Math.exp(-(((x - f.oeilX) / 0.1) ** 2) - ((y - f.oeilY - 0.03) / 0.07) ** 2);
      return new THREE.Color(v.peau).lerp(rose, joue * (0.45 + 0.4 * adn.peau.rougeur)).lerp(froid, orbite * 0.4 + 0.3 * lisse(0.1, 0.02, y));
    },
  });
  for (const s of [-1, 1]) {
    const { p, o, rot } = patronOreille(c, s);
    k.fond(placer(ellipsoide(o * 0.36, o * 0.95, o * 0.66, { nu: 12, nv: 10 }), p.toArray(), rot), v.peau, CHAIR);
    k.en(p.toArray(), rot, () => {
      touche(k, [0.4, 1.2, 2, 2.8, 3.6].map((a) => V(s * o * 0.36, Math.sin(a) * o * 0.78, -Math.cos(a) * o * -0.5)), [s, 0, 0.15], o * 0.42, ton(v.peau, 0.02), { poils: 4, varie: 0.5, valeur: 0.08 });
      touche(k, [[s * o * 0.4, o * 0.35, 0.05 * o], [s * o * 0.4, -o * 0.3, 0.02 * o]], [s, 0, 0.1], o * 0.4, rose, { poils: 4, valeur: -0.1 });
    });
  }
  // Orbites, pommettes, menton : le visage se construit par plans.
  for (const s of [-1, 1]) {
    touche(k, [-0.95, -0.3, 0.4, 1].map((t) => S(s * (f.oeilX + t * f.oeilR), f.oeilY + f.oeilR * 1.32 - 0.012 * t * t, 0.006)), [s * 0.35, 0.3, 1], 0.062 * h, vers(fois(v.peau, 0.84), '#8a5a63', 0.12), { poils: 5, varie: 0.4, valeur: -0.05 });
    filerFin(k, [S(s * 0.1, f.nezBas + 0.03, 0.008), S(s * 0.17, f.nezBas + 0.005, 0.009), S(s * 0.24, f.nezBas + 0.04, 0.007)], N, 0.075 * h, vers(v.peau, rose, 0.4 + 0.3 * adn.peau.rougeur), { poils: 6, valeur: 0.05 });
    filerFin(k, [S(s * 0.13, f.nezBas + 0.075, 0.011), S(s * 0.2, f.nezBas + 0.075, 0.011)], N, 0.036 * h, chaud, { poils: 5, valeur: 0.2 });
  }
  filerFin(k, [S(-0.07, 0.075, 0.006), S(0, 0.066, 0.008), S(0.07, 0.075, 0.006)], N, 0.062 * h, vers(v.peau, chaud, 0.6), { poils: 5, valeur: 0.12 });
  filerFin(k, [S(-0.13, 0.68, 0.006), S(0, 0.7, 0.007), S(0.14, 0.68, 0.006)], N, 0.085 * h, vers(v.peau, chaud, 0.7), { poils: 6, valeur: 0.12 });

  // Nez : volume ébauché, une arête claire, un flanc froid, une pointe rosée.
  const nez = dessinNez(c);
  k.fond(grille(12, 14, (x, t, p) => { nez(x, t, p); p.z -= 0.003 * h; }, { inverser: true }), v.peau, { force: 0.76 });
  const surNez = (x, t0, t1, e = 0.003) => [0, 0.33, 0.66, 1].map((t) => { const p = nez(x, mix(t0, t1, t)); p.z += e * h; return p; });
  const large = f.nezL * h;
  touche(k, surNez(0.2, 0.05, 0.86), [-0.75, 0, 0.65], large * 0.85, fois(v.peau, 0.95), { poils: 4, varie: 0.4 });
  touche(k, surNez(0.8, 0.05, 0.86), [0.75, 0, 0.65], large * 0.85, froid, { poils: 4, varie: 0.4, valeur: -0.05 });
  touche(k, surNez(0.5, 0.02, 0.72, 0.005), [0, 0.1, 1], large * 0.72, chaud, { poils: 4, varie: 0.3, valeur: 0.18 });
  touche(k, [nez(0.28, 0.72), nez(0.5, 0.75), nez(0.72, 0.72)].map((p) => p.add(V(0, 0, 0.006 * h))), [0, 0.1, 1], large * 0.95, vers(v.peau, rose, 0.5), { poils: 5, varie: 0.4, valeur: 0.08 });
  touche(k, [nez(0.42, 0.62), nez(0.54, 0.7)].map((p) => p.add(V(0, 0, 0.009 * h))), [0, 0.3, 1], large * 0.36, '#fff3da', { poils: 3, varie: 0.2, valeur: 0.2 });
  filerFin(k, [S(-f.nezL * 0.8, f.nezBas - 0.012, 0.01), S(0, f.nezBas - 0.022, 0.02), S(f.nezL * 0.8, f.nezBas - 0.012, 0.01)], V(0, -0.5, 1), 0.022 * h, vers(v.peau, '#6b2c33', 0.5), { poils: 4, valeur: -0.3 });

  if (adn.signes.rides > 0.3) {
    const r = adn.signes.rides;
    const creux = vers(v.peau, '#6b3340', 0.36);
    for (const s of [-1, 1]) {
      filerFin(k, [S(s * 0.095, f.nezBas - 0.005, 0.011), S(s * 0.145, f.boucheY + 0.05, 0.012), S(s * 0.15, f.boucheY - 0.02, 0.01)], N, 0.016 * h * (0.7 + r * 0.6), creux, { poils: 3, valeur: -0.12 });
      if (r > 0.5) for (const d of [0.012, -0.012]) filerFin(k, [S(s * (f.oeilX + 0.1), f.oeilY + d, 0.008), S(s * (f.oeilX + 0.145), f.oeilY + d * 2.4, 0.008)], N, 0.01 * h, creux, { poils: 3, valeur: -0.1 });
    }
    if (r > 0.55) for (const y of [0.66, 0.705]) filerFin(k, [S(-0.13, y, 0.011), S(0, y + 0.012, 0.012), S(0.14, y, 0.011)], N, 0.012 * h, creux, { poils: 3, valeur: -0.1 });
  }
  if (adn.signes.rousseur) for (let i = 0; i < Math.round(16 * adn.signes.rousseur); i++) {
    const [x, y] = [k.alea.signe() * k.alea.entre(0.05, 0.24), f.nezBas + k.alea.entre(0, 0.1)];
    const p = S(x, y, 0.014);
    touche(k, [p, p.clone().add(V(0.011 * h, 0.003 * h, 0))], N(p), 0.011 * h, vers(v.peau, '#8a3b1c', 0.55), { poils: 3, varie: 0.4 });
  }
  if (adn.signes.grain) { const p = S(adn.signes.grain * 0.18, f.boucheY + 0.07, 0.012); touche(k, [p, p.clone().add(V(0.014 * h, 0, 0))], N(p), 0.015 * h, '#4c2a26', { poils: 3 }); }

  // Cheveux : masse sombre, puis de longs coups qui suivent chaque mèche.
  const { calotte, meches, boules } = coiffure;
  const couleur = adn.cheveux.couleur;
  const { coupe } = adn.cheveux;
  const dehors = (p) => p.clone().sub(V(0, Math.min(p.y, 0.55 * h), -0.03 * h)).normalize();
  const reflet = vers(couleur, '#ffe0a8', 0.04 + 0.3 * clarte(couleur));
  if (calotte) {
    const cal = patronCalotte(c);
    const teinte = coupe === 'rase' ? vers(v.peau, couleur, 0.62) : couleur;
    k.fond(surface(cal, 44, 14), teinte, POIL);
    if (coupe === 'rase') k.couvrir((a, t, p) => { cal(a, t * 0.98, p); }, teinte, { largeur: 0.07 * h, longueur: 0.18 * h, boucle: true, varie: 0.6 });
    if (coupe === 'afro') for (let i = 0; i < 300; i++) {
      const p = V();
      cal(k.alea(), 1 - Math.sqrt(1 - ((i + 0.5) / 300) * 0.96), p);
      const n = dehors(p);
      const x = V().crossVectors(V(0, 1, 0), n).normalize();
      const y = V().crossVectors(n, x);
      const a0 = k.alea.entre(0, 6.28);
      const r = k.alea.entre(0.022, 0.04) * h;
      filerFin(k, [0, 1, 2, 3].map((j) => p.clone().addScaledVector(n, 0.014 * h).addScaledVector(x, Math.cos(a0 + j * 0.95) * r).addScaledVector(y, Math.sin(a0 + j * 0.95) * r)), n, 0.032 * h, i % 5 === 0 ? reflet : couleur, { poils: 4, n: 4, valeur: k.alea.entre(-0.15, 0.2) });
    }
  }
  for (const q of meches) {
    if (q.zone === 'tresse') {
      const cr = new THREE.CatmullRomCurve3(q.pts);
      k.fond(tube(q.pts, (t) => q.l * 0.42 * (1 - 0.3 * t), { segL: 12, segR: 8 }), couleur, POIL);
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) {
        const p = cr.getPoint((i + 0.4) / 9);
        const w = q.l * 0.52 * (1 - 0.3 * (i / 9));
        filerFin(k, [p.clone().add(V(s * w, w * 0.5, w * 0.35)), p.clone().add(V(s * w * 0.45, 0, w * 0.95)), p.clone().add(V(-s * w * 0.15, -w * 0.6, w * 0.95))], V(s * 0.3, 0, 1), w * 0.85, s > 0 ? couleur : ton(couleur, 0.05), { poils: 5, valeur: s > 0 ? 0 : 0.14 });
      }
      continue;
    }
    k.fond(tube(q.pts, (t) => { const e = Math.min(1, 0.5 + t * 2.2) * (1 - 0.6 * lisse(0.6, 1, t)); return [q.e * 0.42 * e, q.l * 0.42 * e]; }, { segL: 8, segR: 6, haut: dehors(q.pts[1]) }), couleur, POIL);
    const { pts, N: R, B } = reperes(courbe(q.pts), 7, dehors(q.pts[1]));
    const nb = q.zone === 'tiree' ? 3 : 3;
    for (let i = 0; i < nb; i++) {
      const d = (i / (nb - 1) - 0.5) * 2;
      const l = pts.map((p, j) => p.clone().addScaledVector(B[j], d * q.l * 0.34 * (1 - 0.45 * (j / 7))).addScaledVector(R[j], q.e * (0.42 + 0.2 * (1 - d * d))));
      touche(k, l, l.map((p) => dehors(p)), q.l * k.alea.entre(0.36, 0.52), k.alea.chance(0.16) ? reflet : ton(couleur, k.alea.entre(-0.03, 0.035)), { poils: 6, varie: 0.45, valeur: 0.1 * d + (q.rang === 1 ? 0.1 : 0), franc: 0.1 });
    }
  }
  for (const b of boules) {
    const n = dehors(b.c);
    const x = V().crossVectors(V(0, 1, 0), n).normalize();
    const y = V().crossVectors(n, x);
    if (b.genre === 'lien') { k.rond(b.r, b.r * 0.7, b.r, b.c.toArray(), v.accent, { largeur: 0.03 * h, longueur: 0.07 * h }); continue; }
    k.fond(placer(ellipsoide(b.r * 0.64, b.r * 0.64, b.r * 0.64, { nu: 10, nv: 8 }), b.c.toArray()), couleur, POIL);
    const petite = b.genre === 'boucle';
    // [rayon de l'arc, largeur, clarté] : un tour large, un tour serré, un éclat.
    const anneaux = petite ? [[0.92, 0.72, -0.02], [0.62, 0.66, 0.02], [0.26, 0.6, 0.06]] : [[0.98, 0.42, -0.02], [0.72, 0.42, 0.01], [0.45, 0.4, 0.04], [0.18, 0.4, 0.07]];
    for (const [i, [r, w, l]] of anneaux.entries()) {
      const a0 = (b.a || 0) * 3 + i * 2.1;
      const arc = petite ? 4.6 - i * 0.7 : 6;
      const pts = Array.from({ length: 8 }, (_, j) => { const a = a0 + (b.sens || 1) * (j / 7) * arc; const q = r * b.r; return b.c.clone().addScaledVector(x, Math.cos(a) * q).addScaledVector(y, Math.sin(a) * q).addScaledVector(n, b.r * 0.86 * Math.sqrt(Math.max(0.04, 1 - r * r * 0.94)) + 0.008 * h); });
      filerFin(k, pts, (p) => p.clone().sub(b.c).normalize().add(n).normalize(), b.r * w, i === anneaux.length - 1 ? vers(couleur, reflet, 0.7) : ton(couleur, l + k.alea.entre(-0.02, 0.02)), { poils: 5, n: 9, valeur: i * 0.07, varie: 0.4 });
    }
  }

  if (adn.pilosite.type !== 'aucune') {
    const B = patronBarbe(c);
    const poil = adn.pilosite.couleur;
    if (B.type === 'naissante') k.couvrir((x, t, p) => { B.surface(x, t, p); p.z += 0.01 * h; }, vers(v.peau, poil, 0.42), { largeur: 0.05 * h, longueur: 0.14 * h, inverser: true, varie: 0.5, valeur: -0.08 });
    else if (B.type !== 'moustache') {
      k.fond(surface((x, t, p) => { B.surface(x, t, p); p.z += 0.004 * h; }, 28, 10, { inverser: true }), poil, POIL);
      const nb = B.type === 'bouc' ? 10 : 34;
      for (let r = 0; r < 2; r++) for (let i = 0; i < nb; i++) {
        const x = (i + 0.5 + k.alea.entre(-0.3, 0.3)) / nb;
        const [t0, t1] = r ? [0.02, 0.5] : [0.38, 1.02];
        const pts = [0, 0.33, 0.66, 1].map((t) => { const p = V(); B.surface(borne(x), borne(mix(t0, t1, t)), p); return p.add(V(0, -0.015 * h * t, 0.013 * h)); });
        filerFin(k, pts, (p) => V(p.x * 1.2, -0.1 * h, 0.3 * h).normalize(), 0.042 * h, k.alea.chance(0.2) ? vers(poil, '#ffe0a8', 0.12) : ton(poil, k.alea.entre(-0.03, 0.04)), { poils: 5, n: 4 });
      }
    }
    if (B.aMoustache) for (const s of [-1, 1]) for (const d of [0.012, -0.004]) filerFin(k, B.moustache(s).map((p) => p.add(V(0, d * h, 0.012 * h))), V(s * 0.3, 0.1, 1), 0.036 * h, ton(poil, d * 4), { poils: 5, valeur: d * 8 });
  }
  if (adn.signes.lunettes !== 'aucune') {
    const L = patronLunettes(c, 0.07);
    const noir = '#2f2733';
    for (const q of L.cotes) {
      const n = 15;
      const l = q.cercle(n);
      k.fond(tube(q.cercle(25), 0.0085 * h, { segL: 32, segR: 5 }), noir, { force: 0.8 });
      for (const [a, b] of [[0, 8], [7, 14]]) filerFin(k, l.slice(a, b + 1).map((p) => p.clone().add(V(0, 0, 0.007 * h))), V(q.s * 0.2, 0.1, 1), 0.021 * h, noir, { poils: 3, n: 10, varie: 0.4 });
      filerFin(k, [q.centre.clone().add(V(-L.r * 0.45, L.r * 0.1, 0.004 * h)), q.centre.clone().add(V(-L.r * 0.05, L.r * 0.5, 0.004 * h))], V(0, 0, 1), 0.016 * h, '#fffdf4', { poils: 3, varie: 0.1, valeur: 0.3 });
      k.fond(tube(q.branche, 0.008 * h, { segL: 8, segR: 5 }), noir, { force: 0.8 });
    }
    filerFin(k, L.pont, V(0, 0.2, 1), 0.02 * h, noir, { poils: 3, varie: 0.4 });
  }
  if (v.coiffe) {
    const O = patronCoiffe(c);
    const base = v.coiffe.couleur;
    const P = (q, nu, nv, o = {}, inv = false) => {
      k.fond(surface(q.fn, nu, nv, { inverser: inv }), base);
      k.couvrir((a, t, p) => { q.fn(a, t, p); }, ton(base, q.ton), { largeur: 0.075 * h, longueur: 0.22 * h, boucle: true, inverser: inv, ...o });
    };
    P(O.calot, 40, 14, { v1: 0.985 });
    if (O.bord) P(O.bord, 40, 5, O.type === 'chapeau' ? { largeur: 0.07 * h } : { largeur: 0.055 * h }, O.type === 'chapeau');
    if (O.pompon) for (let i = 0; i < 46; i++) {
      const y = 1 - (2 * (i + 0.5)) / 46;
      const n = V(Math.cos(i * 2.4) * Math.sqrt(1 - y * y), y, Math.sin(i * 2.4) * Math.sqrt(1 - y * y));
      const p = O.pompon.c.clone().addScaledVector(n, O.pompon.r);
      const q = V().crossVectors(n, V(0.3, 1, 0.1)).normalize();
      touche(k, [p.clone().addScaledVector(q, -0.03 * h), p.clone().addScaledVector(n, 0.012 * h), p.clone().addScaledVector(q, 0.03 * h)], n, 0.04 * h, '#efe4cf', { poils: 4 });
    }
    if (O.visiere) {
      k.fond(surface(O.visiere.fn, 18, 5, { inverser: true }), base);
      k.couvrir((x, t, p) => { O.visiere.fn(x, t, p); p.y += 0.004 * h; }, ton(base, -0.05), { largeur: 0.06 * h, longueur: 0.2 * h, inverser: true });
    }
    if (O.ruban) k.couvrir((a, t, p) => { O.ruban.fn(a, t, p); }, ton(base, -0.24), { largeur: 0.05 * h, longueur: 0.24 * h, boucle: true });
    if (O.queue) touche(k, [O.queue.clone().add(V(0, -0.02 * h, 0)), O.queue.clone().add(V(0.008 * h, 0.035 * h, 0))], [0, 0.3, 1], 0.03 * h, base, { poils: 3 });
  }
}

const face = (c, x, y) => { const a = c.T.angleDe(x, y); return V(Math.sin(a) * 0.8, 0, Math.cos(a)); };

function oeil(k, c, { cote, etat, ouverture, x, y, r, dessin }) {
  const { T, h, v, adn } = c;
  const P = ([a, b], e) => T.sur(x + cote * a * h, y + b * h, e * h);
  const n = face(c, x, y);
  const cil = '#2b2130';
  const fem = adn.genre === 'f';
  if (ouverture > 0) {
    // Blanc de l'œil : deux touches gris rosé, jamais du blanc pur.
    const milieu = (t) => dessin.haut.map(([a, b], i) => [a, mix(dessin.bas[i][1], b, t)]);
    const g = r * (etat === 'mi' ? 0.95 : 1.35);
    touche(k, milieu(0.5).slice(1, 18).filter((_, i) => i % 3 === 0).map((q) => P(q, 0.0105)), n, g, '#efe6dd', { poils: 6, varie: 0.15, valeur: 0.1, franc: 0.35 });
    // Paupière supérieure et pli.
    touche(k, dessin.haut.filter((_, i) => i % 3 === 0).map(([a, b]) => P([a, b + 0.017], 0.014)), n, 0.03 * h, vers(fois(v.peau, 0.9), '#8a5a63', 0.1), { poils: 4, varie: 0.3, valeur: 0.02 });
    touche(k, dessin.haut.filter((_, i) => i % 2 === 0).map((q) => P(q, 0.018)), n, 0.0215 * h * (fem ? 1.15 : 0.9), cil, { poils: 4, varie: 0.3, valeur: -0.1, franc: 0.2 });
    if (fem) touche(k, [P(dessin.haut[16], 0.018), P([dessin.haut[18][0] + 0.02, dessin.haut[18][1] + 0.026], 0.017)], n, 0.017 * h, cil, { poils: 3, varie: 0.2 });
    touche(k, dessin.bas.slice(3, 17).filter((_, i) => i % 3 === 0).map(([a, b]) => P([a, b - 0.004], 0.013)), n, 0.013 * h, vers(v.peau, '#7a3b40', 0.42), { poils: 3, varie: 0.3 });
    return;
  }
  const s = etat === 'plisse' ? 1 : -1;
  touche(k, [-1, -0.4, 0.3, 1].map((t) => T.sur(x + t * r, y + 0.1 * r, 0.011 * h)), n, r * 1.3, vers(fois(v.peau, 0.92), '#8a5a63', 0.08), { poils: 6, varie: 0.3, valeur: 0.04 });
  touche(k, [-1, -0.6, -0.2, 0.2, 0.6, 1].map((t) => T.sur(x + t * r * 1.12, y + ((s > 0 ? -0.05 : -0.22) + s * (1 - t * t) * 0.44) * r, 0.018 * h)), n, 0.02 * h, cil, { poils: 4, varie: 0.2, valeur: -0.1 });
}

function regard(k, c, { etat, x, y, r }) {
  const { T, h, adn } = c;
  const n = face(c, x, y);
  const ri = r * (etat === 'large' ? 0.52 : 0.62);
  const cy = etat === 'mi' ? -0.2 * r : -0.02 * r;
  const plafond = (etat === 'mi' ? 0.2 : etat === 'large' ? 1.1 : 0.84) * r;
  /** Disque peint en passes horizontales, rogné par la paupière. */
  const disque = (dx, dy, rr, e, couleur, o = {}) => {
    const rangs = 4;
    for (let i = 0; i < rangs; i++) {
      const w = ((i + 0.5) / rangs) * 2 - 1;
      const py = cy + dy + w * rr * 0.8;
      if (py > plafond) continue;
      const demi = rr * Math.sqrt(1 - (w * 0.88) ** 2);
      touche(k, [-1, 0, 1].map((t) => T.sur(x + dx + t * demi, y + py, e * h)), n, rr * 0.62, couleur, { poils: 4, varie: 0.12, franc: 0.55, ...o });
    }
  };
  disque(0, 0, ri, 0.0165, vers(adn.yeux.couleur, '#1d1626', 0.55));
  disque(0, -0.06 * ri, ri * 0.8, 0.0185, ton(adn.yeux.couleur, 0.05), { valeur: 0.1 });
  disque(0, 0, ri * 0.44, 0.0205, '#17111c', { valeur: -0.2 });
  touche(k, [-0.5, 0, 0.5].map((t) => T.sur(x + ri * (0.34 + t * 0.42), y + cy + ri * (etat === 'mi' ? 0.08 : 0.42), 0.0235 * h)), n, ri * 0.42, '#fffef8', { poils: 4, valeur: 0.4, varie: 0, franc: 0.3 });
}

function sourcil(k, c, { cote, origine }) {
  const { h, adn } = c;
  const e = 0.032 * h * (1 + 0.45 * adn.sourcils.epaisseur);
  const couleur = ton(adn.cheveux.couleur, adn.cheveux.couleur === '#dcd9d4' ? -0.22 : -0.1);
  const l = patronSourcil(c, cote, origine, 0.017, 6);
  const n = face(c, origine.x, origine.y);
  touche(k, l, n, e, couleur, { poils: 6, varie: 0.4, valeur: -0.06, franc: 0.15 });
  touche(k, l.slice(1, 4).map((p) => p.clone().add(V(0, 0.005 * h, 0.004 * h))), n, e * 0.5, ton(couleur, 0.06), { poils: 4, varie: 0.4 });
}

function bouche(k, c, { nom, ligne, contour, dents, langue, l, y }) {
  const { T, h, v, adn } = c;
  const levre = vers(v.peau, '#a83632', 0.42 + 0.2 * Math.max(0, adn.bouche.levres));
  const plein = 0.024 * h * (1 + 0.5 * adn.bouche.levres);
  const P = (a, b, e) => T.sur(a, b, e * h);
  const n = V(0, 0, 1);
  if (!contour) {
    const cr = new THREE.CatmullRomCurve3(ligne.map(([a, b]) => V(a, b, 0)));
    const L = Array.from({ length: 9 }, (_, i) => cr.getPoint(i / 8));
    touche(k, L.slice(1, 8).map((p, i) => P(p.x, p.y + plein * 0.42 * Math.sin(((i + 1) / 8) * Math.PI), 0.011)), n, plein * 0.95, ton(levre, -0.05), { poils: 5, varie: 0.3 });
    touche(k, L.slice(1, 8).map((p, i) => P(p.x * 0.92, p.y - plein * 0.55 * Math.sin(((i + 1) / 8) * Math.PI), 0.0115)), n, plein * 1.15, levre, { poils: 5, varie: 0.3, valeur: 0.1 });
    touche(k, L.map((p) => P(p.x, p.y, 0.0165)), n, 0.0115 * h, '#54212b', { poils: 3, varie: 0.2, valeur: -0.1 });
    touche(k, [P(-l * 0.25, y - plein * 1.1, 0.014), P(l * 0.2, y - plein * 1.1, 0.014)], n, plein * 0.4, vers(levre, '#ffe2c8', 0.5), { poils: 3, varie: 0.2, valeur: 0.2 });
    return;
  }
  const ys = contour.map((q) => q[1]);
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const xs = Math.max(...contour.map((q) => q[0]));
  const H = y1 - y0;
  const cr = new THREE.CatmullRomCurve3(contour.map(([a, b]) => V(a, b, 0)), true);
  // Le dedans d'abord, puis dents, langue, et les lèvres par-dessus.
  for (const t of [0.28, 0.72]) {
    const demi = xs * Math.sqrt(Math.max(0.1, 1 - (t - (nom === 'rire' ? 0.9 : 0.55)) ** 2 * 1.8)) * 0.86;
    touche(k, [-1, -0.3, 0.3, 1].map((q) => P(q * demi, y0 + H * t, 0.011)), n, H * 0.66, '#3e131f', { poils: 5, varie: 0.1, valeur: -0.2, franc: 0.5 });
  }
  if (langue) touche(k, [-0.45, 0, 0.45].map((q) => P(q * xs, y0 + H * 0.24, 0.0145)), n, H * 0.34, '#c25650', { poils: 4, varie: 0.2, franc: 0.3 });
  if (dents) touche(k, [-0.82, -0.3, 0.3, 0.82].map((q) => P(q * xs, (nom === 'crispee' ? y0 + H * 0.5 : y1 - H * 0.2) - (nom === 'rire' ? 0.02 * h * (1 - q * q) : 0), 0.0165)), n, H * (nom === 'crispee' ? 0.6 : 0.3), '#fbf3e2', { poils: 5, varie: 0.1, valeur: 0.1, franc: 0.5 });
  const pts = cr.getPoints(24);
  for (const [a, b, val] of [[0, 12, 0], [12, 24, 0.12]]) touche(k, pts.slice(a, b + 1).filter((_, i) => i % 2 === 0).map((p) => P(p.x, p.y, 0.019)), n, plein * 0.86, levre, { poils: 4, varie: 0.3, valeur: val, franc: 0.4 });
}

function main(k, c, { cote, forme }) {
  const D = dessinMain(c.m, cote, forme);
  const { M } = D;
  const peau = c.v.peau;
  const [a, b, d] = D.paume.demi;
  k.fond(placer(ellipsoide(a * 1.25, b * 1.08, d * 1.02, { e1: 0.7, e2: 0.7, nu: 14, nv: 10 }), D.paume.centre), peau, CHAIR);
  k.fond(tube([[0, 0.1 * M, 0], [0, -0.14 * M, 0]], 0.1 * M, { segL: 3, segR: 9 }), peau, CHAIR);
  for (const s of [-1, 1]) for (const z of [-0.62, 0, 0.62]) k.coup([0.1, -0.16, -0.38, -0.56].map((y) => V(s * a * 1.32 * Math.sqrt(1 - z * z * 0.6), y * M, z * d * (y > 0 ? 0.5 : 1))), [s, 0, z * 0.7], d * 0.82, ton(peau, s === cote ? 0.02 : -0.03), { poils: 5, varie: 0.5, valeur: 0.06 });
  for (const q of [...D.doigts, D.pouce]) {
    k.fond(tube(q.pts, (t) => q.r * (0.95 - 0.2 * t), { segL: 8, segR: 7 }), peau, CHAIR);
    for (const s of [-1, 1]) k.coup(q.pts.map(([x, y, z]) => V(x + s * q.r * 0.95, y, z)), [s, 0, 0.35], q.r * 1.75, s === cote ? ton(peau, 0.03) : vers(peau, '#d4513b', 0.12), { poils: 4, varie: 0.5, valeur: 0.05 });
    k.coup(q.pts.map(([x, y, z]) => V(x, y, z + q.r * 0.92)), [0, 0, 1], q.r * 1.5, peau, { poils: 4, varie: 0.4, valeur: 0.08 });
  }
}

export default {
  silhouette: { tete: 1.32, membres: 1.04, mains: 1.1, pieds: 1.12, yeux: 1.06 },
  coiffure: { densite: 0.8, volume: 1.05 },
  corps, tete, oeil, regard, sourcil, bouche, main,
};
