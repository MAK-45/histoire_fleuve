/**
 * Pantins de papier : membres roulés en tubes et tenus par des attaches parisiennes, visage en
 * couches découpées et collées en relief, cheveux en bandelettes frisées aux ciseaux.
 */
import * as THREE from 'three';
import * as nuance from '../../moteur/couleurs.js';
import { borne, forme, grille, inverserFaces, lisse, mix, V } from '../../moteur/geo.js';
import { papier, percer } from '../../styles/papier/kit.js';
import { chaussure } from '../gabarit.js';
import { dessinMain, pastille } from '../vetements.js';
import { cercle, COTES, encolure, patronBarbe, patronBavette, patronCalotte, patronCoiffe, patronCol, patronEcharpe, patronLunettes, patronOreille, patronSemelle, patronSourcil, patronVeste } from '../patrons.js';

// Le papier se choisit par son code couleur : les nuances sont ramenées à une chaîne.
const ton = (...a) => nuance.hex(nuance.ton(...a));
const vers = (...a) => nuance.hex(nuance.vers(...a));
const fois = (...a) => nuance.hex(nuance.fois(...a));
const BLANC = '#fdf8ec';

/** Papier imprimé de chaque vêtement : la trame se dessine, elle ne se tisse pas. */
const IMPRIME = {
  tshirt: (h) => papier(h.couleur),
  mariniere: (h, u) => papier(h.couleur, { motif: 'marin', encre: h.second, cote: 0.052 * u }),
  chemise: (h, u) => papier(h.couleur, { motif: 'vichy', encre: ton(h.couleur, 0.09), cote: 0.03 * u }),
  pull: (h, u) => papier(h.couleur, { motif: 'tricot', encre: ton(h.couleur, h.couleur === '#1f1d2b' ? 0.14 : -0.1), cote: 0.07 * u }),
  roule: (h, u) => papier(h.couleur, { motif: 'cotes', encre: ton(h.couleur, -0.08), cote: 0.05 * u }),
};

function corps(k, c) {
  const { m, v, att } = c;
  const { u, haut, bas, jupe, veste } = v;
  const C = m.C;
  const ep = 0.0042 * u;
  const matHaut = IMPRIME[haut.type](haut, u);
  const matBas = bas && papier(bas.couleur, { motif: 'croisillons', encre: ton(bas.couleur, 0.1), cote: 0.055 * u });

  k.suivre(att.rigide('cou'), () => k.nappe((x, t, p) => {
    const a = x * Math.PI * 2;
    p.set(Math.sin(a) * m.r.cou * 1.08, mix(m.yCou - C * 0.05, C + m.hT * 0.14, t), mix(-C * 0.01, m.teteZ - m.hT * 0.05, t) + Math.cos(a) * m.r.cou * 1.08);
  }, 26, 2, v.peau, { ep, bords: '' }));

  /** Tronçon rigide d'un membre : un tube roulé, sa couture et ses tranches. */
  const troncon = (mb, t0, t1, e, mat, { dome = false, bords = 'h', nv = 8 } = {}) => {
    const nd = dome ? 4 : 0;
    k.nappe((x, w, p, i, j) => {
      const t = j < nd ? -(1 - j / nd) : mix(t0, t1, (j - nd) / (nv - nd));
      // Le bord de la feuille passe par-dessus : une petite marche derrière le membre.
      const pli = x > 0.93 ? ep * 1.5 * ((x - 0.93) / 0.07) : 0;
      mb.point(x * Math.PI * 2 + Math.PI, t, p, (typeof e === 'function' ? e(Math.max(0, t)) : e) + pli);
      void w;
      void i;
    }, 26, nv, mat, { ep, bords, inverser: false });
  };
  /** Rotule : une boule de papier qui comble la pliure, et l'attache parisienne sur le côté. */
  const rotule = (mb, t, r, mat, cote) => {
    const o = mb.axe(t);
    k.nappe((x, w, p) => {
      const a = x * Math.PI * 2;
      const b = (w - 0.5) * Math.PI;
      p.set(o.x + Math.cos(b) * Math.sin(a) * r, o.y + Math.sin(b) * r, o.z + Math.cos(b) * Math.cos(a) * r);
    }, 18, 10, mat, { ep: ep * 0.5, bords: '', piece: false });
    k.attache([o.x + cote * (r + ep * 1.4), o.y, o.z], [0, (cote * Math.PI) / 2, 0], 0.0125 * u);
  };

  for (const [q, cote] of COTES) {
    const mb = v.jambes[q];
    const genou = 0.505;
    if (v.nues.jambes) {
      k.suivre(att.rigide(`cuisse${q}`), () => { troncon(mb, 0.02, genou, 0.003 * u, papier(v.peau)); rotule(mb, genou, m.r.genou * 0.97, papier(v.peau), cote); });
      k.suivre(att.rigide(`genou${q}`), () => troncon(mb, genou - 0.03, 0.99, (t) => -0.003 * u * lisse(0.75, 0.55, t), papier(v.peau), { bords: 'b' }));
    }
    if (bas) {
      const court = bas.jambe < 0.6;
      k.suivre(att.rigide(`cuisse${q}`), () => {
        troncon(mb, 0, court ? bas.jambe : genou + 0.015, (t) => bas.ample(t) + 0.0065 * u, matBas, { dome: true });
        if (!court) rotule(mb, genou, m.r.genou + bas.ample(genou) - 0.001 * u, matBas, cote);
      });
      if (!court) k.suivre(att.rigide(`genou${q}`), () => {
        troncon(mb, genou - 0.03, bas.jambe, (t) => bas.ample(t) - 0.0005 * u, matBas, { bords: 'bh' });
        if (!bas.rentre) troncon(mb, bas.jambe - 0.05, bas.jambe + 0.004, (t) => bas.ample(t) + 0.0055 * u, papier(ton(bas.couleur, 0.12)), { bords: 'bh', nv: 2 });
      });
    }
  }
  const tour = (fnE) => (x, t, p, y0, y1) => m.torse.point(x * Math.PI * 2 - Math.PI, mix(y0, y1, t), p, fnE(x * Math.PI * 2 - Math.PI, mix(y0, y1, t)));
  if (bas) k.suivre(att.torse, () => k.nappe((x, t, p) => tour(() => bas.enfle)(x, t, p, bas.y0, bas.y1), 40, 6, matBas, { ep, bords: 'h' }));
  if (jupe) {
    k.suivre(jupe.attache, () => {
      // Plissé accordéon : un vrai pli à chaque arête.
      const n = 22;
      const mat = jupe.robe ? papier(jupe.couleur, { motif: 'pois', encre: ton(jupe.couleur, 0.14), cote: 0.055 * u }) : papier(jupe.couleur);
      k.nappe((x, t, p, i) => {
        const y = mix(jupe.y0, jupe.y1, t);
        jupe.vol.point(x * Math.PI * 2 - Math.PI, y, p, (i % 2 ? 0.026 : -0.006) * u * lisse(jupe.y1, jupe.y0, y) ** 0.8);
      }, n * 2, 5, mat, { ep, bords: 'b', vif: 0.3 });
      k.nappe((x, t, p) => tour(() => 0.021 * u)(x, t, p, m.yTaille - C * 0.012, m.yTaille + C * 0.02), 40, 1, jupe.robe ? v.accent : ton(jupe.couleur, -0.08), { ep, bords: 'bh' });
    });
  }

  const eh = (a, y) => haut.enfle + haut.evase(y) + 0.002 * u;
  k.suivre(att.torse, () => {
    const S = (a, y, e = 0, p = V()) => m.torse.point(a, y, p, eh(a, y) + e);
    k.nappe((x, t, p) => tour(eh)(x, t, p, haut.y0, haut.y1), 44, 20, matHaut, { ep, bords: 'bh' });
    if (haut.type === 'pull') k.nappe((x, t, p) => tour((a, y) => eh(a, y) + 0.005 * u)(x, t, p, haut.y0 - 0.002 * u, haut.y0 + C * 0.024), 44, 1, haut.second, { ep, bords: 'bh' });
    const disque = (a, y, r, couleur, e) => {
      const p = S(a, y, e);
      k.en(p.toArray(), [0, a, 0], () => k.feuille(new THREE.Shape(new THREE.Path().absarc(0, 0, r, 0, Math.PI * 2).getPoints(18)), couleur, { ep: 0.003 * u }));
    };
    if (haut.type === 'chemise') {
      k.nappe((x, t, p) => S((x - 0.5) * 0.24, mix(haut.y0 + C * 0.002, haut.y1 - C * 0.012, t), 0.005 * u, p), 4, 14, ton(haut.couleur, 0.07), { ep, bords: 'bhgd' });
      for (let i = 0; i < 5; i++) {
        const y = mix(haut.y0, haut.y1, 0.1 + i * 0.185);
        if (!v.sousBavette(y)) disque(0, y, 0.0085 * u, BLANC, 0.009 * u);
      }
      for (const s of [-1, 1]) k.nappe(patronCol(c, s), 12, 3, ton(haut.couleur, 0.07), { ep, inverser: s < 0 });
    }
    if (haut.col === 'rond') k.ruban(encolure(c, 25), 0.021 * u, haut.type === 'tshirt' ? ton(haut.couleur, -0.08) : haut.second, { ep, dehors: V(0, 0, -1), n: 40 });
    if (haut.col === 'roule') k.nappe((x, t, p) => {
      const a = x * Math.PI * 2;
      const r = m.r.cou * 1.2 + (0.011 + 0.006 * Math.sin(t * Math.PI)) * u;
      p.set(Math.sin(a) * r, haut.y1 - C * 0.02 + t * C * 0.05, -C * 0.006 + Math.cos(a) * r);
    }, 34, 5, matHaut, { ep, bords: 'h' });
    if (bas?.type === 'salopette') {
      const B = patronBavette(c, eh);
      k.nappe((x, t, p) => S(mix(-B.a, B.a, x), mix(B.y0, B.y1, t), 0.007 * u, p), 14, 6, matBas, { ep });
      k.nappe((x, t, p) => S(mix(-0.3, 0.3, x), mix(B.y1 - C * 0.088, B.y1 - C * 0.03, t), 0.012 * u, p), 8, 3, ton(bas.couleur, 0.09), { ep });
      for (const b of B.bretelles) k.ruban(b, 0.034 * u, matBas, { ep, dehors: V(0, 0, 1), n: 26 });
      for (const p of B.boutons) k.attache(p.toArray(), [0, 0, 0], 0.015 * u);
    }
  });

  for (const [q, cote] of COTES) {
    const mb = v.bras[q];
    const coude = 0.535;
    const bras = (t1, e, mat, poignet, nu = false) => {
      const court = t1 < 0.5;
      k.suivre(att.rigide(`bras${q}`), () => {
        troncon(mb, 0, court ? t1 : coude + 0.015, (t) => e(t) + 0.006 * u, mat, { dome: true });
        if (!court) rotule(mb, coude, m.r.coude + e(coude) - 0.001 * u, mat, cote);
        if (!nu) k.attache(mb.point(cote > 0 ? -Math.PI / 2 : Math.PI / 2, 0.02, V(), e(0) + 0.006 * u).toArray(), [0, (cote * Math.PI) / 2, 0], 0.013 * u);
      });
      if (!court) k.suivre(att.rigide(`coude${q}`), () => {
        troncon(mb, coude - 0.03, t1, (t) => e(t) - 0.001 * u, mat, { bords: 'bh' });
        if (poignet) troncon(mb, t1 - 0.055, t1 + 0.004, (t) => e(t) + 0.0045 * u, papier(poignet), { bords: 'bh', nv: 1 });
      });
    };
    if (v.nues.bras) bras(1, () => 0, papier(v.peau), null, true);
    if (!(veste && veste.manche > haut.manche)) bras(haut.manche, (t) => haut.enfle * (1 + 0.35 * lisse(0.4, 0, t)) + (haut.manche < 0.5 ? 0.008 * u : 0.002 * u), matHaut, haut.manche < 0.5 ? null : haut.type === 'mariniere' || haut.type === 'pull' ? haut.second : ton(haut.couleur, 0.07));
    if (veste?.manche) bras(veste.manche, (t) => veste.enfle * (1 + 0.35 * lisse(0.4, 0, t)) + 0.002 * u, papier(veste.couleur), ton(veste.couleur, 0.09));
  }

  if (veste) {
    k.suivre(veste.attache, () => {
      const N = patronVeste(c);
      const clair = ton(veste.couleur, 0.09);
      k.nappe(N.pan(0.002 * u), 48, 22, veste.couleur, { ep: ep * 1.2, envers: ton(veste.couleur, 0.14) });
      if (N.aRevers) for (const s of [-1, 1]) {
        const f = N.revers(s);
        k.nappe((x, t, p) => { f(x, t, p); p.z += 0.005 * u; }, 5, 10, clair, { ep, inverser: s < 0 });
      }
      if (N.aCol) k.nappe((x, t, p) => { N.col(x, t, p); p.y += 0.004 * u; }, 26, 3, clair, { ep });
      if (veste.capuche) k.nappe(N.capuche, 28, 9, clair, { ep });
      for (const p of N.boutons) k.attache(p.clone().add(V(0, 0, 0.003 * u)).toArray(), [0, Math.atan2(p.x, p.z), 0], 0.016 * u);
      const yp = veste.type === 'gilet' ? m.yTaille - C * 0.01 : m.yHanche + C * 0.012;
      for (const s of [-1, 1]) k.nappe((x, t, p) => N.S(s * mix(0.7, 1.14, x), yp + C * (0.012 * x + 0.026 * (t - 0.5)), 0.006 * u, p), 6, 1, clair, { ep, inverser: s < 0 });
    });
  }
  if (v.echarpe) {
    k.suivre(att.rigide('poitrine'), () => {
      const E = patronEcharpe(c);
      const mat = papier(v.echarpe.couleur, { motif: 'cotes', encre: ton(v.echarpe.couleur, -0.1), cote: 0.045 * u });
      for (const [i, t] of E.tours.entries()) k.nappe((x, w, p) => {
        const a = x * Math.PI * 2;
        const r = m.r.cou * 1.45 + (0.02 + 0.012 * Math.sin(w * Math.PI)) * u;
        const y = t[0].y + (w - 0.5) * 0.05 * u - C * 0.012 * Math.cos(a) + i * 0.004 * u;
        p.set(Math.sin(a) * r, y, -C * 0.006 + Math.cos(a) * r);
      }, 34, 4, mat, { ep, bords: 'bh' });
      for (const p of E.pans) {
        k.ruban(p, E.large * 2, mat, { ep, n: 12 });
        // Franges coupées aux ciseaux.
        for (let i = 0; i < 6; i++) {
          const f = p[3].clone().add(V((i / 5 - 0.5) * E.large * 1.7, 0.002, 0));
          k.ruban([f, f.clone().add(V(0, -0.02 * u, 0.004 * u)), f.clone().add(V(0, -0.042 * u, 0.012 * u))], E.large * 0.24, v.echarpe.couleur, { ep: ep * 0.7, n: 4, piece: false });
        }
      }
    });
  }

  const S = chaussure(m, v.chaussures.type);
  for (const [q] of COTES) {
    const pied = m.jambe[q][2];
    k.suivre(att.pied(q), () => k.en([pied.x, 0, pied.z], [0, 0, 0], () => {
      const cuir = v.chaussures.couleur;
      for (let i = 0; i < 2; i++) k.nappe((x, t, p) => { patronSemelle(S, u)(x, mix(0, 0.8, t), p); p.y = i * S.semelle * 0.45 + (t > 0.25 ? S.semelle * 0.42 : 0); }, 32, 4, i ? BLANC : ton(cuir, -0.1), { ep: ep * 0.6, bords: '' });
      k.nappe((x, t, p) => S.vol.point(x * Math.PI * 2 - Math.PI, mix(S.semelle * 0.8, S.haut, t), p, 0.002 * u), 34, 12, cuir, { ep, bords: 'bh' });
      // Bout rapporté, comme une pièce collée.
      k.nappe((x, t, p) => S.vol.point(mix(-1.15, 1.15, x), mix(S.semelle, S.semelle + (S.cou - S.semelle) * (0.5 - 0.35 * (2 * x - 1) ** 2), t), p, 0.0055 * u), 16, 4, v.chaussures.type === 'baskets' ? v.accent : ton(cuir, 0.1), { ep: ep * 0.8 });
      if (v.chaussures.type !== 'bottes') for (let i = 0; i < 3; i++) {
        const y = mix(S.semelle + (S.cou - S.semelle) * 0.6, S.cou * 0.98, i / 2);
        k.ruban([S.vol.point(-0.42, y, V(), 0.006 * u), S.vol.point(0, y + 0.003 * u, V(), 0.009 * u), S.vol.point(0.42, y, V(), 0.006 * u)], 0.0105 * u, BLANC, { ep: ep * 0.7, n: 6, piece: false });
      }
    }));
  }
}

/**
 * Découpe collée sur le visage : une forme, son épaisseur blanche et l'ombre qu'elle porte.
 * e : hauteur de pose en fractions de hT ; ep : épaisseur du papier.
 */
function decoupe(k, c, centre, pts, e, couleur, { ep = 0.008, tranche = BLANC, ombre = true, anneaux = 3 } = {}) {
  const { T, h } = c;
  k.poser(pastille(T, centre, pts, (e + ep) * h, { anneaux }), typeof couleur === 'string' ? papier(couleur) : couleur, { ombre });
  const n = pts.length;
  k.poser(grille(n, 1, (x, t, p, i) => { const q = pts[i % n]; T.sur(q[0], q[1], (e + t * ep) * h, p); }), papier(tranche), { ombre, piece: false });
}
const rond = (x, y, rx, ry = rx, n = 22) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * rx, y + Math.sin((i / n) * Math.PI * 2) * ry]);
/** Contour d'une bande de papier autour d'une ligne [x, y]. */
const lisere = (ligne, largeur) => {
  const n = ligne.length;
  const N = ligne.map((p, i) => {
    const a = ligne[Math.max(0, i - 1)];
    const b = ligne[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const w = (i) => largeur(i / (n - 1)) / 2;
  return [...ligne.map((p, i) => [p[0] + N[i][0] * w(i), p[1] + N[i][1] * w(i)]), ...ligne.map((p, i) => [p[0] - N[i][0] * w(i), p[1] - N[i][1] * w(i)]).reverse()];
};
/** Découpe étroite et courbe entre deux lignes de points : cils, sourcils, bouche fermée, paupière. */
function bandeau(k, c, haut, bas, e, couleur, { ep = 0.004, tranche = couleur, ombre = true } = {}) {
  const { T, h } = c;
  const n = haut.length - 1;
  const g = grille(n, 2, (x, t, p, i) => T.sur(mix(bas[i][0], haut[i][0], t), mix(bas[i][1], haut[i][1], t), (e + ep) * h, p));
  k.poser(haut[n][0] < haut[0][0] ? inverserFaces(g) : g, papier(couleur), { ombre });
  const tour = [...haut, ...[...bas].reverse()];
  k.poser(grille(tour.length, 1, (x, t, p, i) => { const q = tour[i % tour.length]; T.sur(q[0], q[1], (e + t * ep) * h, p); }), papier(tranche), { ombre, piece: false });
}
/** Même chose autour d'une seule ligne, avec une largeur variable. */
const trait = (k, c, ligne, largeur, e, couleur, o) => {
  const l = lisere(ligne, largeur);
  const n = ligne.length;
  bandeau(k, c, l.slice(0, n), l.slice(n).reverse(), e, couleur, o);
};
const affiner = (ligne, n = 13) => new THREE.CatmullRomCurve3(ligne.map(([a, b]) => V(a, b, 0))).getPoints(n - 1).map((p) => [p.x, p.y]);

/** Bandelette de cheveux : suit la mèche puis s'enroule au bout, comme passée sur la lame des ciseaux. */
function frisette(k, pts, l, mat, h, { frise = 0.05, dehors, ep = 0.008, profil = (t) => Math.min(1, 0.7 + t) * (1 - 0.25 * t) } = {}) {
  const n = pts.length;
  const fin = pts[n - 1];
  const dir = fin.clone().sub(pts[n - 2]).normalize();
  const sort = V(fin.x, 0, fin.z).normalize();
  const suite = [...pts];
  if (frise) {
    const centre = fin.clone().addScaledVector(sort, frise * h);
    for (const a of [0.9, 1.9, 2.9, 3.9]) {
      const r = frise * h * (1 - a * 0.1);
      suite.push(centre.clone().addScaledVector(sort, -Math.cos(a) * r).addScaledVector(dir, Math.sin(a) * r));
    }
  }
  k.ruban(suite, (t) => l * profil(t), mat, { ep: ep * h, n: frise ? 20 : 12, dehors, cintre: 0.1 });
}

function tete(k, c) {
  const { m, T, h, adn, v, coiffure } = c;
  const f = m.face;
  const ep = 0.0085 * h;
  // Le crâne : une lanterne de papier à douze fuseaux.
  k.nappe((x, t, p) => {
    const a = x * Math.PI * 2 - Math.PI;
    const y = mix(T.bas, T.haut, 0.5 - 0.5 * Math.cos(t * Math.PI));
    T.point(a, y, p, -0.014 * h * (1 - Math.abs(Math.sin(a * 6))) - 0.004 * h);
  }, 72, 26, fois(v.peau, 0.88), { ep: ep * 0.5, bords: '', vif: 0.5 });
  // Le visage : un masque posé devant, dont on voit la tranche le long de la mâchoire.
  k.nappe((x, t, p) => {
    const a = mix(-1.2, 1.2, x);
    const y0 = 0.035 + 0.12 * (a / 1.2) ** 4;
    T.point(a, mix(y0, 0.9, t) * h, p, 0.007 * h);
  }, 34, 22, v.peau, { ep });
  const S = (x, y, e = 0) => T.sur(x * h, y * h, e * h);
  const rose = vers(v.peau, '#e0573f', 0.26 + 0.14 * adn.peau.rougeur);
  for (const s of [-1, 1]) {
    decoupe(k, c, [s * f.oeilX * 1.24 * h, (f.nezBas - 0.012) * h], rond(s * f.oeilX * 1.24 * h, (f.nezBas - 0.012) * h, 0.058 * h, 0.05 * h), 0.012, rose, { ep: 0.005, tranche: rose });
    const { p, o, rot } = patronOreille(c, s);
    const pavillon = forme([[0, -1], [0.42, -0.62], [0.62, 0.05], [0.6, 0.6], [0.2, 0.95], [-0.25, 0.8], [-0.4, 0.2], [-0.36, -0.5]].map(([a, b]) => [a * o, b * o]), true);
    const conque = forme([[0, -0.5], [0.26, -0.3], [0.38, 0.15], [0.32, 0.5], [0.05, 0.6], [-0.15, 0.2]].map(([a, b]) => [a * o, b * o]), true);
    k.en(p.toArray(), [rot[0], s > 0 ? Math.PI / 2 - 0.55 : -Math.PI / 2 + 0.55, 0], () => k.en([0, 0, 0], [0, 0, 0], [-s, 1, 1], () => {
      k.feuille(pavillon, fois(v.peau, 0.94), { ep });
      k.feuille(conque, rose, { ep: ep * 0.6, pos: [0, 0, ep] });
    }));
  }
  // Le nez : un triangle plié sur son arête.
  const L = f.nezL * 1.12;
  const yb = f.nezBas + 0.012 + 0.02 * adn.nez.retrousse;
  k.nappe((x, t, p) => {
    const w = x * 2 - 1;
    const y = mix(yb + 0.012 * (1 - Math.abs(w)), f.nezHaut + 0.015, t);
    const l = mix(L, L * 0.22, t);
    T.sur(w * l * h, y * h, 0.014 * h, p);
    p.z += (1 - Math.abs(w)) * mix(f.nezS * 1.15, 0.012, t ** 0.9) * h;
  }, 2, 5, vers(v.peau, '#e0573f', 0.07 + 0.06 * adn.peau.rougeur), { ep, bords: 'bgd', vif: 0.2 });
  if (adn.signes.rousseur) for (let i = 0; i < Math.round(14 * adn.signes.rousseur); i++) {
    const [x, y] = [k.alea.signe() * k.alea.entre(0.06, 0.24), f.nezBas + k.alea.entre(-0.01, 0.1)];
    decoupe(k, c, [x * h, y * h], rond(x * h, y * h, 0.0085 * h, 0.0085 * h, 7), 0.0165, vers(v.peau, '#8a3b1c', 0.6), { ep: 0.003, tranche: v.peau, anneaux: 1, ombre: false });
  }
  if (adn.signes.grain) decoupe(k, c, [adn.signes.grain * 0.18 * h, (f.boucheY + 0.07) * h], rond(adn.signes.grain * 0.18 * h, (f.boucheY + 0.07) * h, 0.0115 * h, 0.0115 * h, 9), 0.012, '#4a2a24', { ep: 0.004, tranche: '#4a2a24' });
  if (adn.signes.rides > 0.3) {
    // Rides : des plis fendus au cutter, un liseré sombre dans le papier.
    const pli = fois(v.peau, 0.5);
    const ride = (l, w) => trait(k, c, affiner(l, 9).map(([a, b]) => [a * h, b * h]), (t) => w * h * Math.sin(0.25 + t * 2.7), 0.011, pli, { ep: 0.002, ombre: false });
    for (const s of [-1, 1]) {
      ride([[s * 0.098, f.nezBas - 0.005], [s * 0.15, f.boucheY + 0.05], [s * 0.152, f.boucheY - 0.02]], 0.014);
      if (adn.signes.rides > 0.5) ride([[s * (f.oeilX + 0.105), f.oeilY + 0.01], [s * (f.oeilX + 0.14), f.oeilY + 0.028]], 0.011);
    }
    if (adn.signes.rides > 0.55) for (const y of [0.672, 0.712]) ride([[-0.13, y], [0, y + 0.012], [0.13, y]], 0.011);
  }

  // Cheveux.
  const { calotte, meches, boules } = coiffure;
  const couleur = adn.cheveux.couleur;
  const { coupe } = adn.cheveux;
  const tons = [couleur, ton(couleur, 0.05), ton(couleur, -0.045)].map((q) => papier(q));
  if (calotte) {
    k.nappe(patronCalotte(c), 60, 18, coupe === 'rase' ? vers(v.peau, couleur, 0.62) : ton(couleur, -0.07), { ep, bords: 'b' });
    if (coupe === 'afro') {
      const f2 = patronCalotte(c);
      for (let i = 0; i < 170; i++) {
        const p = V();
        const a = (i * 0.61803) % 1;
        f2(a, 1 - Math.sqrt(1 - ((i + 0.5) / 170) * 0.93), p);
        const n = p.clone().sub(V(0, 0.6 * h, -0.02 * h)).normalize();
        spirale(k, p.addScaledVector(n, 0.012 * h), n, 0.04 * h, tons[i % 3], h, { tours: 1.9, sens: i % 2 ? 1 : -1, haut: 0.042 });
      }
    }
  }
  for (const [i, q] of meches.entries()) {
    const mat = tons[q.rang === 1 ? 1 : i % 3 === 2 ? 2 : 0];
    if (q.zone === 'tresse') {
      // Tresse pliée : deux bandes rabattues l'une sur l'autre.
      const cr = new THREE.CatmullRomCurve3(q.pts);
      const n = 9;
      for (let j = 0; j < n; j++) {
        const t = (j + 0.3) / n;
        const p = cr.getPoint(t);
        const w = q.l * 0.72 * (1 - 0.3 * t);
        const s = j % 2 ? 1 : -1;
        const pas = q.pts[0].distanceTo(q.pts[4]) / n;
        k.ruban([p.clone().add(V(-s * w, pas * 0.75, -w * 0.3)), p.clone().add(V(-s * w * 0.35, pas * 0.35, w * 0.72)), p.clone().add(V(s * w * 0.55, -pas * 0.45, w * 0.55)), p.clone().add(V(s * w * 0.9, -pas * 0.9, -w * 0.25))], pas * 1.55, tons[j % 2], { ep, dehors: V(0, 0, 1), n: 9, cintre: 0.1 });
      }
      continue;
    }
    const dehors = q.pts[0].clone().sub(V(0, 0.5 * h, 0)).normalize();
    const longue = q.pts.length > 6;
    if (q.zone === 'tiree') k.ruban(q.pts, (t) => q.l * 1.35 * (1 - 0.6 * t), mat, { ep, dehors, n: 12, cintre: 0.12 });
    else frisette(k, q.pts, q.l * (longue ? 0.98 : 1.12), mat, h, { dehors, frise: q.zone === 'frange' ? 0.032 : longue || q.zone === 'queue' ? 0.055 : 0.03 });
  }
  for (const [i, b] of boules.entries()) {
    const n = b.c.clone().sub(V(0, 0.55 * h, -0.02 * h)).normalize();
    if (b.genre === 'boucle') spirale(k, b.c, n, b.r * 1.02, tons[i % 3], h, { tours: 2.3, sens: b.sens, phase: b.a, haut: 0.075 });
    else if (b.genre === 'lien') spirale(k, b.c, V(0, 0.2, 1).normalize(), b.r * 0.95, papier(v.accent), h, { tours: 2, haut: 0.05 });
    else {
      spirale(k, b.c, V(0, 0.35, -1).normalize(), b.r, tons[0], h, { tours: 4.6, haut: 0.2 });
      k.nappe((x, t, p) => { const a = x * Math.PI * 2; p.set(b.c.x + Math.cos(a) * b.r * 0.92 * t, b.c.y + Math.sin(a) * b.r * 0.92 * t, b.c.z + 0.02 * h); }, 24, 2, ton(couleur, -0.1), { ep: ep * 0.5, bords: 'h', piece: false });
    }
  }

  if (adn.pilosite.type !== 'aucune') {
    const B = patronBarbe(c);
    const poil = adn.pilosite.couleur;
    if (B.type === 'naissante') k.nappe((x, t, p) => { B.surface(x, t, p); p.z += 0.012 * h; }, 40, 8, vers(v.peau, poil, 0.36), { ep: ep * 0.5, inverser: true });
    else if (B.type !== 'moustache') {
      // Deux couches dentelées, puis des bandelettes frisées.
      for (const [d, l, t2] of [[0, 1, -0.06], [0.014, 0.72, 0.02]]) k.nappe((x, t, p, i) => { B.surface(x, t * l, p); p.z += (0.012 + d) * h; if (t === 1) p.y -= (i % 2 ? 0.05 : 0) * h; }, 34, 7, ton(poil, t2), { ep, inverser: true });
      const nb = B.type === 'bouc' ? 4 : 11;
      for (let i = 0; i < nb; i++) {
        const x = (i + 0.5) / nb;
        const pts = [0.3, 0.55, 0.8, 1].map((t) => { const p = V(); B.surface(x, t, p); return p.add(V(0, -0.02 * h * t, 0.034 * h)); });
        frisette(k, pts, 0.06 * h, papier(ton(poil, i % 2 ? 0.05 : 0.01)), h, { dehors: V(0, 0, 1), frise: 0.028 });
      }
    }
    if (B.aMoustache) for (const s of [-1, 1]) {
      const l = B.moustache(s);
      frisette(k, l.map((p) => p.clone().add(V(0, 0, 0.022 * h))), 0.062 * h, papier(ton(poil, 0.04)), h, { dehors: V(0, 0, 1), frise: 0, profil: (t) => 1 - 0.75 * t ** 1.4 });
    }
  }
  if (adn.signes.lunettes !== 'aucune') {
    const Lu = patronLunettes(c, 0.075);
    const noir = '#2d2831';
    for (const q of Lu.cotes) {
      const r = Lu.r;
      const contour = (e) => (Lu.rondes ? new THREE.Shape(new THREE.Path().absarc(0, 0, r * e, 0, Math.PI * 2).getPoints(30)) : forme(q.cercle(33).slice(0, 32).map((p) => [(p.x - q.centre.x) * (e + (e < 1 ? -0.02 : 0)), (p.y - q.centre.y) * (e + (e < 1 ? -0.06 : 0))])));
      k.feuille(percer(contour(1.1), [contour(0.86)]), noir, { ep: 0.012 * h, pos: q.centre.toArray(), rot: [0, q.s * 0.22, 0], tranche: ton(noir, 0.12) });
      k.ruban(q.branche, 0.024 * h, noir, { ep: 0.01 * h, dehors: V(q.s, 0, 0), n: 8, tranche: ton(noir, 0.12) });
    }
    k.ruban(Lu.pont, 0.024 * h, noir, { ep: 0.01 * h, n: 6, tranche: ton(noir, 0.12) });
  }
  if (v.coiffe) {
    const O = patronCoiffe(c);
    const base = v.coiffe.couleur;
    const imprime = O.type === 'bonnet' ? papier(base, { motif: 'tricot', encre: ton(base, -0.1), cote: 0.17 * h }) : O.type === 'beret' ? papier(base) : papier(base, { motif: 'croisillons', encre: ton(base, 0.08), cote: 0.14 * h });
    k.nappe(O.calot.fn, 60, 20, imprime, { ep, bords: O.type === 'beret' ? '' : 'b' });
    if (O.type === 'bonnet') {
      k.nappe(O.bord.fn, 60, 5, papier(ton(base, 0.1), { motif: 'cotes', encre: ton(base, 0), cote: 0.09 * h }), { ep, bords: 'bh' });
      // Pompon : des franges de papier hérissées.
      for (let i = 0; i < 40; i++) {
        const y = 1 - (2 * (i + 0.5)) / 40;
        const a = i * 2.39996;
        const n = V(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y));
        const cote = V().crossVectors(n, V(0.3, 1, 0.2)).normalize();
        k.ruban([O.pompon.c.clone(), O.pompon.c.clone().addScaledVector(n, O.pompon.r * 0.8), O.pompon.c.clone().addScaledVector(n, O.pompon.r * 1.3).addScaledVector(cote, 0.01 * h)], 0.026 * h, i % 3 ? BLANC : ton(base, 0.16), { ep: ep * 0.6, dehors: cote, n: 4, piece: i % 8 === 0 });
      }
    }
    if (O.visiere) {
      k.nappe(O.visiere.fn, 26, 7, ton(base, -0.08), { ep: ep * 1.6, inverser: true });
      k.attache(O.bouton.toArray(), [-Math.PI / 2, 0, 0], 0.03 * h);
    }
    if (O.type === 'chapeau') {
      k.nappe(O.bord.fn, 60, 7, ton(base, 0.04), { ep: ep * 1.3, bords: 'h', inverser: true });
      k.nappe(O.ruban.fn, 60, 1, ton(base, -0.26), { ep, bords: 'bh' });
    }
    if (O.queue) k.ruban([O.queue.clone().add(V(0, -0.03 * h, 0)), O.queue.clone().add(V(0.004 * h, 0.02 * h, 0)), O.queue.clone().add(V(0.02 * h, 0.05 * h, 0))], 0.026 * h, base, { ep, n: 5 });
  }
}

/** Spirale de papier roulé posée sur la tranche. n : direction de l'axe, vers l'extérieur. */
function spirale(k, centre, n, r, mat, h, { tours = 2.3, sens = 1, phase = 0, haut = 0.07 } = {}) {
  const x = V().crossVectors(V(0, 1, 0), n);
  if (x.lengthSq() < 1e-3) x.set(1, 0, 0);
  x.normalize();
  const y = V().crossVectors(n, x);
  const N = Math.round(tours * 9);
  const pts = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const a = sens * t * tours * Math.PI * 2 + phase * 3;
    const q = r * (1 - 0.86 * t);
    return centre.clone().addScaledVector(x, Math.cos(a) * q).addScaledVector(y, Math.sin(a) * q);
  });
  k.bande(pts, haut * h, mat, { ep: 0.0075 * h, haut: n.toArray(), n: N });
}

function oeil(k, c, { cote, etat, ouverture, x, y, r, dessin }) {
  const { h, v, adn } = c;
  const Z = 0.0165;
  const pt = ([a, b]) => [x + cote * a * h, y + b * h];
  const cil = '#2b2430';
  if (ouverture > 0) {
    decoupe(k, c, [x, y], dessin.contour.map(pt), Z, '#fffaf0', { ep: 0.007 });
    // Paupière : une lunule de papier peau qui descend plus ou moins.
    const chute = { ouvert: 0.12, mi: 0.5, large: 0 }[etat] * r / h;
    const bord = dessin.haut.map(([a, b]) => pt([a, Math.max(b - chute, chute ? b * 0.1 : b)]));
    if (chute) bandeau(k, c, dessin.haut.map(([a, b]) => pt([a, b + 0.012])), bord, Z + 0.009, fois(v.peau, 0.8), { ep: 0.006, tranche: fois(v.peau, 1.15) });
    trait(k, c, bord, (t) => 0.017 * h * (0.4 + 0.75 * Math.sin(t * Math.PI * 0.88)) * (adn.genre === 'f' ? 1.2 : 0.9), Z + 0.0155, cil);
    if (adn.genre === 'f') for (const [i, l] of [[11, 0.036], [14, 0.044], [17, 0.042]]) {
      const [a, b] = bord[i];
      const q = [a + cote * l * h * 0.8, b + l * h * 0.62];
      trait(k, c, [[a - cote * 0.004 * h, b - 0.002 * h], [mix(a, q[0], 0.5) + cote * 0.003 * h, mix(b, q[1], 0.42)], q], (t) => 0.011 * h * (1.1 - t), Z + 0.0155, cil, { ep: 0.003, ombre: false });
    }
  } else {
    const s = etat === 'plisse' ? 1 : -1;
    const arc = Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * 2 - 1; return [x + t * r * 1.12, y + (s > 0 ? -0.1 : -0.16) * r + s * (1 - t * t) * r * 0.5]; });
    if (s < 0) decoupe(k, c, [x, y], dessin.contour.length ? rond(x, y, r * 1.1, r * 0.82) : rond(x, y, r), Z, fois(v.peau, 0.84), { ep: 0.006, tranche: fois(v.peau, 1.15) });
    trait(k, c, arc, (t) => 0.019 * h * (0.4 + 0.75 * Math.sin(t * Math.PI)), Z + 0.008, cil);
  }
}

function regard(k, c, { etat, x, y, r }) {
  const { h, adn } = c;
  const ri = r * (etat === 'large' ? 0.54 : 0.64);
  const cy = etat === 'mi' ? -0.22 * r : -0.02 * r;
  const plafond = { ouvert: 0.86, mi: 0.36, large: 1.1 }[etat] * r;
  const plancher = -0.68 * r;
  const disque = (rr, e, couleur, dx = 0, dy = 0) => decoupe(k, c, [x + dx, y + cy + dy * 0.7], rond(x + dx, y + cy + dy, rr, rr, 20).map(([a, b]) => [a, y + borne(b - y, plancher, plafond)]), e, couleur, { ep: 0.0035, tranche: ton(couleur, 0.12), ombre: false, anneaux: 2 });
  disque(ri, 0.0245, adn.yeux.couleur);
  disque(ri * 0.56, 0.0285, '#1d1822');
  disque(ri * 0.22, 0.0325, '#ffffff', ri * 0.34, etat === 'mi' ? 0.02 * r : ri * 0.36);
}

function sourcil(k, c, { cote, origine }) {
  const { h, adn } = c;
  const e = 0.034 * h * (1 + 0.45 * adn.sourcils.epaisseur);
  const l = patronSourcil(c, cote, origine, 0, 9).map((p) => p.clone().add(origine));
  const couleur = ton(adn.cheveux.couleur, adn.cheveux.couleur === '#dcd9d4' ? -0.2 : -0.12);
  // decoupe() travaille dans le repère de la tête : on revient au centre du sourcil.
  k.en([-origine.x, -origine.y, -origine.z], () => trait(k, c, l.map((p) => [p.x, p.y]), (t) => e * (0.95 - 0.62 * t ** 1.6), 0.018, couleur, { ep: 0.008, tranche: ton(couleur, 0.14) }));
}

function bouche(k, c, { nom, ligne, contour, dents, langue, fossettes, l, y }) {
  const { h, v, adn } = c;
  const levre = vers(v.peau, '#b8332f', 0.46 + 0.2 * Math.max(0, adn.bouche.levres));
  if (!contour) {
    const L = affiner(ligne, 15);
    trait(k, c, L, (t) => 0.03 * h * (0.32 + 0.75 * Math.sin(t * Math.PI)) * (1 + 0.45 * Math.max(-0.4, adn.bouche.levres)), 0.0125, levre, { ep: 0.006, tranche: ton(levre, 0.12) });
    if (fossettes) for (const s of [-1, 1]) trait(k, c, affiner([[s * l * 1.13, y + l * 0.34], [s * l * 1.24, y + l * 0.2], [s * l * 1.16, y + l * 0.04]], 7), (t) => 0.012 * h * Math.sin(0.2 + t * 2.7), 0.0125, fois(v.peau, 0.55), { ep: 0.002, ombre: false });
    return;
  }
  const pts = new THREE.CatmullRomCurve3(contour.map(([a, b]) => V(a, b, 0)), true).getPoints(32).slice(0, 32).map((p) => [p.x, p.y]);
  const ys = pts.map((q) => q[1]);
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const cy = (y0 + y1) / 2;
  decoupe(k, c, [0, cy], pts.map(([a, b]) => [a * 1.13, cy + (b - cy) * 1.2]), 0.0125, levre, { ep: 0.006, tranche: ton(levre, 0.12) });
  decoupe(k, c, [0, cy], pts, 0.0165, '#4d1b26', { ep: 0.004, tranche: '#4d1b26' });
  const rogne = (a, b, e) => pts.map(([x, q]) => [x * e, borne(q, a, b)]);
  if (langue) decoupe(k, c, [0, y0 + 0.012 * h], rogne(y0 + 0.003 * h, mix(y0, y1, 0.4), 0.78), 0.0205, '#db6d66', { ep: 0.004, tranche: '#db6d66', anneaux: 2 });
  if (dents) decoupe(k, c, [0, y1 - 0.01 * h], rogne(mix(y0, y1, nom === 'crispee' ? 0.12 : 0.7), y1 - 0.001 * h, 0.94), 0.0205, '#fffaf0', { ep: 0.0055, anneaux: 2 });
}

function main(k, c, { cote, forme: f }) {
  const D = dessinMain(c.m, cote, f);
  const { M } = D;
  const ep = 0.02 * M;
  const mat = papier(c.v.peau);
  const s = -cote;
  // Paume pliée en gouttière, doigts en bandelettes, le tout légèrement tourné vers le lecteur.
  k.en([0, 0, 0], [0, f === 'ouverte' ? cote * 0.6 : 0, 0], () => {
    k.nappe((x, t, p) => {
      const z = (x - 0.5) * 2 * mix(0.15, 0.225, Math.min(1, t * 2.2)) * M;
      p.set(s * (0.05 - 0.09 * (2 * x - 1) ** 2) * -M * 0.7, mix(0.03, -0.53, t) * M, z);
    }, 8, 4, mat, { ep, inverser: cote > 0 });
    const large = [...D.doigts.map((d) => [d, 1.95]), [D.pouce, 1.75]];
    for (const [d, w] of large) k.ruban(d.pts, (t) => d.r * w * (1 - 0.22 * t ** 2), mat, { ep, dehors: V(cote, 0, 0), n: 9, cintre: 0.08 });
  });
  k.nappe((x, t, p) => { const a = x * Math.PI * 2; p.set(Math.sin(a) * 0.115 * M, mix(0.1, -0.08, t) * M, Math.cos(a) * 0.115 * M); }, 16, 1, mat, { ep: ep * 0.7, bords: 'h', inverser: true });
}

export default {
  silhouette: { tete: 1.66, membres: 1.14, mains: 1.34, pieds: 1.28, tronc: 1.02, yeux: 1.16 },
  coiffure: { densite: 0.86, volume: 1.05 },
  corps, tete, oeil, regard, sourcil, bouche, main,
};
