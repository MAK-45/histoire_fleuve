/**
 * Personnages en pâte à modeler : grosse tête, boules et boudins. Un pull est une pile de
 * colombins, les cheveux sont roulés un par un, les yeux sont des billes enfoncées au pouce.
 */
import * as THREE from 'three';
import { borne, lisse, mix, V } from '../../moteur/geo.js';
import { chaussure } from '../gabarit.js';
import { dessinMain, gaine, paroi, pastille } from '../vetements.js';
import { cercle, COTES, encolure, patronBarbe, patronBavette, patronCalotte, patronCoiffe, patronCol, patronEcharpe, patronLunettes, patronOreille, patronSemelle, patronSourcil, patronVeste, sousLaCoiffe, surface } from '../patrons.js';

const ton = (c, l, s = 0) => {
  const x = new THREE.Color(c);
  const h = x.getHSL({});
  return x.setHSL(h.h, borne(h.s + s), borne(h.l + l));
};
const vers = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const FIN = { bosse: 0.0016, pouces: 1, profond: 0.002, rayonPouce: 0.014, irreg: 0.05 };

function corps(k, c) {
  const { m, v, att } = c;
  const { u, haut, bas, jupe, veste } = v;
  const C = m.C;
  const press = { bosse: 0.0045 * u, freq: 9, profond: 0.005 * u, rayonPouce: 0.026 * u };

  k.suivre(att.rigide('cou'), () => k.boudin([[0, m.yCou - C * 0.06, -C * 0.01], [0, m.yCou, -C * 0.008], [0, C + m.hT * 0.16, m.teteZ - m.hT * 0.05]], m.r.cou * 1.15, v.peau, { segL: 12, segR: 16, ...press }));

  for (const [q] of COTES) {
    k.suivre(att.jambe(q), () => {
      const mb = v.jambes[q];
      if (v.nues.jambes) k.presser(gaine(mb, { t0: 0.02, t1: 0.99, nu: 18, nv: 24 }), v.peau, { ...press, pouces: 3 });
      if (!bas) return;
      const e = (t) => bas.ample(t) + 0.004 * u * Math.sin(t * 60) * Math.exp(-(((t - 0.5) / 0.09) ** 2));
      k.presser(gaine(mb, { t0: 0, t1: bas.jambe, enfle: e, nu: 22, nv: 40, dome: true }), bas.couleur, { ...press, pouces: 6 });
      // Revers roulé.
      if (!bas.rentre) k.boudin(cercle((a) => mb.point(a, bas.jambe - 0.01, V(), e(bas.jambe) + 0.003 * u), 17), 0.0125 * u, ton(bas.couleur, 0.03), { segL: 36, segR: 9, ...FIN });
    });
  }
  if (bas) k.suivre(att.torse, () => k.presser(paroi(m.torse, { y0: bas.y0, y1: bas.y1, enfle: bas.enfle * 0.85, nu: 34, nv: 12 }), bas.couleur, { ...press, pouces: 4 }));
  if (jupe) {
    k.suivre(jupe.attache, () => {
      const plis = (a, y) => 0.017 * u * Math.sin(a * 10) * lisse(jupe.y1, jupe.y0, y);
      k.presser(paroi(jupe.vol, { y0: jupe.y0, y1: jupe.y1, enfle: plis, nu: 90, nv: 20 }), jupe.couleur, { ...press, pouces: 6 });
      k.boudin(cercle((a) => jupe.vol.point(a, jupe.y0, V(), plis(a, jupe.y0)), 60), 0.009 * u, jupe.couleur, { segL: 110, segR: 8, ...FIN });
      if (jupe.robe) k.boudin(cercle((a) => m.torse.point(a, m.yTaille + C * 0.004, V(), 0.018 * u), 21), 0.012 * u, v.accent, { segL: 44, segR: 9, ...FIN });
    });
  }

  const eh = (a, y) => haut.enfle + haut.evase(y) + 0.003 * u;
  k.suivre(att.torse, () => {
    const S = (a, y, e = 0) => m.torse.point(a, y, V(), eh(a, y) + e);
    const tricot = haut.type === 'pull' || haut.type === 'roule';
    k.presser(paroi(m.torse, { y0: haut.y0, y1: haut.y1, enfle: (a, y) => eh(a, y) - (tricot ? 0.006 * u : 0), nu: 38, nv: 26 }), tricot ? ton(haut.couleur, -0.05) : haut.couleur, { ...press, pouces: tricot ? 0 : 7 });
    if (tricot) {
      // Pull monté au colombin : un boudin par rang.
      const pas = 0.021 * u;
      const n = Math.floor((haut.y1 - haut.y0 - C * 0.012) / pas);
      for (let i = 0; i <= n; i++) {
        const y = haut.y0 + i * pas;
        k.boudin(cercle((a) => S(a, y, -0.0045 * u), 21), pas * 0.56, i < 2 && haut.type === 'pull' ? haut.second : haut.couleur, { segL: 46, segR: 8, ...FIN, melange: 0.09 });
      }
    }
    if (haut.type === 'mariniere') for (let i = 0; i < 7; i++) k.boudin(cercle((a) => S(a, mix(haut.y0 + C * 0.02, m.yEpaule - C * 0.01, i / 6), -0.002 * u), 21), 0.0088 * u, haut.second, { segL: 46, segR: 8, ...FIN });
    if (haut.type === 'chemise') {
      k.boudin([0.02, 0.35, 0.7, 0.97].map((t) => S(0.05, mix(haut.y0, haut.y1 - C * 0.02, t), -0.002 * u)), 0.007 * u, ton(haut.couleur, -0.06), { segL: 26, segR: 8, ...FIN });
      for (let i = 0; i < 4; i++) k.boule(0.0105 * u, 0.0105 * u, 0.0065 * u, S(-0.09, mix(haut.y0, haut.y1, 0.14 + i * 0.21), 0.003 * u).toArray(), haut.second, { nu: 14, nv: 10, ...FIN });
      k.presser(surface((x, t, p) => S(mix(0.36, 0.76, x), m.yPoitrine + C * (0.02 - 0.055 * t), 0.006 * u * Math.min(1, 5 * x, 5 * (1 - x), 5 * t, 5 * (1 - t))).toArray().forEach((q, i) => p.setComponent(i, q)), 8, 8, { inverser: true }), ton(haut.couleur, 0.03), { ...FIN });
    }
    if (haut.col === 'rond') k.boudin(encolure(c, 17), 0.0135 * u, haut.type === 'mariniere' || haut.type === 'pull' ? haut.second : ton(haut.couleur, -0.05), { segL: 34, segR: 10, ...FIN });
    if (haut.col === 'roule') for (const [y, r] of [[-0.012, 0.016], [0.008, 0.018], [0.028, 0.016]]) k.boudin(cercle((a) => V(Math.sin(a) * (m.r.cou * 1.2 + 0.013 * u), haut.y1 + C * y, -C * 0.006 + Math.cos(a) * (m.r.cou * 1.2 + 0.013 * u)), 15), r * u, haut.couleur, { segL: 32, segR: 9, ...FIN });
    if (haut.col === 'chemise') for (const s of [-1, 1]) {
      const f = patronCol(c, s);
      const pts = [0.02, 0.3, 0.6, 0.95].map((x) => { const p = V(); f(x, 0.5, p); return p; });
      k.boudin(pts, (t) => [0.009 * u, (0.03 - 0.012 * t) * u], ton(haut.couleur, 0.04), { segL: 18, segR: 10, haut: V(0, 0, 1), ...FIN });
    }
    if (bas?.type === 'salopette') {
      const B = patronBavette(c, eh);
      k.presser(paroi(m.torse, { y0: B.y0, y1: B.y1, a0: -B.a, a1: B.a, enfle: (a, y) => eh(a, y) + (tricot ? 0.012 : 0.007) * u, nu: 16, nv: 14 }), bas.couleur, { ...press, pouces: 2 });
      k.boudin([[-B.a, B.y0], [-B.a, B.y1], [-B.a * 0.5, B.y1 + 0.002], [B.a * 0.5, B.y1 + 0.002], [B.a, B.y1], [B.a, B.y0]].map(([a, y]) => S(a, y, 0.006 * u)), 0.0095 * u, ton(bas.couleur, 0.03), { segL: 50, segR: 8, ...FIN });
      for (const b of B.bretelles) k.boudin(b, [0.008 * u, 0.019 * u], bas.couleur, { segL: 32, segR: 9, haut: V(0, 0, 1), ...FIN });
      for (const p of B.boutons) k.boule(0.017 * u, 0.017 * u, 0.01 * u, p.toArray(), v.accent, { nu: 16, nv: 10, ...FIN });
    }
  });

  for (const [q] of COTES) {
    k.suivre(att.bras(q), () => {
      const mb = v.bras[q];
      if (v.nues.bras) k.presser(gaine(mb, { t0: 0.05, t1: 1, nu: 16, nv: 20 }), v.peau, { ...press, pouces: 2 });
      const manche = (t1, e0, couleur, tricot, bord) => {
        const e = (t) => e0 * (1 + 0.35 * lisse(0.4, 0, t)) + 0.003 * u + (t1 < 0.5 ? 0.007 * u : 0) + (tricot ? 0 : 0.0035 * u * Math.sin(t * 58) * Math.exp(-(((t - 0.54) / 0.1) ** 2)));
        k.presser(gaine(mb, { t0: 0, t1, enfle: (t) => e(t) - (tricot ? 0.005 * u : 0), nu: 20, nv: 30, dome: true }), tricot ? ton(couleur, -0.05) : couleur, { ...press, pouces: tricot ? 0 : 4 });
        if (tricot) {
          const n = Math.floor((mb.longueur * (t1 - 0.03)) / (0.021 * u));
          for (let i = 0; i <= n; i++) k.boudin(cercle((a) => mb.point(a, mix(0.03, t1, i / n), V(), e(0.3) - 0.004 * u), 13), 0.0115 * u, i > n - 2 && haut.type === 'pull' ? haut.second : couleur, { segL: 26, segR: 7, ...FIN });
        } else k.boudin(cercle((a) => mb.point(a, t1 - 0.012, V(), e(t1) + 0.001 * u), 13), 0.0112 * u, bord, { segL: 28, segR: 8, ...FIN });
        return (a, t, d = 0) => mb.point(a, t, V(), e(t) + d);
      };
      if (!(veste && veste.manche > haut.manche)) manche(haut.manche, haut.enfle, haut.couleur, haut.type === 'pull' || haut.type === 'roule', haut.type === 'mariniere' ? haut.second : ton(haut.couleur, -0.05));
      if (haut.type === 'mariniere' && !veste?.manche) for (let i = 0; i < 6; i++) k.boudin(cercle((a) => mb.point(a, mix(0.16, 0.84, i / 5), V(), haut.enfle * 1.1 + 0.001 * u), 13), 0.008 * u, haut.second, { segL: 26, segR: 7, ...FIN });
      if (veste?.manche) {
        const P = manche(veste.manche, veste.enfle, veste.couleur, false, ton(veste.couleur, -0.05));
        k.boule(0.011 * u, 0.011 * u, 0.008 * u, P(-0.6, 0.88, 0.003 * u).toArray(), v.accent, { nu: 12, nv: 9, ...FIN });
      }
    });
  }

  if (veste) {
    k.suivre(veste.attache, () => {
      const N = patronVeste(c);
      k.presser(surface(N.pan(0.002 * u), 54, 30), veste.couleur, { ...press, pouces: 9 });
      k.presser(surface(N.pan(-0.008 * u), 40, 16, { inverser: true }), ton(veste.couleur, -0.08), { ...press, pouces: 0 });
      for (const s of [-1, 1]) k.boudin(N.bord(s, 9, -0.002 * u), 0.0105 * u, veste.couleur, { segL: 40, segR: 9, ...FIN });
      k.boudin(N.ourlet(25, -0.002 * u), 0.0105 * u, veste.couleur, { segL: 60, segR: 9, ...FIN });
      if (N.aRevers) for (const s of [-1, 1]) {
        const f = N.revers(s);
        const g = surface((x, t, p) => { f(x, t, p); p.add(V(0, 0, 0.004 * u)); }, 8, 12, { inverser: s < 0 });
        k.presser(g, ton(veste.couleur, 0.05), { ...FIN });
        k.boudin([0.02, 0.35, 0.7, 1].map((t) => { const p = V(); f(1, t, p); return p; }), 0.0085 * u, ton(veste.couleur, 0.05), { segL: 20, segR: 8, ...FIN });
      }
      if (N.aCol) k.boudin([0, 0.25, 0.5, 0.75, 1].map((x) => { const p = V(); N.col(x, 0.45, p); return p; }), [0.012 * u, 0.026 * u], ton(veste.couleur, 0.05), { segL: 34, segR: 10, haut: V(0, 0, 1), ...FIN });
      if (veste.capuche) {
        k.presser(surface(N.capuche, 32, 14), ton(veste.couleur, -0.03), { ...press, pouces: 3 });
        k.boudin([0, 0.2, 0.4, 0.6, 0.8, 1].map((x) => { const p = V(); N.capuche(x, 1, p); return p; }), 0.011 * u, veste.couleur, { segL: 38, segR: 9, ...FIN });
      }
      for (const p of N.boutons) k.boule(0.0165 * u, 0.0165 * u, 0.009 * u, p.toArray(), v.accent, { nu: 16, nv: 10, ...FIN });
      for (const p of N.poches) k.boudin(p, 0.009 * u, ton(veste.couleur, -0.06), { segL: 14, segR: 8, ...FIN });
    });
  }
  if (v.echarpe) {
    k.suivre(att.rigide('poitrine'), () => {
      const E = patronEcharpe(c);
      for (const t of E.tours) k.boudin(t, E.r * 1.25, v.echarpe.couleur, { segL: 40, segR: 11, ...press, pouces: 3 });
      for (const p of E.pans) k.boudin(p, [0.012 * u, E.large * 1.05], v.echarpe.couleur, { segL: 18, segR: 11, ...FIN });
    });
  }

  const S = chaussure(m, v.chaussures.type);
  for (const [q] of COTES) {
    const pied = m.jambe[q][2];
    k.suivre(att.rigide(`pied${q}`), () => k.en([pied.x, 0, pied.z], [0, 0, 0], () => {
      k.presser(surface(patronSemelle(S, u), 34, 10), v.chaussures.type === 'baskets' ? '#f1e6cf' : ton(v.chaussures.couleur, -0.12), { ...FIN, pouces: 2 });
      k.presser(paroi(S.vol, { y0: S.semelle * 0.85, y1: S.haut, enfle: 0.004 * u, nu: 32, nv: 22 }), v.chaussures.couleur, { ...press, pouces: 5 });
      k.boudin(cercle((a) => S.vol.point(a, S.haut, V(), 0.002 * u), 15), 0.0105 * u, ton(v.chaussures.couleur, 0.04), { segL: 30, segR: 8, ...FIN });
      if (v.chaussures.type !== 'bottes') for (let i = 0; i < 3; i++) {
        const y = mix(S.semelle + (S.cou - S.semelle) * 0.5, S.cou * 0.97, i / 2);
        k.boudin([S.vol.point(-0.45, y, V(), 0.005 * u), S.vol.point(0, y + 0.004 * u, V(), 0.009 * u), S.vol.point(0.45, y, V(), 0.005 * u)], 0.0062 * u, v.chaussures.type === 'baskets' ? v.accent : '#e8d6b0', { segL: 12, segR: 7, ...FIN });
      }
    }));
  }
}

function tete(k, c) {
  const { m, T, h, adn, v, coiffure } = c;
  const f = m.face;
  const mou = { bosse: 0.011 * h, freq: 7, pouces: 7, profond: 0.013 * h, rayonPouce: 0.07 * h };
  k.presser(paroi(T, { nu: 54, nv: 44, pole: true }), v.peau, mou);
  for (const s of [-1, 1]) {
    const { p, o, rot } = patronOreille(c, s);
    k.boule(o * 0.42, o * 0.95, o * 0.72, p.toArray(), v.peau, { rot, bosse: 0.006 * h, pouces: 1, profond: 0.02 * h, rayonPouce: 0.035 * h });
  }
  // Nez : une boule collée, un peu plus rose.
  const n = T.sur(0, (f.nezBas + 0.03) * h, 0);
  const rose = vers(v.peau, '#d2503c', 0.12 + 0.14 * adn.peau.rougeur);
  k.boule(f.nezL * 0.92 * h, (0.062 + 0.02 * adn.nez.longueur) * h, f.nezS * 1.05 * h, [0, n.y, n.z + f.nezS * 0.28 * h], rose, { rot: [-0.2 * adn.nez.retrousse, 0, 0], bosse: 0.005 * h, pouces: 1, profond: 0.006 * h, rayonPouce: 0.03 * h });
  for (const s of [-1, 1]) {
    const x = s * f.oeilX * 1.3;
    const y = f.nezBas - 0.005;
    const p = T.sur(x * h, y * h, 0.002 * h);
    k.boule(0.056 * h, 0.044 * h, 0.012 * h, p.toArray(), rose, { rot: [0, T.angleDe(x * h, y * h) * 0.9, 0], bosse: 0.003 * h, pouces: 1, profond: 0.004 * h, rayonPouce: 0.03 * h });
    if (adn.signes.rousseur) for (let i = 0; i < Math.round(7 * adn.signes.rousseur); i++) {
      const px = x + k.alea.entre(-0.07, 0.03) * s;
      const py = y + k.alea.entre(0, 0.07);
      k.boule(0.0095 * h, 0.0085 * h, 0.005 * h, T.sur(px * h, py * h, 0.009 * h).toArray(), vers(v.peau, '#8a3b1c', 0.6), { nu: 9, nv: 7, pouces: 0, bosse: 0.001 * h });
    }
  }
  const S = (x, y, e = 0) => T.sur(x * h, y * h, e * h);
  if (adn.signes.rides > 0.3) {
    // Rides gravées à l'ébauchoir : un filet de pâte plus sombre au fond du sillon.
    const creux = ton(v.peau, -0.13);
    const r = 0.0055 * h * (0.7 + adn.signes.rides * 0.5);
    for (const s of [-1, 1]) {
      k.boudin([S(s * 0.1, f.nezBas - 0.01), S(s * 0.15, f.boucheY + 0.05), S(s * 0.155, f.boucheY - 0.015)], r, creux, { segL: 12, segR: 6, ...FIN });
      if (adn.signes.rides > 0.5) k.boudin([S(s * (f.oeilX + 0.1), f.oeilY + 0.015, 0.003), S(s * (f.oeilX + 0.14), f.oeilY + 0.03, 0.003)], r, creux, { segL: 6, segR: 6, ...FIN });
    }
    if (adn.signes.rides > 0.55) for (const y of [0.675, 0.715]) k.boudin([S(-0.13, y), S(0, y + 0.01), S(0.13, y)], r, creux, { segL: 14, segR: 6, ...FIN });
  }
  if (adn.signes.grain) k.boule(0.013 * h, 0.013 * h, 0.009 * h, S(adn.signes.grain * 0.18, f.boucheY + 0.07, 0.002).toArray(), '#5a3024', { nu: 10, nv: 8, pouces: 0 });

  // Cheveux : un boudin par mèche.
  const { calotte, meches, boules } = coiffure;
  const couleur = adn.cheveux.couleur;
  if (calotte) {
    const afro = adn.cheveux.coupe === 'afro';
    const rase = adn.cheveux.coupe === 'rase';
    if (rase || !c.v.coiffe || c.v.coiffe.type === 'chapeau') k.presser(surface(patronCalotte(c), 54, 24), rase ? vers(v.peau, couleur, 0.6) : ton(couleur, -0.03), { bosse: (afro ? 0.02 : 0.006) * h, freq: afro ? 13 : 8, pouces: afro ? 26 : 2, profond: 0.018 * h, rayonPouce: 0.05 * h });
  }
  for (const q of meches) {
    if (sousLaCoiffe(c, q)) continue;
    if (q.zone === 'tresse') {
      const cr = new THREE.CatmullRomCurve3(q.pts);
      for (let i = 0; i < 8; i++) {
        const p = cr.getPoint((i + 0.4) / 8);
        const r = q.l * 0.62 * (1 - 0.25 * (i / 8));
        k.boule(r, r * 0.78, r * 0.85, p.toArray(), couleur, { rot: [0, 0, (i % 2 ? 1 : -1) * 0.45], bosse: 0.005 * h, pouces: 1, profond: 0.008 * h, rayonPouce: 0.03 * h, nu: 18, nv: 12 });
      }
      continue;
    }
    const haut = q.pts[0].clone().sub(V(0, 0.5 * h, 0)).normalize();
    k.boudin(q.pts, (t) => { const e = Math.min(1, 0.55 + t * 2) * (1 - 0.55 * lisse(0.6, 1, t)); return [q.e * 0.72 * e, q.l * 0.5 * e]; }, q.rang === 1 ? ton(couleur, 0.03) : couleur, { segL: 18, segR: 9, haut, bosse: 0.004 * h, pouces: 1, profond: 0.006 * h, rayonPouce: 0.03 * h, melange: 0.09 });
  }
  for (const b of boules) {
    if (sousLaCoiffe(c, b)) continue;
    if (b.genre === 'boucle') {
      // Escargot : un boudin enroulé sur lui-même.
      const nn = b.c.clone().sub(V(0, 0.55 * h, -0.02 * h)).normalize();
      const x = V().crossVectors(V(0, 1, 0), nn).normalize();
      if (x.lengthSq() < 0.1) x.set(1, 0, 0);
      const y = V().crossVectors(nn, x);
      const pts = Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        const a = b.sens * t * 9 + b.a * 2;
        const r = b.r * (0.95 - 0.88 * t);
        return b.c.clone().addScaledVector(x, Math.cos(a) * r).addScaledVector(y, Math.sin(a) * r).addScaledVector(nn, (t - 0.6) * b.r * 0.5);
      });
      k.boudin(pts, b.r * 0.42, couleur, { segL: 24, segR: 7, bosse: 0.002 * h, pouces: 0, melange: 0.09 });
    } else if (b.genre === 'lien') k.boule(b.r * 1.1, b.r * 0.72, b.r * 1.1, b.c.toArray(), v.accent, { nu: 16, nv: 11, ...FIN });
    else {
      const pts = Array.from({ length: 30 }, (_, i) => { const t = i / 29; const a = t * 15; const r = b.r * (0.86 - 0.78 * t); return V(b.c.x + Math.cos(a) * r, b.c.y + Math.sin(a) * r, b.c.z - t * b.r * 0.6); });
      k.boule(b.r * 0.9, b.r * 0.9, b.r * 0.6, b.c.toArray(), couleur, { bosse: 0.004 * h, pouces: 0 });
      k.boudin(pts, b.r * 0.27, couleur, { segL: 70, segR: 9, bosse: 0.003 * h, pouces: 2 });
    }
  }

  if (adn.pilosite.type !== 'aucune') {
    const B = patronBarbe(c);
    const poil = adn.pilosite.couleur;
    if (B.type === 'naissante') k.presser(surface((x, t, p) => { B.surface(x, t, p); p.z += 0.007 * h; }, 34, 14, { inverser: true }), vers(v.peau, poil, 0.38), { bosse: 0.003 * h, freq: 20, pouces: 0 });
    else if (B.type !== 'moustache') {
      k.presser(surface(B.surface, 40, 18, { inverser: true }), ton(poil, -0.03), { bosse: 0.008 * h, freq: 12, pouces: 5, profond: 0.012 * h, rayonPouce: 0.04 * h });
      const nb = B.type === 'bouc' ? 5 : 13;
      for (let i = 0; i < nb; i++) {
        const x = (i + 0.5) / nb;
        const pts = [0.12, 0.45, 0.75, 0.98].map((t) => { const p = V(); B.surface(x, t, p); return p.add(V(0, -0.012 * h * t, 0.012 * h)); });
        k.boudin(pts, (t) => [0.024 * h * (1 - 0.4 * t), (0.044 - 0.02 * t) * h], poil, { segL: 14, segR: 9, haut: V(0, 0, 1), bosse: 0.004 * h, pouces: 1, profond: 0.006 * h, rayonPouce: 0.03 * h, melange: 0.09 });
      }
    }
    if (B.aMoustache) for (const s of [-1, 1]) k.boudin(B.moustache(s), (t) => [0.026 * h * (1 - 0.55 * t), 0.036 * h * (1 - 0.5 * t)], poil, { segL: 14, segR: 10, haut: V(0, 0, 1), bosse: 0.004 * h });
  }
  if (adn.signes.lunettes !== 'aucune') {
    const L = patronLunettes(c, 0.085);
    for (const q of L.cotes) {
      k.boudin(q.cercle(19), 0.0135 * h, '#2b2626', { segL: 50, segR: 8, bosse: 0.0015 * h, pouces: 0, irreg: 0.05 });
      k.boudin(q.branche, 0.0115 * h, '#2b2626', { segL: 14, segR: 7, bosse: 0.001 * h, pouces: 0 });
    }
    k.boudin(L.pont, 0.0125 * h, '#2b2626', { segL: 10, segR: 7, bosse: 0.001 * h, pouces: 0 });
  }
  if (v.coiffe) {
    const O = patronCoiffe(c);
    const o = v.coiffe.couleur;
    const P = (q, nu, nv, inv = false) => k.presser(surface(q.fn, nu, nv, { inverser: inv }), ton(o, q.ton), { bosse: 0.009 * h, freq: 8, pouces: 6, profond: 0.012 * h, rayonPouce: 0.06 * h });
    P(O.calot, 50, 22);
    if (O.type === 'bonnet') {
      for (let i = 1; i < 9; i++) k.boudin(cercle((a) => { const p = V(); O.calot.fn(a / (Math.PI * 2), i / 9.4, p); return p; }, 25), 0.03 * h, i % 2 ? o : ton(o, 0.06), { segL: 48, segR: 8, bosse: 0.003 * h, pouces: 1 });
      k.boudin(cercle((a) => { const p = V(); O.bord.fn(a / (Math.PI * 2), 0.45, p); return p; }, 25), 0.048 * h, ton(o, -0.05), { segL: 54, segR: 11, bosse: 0.005 * h, pouces: 6, profond: 0.008 * h, rayonPouce: 0.04 * h });
      k.boule(O.pompon.r * 1.2, O.pompon.r * 1.15, O.pompon.r * 1.2, O.pompon.c.toArray(), '#f1e6cf', { bosse: 0.012 * h, freq: 20, pouces: 5, profond: 0.012 * h, rayonPouce: 0.03 * h });
    }
    if (O.visiere) {
      P(O.visiere, 24, 9, true);
      k.boudin(Array.from({ length: 13 }, (_, i) => { const p = V(); O.visiere.fn(i / 12, 1, p); return p; }), 0.016 * h, ton(o, -0.05), { segL: 32, segR: 8, bosse: 0.002 * h });
      k.boule(0.03 * h, 0.02 * h, 0.03 * h, O.bouton.toArray(), ton(o, -0.08), { nu: 14, nv: 9, ...FIN });
    }
    if (O.type === 'chapeau') {
      P(O.bord, 50, 10, true);
      k.boudin(cercle((a) => { const p = V(); O.bord.fn(a / (Math.PI * 2), 1, p); return p; }, 33), 0.019 * h, o, { segL: 64, segR: 8, bosse: 0.003 * h });
      k.boudin(cercle((a) => { const p = V(); O.ruban.fn(a / (Math.PI * 2), 0.5, p); return p; }, 25), [0.012 * h, 0.036 * h], ton(o, -0.24), { segL: 48, segR: 8, haut: V(0, 0, 1), bosse: 0.002 * h });
    }
    if (O.queue) k.boudin([O.queue.clone().add(V(0, -0.02 * h, 0)), O.queue.clone().add(V(0.008 * h, 0.03 * h, 0))], 0.02 * h, o, { segL: 5, segR: 8, ...FIN });
  }
}

const pose = (c, x, y, e = 0) => ({ p: c.T.sur(x, y, e * c.h), rot: [0, c.T.angleDe(x, y) * 0.62, 0] });

function oeil(k, c, { cote, etat, ouverture, x, y, r }) {
  const { h, v, adn } = c;
  const { p, rot } = pose(c, x, y, 0.002);
  const R = r * 1.16;
  const lisseP = { bosse: 0.0012 * h, pouces: 0, melange: 0.01 };
  const cil = '#33201f';
  k.en(p.toArray(), rot, () => {
    if (ouverture > 0) k.boule(R, R * (etat === 'large' ? 1.14 : 1.02), R * 0.62, [0, 0, 0], '#fbf6ea', { ...lisseP, brillant: true, nu: 26, nv: 18 });
    if (etat === 'mi') {
      // Paupière : une demi-lune de pâte rabattue sur la bille.
      k.presser(surface((a, t, q) => {
        const lat = (a - 0.5) * Math.PI;
        const phi = mix(0.12, 1.9, t);
        const e = R * 1.13;
        q.set(Math.sin(lat) * e, Math.sin(phi) * Math.cos(lat) * e, Math.cos(phi) * Math.cos(lat) * e * 0.66);
      }, 18, 9), ton(v.peau, -0.035), { ...lisseP });
      k.boudin([-0.95, -0.5, 0, 0.5, 0.95].map((t) => [t * R * 1.08, R * 0.13 * (1 - t * t), R * 0.76 * Math.sqrt(Math.max(0, 1 - t * t * 0.96))]), 0.008 * h, cil, { segL: 20, segR: 6, ...lisseP });
    }
    if (etat === 'ouvert' || etat === 'large') {
      const yy = etat === 'large' ? 1.0 : 0.82;
      k.boudin([-1, -0.62, 0, 0.62, 1].map((t) => [t * R * 0.98, R * yy * Math.sqrt(1 - t * t * 0.93), R * 0.3 * (1 - t * t * 0.7)]), 0.0125 * h, ton(v.peau, -0.05), { segL: 22, segR: 8, ...lisseP });
      if (adn.genre === 'f') for (const i of [0, 1, 2]) k.boudin([[cote * R * (0.62 + i * 0.17), R * (0.72 - i * 0.2), R * 0.35], [cote * R * (0.86 + i * 0.22), R * (1.0 - i * 0.2), R * 0.42]], (t) => 0.0085 * h * (1 - 0.6 * t), cil, { segL: 4, segR: 6, ...lisseP });
    }
    if (ouverture <= 0) {
      const s = etat === 'plisse' ? 1 : -1;
      if (s < 0) k.boule(R, R * 0.9, R * 0.45, [0, 0, 0], ton(v.peau, -0.02), { ...lisseP, nu: 22, nv: 14 });
      k.boudin([-1, -0.5, 0, 0.5, 1].map((t) => [t * R * 0.92, (s > 0 ? 0.02 : -0.2) * R + s * (1 - t * t) * R * 0.44, (s < 0 ? R * 0.44 : 0.006 * h) * Math.sqrt(1 - t * t * 0.9) + 0.004 * h]), 0.0115 * h, cil, { segL: 20, segR: 7, ...lisseP });
    }
  });
}

function regard(k, c, { etat, x, y, r }) {
  const { h, adn } = c;
  const { p, rot } = pose(c, x, y, 0.002);
  const R = r * 1.16;
  const ri = R * (etat === 'large' ? 0.42 : 0.52);
  const lisseP = { bosse: 0.0006 * h, pouces: 0, melange: 0.02, brillant: true };
  k.en(p.toArray(), rot, () => {
    k.boule(ri, ri, R * 0.12, [0, etat === 'mi' ? -R * 0.14 : 0, R * 0.57], adn.yeux.couleur, { ...lisseP, nu: 20, nv: 10 });
    k.boule(ri * 0.6, ri * 0.6, R * 0.09, [0, etat === 'mi' ? -R * 0.14 : 0, R * 0.645], '#1c1417', { ...lisseP, nu: 18, nv: 10 });
    k.boule(ri * 0.2, ri * 0.2, R * 0.04, [ri * 0.24, ri * 0.28 - (etat === 'mi' ? R * 0.14 : 0), R * 0.715], '#ffffff', { ...lisseP, nu: 8, nv: 6 });
  });
}

function sourcil(k, c, { cote, origine }) {
  const { h, adn } = c;
  const r = 0.0185 * h * (1 + 0.45 * adn.sourcils.epaisseur);
  k.boudin(patronSourcil(c, cote, origine, 0.012), (t) => r * (1 - 0.45 * t), ton(adn.cheveux.couleur, adn.cheveux.couleur === '#dcd9d4' ? -0.18 : -0.08), { segL: 18, segR: 9, bosse: 0.002 * h, pouces: 1, profond: 0.003 * h, rayonPouce: 0.02 * h });
}

function bouche(k, c, { ligne, contour, dents, langue, nom, y, l }) {
  const { h, T, v, adn } = c;
  const net = { bosse: 0.001 * h, pouces: 0, melange: 0.02 };
  const P = ([a, b], e) => T.sur(a, b, e * h);
  const levre = vers(v.peau, '#a5382f', 0.38 + 0.2 * Math.max(0, adn.bouche.levres));
  if (contour) {
    const pts = new THREE.CatmullRomCurve3(contour.map(([a, b]) => V(a, b, 0)), true).getPoints(28).slice(0, 28).map((p) => [p.x * 1.05, p.y]);
    const ys = pts.map((q) => q[1]);
    const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
    const cy = (y0 + y1) / 2;
    const plaque = (liste, e, couleur, o = {}) => k.presser(pastille(T, [0, liste.reduce((s, q) => s + q[1], 0) / liste.length], liste, e * h), couleur, { ...net, ...o });
    plaque(pts, 0.008, '#4a171f');
    if (langue) k.boule(l * 0.5, (y1 - y0) * 0.24, 0.014 * h, P([0, y0 + (y1 - y0) * 0.24], 0.01).toArray(), '#cf6a63', { ...net, brillant: true, nu: 18, nv: 10 });
    if (dents) k.boudin([-0.86, -0.4, 0, 0.4, 0.86].map((t) => P([t * l * (nom === 'crispee' ? 1 : 1.08), nom === 'crispee' ? cy : y1 - (0.028 - 0.03 * t * t) * h], 0.011)), nom === 'crispee' ? [0.008 * h, (y1 - y0) * 0.36] : [0.008 * h, 0.021 * h], '#fbf6ea', { segL: 18, segR: 8, haut: V(0, 0, 1), ...net, brillant: true });
    k.boudin([...pts.filter((_, i) => i % 2 === 0), pts[0]].map((q) => P(q, 0.012)), 0.0125 * h, levre, { segL: 46, segR: 8, ...net });
  } else k.boudin(ligne.map((q) => P(q, 0.006)), (t) => 0.0135 * h * (0.62 + 0.5 * Math.sin(t * Math.PI)) * (1 + 0.35 * Math.max(0, adn.bouche.levres)), levre, { segL: 24, segR: 9, ...net });
  void y;
}

function main(k, c, { cote, forme }) {
  const D = dessinMain(c.m, cote, forme);
  const { M } = D;
  const mou = { bosse: 0.012 * M, freq: 26, pouces: 1, profond: 0.02 * M, rayonPouce: 0.1 * M };
  const [a, b, d] = D.paume.demi;
  k.boule(a * 1.5, b * 1.06, d * 1.12, D.paume.centre, c.v.peau, { e1: 0.8, e2: 0.8, ...mou, pouces: 2 });
  k.boudin([[0, 0.1 * M, 0], [0, -0.14 * M, 0]], 0.125 * M, c.v.peau, { segL: 5, segR: 12, ...mou });
  // Trois gros doigts et un pouce : la main de marionnette classique.
  for (const i of [0, 1, 3]) {
    const q = D.doigts[i];
    const dz = i === 1 ? -0.035 * M : 0;
    k.boudin(q.pts.map(([x, y, z]) => [x, y * 0.97, z * 0.98 + dz]), (t) => q.r * 1.42 * (1 - 0.1 * t), c.v.peau, { segL: 12, segR: 10, ...mou });
  }
  k.boudin(D.pouce.pts, D.pouce.r * 1.25, c.v.peau, { segL: 10, segR: 10, ...mou });
}

export default {
  silhouette: { tete: 1.82, membres: 1.3, mains: 1.42, pieds: 1.36, tronc: 1.04, yeux: 1.12 },
  coiffure: { densite: 0.72, volume: 1.15 },
  corps, tete, oeil, regard, sourcil, bouche, main,
};
