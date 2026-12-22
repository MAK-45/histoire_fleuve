// Voiture de voyage, avant vers +x, roues sur y = 0. .rouler(metres) fait
// tourner les roues au rythme de la distance parcourue.

import { BoxGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry } from "three";
import { souder } from "../../moteur/formes.js";
import { encre } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { Sculpture } from "../../moteur/sculpture.js";
import { halo } from "../effets/champ.js";
import { fumee } from "../effets/air.js";

const boite = (x, y, z) => new BoxGeometry(x, y, z);
const maille = (geo, m, p) => {
  const o = new Mesh(geo, m);
  if (p) o.position.set(...p);
  o.castShadow = o.receiveShadow = true;
  return o;
};

export function voiture({ couleur = "#d9622b", phares = true } = {}) {
  const g = new Group();
  const caisse = new Group();
  const carrosserie = memoriser("carrosserie", 1, () => {
    const s = new Sculpture();
    s.boite([0, 0.62, 0], [2.05, 0.3, 0.8], 0.17, { fondu: 0 });
    s.boite([-0.25, 1.12, 0], [1.08, 0.36, 0.67], 0.2, { fondu: 0.09 });
    for (const [x, z] of [
      [1.28, 0.72],
      [1.28, -0.72],
      [-1.28, 0.72],
      [-1.28, -0.72],
    ]) {
      s.ellipsoide([x, 0.6, z], [0.5, 0.32, 0.16], { fondu: 0.06 });
      s.capsule([x, 0.34, z * 0.7], [x, 0.34, z * 1.4], 0.385, 0.385, { creux: true, fondu: 0.012 });
    }
    s.capsule([0.95, 0.96, -0.7], [0.95, 0.96, 0.7], 0.012, 0.012, { creux: true, fondu: 0.01 });
    return s.mailler({ pas: 0.034, lissage: 0.03 });
  });
  caisse.add(maille(carrosserie, encre({ couleur, paliers: [0, 0.5, 0.66] })));
  const verre = encre({ couleur: "#9fc3cf", lueur: 0.2, hachure: 0.2 });
  caisse.add(
    maille(
      souder([
        { geo: boite(0.82, 0.36, 1.37), p: [0.28, 1.17, 0] },
        { geo: boite(0.82, 0.36, 1.37), p: [-0.72, 1.17, 0] },
        { geo: boite(0.06, 0.4, 1.12), p: [0.8, 1.15, 0], r: [0, 0, 0.16] },
        { geo: boite(0.06, 0.36, 1.12), p: [-1.31, 1.16, 0], r: [0, 0, -0.12] },
      ]),
      verre,
    ),
    maille(
      souder([
        { geo: boite(0.12, 0.13, 1.66), p: [2.05, 0.42, 0] },
        { geo: boite(0.12, 0.13, 1.66), p: [-2.05, 0.42, 0] },
        { geo: boite(0.05, 0.2, 0.86), p: [2.06, 0.66, 0] },
        ...[0.24, -0.26].map((x) => ({ geo: boite(0.17, 0.03, 0.04), p: [x, 0.92, 0.81] })),
      ]),
      encre({ couleur: "#cfd4d6", paliers: [0.1, 0.55, 0.5] }),
    ),
  );
  // Galerie et bagages
  caisse.add(
    maille(
      souder([
        { geo: boite(0.72, 0.24, 0.92), p: [-0.35, 1.67, 0], couleur: "#8a5a35" },
        { geo: boite(0.5, 0.19, 0.6), p: [0.3, 1.65, 0.05], couleur: "#48657a" },
        { geo: boite(0.44, 0.16, 0.5), p: [-0.35, 1.87, 0.08], couleur: "#b98b4a" },
        ...[-0.3, 0.3].map((z) => ({ geo: boite(1.5, 0.03, 0.03), p: [-0.15, 1.53, z * 1.6], couleur: "#4a4d55" })),
      ]),
      encre({ sommets: true }),
    ),
  );
  if (phares)
    for (const z of [0.55, -0.55]) {
      const p = maille(new SphereGeometry(0.125, 20, 14), encre({ couleur: "#fff3c4", lueur: 0.9, hachure: 0 }), [
        2.0,
        0.68,
        z,
      ]);
      p.scale.x = 0.5;
      const h = halo({ couleur: "#ffe9a8", rayon: 0.7, force: 0.6 });
      h.position.set(2.15, 0.68, z);
      caisse.add(p, h);
    }
  g.add(caisse);
  const pneu = souder([
    { geo: new TorusGeometry(0.25, 0.095, 12, 30), couleur: "#23242a" },
    { geo: new CylinderGeometry(0.2, 0.2, 0.12, 24), r: [Math.PI / 2, 0, 0], couleur: "#c9ced1" },
    ...Array.from({ length: 5 }, (_, i) => ({
      geo: new CylinderGeometry(0.035, 0.035, 0.14, 10),
      p: [Math.cos((i / 5) * 6.283) * 0.11, Math.sin((i / 5) * 6.283) * 0.11, 0],
      r: [Math.PI / 2, 0, 0],
      couleur: "#5a5f66",
    })),
  ]);
  const mPneu = encre({ sommets: true });
  const roues = [
    [1.28, 0.72],
    [1.28, -0.72],
    [-1.28, 0.72],
    [-1.28, -0.72],
  ].map(([x, z]) => {
    const r = maille(pneu, mPneu, [x, 0.34, z]);
    g.add(r);
    return r;
  });
  const gaz = fumee({
    hauteur: 1.3,
    largeur: 0.2,
    sens: [-1, 0.22, 0],
    couleur: "#b8b4ae",
    nombre: 14,
    vitesse: 0.7,
    opacite: 0.5,
  });
  gaz.position.set(-2.1, 0.32, 0.45);
  g.add(gaz);
  g.rouler = (metres, t = 0) => {
    for (const r of roues) r.rotation.z = -metres / 0.345;
    caisse.position.y = Math.sin(metres * 1.9) * 0.012 + Math.sin(t * 21) * 0.003;
    caisse.rotation.z = Math.sin(metres * 1.1) * 0.005;
  };
  g.animer = (t) => g.rouler(t * 11, t);
  g.animer(0);
  return g;
}
