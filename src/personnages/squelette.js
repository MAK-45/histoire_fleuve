/** Squelette commun : mêmes articulations pour toutes les personnes et tous les styles. */
import * as THREE from 'three';
import { lisse, V } from '../moteur/geo.js';

/** nom : [parent, position dans la pose de construction]. G = gauche de la personne (+X). */
const ARBRE = (m) => {
  const { bras, jambe } = m;
  return {
    bassin: [null, V(0, m.yHanche, 0)],
    dos: ['bassin', V(0, m.yTaille, 0)],
    poitrine: ['dos', V(0, m.yPoitrine, 0)],
    cou: ['poitrine', V(0, m.yCou, -m.C * 0.008)],
    tete: ['cou', m.pivotTete.clone()],
    brasG: ['poitrine', bras.G[0]], coudeG: ['brasG', bras.G[1]], mainG: ['coudeG', bras.G[2]],
    brasD: ['poitrine', bras.D[0]], coudeD: ['brasD', bras.D[1]], mainD: ['coudeD', bras.D[2]],
    cuisseG: ['bassin', jambe.G[0]], genouG: ['cuisseG', jambe.G[1]], piedG: ['genouG', jambe.G[2]],
    cuisseD: ['bassin', jambe.D[0]], genouD: ['cuisseD', jambe.D[1]], piedD: ['genouD', jambe.D[2]],
    jupeG: ['cuisseG', jambe.G[0].clone()], jupeD: ['cuisseD', jambe.D[0].clone()],
  };
};
export const OS = ['bassin', 'dos', 'poitrine', 'cou', 'tete', 'brasG', 'coudeG', 'mainG', 'brasD', 'coudeD', 'mainD', 'cuisseG', 'genouG', 'piedG', 'cuisseD', 'genouD', 'piedD', 'jupeG', 'jupeD'];

/** Crée les os. repos[nom] garde la position de construction, os[nom].userData.repos la position locale. */
export function creerSquelette(m) {
  const arbre = ARBRE(m);
  const os = {};
  const repos = {};
  for (const nom of OS) {
    const [parent, p] = arbre[nom];
    const b = new THREE.Bone();
    b.name = nom;
    repos[nom] = p.clone();
    b.position.copy(p);
    if (parent) {
      b.position.sub(repos[parent]);
      os[parent].add(b);
    }
    b.userData.repos = b.position.clone();
    os[nom] = b;
  }
  return { os, repos, squelette: null, liste: OS.map((n) => os[n]) };
}

const I = Object.fromEntries(OS.map((n, i) => [n, i]));

/**
 * Attache des pièces aux os : chaque fonction renvoie p => [os, poids, os, poids, os, poids].
 * rigide : pièce entière ; bras et jambe : plient au coude et au genou ; torse et jupe : souples.
 */
export function attaches(m) {
  const charniere = (A, B, C, a, b, r) => {
    const d = B.clone().sub(A).normalize().add(C.clone().sub(B).normalize()).normalize();
    return (p) => {
      const t = (p.x - B.x) * d.x + (p.y - B.y) * d.y + (p.z - B.z) * d.z;
      const w = lisse(-r, r, t);
      return [a, 1 - w, b, w];
    };
  };
  const torse = (p) => {
    const w1 = lisse(m.yHanche + m.C * 0.01, m.yTaille + m.C * 0.03, p.y);
    const w2 = lisse(m.yTaille, m.yPoitrine + m.C * 0.02, p.y);
    if (w2 > 0) return [I.dos, 1 - w2, I.poitrine, w2];
    return [I.bassin, 1 - w1, I.dos, w1];
  };
  return {
    rigide: (nom) => () => [I[nom], 1],
    bras: (c) => charniere(...m.bras[c], I[`bras${c}`], I[`coude${c}`], m.r.coude * 1.5),
    jambe: (c) => charniere(...m.jambe[c], I[`cuisse${c}`], I[`genou${c}`], m.r.genou * 1.6),
    /** Chaussure : le pied sous la cheville, le tibia au-dessus (tige de botte). */
    pied: (c) => (p) => {
      const w = lisse(m.yCheville * 1.15, m.yCheville * 2.1, p.y);
      return [I[`pied${c}`], 1 - w, I[`genou${c}`], w];
    },
    torse,
    /** Pan de vêtement sous la taille : suit les cuisses quand on s'assoit ou marche. raideur : 0 souple, 1 rigide. */
    jupe: (bas, raideur = 0) => (p) => {
      if (p.y >= m.yHanche) return torse(p);
      const k = lisse(m.yHanche, m.yHanche - (m.yHanche - bas) * 0.55, p.y) * (1 - raideur);
      const g = lisse(-m.lHanche * 1.5, m.lHanche * 1.5, p.x);
      return [I.bassin, 1 - k, I.jupeG, k * g, I.jupeD, k * (1 - g)];
    },
  };
}
