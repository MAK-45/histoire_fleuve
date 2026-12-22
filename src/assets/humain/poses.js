// Attitudes et gestuelles réutilisables. Une attitude est une pose fixe ; une
// gestuelle est une fonction du temps. Toutes valent pour n'importe quel
// personnage articulé (voir POSES dans corps.js pour le format).

import { bruit, lisse, mel, TAU } from "../../moteur/outils.js";
import { melerPoses, POSES } from "./corps.js";

export const ATTITUDES = {
  ...POSES,
  // Dos cambré, poings serrés : la vie qui revient
  puissance: {
    miroir: true,
    ventre: [-10, 0, 0],
    thorax: [-16, 0, 0],
    cou: [-8, 0, 0],
    tete: [-6, 0, 0],
    brasG: [0.62, -0.78, -0.12],
    avbrasG: [0.42, -0.72, 0.62],
    cuisseG: [0.08, -1, 0.06],
    jambeG: [0.03, -1, -0.1],
    piedG: 32,
    gesteG: "poing",
  },
  redresse: {
    miroir: true,
    ventre: [20, 0, 0],
    thorax: [24, 0, 0],
    cou: [12, 0, 0],
    tete: [4, 0, 0],
    brasG: [0.62, -0.62, 0.42],
    avbrasG: [0.35, -0.35, 0.88],
    cuisseG: [0.08, -1, 0.42],
    jambeG: [0.03, -1, -0.14],
    piedG: 22,
    gesteG: "tension",
  },
  // Tête penchée pour regarder son propre corps
  "se-regarde": {
    miroir: true,
    ventre: [5, 0, 0],
    thorax: [12, 0, 0],
    cou: [24, 0, 0],
    tete: [16, 0, 0],
    brasG: [0.42, -0.9, 0.16],
    avbrasG: [0.3, -0.72, 0.62],
    cuisseG: [0.05, -1, 0.08],
    jambeG: [0.02, -1, -0.06],
    piedG: 24,
    gesteG: "tendue",
  },
  stupeur: {
    miroir: true,
    cou: [-3, 0, 0],
    brasG: [0.28, -1, 0.06],
    avbrasG: [0.2, -0.95, 0.24],
    cuisseG: [0.02, -1, 0.02],
    jambeG: [0, -1, -0.02],
    piedG: 28,
    gesteG: "tension",
  },
  // Une main à la gorge
  "gorge-nouee": {
    miroir: false,
    cou: [-6, 0, 0],
    tete: [-6, 8, 0],
    thorax: [6, 0, 0],
    brasD: [-0.52, -0.72, 0.46],
    avbrasD: [0.62, 0.62, 0.3],
    paumeD: [0.35, 0.25, -0.9],
    mainD: [0.8, 0.5, 0.05],
    brasG: [0.6, -0.7, 0.3],
    avbrasG: [0.5, -0.4, 0.76],
    cuisseG: [0.08, -1, 0.3],
    cuisseD: [-0.08, -1, 0.12],
    jambeG: [0.02, -1, -0.24],
    jambeD: [-0.02, -1, -0.1],
    piedG: 24,
    piedD: 24,
    gesteG: "tension",
    gesteD: "prise",
  },
  recroqueville: {
    miroir: true,
    ventre: [22, 0, 0],
    thorax: [20, 0, 0],
    cou: [20, 0, 0],
    tete: [10, 0, 0],
    brasG: [0.36, -0.86, 0.36],
    avbrasG: [-0.12, -0.28, 0.95],
    cuisseG: [0.13, 0.26, 1],
    jambeG: [0.0, -1, -0.12],
    piedG: 12,
    gesteG: "poing",
  },
  detente: {
    miroir: true,
    ventre: [-6, 0, 0],
    thorax: [-6, 0, 0],
    cou: [-8, 0, 0],
    brasG: [0.3, -1, -0.16],
    avbrasG: [0.14, -1, 0.05],
    cuisseG: [0.02, -1, -0.04],
    jambeG: [0, -1, -0.02],
    piedG: 48,
    gesteG: "tendue",
  },
  // Bras croisés, menton haut
  fier: {
    miroir: false,
    cou: [-4, 0, 0],
    tete: [-7, 0, 0],
    brasG: [0.36, -0.9, 0.28],
    brasD: [-0.36, -0.9, 0.28],
    avbrasG: [-0.88, 0.1, 0.42],
    avbrasD: [0.88, -0.02, 0.5],
    mainG: [-0.9, 0.2, 0.1],
    mainD: [0.9, 0.1, 0.1],
    paumeG: [0, -0.2, -1],
    paumeD: [0, -0.2, -1],
    cuisseG: [0.08, -1, 0],
    cuisseD: [-0.08, -1, 0],
    jambeG: [0.03, -1, 0],
    jambeD: [-0.03, -1, 0],
  },
  // Tient un grand livre ouvert devant lui
  lecture: {
    miroir: true,
    thorax: [4, 0, 0],
    cou: [8, 0, 0],
    tete: [10, 0, 5],
    brasG: [0.3, -0.95, 0.16],
    avbrasG: [-0.06, -0.1, 1],
    mainG: [-0.35, 0.08, 1],
    paumeG: [-0.3, 0.95, 0],
    cuisseG: [0.05, -1, 0],
    jambeG: [0.01, -1, 0],
    gesteG: "detendue",
  },
  // Mains ouvertes, paumes vers le ciel : il concède
  aveu: {
    miroir: true,
    cou: [6, 0, 0],
    tete: [4, 0, 9],
    brasG: [0.42, -0.95, 0.12],
    avbrasG: [0.72, -0.08, 0.62],
    mainG: [0.8, 0.12, 0.5],
    paumeG: [-0.1, 1, 0.2],
    cuisseG: [0.06, -1, 0.1],
    jambeG: [0.02, -1, -0.12],
    piedG: 24,
    gesteG: "detendue",
  },
  // Adossé dans un lit, jambes allongées sous la couverture
  gisant: {
    miroir: false,
    ventre: [24, 0, 0],
    thorax: [22, 0, 0],
    cou: [6, 0, 0],
    tete: [8, -16, -6],
    brasG: [0.34, -0.9, -0.1],
    avbrasG: [0.12, -0.95, 0.24],
    brasD: [-0.4, -0.85, 0.3],
    avbrasD: [0.6, -0.1, 0.75],
    cuisseG: [0.05, -1, -0.17],
    cuisseD: [-0.05, -1, -0.17],
    jambeG: [0.0, -1, -0.06],
    jambeD: [0.0, -1, -0.06],
    piedG: 26,
    piedD: 26,
  },
  // Assise, penchée sur celui qu'elle tient ; les bras sont fixés par saisir()
  etreinte: {
    miroir: false,
    ventre: [4, 0, 0],
    thorax: [18, -8, 6],
    cou: [10, -8, 8],
    tete: [2, -14, 16],
    cuisseG: [0.2, -0.12, 1],
    cuisseD: [-0.2, -0.12, 1],
    jambeG: [0.02, -0.9, 0.3],
    jambeD: [-0.02, -0.9, 0.3],
  },
  // Arme levée, l'autre bras écarté
  brandit: {
    miroir: false,
    ventre: [2, 6, 0],
    thorax: [2, 8, 0],
    cou: [8, -8, 0],
    tete: [6, -4, 0],
    brasD: [-0.86, -0.12, 0.5],
    avbrasD: [-0.12, 0.62, 0.78],
    mainD: [0.1, 0.3, 0.95],
    paumeD: [0.77, -0.59, 0.1],
    brasG: [0.42, -0.95, -0.1],
    avbrasG: [0.3, -1, 0.05],
    gesteD: "prise",
    gesteG: "tension",
  },
  // Droit, porté par son nuage
  plane: {
    miroir: false,
    cou: [10, 0, 0],
    tete: [6, 0, 0],
    brasD: [-0.4, -0.85, 0.3],
    avbrasD: [-0.05, 0.1, 1],
    mainD: [0, 0.2, 1],
    paumeD: [1, 0, 0],
    brasG: [0.4, -0.92, 0.05],
    avbrasG: [0.25, -0.85, 0.45],
    gesteD: "prise",
    gesteG: "detendue",
  },
  // En chute, bras et jambes écartés
  chute: {
    miroir: false,
    ventre: [-6, 8, 0],
    thorax: [-8, 10, 0],
    cou: [-10, 0, 0],
    brasG: [0.72, 0.62, 0.3],
    avbrasG: [0.35, 0.85, 0.4],
    brasD: [-0.86, 0.2, 0.42],
    avbrasD: [-0.42, 0.6, 0.68],
    cuisseG: [0.2, -0.88, 0.42],
    jambeG: [0.1, -0.7, -0.7],
    cuisseD: [-0.22, -0.96, -0.1],
    jambeD: [-0.1, -0.8, -0.58],
    piedG: 28,
    piedD: 28,
    gesteG: "tension",
    gesteD: "tension",
  },
  // Accroché à une barre verticale placée devant lui : les bras sont fixés par saisir()
  barre: {
    miroir: false,
    ventre: [4, 0, 0],
    thorax: [2, 0, 0],
    cou: [-6, 0, 0],
    cuisseG: [0.16, -0.72, 0.66],
    jambeG: [-0.14, -0.9, -0.42],
    cuisseD: [-0.14, -0.84, 0.5],
    jambeD: [0.12, -0.86, -0.5],
    piedG: 22,
    piedD: 26,
    gesteG: "prise",
    gesteD: "prise",
  },
};

export const attitude = (nom) => {
  const p = ATTITUDES[nom];
  if (!p) throw new Error(`Attitude inconnue : ${nom}`);
  return p;
};

const membre = (x, a, k = 0) => [x, Math.cos(a), Math.sin(a) + k];

/** Crawl au ralenti. cycle : 0 à 1 pour un tour de bras. */
export function crawl(cycle, ampleur = 1) {
  const p = { miroir: false, cou: [-22, 0, 0], tete: [-14, 0, 0], gesteG: "tendue", gesteD: "tendue" };
  for (const [c, s, d] of [
    ["G", 1, 0],
    ["D", -1, 0.5],
  ]) {
    const a = ((((cycle + d) % 1) + 1) % 1) * TAU;
    // De 0 (bras tendu au-dessus de la tête) à π (long de la hanche), puis retour aérien
    const retour = Math.max(0, -Math.sin(a));
    const bras = a + 0.1;
    const pli = retour > 0 ? 0.35 + 1.15 * retour : -0.25 * Math.sin(a);
    p["bras" + c] = membre(s * (0.24 + 0.34 * retour), bras);
    p["avbras" + c] = membre(s * (0.05 + 0.1 * retour), bras + pli);
    const b = Math.sin(cycle * TAU * 3 + (s > 0 ? 0 : Math.PI)) * 0.3 * ampleur;
    p["cuisse" + c] = [0.05 * s, -1, b];
    p["jambe" + c] = [0.02 * s, -1, b - 0.22 - 0.16 * Math.cos(cycle * TAU * 3 + (s > 0 ? 0 : Math.PI))];
    p["pied" + c] = 42;
  }
  p.thorax = [0, 12 * Math.sin(cycle * TAU), 0];
  return p;
}

/** Marche. cycle : 0 à 1 pour deux pas ; allure 1 = pas de promenade. */
export function marche(cycle, allure = 1) {
  const a = cycle * TAU;
  const p = { miroir: false, ventre: [2 * allure, 0, 0], thorax: [2 * allure, 7 * Math.sin(a) * allure, 0] };
  for (const [c, s, d] of [
    ["G", 1, 0],
    ["D", -1, Math.PI],
  ]) {
    const b = Math.sin(a + d); // jambe devant (+) ou derrière (-)
    const passe = Math.max(0, Math.cos(a + d)); // jambe levée qui revient vers l'avant
    p["cuisse" + c] = [0.03 * s, -1, (0.4 * b + 0.12 * passe) * allure];
    p["jambe" + c] = [0.02 * s, -1, (0.4 * b - 0.08 - 0.7 * passe - 0.18 * Math.max(0, -b)) * allure];
    p["pied" + c] = mel(-10, 26, Math.max(0, -b)) * allure;
    p["bras" + c] = [0.15 * s, -1, -0.34 * b * allure];
    p["avbras" + c] = [0.05 * s, -1, (0.26 - 0.34 * b) * allure];
  }
  return p;
}

/** Moulinets désespérés des bras. */
export function moulinets(t, force = 1) {
  const n = (g, v) => bruit(t * v, g) * force;
  return {
    miroir: false,
    ventre: [6 + 8 * n(1, 1.3), 8 * n(2, 1.1), 0],
    thorax: [8 + 8 * n(3, 1.6), 14 * n(4, 1.4), 0],
    cou: [-8 + 8 * n(5, 1.2), 10 * n(6, 1.2), 0],
    brasG: [0.55 + 0.3 * n(7, 2.1), 0.35 + 0.8 * n(8, 2.4), 0.55 + 0.6 * n(9, 2.2)],
    avbrasG: [0.1 + 0.5 * n(10, 2.8), 0.5 + 0.6 * n(11, 2.6), 0.6 + 0.4 * n(12, 2.7)],
    brasD: [-0.6 + 0.3 * n(13, 2.2), 0.2 + 0.8 * n(14, 2.5), 0.5 + 0.6 * n(15, 2.0)],
    avbrasD: [-0.1 + 0.5 * n(16, 2.9), 0.45 + 0.6 * n(17, 2.5), 0.6 + 0.4 * n(18, 2.6)],
    cuisseG: [0.12, -1, 0.35 + 0.4 * n(19, 1.4)],
    jambeG: [0.05, -1, -0.4 + 0.3 * n(20, 1.7)],
    cuisseD: [-0.12, -1, 0.15 + 0.4 * n(21, 1.5)],
    jambeD: [-0.05, -1, -0.3 + 0.3 * n(22, 1.6)],
    piedG: 26,
    piedD: 26,
    gesteG: "tension",
    gesteD: "tension",
  };
}

/** Légère vie ajoutée à une pose tenue : respiration et micro-mouvements. */
export function vivre(pose, t, force = 1) {
  const p = { ...pose };
  const r = Math.sin(t * 1.5) * force;
  const plus = (nom, x, y = 0, z = 0) => {
    const v = p[nom] ?? [0, 0, 0];
    p[nom] = [v[0] + x, v[1] + y, v[2] + z];
  };
  plus("thorax", -0.9 * r);
  plus("cou", 0.8 * r + 1.6 * bruit(t * 0.4, 31) * force, 2.4 * bruit(t * 0.33, 32) * force);
  return p;
}

/** Passe d'une attitude à l'autre entre deux instants. */
export const passer = (a, b, t0, t1, t) => melerPoses(a, b, lisse(t0, t1, t));

/** Clignement naturel : multiplie l'ouverture des paupières. */
export function clignement(t, graine = 0) {
  const c = (t + graine * 1.7) % 3.7;
  return 1 - Math.exp(-(((c - 1.9) / 0.075) ** 2));
}
