/**
 * Pinceau à plat : la partie peinte d'une toile. Un coup est une gerbe de poils parallèles, de longueurs inégales,
 * comme les touches des décors en 3D. Ses hasards sont tirés une fois : il se redessine toujours à l'identique.
 */
import { creerAlea } from '../../moteur/alea.js';

/** Prépare un coup : pour chaque poil, son retard au départ et son avance à l'arrivée. */
const preparer = (alea, poils) =>
  Array.from({ length: poils }, (_, i) => {
    // Au bord de la brosse, les poils touchent moins longtemps.
    const bord = 0.45 + 0.55 * Math.abs(((i + 0.5) / poils) * 2 - 1);
    return { a: alea() * bord, b: alea() * bord };
  });

/**
 * Pose un coup à partir de (x, y), milieu de la brosse, sur une longueur l et une épaisseur e.
 * part : ce qui est déjà peint, de 0 à 1 ; depart, fin : longueur des franges à chaque bout, en pixels.
 */
function poser(g, poils, { x, y, l, e, angle, part, depart, fin }) {
  const pas = e / poils.length;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  poils.forEach((p, i) => {
    const x0 = p.a * depart;
    const x1 = Math.min(l, part * (l + fin)) - p.b * fin;
    if (x1 > x0) g.fillRect(x0, -e / 2 + i * pas, x1 - x0, pas * 1.4);
  });
  g.restore();
}

/**
 * Le milieu d'un rang, sur une toile large de w et haute de h, et d'où à où il couvre sans frange : { g, d, y(x) }.
 * Un rang sur deux se peint de droite à gauche.
 */
function milieu({ v, sens, pente, gauche, droite }, { w, h, part, depart, fin }) {
  const [x0, x1] = [gauche * w, droite * w];
  const l = x1 - x0;
  const [a, b] = [depart, Math.min(l, part * (l + fin)) - fin];
  const penche = Math.tan(pente);
  return sens > 0 ? { g: x0 + a, d: x0 + b, y: (x) => v * h + penche * (x - x0) } : { g: x1 - b, d: x1 - a, y: (x) => v * h + penche * (x1 - x) };
}

/**
 * Des rangs de coups, du haut vers le bas, dont les bouts restent irréguliers.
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
    const [depart, fin] = [w * 0.05, w * 0.11];
    let avant = null;
    for (const rang of this.rangs) {
      const part = partDe(rang.v);
      if (part <= 0) continue;
      const [x0, x1] = [rang.gauche * w, rang.droite * w];
      g.save();
      if (rang.sens < 0) {
        g.translate(x0 + x1, 0);
        g.scale(-1, 1);
      }
      poser(g, rang.poils, { x: x0, y: rang.v * h, l: x1 - x0, e, angle: rang.pente, part, depart, fin });
      g.restore();
      // Deux rangs voisins ne penchent pas pareil : entre eux, la toile nue paraîtrait en longue fente, jusque sur un visage.
      const ici = { rang, ...milieu(rang, { w, h, part, depart, fin }) };
      if (avant && rang.v - avant.rang.v < 1.5 / this.nombre) {
        const [g0, d0] = [Math.max(avant.g, ici.g), Math.min(avant.d, ici.d)];
        if (d0 > g0) {
          g.beginPath();
          g.moveTo(g0, avant.y(g0));
          g.lineTo(d0, avant.y(d0));
          g.lineTo(d0, ici.y(d0));
          g.lineTo(g0, ici.y(g0));
          g.fill();
        }
      }
      avant = ici;
    }
  }
}
