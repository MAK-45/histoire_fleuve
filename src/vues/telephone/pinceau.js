/**
 * Pinceau à plat : ce qui se peint par-dessus l'image. La bande d'une phrase, le bord d'une toile, le passage d'une image à l'autre.
 * Un coup est une gerbe de poils parallèles, de longueurs inégales, comme les touches des décors en 3D.
 * Ses hasards sont tirés une fois : il se redessine toujours à l'identique.
 */
import { creerAlea } from '../../moteur/alea.js';

const borner = (x) => Math.min(1, Math.max(0, x));

/** Prépare un coup : pour chaque poil, son retard au départ, son avance à l'arrivée, son ton. */
export const preparer = (alea, poils = 12) =>
  Array.from({ length: poils }, (_, i) => {
    // Au bord de la brosse, les poils touchent moins longtemps.
    const bord = 0.45 + 0.55 * Math.abs(((i + 0.5) / poils) * 2 - 1);
    return { a: alea() * bord, b: alea() * bord, ton: alea() };
  });

/**
 * Pose un coup à partir de (x, y), milieu de la brosse, sur une longueur l et une épaisseur e.
 * part : ce qui est déjà peint, de 0 à 1 ; depart, fin : longueur des franges à chaque bout, en pixels ; couleurs : un ton par poil.
 */
export function poser(g, poils, { x, y, l, e, angle = 0, part = 1, depart = 8, fin = 18, couleurs = null }) {
  if (part <= 0) return;
  const pas = e / poils.length;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  poils.forEach((p, i) => {
    const x0 = p.a * depart;
    const x1 = Math.min(l, part * (l + fin)) - p.b * fin;
    if (x1 <= x0) return;
    if (couleurs) g.fillStyle = couleurs[Math.floor(p.ton * couleurs.length)];
    g.fillRect(x0, -e / 2 + i * pas, x1 - x0, pas * 1.4);
  });
  g.restore();
}

/**
 * Une image recouverte coup après coup, de bas en haut, comme on peint un mur : un aller, un retour.
 * part 0 : rien ; 1 : tout est couvert.
 */
export class Recouvrement {
  constructor(graine, { rangs = 11, poils = 15 } = {}) {
    const r = creerAlea(`recouvrement/${graine}`);
    this.rangs = Array.from({ length: rangs }, (_, i) => ({
      poils: preparer(r, poils),
      sens: i % 2 ? -1 : 1,
      pente: r.entre(0.05, 0.16),
      hauteur: r.entre(-0.12, 0.12),
    }));
  }

  /** Peint en plein, dans la couleur courante, ce qui est couvert. */
  dessiner(g, w, h, part) {
    if (part >= 1) return g.fillRect(0, 0, w, h);
    const n = this.rangs.length;
    // Trois coups avancent ensemble : le suivant part avant que le précédent soit fini.
    const avance = part * (n + 2);
    const e = (h / n) * 1.75;
    this.rangs.forEach((rang, i) => {
      const angle = -rang.pente;
      const l = w * 1.25;
      const y = h * (1 - (i + 0.5 + rang.hauteur) / n);
      const options = { l, e, part: borner((avance - i) / 3), depart: w * 0.08, fin: w * 0.42 };
      g.save();
      if (rang.sens < 0) {
        g.translate(w, 0);
        g.scale(-1, 1);
      }
      poser(g, rang.poils, { ...options, x: -w * 0.12, y: y + w * 0.5 * rang.pente, angle });
      g.restore();
    });
  }
}

/**
 * La partie peinte d'une toile : des rangs de coups, du haut vers le bas, dont les bouts restent irréguliers.
 * bords(v) : pour une hauteur v de 0 à 1, où commence et finit la peinture ([gauche, droite], de 0 à 1), ou null si la toile reste nue.
 */
export class Toile {
  constructor(graine, { rangs = 22, poils = 9, bords = () => [0, 1] } = {}) {
    const r = creerAlea(`toile/${graine}`);
    this.rangs = [];
    for (let i = 0; i < rangs; i++) {
      const v = (i + 0.5) / rangs;
      const b = bords(v);
      // Le tirage a lieu même pour un rang nu : changer la réserve ne change pas les autres coups.
      const rang = { v, poils: preparer(r, poils), sens: i % 2 ? -1 : 1, pente: r.entre(-0.045, 0.045), a: r.entre(-0.035, 0.035), b: r.entre(-0.035, 0.035) };
      if (b) this.rangs.push({ ...rang, gauche: b[0] + rang.a, droite: b[1] + rang.b });
    }
    this.nombre = rangs;
  }

  /** partDe(v) : ce qui est déjà peint du rang à la hauteur v, de 0 à 1. */
  dessiner(g, w, h, partDe = () => 1) {
    const e = (h / this.nombre) * 1.55;
    this.rangs.forEach((rang) => {
      const part = partDe(rang.v);
      if (part <= 0) return;
      const [x0, x1] = [rang.gauche * w, rang.droite * w];
      g.save();
      if (rang.sens < 0) {
        g.translate(x0 + x1, 0);
        g.scale(-1, 1);
      }
      poser(g, rang.poils, { x: x0, y: rang.v * h, l: x1 - x0, e, angle: rang.pente, part, depart: w * 0.05, fin: w * 0.11 });
      g.restore();
    });
  }
}
