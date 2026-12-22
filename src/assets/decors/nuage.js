// Nuage de bande dessinée : volutes sculptées qui gonflent et se dissipent.

import { Group, Mesh } from "three";
import { encre } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { alea } from "../../moteur/outils.js";
import { Sculpture } from "../../moteur/sculpture.js";

/** Une volute « chou-fleur », rayon 1. */
export const volute = (graine) =>
  memoriser("volute", graine, () => {
    const r = alea(graine * 31 + 5);
    const s = new Sculpture();
    s.ellipsoide([0, 0, 0], [0.72, 0.6, 0.66], { fondu: 0 });
    for (let i = 0; i < 13; i++) {
      const a = r() * Math.PI * 2;
      const b = (r() - 0.35) * 1.7;
      const d = 0.52 + r() * 0.16;
      s.boule(
        [Math.cos(a) * Math.cos(b) * d, Math.sin(b) * d * 0.85, Math.sin(a) * Math.cos(b) * d],
        0.24 + r() * 0.17,
        { fondu: 0.045 },
      );
    }
    return s.mailler({ pas: 0.055, lissage: 0.03 });
  });

/**
 *   etendue  [largeur, hauteur, profondeur]
 *   nombre   volutes ; sens : dérive en m/s ; couleur, ombre
 */
export function nuage({
  etendue = [1.6, 0.4, 1.2],
  nombre = 16,
  taille = 0.3,
  couleur = "#e9eef4",
  lueur = 0.18,
  derive = [0, 0.05, 0],
  graine = 3,
} = {}) {
  const g = new Group();
  const r = alea(graine);
  const matiere = encre({ couleur, lueur, hachure: 0.7, paliers: [-0.15, 0.3, 0.72], id: 0.32 });
  const volutes = Array.from({ length: nombre }, (_, i) => {
    const m = new Mesh(volute(i % 4), matiere);
    m.castShadow = true;
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    m.userData = {
      p: [(Math.cos(a) * d * etendue[0]) / 2, (r() - 0.5) * etendue[1], (Math.sin(a) * d * etendue[2]) / 2],
      phase: i / nombre,
      s: taille * (0.65 + r() * 0.7),
      tour: r() * 6,
    };
    g.add(m);
    return m;
  });
  g.animer = (t) => {
    for (const m of volutes) {
      const { p, phase, s, tour } = m.userData;
      const v = (((t * 0.11 + phase) % 1) + 1) % 1;
      const k = Math.sin(Math.PI * v) ** 0.6;
      m.scale.setScalar(Math.max(0.001, s * k));
      m.position.set(p[0] + derive[0] * v * 9, p[1] + derive[1] * v * 9, p[2] + derive[2] * v * 9);
      m.rotation.set(0, tour + v * 1.2, 0);
    }
  };
  g.animer(0);
  return g;
}
