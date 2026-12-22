// Ce que fait un acteur, en fonction du temps : flotter, se débattre, marcher…
// Chaque action reçoit { p, t, duree, j } (j : réglages donnés par le plan) et
// renvoie { pose, expression, paupieres, regard, roulis, tangage, lacet,
// decale, debout, apres }. « apres » s'exécute une fois l'acteur installé : c'est
// là qu'on pose une main sur un point du monde.

import { Vector3 } from "three";
import { attitude, clignement, crawl, marche, moulinets, passer, vivre } from "../assets/humain/poses.js";
import { bosse, bruit, lisse, mel, TAU } from "../moteur/outils.js";

const TIGE_X = 1.1;
const R_TIGE = 0.021;
const v = new Vector3();
const w = new Vector3();

/** Tend une main vers la tige : le bout des doigts s'arrête à « ecart » mètres. */
export function tendreVersTige(p, cote, ecart, { hauteur = 0.25, coude = null, paume = [0, -1, 0] } = {}) {
  const epaule = p.os["bras" + cote].getWorldPosition(v);
  const dir = w.set(TIGE_X, hauteur, 0).sub(epaule).normalize();
  const d = dir.toArray();
  const poignet = [TIGE_X, hauteur, 0].map((x, i) => x - d[i] * (ecart + 0.187 * p.scale.x + R_TIGE));
  p.saisir(cote, poignet, { coude: coude ?? [cote === "G" ? 1 : -1, 0.1, 0.3], main: d, paume });
}

/** Referme une main sur la tige, à la hauteur donnée. */
export function empoigner(
  p,
  cote,
  hauteur,
  {
    dir = [0.94, 0.1, cote === "G" ? 0.3 : -0.3],
    paume = [cote === "G" ? 0.3 : 0.3, 0, cote === "G" ? 0.95 : -0.95],
    coude = null,
  } = {},
) {
  const d = v
    .set(...dir)
    .normalize()
    .toArray();
  // Paume d'équerre avec les doigts : sinon la tige passerait à côté du poing.
  const n = w
    .set(...paume)
    .addScaledVector(v, -w.dot(v))
    .normalize()
    .toArray();
  const k = p.scale.x;
  const poignet = [TIGE_X, hauteur, 0].map((x, i) => x - d[i] * 0.082 * k - n[i] * 0.034 * k);
  p.saisir(cote, poignet, { coude: coude ?? [cote === "G" ? 0.7 : -0.7, -0.8, -0.1], main: d, paume: n });
}

/** Pose une main sur son propre corps. Point, doigts et paume dans le repère du personnage. */
function poserMain(p, cote, point, doigts, paume, coude) {
  const monde = (d) => new Vector3(...d).transformDirection(p.matrixWorld).toArray();
  p.saisir(cote, p.localToWorld(v.set(...point)).toArray(), { main: monde(doigts), paume: monde(paume), coude });
}

const tenir = (nom, t, force = 1) => vivre(attitude(nom), t, force);
const flotter = (t) => [0, Math.sin(t * 0.7) * 0.012, 0];

export const ACTIONS = {
  /** Endormi, raide, emporté par la rotation. */
  dort: () => ({ pose: attitude("dormeur"), paupieres: 0 }),

  /** Tient une attitude : j.attitude, avec respiration et clignements. */
  flotte: ({ t, j }) => ({
    pose: tenir(j.attitude ?? "flottant", t, j.calme ? 0.4 : 1),
    paupieres: clignement(t),
    decale: flotter(t),
  }),

  /** Debout ou assis au sol : tient j.attitude, respire, cligne des yeux. */
  tient: ({ t, j }) => ({
    pose: tenir(j.attitude ?? "debout", t, j.calme ?? 0.6),
    paupieres: clignement(t),
  }),

  /** Marche au pas. j.rythme : cycles de deux pas par seconde ; j.allure : ampleur. */
  marche: ({ t, j }) => {
    const cycle = t * (j.rythme ?? 0.8);
    const allure = j.allure ?? 1;
    return {
      pose: marche(cycle, allure),
      paupieres: clignement(t),
      decale: [0, -0.045 * allure * Math.abs(Math.sin(cycle * TAU)), 0],
    };
  },

  /** Les paupières battent puis s'ouvrent en grand. */
  "ouvre-les-yeux": ({ t }) => {
    const a = bosse(0.7, 0.95, 1.05, 1.25, t) * 0.32;
    const b = lisse(1.7, 2.3, t) * 1.12;
    const c = b * (1 - 0.9 * Math.exp(-(((t - 3.6) / 0.09) ** 2)));
    return { pose: attitude("dormeur"), paupieres: a + c, pupille: mel(0.36, 0.17, lisse(1.8, 3.2, t)) };
  },

  /** La force revient : le corps se cambre à chaque battement. */
  puissance: ({ t, j }) => {
    const b = Math.max(0, Math.sin((t * (j.rythme ?? 72) * TAU) / 60));
    const p = passer(attitude("dormeur"), attitude("puissance"), 0.2, 1.6, t);
    p.thorax = [(p.thorax?.[0] ?? 0) - 3 * b, 0, 0];
    return { pose: p, expression: "resolu", paupieres: 1, respire: 1.6 };
  },

  /** Il essaie de s'asseoir : rien sous lui. */
  "se-redresse": ({ t, duree }) => {
    const x = lisse(0.3, 1.5, t) * (1 - 0.35 * lisse(duree * 0.62, duree * 0.9, t));
    const p = passer(attitude("dormeur"), attitude("redresse"), 0, 1, x);
    p.brasG = [p.brasG[0], p.brasG[1] + 0.2 * bruit(t * 1.6, 3), p.brasG[2]];
    p.brasD = [p.brasD[0], p.brasD[1] + 0.2 * bruit(t * 1.5, 4), p.brasD[2]];
    return { pose: p, expression: "peur", paupieres: 1.25, decale: flotter(t), tangage: 6 * x };
  },

  /** Main tendue vers la tige. j.ecart : distance, ou [début, fin] en mètres. */
  "tend-la-main": ({ t, duree, j }) => {
    const e = Array.isArray(j.ecart)
      ? mel(j.ecart[0], j.ecart[1], lisse(...(j.temps ?? [0.1 * duree, 0.7 * duree]), t))
      : (j.ecart ?? 0.08);
    const lutte = j.lutte ?? 0.4;
    const recul = lutte * 0.012 * (Math.sin(t * 9) * 0.35 + bruit(t * 5, 8));
    const cote = j.cote ?? "D";
    return {
      pose: tenir(j.attitude ?? "flottant", t),
      expression: j.expression ?? "calme",
      paupieres: 1.05,
      decale: flotter(t),
      apres: (p) => {
        p.gestes(cote === "G" ? (j.geste ?? "tendue") : "tension", cote === "D" ? (j.geste ?? "tendue") : "tension");
        tendreVersTige(p, cote, Math.max(0, e + recul), { hauteur: j.hauteur ?? 0.25, coude: j.coude, paume: j.paume });
      },
    };
  },

  /** Bras qui battent l'air. */
  moulinets: ({ t }) => ({
    pose: moulinets(t),
    expression: "cri",
    paupieres: 1.3,
    roulis: 10 * bruit(t * 0.6, 3),
    tangage: 7 * bruit(t * 0.5, 4),
  }),

  /** Regarde son propre corps ou ses mains. */
  "se-regarde": ({ t, j }) => ({
    pose: passer(attitude("dormeur"), attitude("se-regarde"), 0.4, 2.2, j.deja ? 9 : t),
    paupieres: 0.86 * clignement(t),
    regard: [0, -0.32],
    decale: flotter(t),
  }),

  /** Lève une main devant ses yeux. j.cote */
  "leve-la-main": ({ t, j }) => ({
    pose: tenir("se-regarde", t, 0.5),
    paupieres: 0.95,
    regard: [0, -0.2],
    apres: (p) => {
      const cote = j.cote ?? "G";
      p.gestes(cote === "G" ? "tendue" : "detendue", cote === "D" ? "tendue" : "detendue");
      const s = cote === "G" ? 1 : -1;
      const base = p.localToWorld(v.set(0.09 * s, 1.4 + 0.006 * Math.sin(t), 0.43)).toArray();
      const haut = w
        .set(0.08 * s, 1, 0.12)
        .transformDirection(p.matrixWorld)
        .toArray();
      const paume = new Vector3(0.1 * s, 0, 1).transformDirection(p.matrixWorld).toArray();
      p.saisir(cote, base, { coude: [0.5 * s, -0.8, 0.2], main: haut, paume });
    },
  }),

  stupeur: ({ t }) => ({
    pose: tenir("stupeur", t, 0.25),
    expression: "souffle",
    paupieres: 1.38,
    pupille: 0.13,
    regard: [0, 0],
    respire: 0.4,
  }),

  /** Hausse les épaules, paumes ouvertes. */
  aveu: ({ t }) => {
    const p = passer(attitude("flottant"), attitude("aveu"), 0.5, 1.5, t);
    return {
      pose: vivre(p, t),
      expression: "ironie",
      paupieres: 0.82 * clignement(t),
      regard: [0.12, -0.24],
      decale: flotter(t),
    };
  },

  /** Lève la main ouverte, puis serre le poing. */
  "serre-le-poing": ({ t, j }) => ({
    pose: tenir("flottant", t, 0.4),
    expression: "resolu",
    paupieres: 0.95,
    apres: (p) => {
      const ferme = t > (j.instant ?? 1.1);
      p.gestes("tension", ferme ? "poing" : "tendue");
      const k = ferme ? Math.exp(-(t - (j.instant ?? 1.1)) * 6) * 0.02 : 0;
      poserMain(p, "D", [-0.2, 1.36 + k, 0.4], [0.18, 0.98, 0.1], [0.35, 0, -0.94], [-0.8, -0.6, 0]);
    },
  }),

  /** Le cri reste au fond de la gorge. */
  "cri-etouffe": ({ t }) => {
    const p = tenir("gorge-nouee", t);
    p.tete = [-8 + 2.5 * bruit(t * 6, 1), 6 + 3 * bruit(t * 5, 2), 0];
    return {
      pose: p,
      expression: "peur",
      paupieres: 1.36,
      pupille: 0.13,
      respire: 0.5,
      apres: (a) => {
        a.gestes("tension", "prise");
        poserMain(a, "D", [-0.09, 1.468, 0.12], [0.82, 0.4, -0.1], [0.12, 0.15, -1], [-0.7, -0.7, 0.3]);
      },
    };
  },

  /** Main serrée sur la poitrine. */
  "main-au-coeur": ({ t }) => ({
    pose: tenir("gorge-nouee", t),
    expression: "peur",
    paupieres: 1.3,
    respire: 2.2,
    souffle: 4.4,
    apres: (a) => {
      a.gestes("tension", "tension");
      poserMain(a, "D", [-0.05, 1.27, 0.17], [0.86, 0.36, -0.04], [0.05, 0, -1], [-0.7, -0.7, 0.2]);
    },
  }),

  ramasse: ({ t }) => ({
    pose: passer(attitude("flottant"), attitude("recroqueville"), 0.4, 2, t),
    expression: "resolu",
    paupieres: 0.9,
    decale: flotter(t),
  }),

  /** Détente brusque, un centimètre de gagné ; recommencée une fois. */
  detend: ({ t, duree }) => {
    const m = duree / 2;
    const u = t % m;
    const n = Math.floor(t / m);
    const x = lisse(m * 0.42, m * 0.52, u);
    const p = passer(attitude("recroqueville"), attitude("detente"), 0, 1, x * (1 - lisse(m * 0.82, m, u)));
    return {
      pose: p,
      expression: x > 0.5 ? "effort" : "resolu",
      paupieres: 0.95,
      decale: [0.05 * (n + lisse(m * 0.42, m * 0.7, u)) - 0.05, 0, 0],
    };
  },

  /** La force ramène doucement les membres à leur place. */
  repousse: ({ t, duree, j }) => {
    const x = lisse(0.08 * duree, 0.85 * duree, t);
    return {
      pose: passer(attitude(j.depuis ?? "detente"), attitude("dormeur"), 0, 1, x),
      expression: "tristesse",
      paupieres: 1,
      regard: [mel(0, 0.2, x), mel(0.2, -0.1, x)],
      decale: [mel(0.09, 0, x), 0, 0],
    };
  },

  crawl: ({ t, j }) => ({
    pose: crawl(t * (j.rythme ?? 0.2), j.ampleur ?? 1),
    expression: j.expression ?? "effort",
    paupieres: 0.85,
    decale: [(j.avance ?? 0) + 0.02 * Math.sin(t * TAU * (j.rythme ?? 0.2) * 2), 0, 0],
    roulis: 9 * Math.sin(t * TAU * (j.rythme ?? 0.2)),
  }),

  /** Les doigts atteignent la tige. Contact à j.contact (secondes). */
  touche: ({ t, j }) => {
    const c = j.contact ?? 2.6;
    const cote = j.cote ?? "G";
    return {
      pose: tenir("flottant", t),
      expression: t > c ? "souffle" : "effort",
      paupieres: 1,
      apres: (p) => {
        p.gestes(cote === "G" ? "tendue" : "tension", cote === "D" ? "tendue" : "tension");
        const e = t < c ? mel(0.05, -0.004, lisse(0.2, c, t)) + 0.004 * bruit(t * 8, 2) : -0.004;
        tendreVersTige(p, cote, e, { hauteur: j.hauteur ?? 0.25, paume: j.paume, coude: j.coude });
      },
    };
  },

  /** Il bascule de l'horizontale à la verticale et tombe. */
  bascule: ({ t, duree, j }) => {
    const x = lisse(0.1 * duree, 0.6 * duree, t);
    const p = passer(attitude("flottant"), attitude("chute"), 0, 1, x);
    const n = moulinets(t * 1.2, 0.7);
    p.brasD = p.brasD.map((q, i) => mel(q, n.brasD[i], 0.35 * x));
    return { pose: p, expression: "cri", paupieres: 1.35, tangage: (j.angle ?? 58) * x, decale: [0, -0.5 * x * x, 0] };
  },

  /** Quitte sa place et tombe : lent au départ, puis de plus en plus vite. */
  tombe: ({ t, duree, j }) => {
    const u = Math.max(0, t - (j.depart ?? 0.9));
    const x = lisse(0, 0.8, u);
    const n = moulinets(t * 1.3, 0.8);
    const p = passer(attitude("flottant"), attitude("chute"), 0, 1, x);
    for (const nom of ["brasG", "brasD", "cuisseG", "cuisseD"])
      p[nom] = p[nom].map((q, i) => mel(q, n[nom][i], 0.35 * x));
    return {
      pose: p,
      expression: u > 0.15 ? "cri" : "souffle",
      paupieres: 1.35,
      tangage: 16 * x,
      decale: [0, -(j.chute ?? 1.5) * u * u, 0],
    };
  },

  chute: ({ t }) => {
    const p = { ...attitude("chute") };
    const n = moulinets(t * 1.5, 0.8);
    for (const nom of ["brasG", "avbrasG", "brasD", "avbrasD", "cuisseG", "cuisseD"])
      p[nom] = p[nom].map((q, i) => mel(q, n[nom][i], 0.4));
    return { pose: p, expression: "cri", paupieres: 1.35, tangage: 4 * bruit(t, 2), lacet: 5 * bruit(t * 0.8, 3) };
  },

  /**
   * Accroché à la tige, corps à la verticale.
   *   j.mains : "une" ou "deux" ; j.choc : la hanche heurte la barre
   */
  barre: ({ t, duree, j }) => {
    const deux = j.mains !== "une" ? 1 : 0;
    const tremble = bruit(t * 7, 5) * 0.008;
    const choc = j.choc
      ? Math.exp(-((t % (duree || 6)) - 0.5) * 2.2) *
        Math.sin(((t % (duree || 6)) - 0.5) * 9) *
        (t % duree > 0.5 ? 1 : 0)
      : 0;
    const p = { ...attitude("barre") };
    if (j.choc) {
      p.ventre = [-8, 0, 14 - 10 * choc];
      p.cuisseG = [0.1, -0.95, 0.2 + 0.25 * choc];
      p.cuisseD = [-0.32, -0.95, -0.1 - 0.3 * choc];
    }
    const hG = j.hauteurG ?? 0.86;
    const hD = j.hauteurD ?? 0.6;
    return {
      debout: true,
      pose: p,
      expression: j.expression ?? "effort",
      paupieres: j.paupieres ?? 1,
      decale: [TIGE_X - (j.recul ?? 0.3), tremble, j.cote ?? 0],
      respire: 1.4,
      souffle: 3.2,
      apres: (acteur) => {
        acteur.gestes("prise", deux ? "prise" : "tension");
        empoigner(acteur, "G", hG + tremble);
        if (deux) empoigner(acteur, "D", hD + tremble);
      },
    };
  },
};
