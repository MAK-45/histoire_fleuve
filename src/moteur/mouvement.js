/**
 * Mouvements réutilisables des décors et des effets. Rien n'est créé à chaque image : on déplace
 * des objets déjà construits. Toutes les boucles se raccordent sans saut.
 */

/** Hasard stable : même i et même cycle, même valeur. */
export const hasard = (i, cycle = 0) => {
  const x = Math.sin(i * 12.9898 + cycle * 78.233 + 4.1) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Décor sans fin : le motif, centré sur l'origine et long de `longueur` mètres, est répété le long de Z.
 * @returns {(distance: number) => void} distance parcourue ; le décor recule d'autant
 */
export function defiler(parent, motif, { longueur, copies = 4, derriere = 1 } = {}) {
  const rangs = Array.from({ length: copies }, (_, i) => {
    const g = i ? motif.clone() : motif;
    parent.add(g);
    return g;
  });
  return (distance) => {
    const d = ((distance % longueur) + longueur) % longueur;
    rangs.forEach((g, i) => (g.position.z = (i - derriere) * longueur - d));
  };
}

/**
 * Chute continue : une nappe de gouttes haute de `hauteur`, doublée au-dessus d'elle-même.
 * vent : [x, z] en mètres parcourus par mètre de chute.
 */
export function tomber(parent, nappe, { hauteur, vitesse = 7, vent = [0, 0] } = {}) {
  const copies = [nappe, nappe.clone()];
  copies.forEach((g) => parent.add(g));
  return (t) => {
    const d = (t * vitesse) % hauteur;
    copies.forEach((g, i) => {
      const y = i * hauteur - d;
      g.position.set(-y * vent[0], y, -y * vent[1]);
    });
  };
}

/**
 * Sème n objets qui naissent, vivent et renaissent ailleurs : ronds dans l'eau, éclaboussures, étincelles.
 * zone : [largeur, profondeur] ; dessiner(objet, age) : age de 0 à 1.
 */
export function semer(parent, modele, { n = 20, periode = 0.9, zone = [8, 8], dessiner, eviter = null } = {}) {
  const graines = Array.from({ length: n }, (_, i) => {
    const g = i ? modele.clone() : modele;
    parent.add(g);
    return g;
  });
  return (t) => {
    graines.forEach((g, i) => {
      const x = t / periode + hasard(i);
      const cycle = Math.floor(x);
      const [px, pz] = [(hasard(i, cycle + 1) - 0.5) * zone[0], (hasard(i + 97, cycle + 1) - 0.5) * zone[1]];
      g.visible = !eviter?.(px, pz);
      g.position.x = px;
      g.position.z = pz;
      dessiner(g, x - cycle);
    });
  };
}

/**
 * Petits mouvements décrits en données : objet.userData.mouvement = { axe: [x, y, z], amplitude, periode, phase }.
 * Ils survivent au clonage, donc au défilement. Renvoie la fonction à appeler à chaque image.
 */
export function balancer(racine) {
  const liste = [];
  racine.traverse((o) => {
    if (o.userData.mouvement) liste.push({ o, ...o.userData.mouvement, base: o.position.clone() });
  });
  return (t) => {
    for (const { o, axe, amplitude, periode, phase = 0, base } of liste) {
      const e = Math.sin((t / periode + phase) * Math.PI * 2) * amplitude;
      o.position.set(base.x + axe[0] * e, base.y + axe[1] * e, base.z + axe[2] * e);
    }
  };
}
