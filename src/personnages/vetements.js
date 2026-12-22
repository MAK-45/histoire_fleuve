/**
 * Garde-robe : traduit la tenue de l'ADN en couches prêtes à construire (surfaces, longueurs,
 * couleurs, attaches). Aucun mesh ici : chaque style coupe, roule, modèle ou peint ces couches.
 */
import { borne, courbe, grille, lisse, mix, reperes, V } from '../moteur/geo.js';
import { empile } from './gabarit.js';

/** Membre souple : surface autour d'une ligne brisée adoucie. rayons : [[t, r], ...]. */
export function membre(points, rayons) {
  const c = courbe(points);
  const n = 36;
  const { pts, T, N, B } = reperes(c, n, V(0, 0, 1));
  const r = (t) => {
    let i = 0;
    while (i < rayons.length - 2 && t > rayons[i + 1][0]) i++;
    const [a, b] = [rayons[i], rayons[i + 1]];
    return mix(a[1], b[1], lisse(a[0], b[0], t));
  };
  const axe = (t, p = V()) => {
    const x = borne(t) * n;
    const i = Math.min(n - 1, Math.floor(x));
    return p.copy(pts[i]).lerp(pts[i + 1], x - i);
  };
  return {
    longueur: c.getLength(),
    r,
    axe,
    /** a : angle, 0 devant ; t : 0 à l'attache, 1 au bout. t négatif : arrondi de l'épaule. */
    point(a, t, p = V(), enfle = 0) {
      const x = borne(t) * n;
      const i = Math.min(n - 1, Math.floor(x));
      const f = x - i;
      let e = r(borne(t)) + enfle;
      let recule = 0;
      if (t < 0) {
        const q = borne(-t);
        recule = Math.sin((q * Math.PI) / 2) * e * 0.4;
        e *= Math.cos((q * Math.PI) / 2);
      }
      p.copy(pts[i]).lerp(pts[i + 1], f);
      p.addScaledVector(T[i], -recule);
      return p.addScaledVector(N[i], Math.cos(a) * e).addScaledVector(B[i], Math.sin(a) * e);
    },
    tangente: (t) => T[Math.round(borne(t) * n)].clone(),
  };
}

/** Surface tubulaire d'un membre entre t0 et t1 (t0 = -1 pour fermer l'épaule en dôme). */
export const gaine = (mb, { t0 = 0, t1 = 1, enfle = 0, nu = 16, nv = 14, dome = false } = {}) =>
  grille(nu, nv, (u, v, p, i, j) => {
    const e = typeof enfle === 'function' ? enfle : () => enfle;
    const nd = dome ? 4 : 0;
    const t = j < nd ? -(1 - j / nd) : mix(t0, t1, (j - nd) / (nv - nd));
    mb.point(u * Math.PI * 2, t, p, e(Math.max(0, t), u * Math.PI * 2));
  });

/** Surface d'un volume empilé entre deux hauteurs. a0, a1 : ouverture (manteau ouvert devant). */
export const paroi = (vol, { y0 = vol.bas, y1 = vol.haut, enfle = 0, a0 = -Math.PI, a1 = Math.PI, nu = 32, nv = 16, pole = false } = {}) => {
  const e = typeof enfle === 'function' ? enfle : () => enfle;
  return grille(nu, nv, (u, v, p) => {
    const a = mix(a0, a1, u);
    const y = pole ? mix(y0, y1, 0.5 - 0.5 * Math.cos(v * Math.PI)) : mix(y0, y1, v);
    vol.point(a, y, p, e(a, y));
  });
};

export function habiller(adn, m, att) {
  const { tenue } = adn;
  const C = m.C;
  const u = C / 1.5; // épaisseurs de tissu à l'échelle de la personne
  const { r } = m;
  const longues = { tshirt: 0.3, mariniere: 0.94, chemise: 0.97, pull: 0.98, roule: 0.98 };
  const epais = { tshirt: 0.007, mariniere: 0.008, chemise: 0.01, pull: 0.017, roule: 0.013 }[tenue.haut.type] * u;
  const v = { u, peau: adn.peau.teinte };

  const rB = [[0, r.bras * 1.12], [0.3, r.bras], [0.53, r.coude], [0.68, r.coude * 0.98], [1, r.poignet]];
  const rJ = [[0, r.cuisse], [0.28, r.cuisse * 0.92], [0.49, r.genou], [0.66, r.genou * 0.97], [1, r.cheville]];
  v.bras = {};
  v.jambes = {};
  for (const c of ['G', 'D']) {
    v.bras[c] = membre(m.bras[c], rB);
    v.jambes[c] = membre(m.jambe[c], rJ);
  }

  const robe = tenue.bas.type === 'robe';
  const jupe = tenue.bas.type === 'jupe' || robe;
  const rentre = tenue.haut.type === 'chemise' || tenue.haut.type === 'tshirt' ? jupe || tenue.bas.type === 'salopette' : jupe;
  v.haut = {
    ...tenue.haut,
    enfle: epais,
    y0: robe ? m.yTaille : rentre ? m.yTaille - C * 0.02 : m.yHanche - C * 0.012,
    y1: m.yCou - C * (tenue.haut.type === 'tshirt' ? 0.014 : 0.004),
    manche: longues[tenue.haut.type],
    col: { tshirt: 'rond', mariniere: 'rond', chemise: 'chemise', pull: 'rond', roule: 'roule' }[tenue.haut.type],
    // Le bas du vêtement passe toujours par-dessus la ceinture du pantalon.
    evase: (y) => (0.35 * epais + Math.max(0, 0.0145 * u - epais)) * lisse(m.yTaille + C * 0.05, m.yTaille - C * 0.015, y),
  };

  if (jupe) {
    const y1 = m.yTaille + (robe ? C * 0.01 : 0);
    const y0 = mix(m.yGenou, m.yHanche, robe ? 0.08 : 0.2);
    const t = m.torse.tranche(m.yTaille);
    const hb = m.torse.tranche(m.yHanche);
    const large = 1.5 + 0.12 * (adn.tenue.haut.type === 'pull' ? 0 : 1);
    v.jupe = {
      vol: empile([[y0, hb.w * large, 0, hb.d * large * 1.02], [mix(y0, m.yHanche, 0.55), hb.w * (1 + large) * 0.5, 0, hb.d * (1 + large) * 0.5], [m.yHanche + C * 0.01, hb.w + 0.016 * u, hb.zc, hb.d + 0.016 * u], [y1, t.w + 0.012 * u, t.zc, t.d + 0.012 * u]], { carre: 0.96 }),
      y0, y1, couleur: tenue.bas.couleur, attache: att.jupe(y0), robe,
    };
  }
  const longueurJambe = { pantalon: 0.985, salopette: 0.985, short: 0.43 }[tenue.bas.type];
  v.bas = longueurJambe
    ? { type: tenue.bas.type, couleur: tenue.bas.couleur, enfle: 0.011 * u, jambe: longueurJambe, rentre: tenue.chaussures.type === 'bottes' && longueurJambe > 0.6, y0: m.yEntrejambe - C * 0.012, y1: m.yTaille - C * 0.02 }
    : null;
  if (v.bas) {
    const { enfle, rentre: dansBottes, jambe } = v.bas;
    /** Ampleur du pantalon le long de la jambe ; serré quand il rentre dans des bottes. */
    const col = jambe > 0.6 && !dansBottes ? Math.max(0, Math.max(r.cheville * 1.3 * 1.36, m.pied * 0.19) * 1.06 - r.cheville - enfle * 1.55) : 0;
    // L'ourlet coiffe toujours le col de la chaussure.
    v.bas.ample = (t) => enfle * (dansBottes ? 1.3 - 1.25 * lisse(0.52, 0.7, t) : 1 + (jambe < 0.6 ? 1.1 : 0.55) * lisse(0.1, jambe, t)) + col * lisse(0.72, 0.97, t);
  }
  /** Les boutons d'une chemise disparaissent sous la bavette d'une salopette. */
  v.sousBavette = (y) => tenue.bas.type === 'salopette' && y < m.yPoitrine + C * 0.04;
  v.nues = { bras: v.haut.manche < 0.5, jambes: !v.bas || v.bas.jambe < 0.6 };

  if (tenue.veste.type !== 'aucune') {
    const t = tenue.veste.type;
    const bas = { manteau: mix(m.yGenou, m.yHanche, 0.22), cire: mix(m.yGenou, m.yHanche, 0.52), veste: m.yHanche - C * 0.045, gilet: m.yHanche - C * 0.015 }[t];
    const e = epais + { manteau: 0.02, cire: 0.02, veste: 0.015, gilet: 0.01 }[t] * u;
    const hb = m.torse.tranche(m.yHanche);
    const ou = { manteau: 1.24, cire: 1.3, veste: 1.06, gilet: 1.02 }[t];
    // La veste passe toujours par-dessus l'ampleur du haut, côtes et plis compris.
    const sur = (y) => e + v.haut.evase(y) + 0.004 * u;
    const eh = sur(m.yHanche);
    const vol = empile([
      [bas, (hb.w + eh) * ou, 0, (hb.d + eh) * ou],
      [m.yHanche, hb.w + eh, hb.zc, hb.d + eh],
      ...[m.yTaille, m.yPoitrine, m.yEpaule - C * 0.014, mix(m.yEpaule, m.yCou, 0.3), mix(m.yEpaule, m.yCou, 0.66), m.yCou - C * 0.006].map((y) => {
        const q = m.torse.tranche(y);
        return [y, q.w + sur(y), q.zc, q.d + sur(y)];
      }),
    ].filter((q, i, l) => i === 0 || q[0] > l[i - 1][0] + 1e-4), { carre: 0.87 });
    v.veste = {
      type: t, couleur: tenue.veste.couleur, vol, y0: bas, y1: m.yCou - C * 0.006, enfle: e, manche: t === 'gilet' ? 0 : 0.965,
      ouverture: { manteau: 0.3, cire: 0.045, veste: 0.34, gilet: 0.26 }[t], capuche: t === 'cire', accent: tenue.accent,
      attache: bas < m.yHanche - C * 0.06 ? att.jupe(bas, 0.12) : att.torse,
    };
  }
  v.chaussures = tenue.chaussures;
  v.coiffe = tenue.coiffe.type === 'aucune' ? null : tenue.coiffe;
  v.echarpe = tenue.echarpe && !(v.veste?.capuche) ? { couleur: tenue.accent } : null;
  v.accent = tenue.accent;
  return v;
}

/** Tracé d'une main au repos ou fermée autour d'un manche. Poignet à l'origine, doigts vers -Y, manche selon Z. */
export function dessinMain(m, cote, forme) {
  const M = m.main;
  const s = -cote; // vers le corps, côté paume
  const doigts = [];
  for (let i = 0; i < 4; i++) {
    const z = mix(0.165, -0.165, i / 3) * M;
    const L = [0.4, 0.45, 0.42, 0.33][i] * M;
    const y0 = -0.5 * M + Math.abs(i - 1.2) * 0.02 * M;
    const r = [0.062, 0.064, 0.061, 0.053][i] * M;
    doigts.push({
      r,
      pts:
        forme === 'ouverte'
          ? [[0, y0 + 0.05 * M, z], [s * 0.015 * M, y0 - L * 0.4, z * 1.08], [s * 0.07 * M, y0 - L * 0.78, z * 1.06], [s * 0.13 * M, y0 - L, z * 0.98]]
          : [[0, y0 + 0.05 * M, z], [s * 0.03 * M, y0 - 0.11 * M, z], [s * 0.2 * M, y0 - 0.13 * M, z * 0.97], [s * 0.265 * M, y0 + 0.04 * M, z * 0.95], [s * 0.17 * M, y0 + 0.12 * M, z * 0.93]],
    });
  }
  const pouce = {
    r: 0.072 * M,
    pts:
      forme === 'ouverte'
        ? [[s * 0.02 * M, -0.17 * M, 0.13 * M], [s * 0.06 * M, -0.33 * M, 0.25 * M], [s * 0.1 * M, -0.5 * M, 0.285 * M]]
        : [[s * 0.03 * M, -0.2 * M, 0.14 * M], [s * 0.17 * M, -0.3 * M, 0.23 * M], [s * 0.27 * M, -0.42 * M, 0.13 * M], [s * 0.285 * M, -0.47 * M, 0.02 * M]],
  };
  return { M, doigts, pouce, paume: { centre: [0, -0.29 * M, 0], demi: [0.085 * M, 0.27 * M, 0.215 * M] }, creux: [s * 0.13 * M, -0.52 * M, 0] };
}

/** Nez : surface (u de gauche à droite, v du haut vers la narine). Renvoie des points dans le repère de la tête. */
export function dessinNez(c) {
  const { m, T, h, adn } = c;
  const f = m.face;
  const releve = 0.02 * adn.nez.retrousse;
  return (u, v, p = V()) => {
    const x = u * 2 - 1;
    const avant = Math.min(1, v / 0.76);
    const dessous = Math.max(0, (v - 0.76) / 0.24);
    const larg = f.nezL * (0.4 + 0.6 * avant ** 2.2) * (1 - 0.2 * dessous);
    const y = mix(f.nezHaut, f.nezBas + releve * (1 - x * x), avant) - 0.012 * Math.sin(dessous * Math.PI) - 0.004 * dessous;
    const sort = f.nezS * (0.1 + 0.9 * avant ** 1.35) * (1 - x * x) ** 0.72 * Math.sqrt(1 - dessous ** 2);
    T.sur(x * larg * h, y * h, 0, p);
    p.z += (sort - 0.006) * h;
    p.y += sort * h * 0.06 * adn.nez.retrousse;
    return p;
  };
}

/** Contour plan posé sur le visage : blanc d'œil, iris, joue, bouche ouverte. pts : [x, y] absolus dans la tête. */
export function pastille(T, centre, pts, e, { anneaux = 3 } = {}) {
  let aire = 0;
  for (let i = 0; i < pts.length; i++) {
    const [a, b] = [pts[i], pts[(i + 1) % pts.length]];
    aire += a[0] * b[1] - b[0] * a[1];
  }
  const l = aire > 0 ? pts : [...pts].reverse();
  return grille(l.length, anneaux, (u, v, p, i, j) => {
    const q = l[i % l.length];
    const k = 1 - j / anneaux;
    T.sur(mix(centre[0], q[0], k), mix(centre[1], q[1], k), e, p);
  });
}
