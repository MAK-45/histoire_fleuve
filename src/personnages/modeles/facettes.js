/**
 * Personnages taillés à la serpe : prismes, coins et gemmes. Très peu de triangles, donc chacun
 * compte : le nez est une pyramide, les cheveux des éclats, les mains des moufles à deux doigts.
 */
import * as THREE from 'three';
import { ton, vers } from '../../moteur/couleurs.js';
import { boite, borne, lisse, mix, placer, tube, V } from '../../moteur/geo.js';
import { chaussure } from '../gabarit.js';
import { dessinMain, gaine, paroi, pastille } from '../vetements.js';
import { COTES, encolure, patronBarbe, patronBavette, patronCalotte, patronCoiffe, patronCol, patronEcharpe, patronLunettes, patronOreille, patronSemelle, patronSourcil, patronVeste, surface } from '../patrons.js';

/** Aplat posé sur le visage : couleur franche, sans relief ni nuance. */
const PLAT = { jeu: 0, varie: 0.012, degrade: 0 };
/** Éclat : lame à quatre pans qui suit une ligne. rn : épaisseur, rb : largeur. */
const eclat = (pts, r, o = {}) => tube(pts, r, { segL: 3, segR: 4, doux: false, boutK: 1, ...o });

/** Ligne brisée : une baguette par segment, coins francs. */
const casse = (k, pts, r, couleur) => pts.slice(1).forEach((p, i) => k.tailler(eclat([pts[i], p], typeof r === 'function' ? r((i + 0.5) / (pts.length - 1)) : r, { segL: 1 }), couleur, PLAT));

function corps(k, c) {
  const { m, v, att } = c;
  const { u, haut, bas, jupe, veste } = v;
  const C = m.C;
  const o = { jeu: 0.0035 * u, varie: 0.045, degrade: 0.05 };
  const net = { ...o, jeu: 0 };

  k.suivre(att.rigide('cou'), () => k.tailler(tube([[0, m.yCou - C * 0.05, -C * 0.01], [0, C + m.hT * 0.16, m.teteZ - m.hT * 0.05]], m.r.cou * 1.12, { segL: 1, segR: 6, doux: false, bouts: 'plats' }), v.peau, o));

  for (const [q] of COTES) {
    k.suivre(att.jambe(q), () => {
      const mb = v.jambes[q];
      if (v.nues.jambes) k.tailler(gaine(mb, { t0: 0.02, t1: 0.99, nu: 6, nv: 6, enfle: 0.002 * u }), v.peau, o);
      if (bas) k.tailler(gaine(mb, { t0: 0, t1: bas.jambe, enfle: (t) => bas.ample(t) + 0.003 * u, nu: 6, nv: bas.jambe < 0.6 ? 7 : 10, dome: true }), bas.couleur, o);
    });
  }
  if (bas) k.suivre(att.torse, () => k.tailler(paroi(m.torse, { y0: bas.y0, y1: bas.y1, enfle: bas.enfle, nu: 10, nv: 3 }), bas.couleur, o));
  if (jupe) {
    k.suivre(jupe.attache, () => {
      const plis = (a, y) => (Math.round((a / Math.PI) * 9) % 2 ? 0.024 : -0.01) * u * lisse(jupe.y1, jupe.y0, y);
      k.tailler(paroi(jupe.vol, { y0: jupe.y0, y1: jupe.y1, enfle: plis, nu: 18, nv: 3 }), jupe.couleur, { ...o, varie: 0.06 });
      if (jupe.robe) k.tailler(paroi(m.torse, { y0: m.yTaille - C * 0.012, y1: m.yTaille + C * 0.022, enfle: 0.022 * u, nu: 10, nv: 1 }), v.accent, net);
    });
  }

  const eh = (a, y) => haut.enfle + haut.evase(y) + 0.003 * u;
  const raye = haut.type === 'mariniere';
  k.suivre(att.torse, () => {
    const S = (a, y, e = 0) => m.torse.point(a, y, V(), eh(a, y) + e);
    if (raye) {
      // Une marinière taillée : chaque rayure est un anneau de facettes.
      const n = 11;
      for (let i = 0; i < n; i++) k.tailler(paroi(m.torse, { y0: mix(haut.y0, haut.y1, i / n), y1: mix(haut.y0, haut.y1, (i + 1) / n), enfle: eh, nu: 10, nv: 1 }), i % 2 && i < n - 1 ? haut.second : haut.couleur, { ...net, degrade: 0 });
    } else k.tailler(paroi(m.torse, { y0: haut.y0, y1: haut.y1, enfle: eh, nu: 10, nv: 8 }), haut.couleur, o);
    if (haut.type === 'pull') k.tailler(paroi(m.torse, { y0: haut.y0 - 0.002, y1: haut.y0 + C * 0.026, enfle: (a, y) => eh(a, y) + 0.006 * u, nu: 10, nv: 1 }), haut.second, net);
    if (haut.type === 'chemise') {
      for (let i = 0; i < 4; i++) {
        const y = mix(haut.y0, haut.y1, 0.12 + i * 0.22);
        if (!v.sousBavette(y)) k.gemme(0.0125 * u, 0.0125 * u, 0.007 * u, S(0, y, 0.006 * u).toArray(), haut.second, { detail: 0, jeu: 0 });
      }
      for (const s of [-1, 1]) k.tailler(surface(patronCol(c, s), 4, 1, { inverser: s < 0 }), ton(haut.couleur, 0.05), net);
    }
    if (haut.col === 'rond') k.tailler(tube(encolure(c, 9), 0.0125 * u, { segL: 8, segR: 4, doux: false }), haut.type === 'tshirt' ? ton(haut.couleur, -0.06) : haut.second, net);
    if (haut.col === 'roule') k.tailler(tube([[0, haut.y1 - C * 0.02, -C * 0.006], [0, haut.y1 + C * 0.036, -C * 0.004]], m.r.cou * 1.22 + 0.014 * u, { segL: 2, segR: 7, doux: false, bouts: 'plats' }), ton(haut.couleur, 0.02), o);
    if (bas?.type === 'salopette') {
      const B = patronBavette(c, eh);
      k.tailler(paroi(m.torse, { y0: B.y0, y1: B.y1, a0: -B.a, a1: B.a, enfle: (a, y) => eh(a, y) + 0.012 * u, nu: 3, nv: 3 }), bas.couleur, net);
      k.tailler(paroi(m.torse, { y0: B.y1 - C * 0.085, y1: B.y1 - C * 0.03, a0: -0.3, a1: 0.3, enfle: (a, y) => eh(a, y) + 0.018 * u, nu: 2, nv: 1 }), ton(bas.couleur, 0.05), net);
      for (const b of B.bretelles) k.tailler(tube(b.map((p) => p.clone().add(V(0, 0, 0.002 * u))), [0.007 * u, 0.019 * u], { segL: 6, segR: 4, haut: V(0, 0, 1), phase: Math.PI / 4 }), ton(bas.couleur, 0.02), net);
      for (const p of B.boutons) k.gemme(0.018 * u, 0.018 * u, 0.01 * u, p.toArray(), v.accent, { detail: 0, jeu: 0 });
    }
  });

  for (const [q] of COTES) {
    k.suivre(att.bras(q), () => {
      const mb = v.bras[q];
      if (v.nues.bras) k.tailler(gaine(mb, { t0: 0.05, t1: 1, nu: 6, nv: 6, enfle: 0.002 * u }), v.peau, o);
      const manche = (t1, e0, couleur, second) => {
        const e = (t) => e0 * (1 + 0.35 * lisse(0.4, 0, t)) + 0.003 * u + (t1 < 0.5 ? 0.008 * u : 0);
        if (second) {
          const n = 9;
          k.tailler(gaine(mb, { t0: 0, t1: 0.1, enfle: e, nu: 6, nv: 5, dome: true }), couleur, net);
          for (let i = 0; i < n; i++) k.tailler(gaine(mb, { t0: mix(0.1, t1, i / n), t1: mix(0.1, t1, (i + 1) / n), enfle: e, nu: 6, nv: 1 }), i % 2 ? couleur : second, { ...net, degrade: 0 });
        } else k.tailler(gaine(mb, { t0: 0, t1, enfle: e, nu: 6, nv: t1 < 0.5 ? 6 : 9, dome: true }), couleur, o);
        if (t1 > 0.5) k.tailler(gaine(mb, { t0: t1 - 0.055, t1: t1 + 0.006, enfle: (t) => e(t) + 0.005 * u, nu: 6, nv: 1 }), haut.type === 'pull' && couleur === haut.couleur ? haut.second : ton(couleur, -0.06), net);
      };
      if (!(veste && veste.manche > haut.manche)) manche(haut.manche, haut.enfle, haut.couleur, raye ? haut.second : null);
      if (veste?.manche) manche(veste.manche, veste.enfle, veste.couleur);
    });
  }

  if (veste) {
    k.suivre(veste.attache, () => {
      const N = patronVeste(c);
      k.tailler(surface(N.pan(0.002 * u), 12, 9), veste.couleur, o);
      k.tailler(surface(N.pan(-0.007 * u), 12, 5, { inverser: true }), ton(veste.couleur, -0.1), net);
      for (const s of [-1, 1]) k.tailler(tube(N.bord(s, 7, -0.002 * u), 0.0085 * u, { segL: 6, segR: 4, doux: false }), ton(veste.couleur, 0.03), net);
      k.tailler(tube(N.ourlet(13, -0.002 * u), 0.0085 * u, { segL: 12, segR: 4, doux: false }), ton(veste.couleur, -0.04), net);
      if (N.aRevers) for (const s of [-1, 1]) {
        const f = N.revers(s);
        k.tailler(surface((x, t, p) => { f(x, t, p); p.z += 0.005 * u; }, 1, 3, { inverser: s < 0 }), ton(veste.couleur, 0.07), net);
      }
      if (N.aCol) k.tailler(surface((x, t, p) => { N.col(x, t, p); p.y += 0.004 * u; }, 7, 1), ton(veste.couleur, 0.06), net);
      if (veste.capuche) k.tailler(surface(N.capuche, 9, 4), ton(veste.couleur, -0.04), o);
      for (const p of N.boutons) k.gemme(0.0175 * u, 0.0175 * u, 0.01 * u, p.toArray(), v.accent, { detail: 0, jeu: 0 });
      for (const p of N.poches) k.tailler(tube(p, [0.006 * u, 0.0125 * u], { segL: 2, segR: 4, haut: V(0, 0, 1) }), ton(veste.couleur, -0.07), net);
    });
  }
  if (v.echarpe) {
    k.suivre(att.rigide('poitrine'), () => {
      const E = patronEcharpe(c);
      k.tailler(tube(E.tours[0], E.r * 1.55, { segL: 9, segR: 5, doux: false }), v.echarpe.couleur, o);
      k.tailler(tube(E.tours[1], E.r * 1.3, { segL: 9, segR: 5, doux: false }), ton(v.echarpe.couleur, 0.05), o);
      for (const p of E.pans) k.tailler(tube(p, (t) => [0.011 * u, E.large * (0.85 + 0.35 * t)], { segL: 3, segR: 4, haut: V(0, 0, 1), phase: Math.PI / 4, bouts: 'plats' }), v.echarpe.couleur, o);
    });
  }

  const S = chaussure(m, v.chaussures.type);
  for (const [q] of COTES) {
    const pied = m.jambe[q][2];
    k.suivre(att.pied(q), () => k.en([pied.x, 0, pied.z], [0, 0, 0], () => {
      k.tailler(surface(patronSemelle(S, u), 9, 3), v.chaussures.type === 'baskets' ? '#f4ead6' : ton(v.chaussures.couleur, -0.12), net);
      k.tailler(paroi(S.vol, { y0: S.semelle * 0.85, y1: S.haut, enfle: 0.003 * u, nu: 9, nv: v.chaussures.type === 'bottes' ? 6 : 4 }), v.chaussures.couleur, { ...o, jeu: 0.002 * u });
      if (v.chaussures.type !== 'bottes') {
        const y = mix(S.semelle, S.cou, 0.72);
        k.tailler(eclat([S.vol.point(-0.6, y, V(), 0.006 * u), S.vol.point(0, y, V(), 0.009 * u), S.vol.point(0.6, y, V(), 0.006 * u)], 0.008 * u, { segL: 2 }), v.chaussures.type === 'baskets' ? v.accent : ton(v.chaussures.couleur, 0.14), net);
      }
    }));
  }
}

/** Pyramide du nez : arête, deux flancs, un dessous. */
function nez(c) {
  const { T, h, m, adn } = c;
  const f = m.face;
  const l = f.nezL * 1.05;
  const P = (x, y, z) => T.sur(x * h, y * h, 0).add(V(0, 0, z * h));
  const yt = f.nezBas + 0.03 + 0.03 * adn.nez.retrousse;
  const A = P(0, f.nezHaut + 0.02, 0.012);
  const pointe = P(0, yt, f.nezS * 1.15);
  const [g, d] = [P(-l, f.nezBas, 0.004), P(l, f.nezBas, 0.004)];
  const bosse = P(0, mix(yt, f.nezHaut, 0.5), f.nezS * (0.62 + 0.2 * adn.nez.saillie));
  const cotes = [P(-l * 0.5, mix(yt, f.nezHaut, 0.55), 0), P(l * 0.5, mix(yt, f.nezHaut, 0.55), 0)];
  const tri = [A, cotes[0], bosse, A, bosse, cotes[1], cotes[0], g, pointe, cotes[0], pointe, bosse, cotes[1], bosse, pointe, cotes[1], pointe, d, g, d, pointe];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(tri.flatMap((p) => p.toArray()), 3));
  return geo;
}

function tete(k, c) {
  const { m, T, h, adn, v, coiffure } = c;
  const f = m.face;
  const o = { jeu: 0.007 * h, varie: 0.03, degrade: 0.05 };
  const crane = k.tailler(paroi(T, { nu: 14, nv: 11, pole: true }), v.peau, o);
  // Les facettes des pommettes rosissent.
  const pos = crane.attributes.position;
  const col = crane.attributes.color;
  const rose = new THREE.Color('#d8563f');
  const q = new THREE.Color();
  for (let i = 0; i < pos.count; i += 3) {
    const x = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 / h;
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3 / h;
    const z = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    if (z < 0) continue;
    const k2 = 0.34 * (0.5 + 0.5 * adn.peau.rougeur) * Math.exp(-(((Math.abs(x) - f.oeilX * 1.25) / 0.1) ** 2) - ((y - f.nezBas - 0.02) / 0.08) ** 2);
    for (let j = 0; j < 3; j++) q.fromBufferAttribute(col, i + j).lerp(rose, k2).toArray(col.array, (i + j) * 3);
  }
  k.tailler(nez(c), vers(v.peau, '#d8563f', 0.1 + 0.08 * adn.peau.rougeur), { jeu: 0, varie: 0.03, degrade: 0 });
  for (const s of [-1, 1]) {
    const { p, o: H, rot } = patronOreille(c, s);
    k.gemme(H * 0.4, H * 1.05, H * 0.72, p.toArray(), v.peau, { rot, detail: 0, jeu: H * 0.05 });
  }
  const S = (x, y, e = 0) => T.sur(x * h, y * h, e * h);
  if (adn.signes.rides > 0.35) for (const s of [-1, 1]) k.tailler(eclat([S(s * 0.105, f.nezBas - 0.005, 0.006), S(s * 0.155, f.boucheY + 0.035, 0.006), S(s * 0.15, f.boucheY - 0.03, 0.006)], (t) => 0.0075 * h * Math.sin(0.4 + t * 2.4), { segL: 2, segR: 3 }), ton(v.peau, -0.12), PLAT);
  if (adn.signes.rousseur) for (let i = 0; i < Math.round(12 * adn.signes.rousseur); i++) {
    const [x, y] = [k.alea.signe() * k.alea.entre(0.06, 0.23), f.nezBas + k.alea.entre(0, 0.09)];
    k.tailler(pastille(T, [x * h, y * h], [0, 1, 2, 3].map((i2) => [(x + Math.cos(i2 * 1.571) * 0.009) * h, (y + Math.sin(i2 * 1.571) * 0.009) * h]), 0.012 * h, { anneaux: 1 }), ton(v.peau, -0.16), PLAT);
  }

  const { calotte, meches, boules } = coiffure;
  const couleur = adn.cheveux.couleur;
  if (calotte) {
    const { coupe } = adn.cheveux;
    k.tailler(surface(patronCalotte(c), coupe === 'afro' ? 15 : 12, coupe === 'afro' ? 8 : 5), coupe === 'rase' ? vers(v.peau, couleur, 0.6) : ton(couleur, coupe === 'afro' ? 0 : -0.05), { jeu: (coupe === 'afro' ? 0.032 : 0.006) * h, varie: 0.07 });
  }
  for (const w of meches) {
    if (w.zone === 'tresse') {
      const cr = new THREE.CatmullRomCurve3(w.pts);
      for (let i = 0; i < 6; i++) {
        const r = w.l * 0.7 * (1 - 0.35 * (i / 6));
        k.gemme(r, r * 0.95, r * 0.8, cr.getPoint((i + 0.4) / 6).toArray(), couleur, { rot: [0, 0, (i % 2 ? 1 : -1) * 0.4], detail: 0, varie: 0.07 });
      }
      continue;
    }
    const dehors = w.pts[0].clone().sub(V(0, 0.5 * h, 0)).normalize();
    const large = w.zone === 'tiree' ? 1.05 : 1.15;
    const longue = w.pts.length > 6;
    k.tailler(tube(w.pts, (t) => { const e = Math.min(1, 0.6 + t * 1.6) * (1 - 0.72 * lisse(0.62, 1, t)); return [w.e * 0.85 * e, w.l * large * 0.62 * e]; }, { segL: longue ? 5 : 3, segR: 4, haut: dehors, boutK: 1 }), w.rang === 1 ? ton(couleur, 0.04) : couleur, { jeu: 0.005 * h, varie: 0.06, degrade: 0.12 });
  }
  for (const b of boules) {
    if (b.genre === 'lien') k.gemme(b.r, b.r * 0.75, b.r, b.c.toArray(), v.accent, { detail: 0 });
    else if (b.genre === 'boucle') k.gemme(b.r * 1.32, b.r * 1.25, b.r * 1.32, b.c.toArray(), couleur, { rot: [b.a, b.a * 2, 0], detail: 0, varie: 0.08 });
    else k.gemme(b.r, b.r * 0.95, b.r * 0.9, b.c.toArray(), couleur, { detail: 1, varie: 0.07 });
  }

  if (adn.pilosite.type !== 'aucune') {
    const B = patronBarbe(c);
    const poil = adn.pilosite.couleur;
    if (B.type === 'naissante') k.tailler(surface((x, t, p) => { B.surface(x, t, p); p.z += 0.01 * h; }, 10, 4, { inverser: true }), vers(v.peau, poil, 0.4), { jeu: 0, varie: 0.03 });
    else if (B.type !== 'moustache') k.tailler(surface((x, t, p, i, j) => { B.surface(x, t, p); p.z += 0.012 * h; if (j >= 4) p.y -= (i % 2 ? 0.055 : -0.01) * h; }, 12, 5, { inverser: true }), poil, { jeu: 0.006 * h, varie: 0.06 });
    if (B.aMoustache) for (const s of [-1, 1]) k.tailler(eclat(B.moustache(s), (t) => [0.026 * h * (1 - 0.6 * t), 0.03 * h * (1 - 0.6 * t)], { haut: V(0, 0, 1) }), ton(poil, 0.03), { jeu: 0 });
  }
  if (adn.signes.lunettes !== 'aucune') {
    const L = patronLunettes(c, 0.07);
    const fil = '#2c2936';
    for (const w of L.cotes) {
      const coins = L.rondes ? w.cercle(9) : [[-1, -0.7], [-1, 0.72], [1, 0.72], [1, -0.7], [-1, -0.7]].map(([x, y]) => w.centre.clone().add(V(x * L.r, y * L.r, -Math.abs(x) * 0.004 * h)));
      casse(k, coins, 0.0125 * h, fil);
      k.tailler(eclat(w.branche, 0.0105 * h, { segL: 2 }), fil, PLAT);
    }
    k.tailler(eclat(L.pont, 0.0115 * h, { segL: 2 }), fil, PLAT);
  }
  if (v.coiffe) {
    const O = patronCoiffe(c);
    const P = (w, nu, nv, inv = false) => k.tailler(surface(w.fn, nu, nv, { inverser: inv }), ton(v.coiffe.couleur, w.ton), { jeu: 0.008 * h, varie: 0.05 });
    P(O.calot, 12, O.type === 'chapeau' ? 6 : 5);
    if (O.bord) P(O.bord, 12, 2, O.type === 'chapeau');
    if (O.pompon) k.gemme(O.pompon.r * 1.3, O.pompon.r * 1.25, O.pompon.r * 1.3, O.pompon.c.toArray(), '#f4ead6', { detail: 0 });
    if (O.visiere) {
      P(O.visiere, 6, 2, true);
      k.gemme(0.03 * h, 0.022 * h, 0.03 * h, O.bouton.toArray(), ton(v.coiffe.couleur, -0.08), { detail: 0 });
    }
    if (O.ruban) P(O.ruban, 12, 1);
    if (O.queue) k.tailler(eclat([O.queue.clone().add(V(0, -0.03 * h, 0)), O.queue.clone().add(V(0.01 * h, 0.04 * h, 0))], 0.018 * h, { segL: 1 }), v.coiffe.couleur, PLAT);
  }
}

const HEXA = [[-1.12, 0], [-0.6, 0.86], [0.5, 0.92], [1.12, 0.16], [0.56, -0.74], [-0.56, -0.74]];

function oeil(k, c, { cote, etat, ouverture, x, y, r }) {
  const { T, h, v, adn } = c;
  const inc = c.m.face.inclinaison;
  const P = ([a, b], e) => T.sur(x + cote * a * r, y + (b + a * inc * 0.5) * r, e * h);
  const cil = '#2a2230';
  if (ouverture > 0) {
    const ferme = { ouvert: 0.94, mi: 0.3, large: 1.25 }[etat];
    const pts = HEXA.map(([a, b]) => [x + cote * a * r, y + (Math.min(b * (etat === 'large' ? 1.2 : 1), ferme) + a * inc * 0.5) * r]);
    k.tailler(pastille(T, [x, y - (etat === 'mi' ? 0.2 * r : 0)], pts, 0.014 * h, { anneaux: 1 }), '#fbf7f0', PLAT);
    if (etat === 'mi') k.tailler(pastille(T, [x, y + 0.6 * r], [[-1.15, 0.24], [-0.6, 0.9], [0.5, 0.96], [1.15, 0.28]].map(([a, b]) => [x + cote * a * r, y + (b + a * inc * 0.5) * r]), 0.02 * h, { anneaux: 1 }), ton(v.peau, -0.07), PLAT);
    const bord = etat === 'mi' ? [[-1.18, 0.2], [0, 0.32], [1.2, 0.26]] : [[-1.2, 0.02], [-0.62, 0.92 * (ferme / 0.94)], [0.5, 0.98 * (ferme / 0.94)], [1.26, 0.2]];
    casse(k, bord.map((q) => P(q, 0.022)), (t) => 0.0125 * h * (adn.genre === 'f' ? 1.25 : 1) * (0.55 + 0.6 * t), cil);
  } else {
    const s = etat === 'plisse' ? 1 : -1;
    k.tailler(eclat([[-1.05, -0.12 * s], [0, 0.42 * s - (s < 0 ? 0.05 : 0)], [1.1, -0.1 * s]].map((q) => P(q, 0.018)), 0.0125 * h, { segL: 2 }), cil, PLAT);
  }
}

function regard(k, c, { etat, x, y, r }) {
  const { T, h, adn } = c;
  const ri = r * (etat === 'large' ? 0.56 : 0.66);
  const plafond = { ouvert: 0.9, mi: 0.24, large: 1.2 }[etat] * r;
  const cy = etat === 'mi' ? -0.2 * r : 0;
  const poly = (rr, n, e, couleur, dx = 0, dy = 0, a0 = 0.3) => k.tailler(pastille(T, [x + dx, y + cy + dy * 0.6], Array.from({ length: n }, (_, i) => {
    const a = a0 + (i / n) * Math.PI * 2;
    return [x + dx + Math.cos(a) * rr, y + Math.min(plafond, cy + dy + Math.sin(a) * rr)];
  }), e * h, { anneaux: 1 }), couleur, PLAT);
  poly(ri, 7, 0.0185, adn.yeux.couleur);
  poly(ri * 0.58, 6, 0.0215, '#1c1722');
  poly(ri * 0.26, 4, 0.0245, '#ffffff', ri * 0.34, etat === 'mi' ? 0 : ri * 0.36, 0.785);
}

function sourcil(k, c, { cote, origine }) {
  const { h, adn } = c;
  const e = 0.021 * h * (1 + 0.45 * adn.sourcils.epaisseur);
  k.tailler(tube(patronSourcil(c, cote, origine, 0.016, 3), (t) => [e * 0.6, e * (1.05 - 0.5 * t)], { segL: 2, segR: 4, haut: V(0, 0, 1), doux: false, boutK: 1, phase: Math.PI / 4 }), ton(adn.cheveux.couleur, adn.cheveux.couleur === '#dcd9d4' ? -0.2 : -0.12), PLAT);
}

function bouche(k, c, { nom, ligne, contour, dents, langue, l }) {
  const { h, T, v, adn } = c;
  // Au milieu d'une barbe, la bouche avance et se fonce : sinon elle disparaît et le visage paraît triste.
  const barbu = !['aucune', 'naissante'].includes(adn.pilosite.type);
  const levre = vers(v.peau, barbu ? '#7d2226' : '#a2352f', (barbu ? 0.7 : 0.42) + 0.2 * Math.max(0, adn.bouche.levres));
  if (!contour) {
    k.tailler(eclat(ligne.map(([a, b]) => T.sur(a, b, (barbu ? 0.022 : 0.012) * h)), (t) => [0.011 * h, (0.011 + 0.01 * Math.sin(t * Math.PI) * (1 + 0.5 * Math.max(0, adn.bouche.levres))) * h], { segL: 4, haut: V(0, 0, 1), phase: Math.PI / 4 }), levre, PLAT);
    return;
  }
  const ys = contour.map((q) => q[1]);
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const plaque = (pts, e, couleur, cy) => k.tailler(pastille(T, [0, cy], pts, e * h, { anneaux: 1 }), couleur, PLAT);
  const cy = (y0 + y1) / 2;
  plaque(contour.map(([a, b]) => [a * 1.13, cy + (b - cy) * 1.18]), 0.013, levre, cy);
  plaque(contour, 0.0165, '#4a1a26', cy);
  if (langue) plaque([[-l * 0.45, y0 + (y1 - y0) * 0.14], [0, y0 + 0.004 * h], [l * 0.45, y0 + (y1 - y0) * 0.14], [0, y0 + (y1 - y0) * 0.42]], 0.0195, '#cf6460', y0 + (y1 - y0) * 0.2);
  if (dents) {
    const large = nom === 'crispee' ? l * 0.84 : l * 0.8;
    const [b, t] = nom === 'crispee' ? [y0 + (y1 - y0) * 0.2, y1 - (y1 - y0) * 0.2] : [y1 - (y1 - y0) * 0.34, y1 - 0.004 * h];
    plaque([[-large, t], [-large * 0.8, b], [large * 0.8, b], [large, t]], 0.021, '#fbf7f0', (b + t) / 2);
  }
}

function main(k, c, { cote, forme }) {
  const D = dessinMain(c.m, cote, forme);
  const { M } = D;
  const o = { jeu: 0.008 * M, varie: 0.04 };
  const [a, b, d] = D.paume.demi;
  k.tailler(placer(boite(a * 2.5, b * 2.1, d * 2.25, 0.07 * M, { coin: 1 }), D.paume.centre), c.v.peau, o);
  k.tailler(tube([[0, 0.1 * M, 0], [0, -0.14 * M, 0]], 0.125 * M, { segL: 1, segR: 6, bouts: 'plats' }), c.v.peau, o);
  // Moufle à deux doigts : index et majeur d'un côté, le reste de l'autre.
  for (const [i, j] of [[0, 1], [2, 3]]) {
    const pts = D.doigts[i].pts.map((p, n) => { const q = D.doigts[j].pts[n]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + (i ? -1 : 1) * 0.004 * M]; });
    k.tailler(tube(pts, (t) => [D.doigts[i].r * 1.95 * (1 - 0.16 * t), D.doigts[i].r * 1.2 * (1 - 0.2 * t)], { segL: 3, segR: 4, haut: V(0, 0, 1), phase: Math.PI / 4, boutK: 1 }), c.v.peau, o);
  }
  k.tailler(tube(D.pouce.pts, (t) => D.pouce.r * 1.25 * (1 - 0.2 * t), { segL: 2, segR: 4, phase: Math.PI / 4, boutK: 1 }), c.v.peau, o);
}

export default {
  silhouette: { tete: 1.56, membres: 1.16, mains: 1.24, pieds: 1.26, tronc: 1.02, yeux: 1.14 },
  coiffure: { densite: 0.5, volume: 1.1 },
  corps, tete, oeil, regard, sourcil, bouche, main,
};
