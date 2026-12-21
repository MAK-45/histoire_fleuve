/**
 * Patrons de détail partagés entre styles : revers, cols, coiffes, barbe, lunettes, oreilles.
 * Ce sont des surfaces (x, t, point) et des lignes de points ; chaque style choisit la finesse,
 * la matière et la façon de les construire.
 */
import { grille, lisse, mix, V } from '../moteur/geo.js';

export const COTES = [['G', 1], ['D', -1]];
export const cercle = (fn, n = 25) => Array.from({ length: n }, (_, i) => fn((i / (n - 1)) * Math.PI * 2));

/** Veste, manteau, ciré ou gilet. plis(a, y) : relief propre au style, en mètres. */
export function patronVeste(c, plis = () => 0) {
  const { m, v } = c;
  const { veste, u } = v;
  const C = m.C;
  const o = veste.ouverture;
  const ferme = veste.type === 'cire';
  const ouvre = (y) => o * (1 + 0.9 * lisse(m.yTaille, m.yCou, y) * (ferme ? 0 : 1) + 0.35 * lisse(m.yHanche, veste.y0, y));
  const S = (a, y, e = 0, p = V()) => veste.vol.point(a, y, p, plis(a, y) + e);
  const pan = (e = 0) => (x, t, p) => {
    const y = mix(veste.y0, veste.y1, t);
    const w = ouvre(y);
    S(mix(w, Math.PI * 2 - w, x), y, e, p);
  };
  const revers = (s) => (x, t, p) => {
    const y = mix(m.yPoitrine - C * 0.02, m.yCou - C * 0.012, t);
    const large = 0.62 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62);
    S(s * (ouvre(y) + x * large), y, (0.005 + 0.003 * x) * u, p);
  };
  const col = (x, t, p) => {
    const a = mix(0.95, Math.PI * 2 - 0.95, x);
    const e = m.r.cou * 1.32 + (0.012 + 0.03 * t) * u;
    p.set(Math.sin(a) * e * 1.05, m.yCou + C * 0.02 - t * C * 0.035, -C * 0.01 + Math.cos(a) * e);
  };
  const capuche = (x, t, p) => {
    const a = mix(0.75, Math.PI * 2 - 0.75, x);
    const e = m.r.cou * 1.5 + (0.03 + 0.05 * Math.sin(t * Math.PI)) * u * (1 - 0.35 * Math.cos(a));
    p.set(Math.sin(a) * e * 1.25, m.yCou - C * 0.03 + t * C * 0.075 - 0.02 * u * (1 - Math.cos(a)), -C * 0.03 + Math.cos(a) * e);
  };
  const nb = ferme ? 5 : 3;
  const boutons = Array.from({ length: nb }, (_, i) => {
    const y = ferme ? mix(veste.y0 + C * 0.05, veste.y1 - C * 0.03, i / (nb - 1)) : mix(m.yHanche + C * 0.02, m.yPoitrine - C * 0.05, i / (nb - 1));
    return S(ouvre(y) + 0.09, y, 0.004 * u);
  });
  const yp = veste.type === 'gilet' ? m.yTaille - C * 0.01 : m.yHanche + C * 0.012;
  const poches = [-1, 1].map((s) => [S(s * 0.72, yp, 0.0015 * u), S(s * 0.92, yp + C * 0.007, 0.0015 * u), S(s * 1.12, yp + C * 0.012, 0.0015 * u)]);
  const bord = (s, n = 9, e = 0) => Array.from({ length: n }, (_, i) => S(s * ouvre(mix(veste.y0, veste.y1, i / (n - 1))), mix(veste.y0, veste.y1, i / (n - 1)), e));
  const ourlet = (n = 25, e = 0) => Array.from({ length: n }, (_, i) => S(mix(ouvre(veste.y0), Math.PI * 2 - ouvre(veste.y0), i / (n - 1)), veste.y0, e));
  return { ouvre, S, pan, revers, col, capuche, boutons, poches, bord, ourlet, aRevers: veste.type === 'veste' || veste.type === 'manteau', aCol: !veste.capuche && veste.type !== 'gilet' };
}

/** Col de chemise : un pan par côté. */
export const patronCol = (c, s) => {
  const { m, v } = c;
  const C = m.C;
  const e = m.r.cou * 1.22 + 0.01 * v.u;
  return (x, t, p) => {
    const a = s * mix(0.12, Math.PI, x);
    const ec = e + t * 0.02 * v.u;
    p.set(Math.sin(a) * ec, v.haut.y1 + C * 0.022 - t * C * (0.03 + 0.03 * (1 - x) ** 3), -C * 0.006 + Math.cos(a) * ec + 0.004 * v.u);
  };
};
/** Encolure ronde. */
export const encolure = (c, n = 17) => cercle((a) => c.m.torse.point(a, c.v.haut.y1 - c.m.C * 0.004 - c.m.C * 0.012 * Math.cos(a), V(), c.v.haut.enfle * 0.8), n);

/** Écharpe : deux tours et deux pans. */
export function patronEcharpe(c) {
  const { m, v } = c;
  const { u } = v;
  const C = m.C;
  const e = m.r.cou * 1.45 + 0.012 * u;
  const tours = [[0, 0], [0.026, 0.4]].map(([y, d]) => cercle((a) => V(Math.sin(a + d) * e, m.yCou + C * (0.004 + y) - C * 0.012 * Math.cos(a + d), -C * 0.006 + Math.cos(a + d) * e), 13));
  const d = (v.veste ? v.veste.enfle + 0.004 * u : v.haut.enfle) + 0.018 * u;
  const pans = [[0.34, 0.2], [0.12, 0.27]].map(([a, l]) => [0, 0.33, 0.66, 1].map((t) => m.torse.point(a + t * 0.12, m.yCou - C * 0.01 - t * C * l, V(), d)));
  return { tours, pans, r: 0.021 * u, large: 0.034 * u };
}

/** Bavette et bretelles d'une salopette. */
export function patronBavette(c, eh) {
  const { m, v } = c;
  const { u } = v;
  const C = m.C;
  const S = (a, y, e = 0) => m.torse.point(a, y, V(), eh(a, y) + e);
  const y1 = m.yPoitrine + C * 0.028;
  return {
    y0: m.yTaille - C * 0.03, y1, a: 0.62,
    poche: [[-0.3, 0], [-0.3, -0.05], [0, -0.062], [0.3, -0.05], [0.3, 0], [-0.3, 0]].map(([a, d]) => S(a, y1 - C * 0.03 + d * C, 0.009 * u)),
    bretelles: [-1, 1].map((s) => [S(s * 0.52, y1 - C * 0.008, 0.009 * u), S(s * 0.66, m.yEpaule - C * 0.02, 0.009 * u), S(s * 1.3, mix(m.yEpaule, m.yCou, 0.5), 0.008 * u), S(s * 2.4, m.yEpaule - C * 0.03, 0.009 * u), S(s * 2.75, m.yTaille, 0.009 * u)]),
    boutons: [-1, 1].map((s) => S(s * 0.52, y1 - C * 0.01, 0.014 * u)),
  };
}

/** Oreille : position, orientation et taille. */
export function patronOreille(c, s) {
  const { m, h, T, adn } = c;
  return { p: T.point(s * 1.66, m.face.oreilleY * h, V(), 0.012 * h), o: m.face.oreilleH * h, rot: [0.1, s * (0.35 + 0.35 * (adn.oreilles.decolle * 0.5 + 0.5)), s * -0.14] };
}

export function patronBarbe(c) {
  const { type } = c.adn.pilosite;
  const { T, h, m } = c;
  const by = m.face.boucheY;
  const a1 = type === 'bouc' ? 0.42 : 1.42;
  const long = { naissante: 0.004, bouc: 0.045, barbe: 0.04, longue: 0.06, moustache: 0 }[type];
  const pend = { naissante: 0, bouc: 0.09, barbe: 0.045, longue: 0.36, moustache: 0 }[type];
  const hautDe = (a) => {
    const x = Math.abs(a);
    return x < 0.42 ? by - 0.035 : mix(by - 0.035, x < 1 ? by + 0.09 : 0.42, x < 1 ? lisse(0.42, 0.62, x) : lisse(1, 1.42, x));
  };
  return {
    type, a1, long, pend, hautDe,
    surface: (x, t, p) => {
      const a = mix(-a1, a1, x);
      const y = mix(hautDe(a) * h, 0.004 * h, t);
      const bord = Math.sin(Math.min(1, t * 5) * (Math.PI / 2)) * lisse(1, 0.86, Math.abs(a) / a1);
      T.point(a * (1 - 0.1 * t), y, p, long * h * bord);
      p.y -= pend * h * lisse(0.45, 1, t) * Math.cos((a / a1) * 1.3) ** 1.4;
      p.z += pend * h * 0.16 * lisse(0.5, 1, t) * Math.cos(a);
    },
    moustache: (s) => [[0.004, by + 0.062, 0.02], [0.05, by + 0.06, 0.028], [0.1, by + 0.035, 0.02], [0.145, by + 0.005 - (type === 'longue' ? 0.03 : 0), 0.012]].map(([x, y, e]) => T.sur(s * x * h, y * h, e * h)),
    aMoustache: type === 'moustache' || type === 'longue' || type === 'barbe' || (type === 'bouc' && c.adn.age > 30),
  };
}

export function patronLunettes(c, avance = 0.05) {
  const { T, h, m } = c;
  const f = m.face;
  const rondes = c.adn.signes.lunettes === 'rondes';
  const r = Math.max(0.092, f.oeilR * 1.32) * h;
  const x0 = f.oeilX * 1.02 * h;
  const y0 = (f.oeilY - 0.008) * h;
  const z = T.sur(0, y0, 0).z + avance * h;
  const creux = (x) => z - 0.55 * (x / h) ** 2 * h;
  const q = (v) => Math.sign(v) * Math.abs(v) ** (rondes ? 1 : 0.45);
  const cotes = [-1, 1].map((s) => {
    const bout = V(s * (x0 + r), y0 + 0.02 * h, creux(x0 + r));
    const oreille = T.point(s * 1.62, (f.oreilleY + 0.055) * h, V(), 0.03 * h);
    return {
      s, centre: V(s * x0, y0, creux(x0)),
      cercle: (n) => cercle((a) => { const x = s * x0 + q(Math.cos(a)) * r * (rondes ? 1 : 1.04); return V(x, y0 + q(Math.sin(a)) * r * (rondes ? 1 : 0.74), creux(x)); }, n),
      branche: [bout, bout.clone().lerp(oreille, 0.5).add(V(s * 0.02 * h, 0, 0)), oreille],
    };
  });
  return { r, rondes, cotes, pont: [[-x0 + r * 0.92, y0 + r * 0.2, z], [0, y0 + r * 0.36, z + 0.012 * h], [x0 - r * 0.92, y0 + r * 0.2, z]] };
}

/** Coiffe en pièces : { nom, fn(x, t, p), ton } ; ton : écart de clarté par rapport à la couleur. */
export function patronCoiffe(c) {
  const { type } = c.v.coiffe;
  const { T, h } = c;
  const e = 0.045 * h;
  const tour = (x) => -Math.PI + x * Math.PI * 2;
  const calot = (y0, fn = () => 0) => (x, t, p) => {
    const a = tour(x);
    T.point(a, mix(y0(a), h, 1 - Math.cos((t * Math.PI) / 2)), p, e);
    p.y += fn(a, t) + e * 0.6 * t;
  };
  if (type === 'bonnet') {
    const bas = (a) => (0.66 - 0.2 * lisse(0.6, 2.4, Math.abs(a))) * h;
    return {
      type, pompon: { c: V(0, h * 1.155, -0.05 * h), r: 0.07 * h },
      calot: { fn: calot(bas, (a, t) => 0.09 * h * t ** 3), ton: 0 },
      bord: { fn: (x, t, p) => { const a = tour(x); T.point(a, bas(a) + (t - 0.12) * 0.13 * h, p, e + 0.022 * h * Math.sin((0.1 + t * 0.8) * Math.PI)); }, ton: -0.06 },
      bas,
    };
  }
  if (type === 'casquette') {
    return {
      type, bouton: V(0, h * 1.09, -0.045 * h),
      calot: { fn: calot(() => 0.72 * h, (a, t) => 0.02 * h * t), ton: 0 },
      visiere: { fn: (x, t, p) => { const a = mix(-1, 1, x); T.point(a, 0.725 * h, p, e * 0.9); p.z += t * 0.3 * h * Math.max(0, Math.cos(a * 1.25)) ** 0.7; p.y -= t * t * 0.055 * h + 0.02 * h * a * a * t; }, ton: -0.05 },
    };
  }
  const y0 = 0.76 * h;
  if (type === 'chapeau') {
    return {
      type,
      bord: { fn: (x, t, p) => { const a = tour(x); T.point(a, y0, p, e * 0.9 + t * 0.24 * h); p.y += (0.02 * Math.cos(2 * a) * t - 0.03 * t * t + 0.05 * Math.abs(Math.sin(a)) ** 3 * t) * h; }, ton: 0 },
      calot: { fn: (x, t, p) => {
        T.point(tour(x), y0, p, e * 0.9);
        const r = t < 0.7 ? 1 - 0.12 * (t / 0.7) : 0.88 * Math.max(0, Math.cos(((t - 0.7) / 0.3) * Math.PI * 0.5)) ** 0.6;
        p.x *= r;
        p.z = (p.z + 0.04 * h) * r - 0.04 * h;
        p.y += (t < 0.7 ? t / 0.7 : 1 + 0.08 * Math.sin(((t - 0.7) / 0.3) * Math.PI) - 0.1 * lisse(0.85, 1, t)) * 0.4 * h;
      }, ton: 0 },
      ruban: { fn: (x, t, p) => { T.point(tour(x), y0, p, e * 0.9 + 0.006 * h); p.y += (0.015 + t * 0.07) * h; }, ton: -0.24 },
    };
  }
  return {
    type, queue: V(0.09 * h, y0 + 0.2 * h, -0.04 * h),
    calot: { fn: (x, t, p) => {
      const a = tour(x);
      T.point(a, y0, p, e * 0.7);
      const r = t < 0.5 ? 1 + 0.26 * Math.sin(Math.min(1, t * 1.7) * Math.PI * 0.5) : 1.26 * Math.cos(((t - 0.5) / 0.5) * Math.PI * 0.5);
      p.x = p.x * r + 0.09 * h * t;
      p.z = (p.z + 0.04 * h) * r - 0.04 * h;
      p.y += 0.17 * h * Math.sin(t * Math.PI * 0.5) - 0.05 * h * t * Math.sin(a);
    }, ton: 0 },
  };
}

/** La coiffe cache-t-elle cette mèche ou cette boucle ? */
export function sousLaCoiffe(c, q) {
  const o = c.v.coiffe;
  if (!o || o.type === 'chapeau') return false;
  if (q.c) return q.c.y > 0.55 * c.h;
  return q.zone === 'frange' || (q.zone === 'front' && q.rang === 0) || q.pts[q.pts.length - 1].y > 0.5 * c.h;
}

/** Calotte de cheveux : surface du cuir chevelu, de la lisière au sommet. */
export const patronCalotte = (c) => (x, t, p) => {
  const { calotte } = c.coiffure;
  const a = -Math.PI + x * Math.PI * 2;
  const afro = c.adn.cheveux.coupe === 'afro';
  const y = mix(calotte.bord(a), c.h, 1 - Math.cos((t * Math.PI) / 2));
  c.T.point(a, Math.min(y, c.h), p, calotte.epaisseur * lisse(0, afro ? 0.2 : 0.14, t));
  if (afro) p.y += calotte.epaisseur * 0.5 * t;
};

/** Semelle fermée dessous, prête à poser. */
export const patronSemelle = (S, u) => (x, t, p) => {
  const y = t < 0.2 ? 0 : t > 0.8 ? S.semelle : mix(0, S.semelle, (t - 0.2) / 0.6);
  const e = t < 0.2 ? t / 0.2 : t > 0.8 ? 1 - ((t - 0.8) / 0.2) * 0.2 : 1;
  S.vol.point(-Math.PI + x * Math.PI * 2, y, p, 0.002 * u);
  p.set(p.x * e, y, mix(S.L * 0.21, p.z, e));
};

/** Dessin d'un sourcil dans le repère de son centre. */
export const patronSourcil = (c, cote, origine, e = 0.012, n = 5) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / (n - 1)) * 2 - 1;
    const arc = 0.026 + 0.012 * c.adn.sourcils.arc;
    return c.T.sur(origine.x + cote * t * c.m.face.sourcilL * c.h, origine.y + (arc * (1 - (t - 0.25) ** 2) - 0.02) * c.h, e * c.h).sub(origine);
  });

export const surface = (fn, nu, nv, o) => grille(nu, nv, fn, o);
