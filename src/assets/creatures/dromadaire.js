// Dromadaire géant, noir, harnaché de cuir rouge et de grelots.
// Debout sur y = 0, tête vers +x, 2,2 m à la bosse avant mise à l'échelle.

import { Bone, Group, Matrix4, Mesh, Skeleton, SkinnedMesh, SphereGeometry, Vector3 } from "three";
import { encre, teinte } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { Sculpture } from "../../moteur/sculpture.js";
import { glands, sangleGrelots } from "../objets/orient.js";

const OS = ["corps", "cou", "gorge", "tete", "queue"];
const ARTICULATIONS = {
  corps: [0, 1.3, 0],
  cou: [0.72, 1.3, 0],
  gorge: [1.14, 1.36, 0],
  tete: [1.42, 1.98, 0],
  queue: [-0.8, 1.45, 0],
};
const PARENT = { cou: "corps", gorge: "cou", tete: "gorge", queue: "corps" };

function modeler(couleur) {
  const s = new Sculpture();
  const c = teinte(couleur);
  const sombre = c.map((x) => x * 0.55);
  const o = (os, fondu, p) => ({ os, fondu, ...p });
  // Corps : poitrail, ventre, croupe, bosse
  s.ellipsoide([0.42, 1.3, 0], [0.42, 0.38, 0.3], o("corps", 0));
  s.ellipsoide([-0.1, 1.32, 0], [0.56, 0.35, 0.33], o("corps", 0.15));
  s.ellipsoide([-0.58, 1.38, 0], [0.32, 0.33, 0.27], o("corps", 0.15));
  s.ellipsoide([-0.1, 1.72, 0], [0.36, 0.36, 0.2], o("corps", 0.18));
  s.ellipsoide([-0.12, 1.98, 0], [0.16, 0.16, 0.12], o("corps", 0.12));
  // Cou en S, laine de la gorge
  s.cordon(
    [
      [0.66, 1.32, 0, 0.2],
      [0.95, 1.2, 0, 0.155],
      [1.17, 1.34, 0, 0.125],
    ],
    o("cou", 0.1),
  );
  s.cordon(
    [
      [1.17, 1.34, 0, 0.125],
      [1.32, 1.65, 0, 0.105],
      [1.42, 1.98, 0, 0.095],
    ],
    o("gorge", 0.07),
  );
  for (let i = 0; i < 5; i++) {
    const u = i / 4;
    s.capsule(
      [0.9 + u * 0.3, 1.1 + u * 0.12, 0.03 * (i % 2 ? 1 : -1)],
      [0.98 + u * 0.24, 0.92 + u * 0.2, 0],
      0.05,
      0.012,
      o("cou", 0.04),
    );
  }
  // Tête : crâne, chanfrein, babines, oreilles
  s.ellipsoide([1.47, 2.08, 0], [0.16, 0.12, 0.1], o("tete", 0.05));
  s.capsule([1.52, 2.08, 0], [1.78, 1.99, 0], 0.09, 0.062, o("tete", 0.05));
  s.ellipsoide([1.82, 1.95, 0], [0.07, 0.055, 0.06], o("tete", 0.03));
  s.ellipsoide([1.77, 1.9, 0], [0.09, 0.032, 0.045], o("tete", 0.02));
  s.capsule([1.7, 1.915, -0.06], [1.87, 1.925, 0], 0.008, 0.008, o("tete", 0.012, { creux: true, teinte: sombre }));
  s.capsule([1.7, 1.915, 0.06], [1.87, 1.925, 0], 0.008, 0.008, o("tete", 0.012, { creux: true, teinte: sombre }));
  for (const k of [1, -1]) {
    s.ellipsoide([1.5, 2.13, 0.075 * k], [0.045, 0.028, 0.03], o("tete", 0.025));
    s.capsule([1.4, 2.15, 0.07 * k], [1.35, 2.24, 0.1 * k], 0.026, 0.012, o("tete", 0.015));
    s.ellipsoide([1.86, 1.975, 0.032 * k], [0.018, 0.009, 0.012], o("tete", 0.006, { creux: true, teinte: sombre }));
  }
  // Pattes : épaule, genou calleux, sole
  for (const k of [1, -1]) {
    const d = 0.06 * k;
    s.cordon(
      [
        [0.5 + d, 1.2, 0.18 * k, 0.15],
        [0.5 + d, 0.68, 0.17 * k, 0.082],
        [0.53 + d, 0.12, 0.17 * k, 0.052],
      ],
      o("corps", 0.08),
    );
    s.ellipsoide([0.52 + d, 0.66, 0.17 * k], [0.075, 0.08, 0.07], o("corps", 0.03));
    s.ellipsoide([0.58 + d, 0.05, 0.17 * k], [0.115, 0.055, 0.085], o("corps", 0.04));
    s.cordon(
      [
        [-0.62 - d, 1.25, 0.16 * k, 0.17],
        [-0.6 - d, 0.86, 0.17 * k, 0.09],
        [-0.76 - d, 0.66, 0.17 * k, 0.064],
        [-0.66 - d, 0.12, 0.17 * k, 0.048],
      ],
      o("corps", 0.07),
    );
    s.ellipsoide([-0.6 - d, 0.05, 0.17 * k], [0.11, 0.052, 0.08], o("corps", 0.04));
  }
  s.cordon(
    [
      [-0.84, 1.45, 0, 0.035],
      [-0.95, 1.2, 0, 0.022],
      [-0.93, 0.92, 0, 0.018],
    ],
    o("queue", 0.04),
  );
  s.ellipsoide([-0.93, 0.84, 0], [0.035, 0.09, 0.03], o("queue", 0.03));
  return s.mailler({ pas: 0.02, os: OS, souplesse: 0.05, teinte: c, lissage: 0.022, nettete: 0.006 });
}

export function dromadaire({ couleur = "#26222b", taille = 2.2 } = {}) {
  const g = new Group();
  const geo = memoriser("dromadaire", couleur, () => modeler(couleur));
  const os = {};
  for (const nom of OS) {
    const b = (os[nom] = new Bone());
    const p = new Vector3(...ARTICULATIONS[nom]);
    if (PARENT[nom]) {
      p.sub(new Vector3(...ARTICULATIONS[PARENT[nom]]));
      os[PARENT[nom]].add(b);
    } else g.add(b);
    b.position.copy(p);
  }
  g.updateMatrixWorld(true);
  const peau = new SkinnedMesh(geo, encre({ sommets: true, hachure: 0.75, paliers: [0.05, 0.55, 0.55] }));
  peau.frustumCulled = false;
  peau.castShadow = peau.receiveShadow = true;
  g.add(peau);
  peau.bind(new Skeleton(OS.map((n) => os[n])), new Matrix4());

  // Pièces fixées aux os, décrites dans le repère de repos
  const fixer = (nom, objet) => {
    const a = ARTICULATIONS[nom];
    objet.position.sub(new Vector3(...a));
    os[nom].add(objet);
    return objet;
  };
  for (const k of [1, -1]) {
    const oeil = new Mesh(new SphereGeometry(0.021, 18, 14), encre({ couleur: "#f0b24a", lueur: 0.8, hachure: 0 }));
    oeil.position.set(1.525, 2.118, 0.092 * k);
    fixer("tete", oeil);
    const pupille = new Mesh(new SphereGeometry(0.011, 12, 10), encre({ couleur: "#120c0a", hachure: 0 }));
    pupille.position.set(1.532, 2.118, 0.108 * k);
    pupille.scale.set(1.3, 0.8, 0.6);
    fixer("tete", pupille);
  }
  const anneau = (cx, cy, r, rz, sens, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const u = Math.cos(a) * r;
      return [cx + u * Math.cos(sens), cy + u * Math.sin(sens), Math.sin(a) * rz];
    });
  const colliers = [
    fixer("tete", sangleGrelots({ points: anneau(1.66, 2.035, 0.092, 0.092, 1.25, 16), nombre: 0, largeur: 0.012 })),
    fixer("tete", sangleGrelots({ points: anneau(1.44, 2.05, 0.13, 0.112, 1.9, 16), nombre: 0, largeur: 0.012 })),
    fixer(
      "gorge",
      sangleGrelots({
        points: [
          [1.4, 1.78, 0.1],
          [1.46, 1.66, 0.07],
          [1.47, 1.62, 0],
          [1.46, 1.66, -0.07],
          [1.4, 1.78, -0.1],
        ],
        nombre: 5,
        taille: 1.25,
        largeur: 0.013,
      }),
    ),
    fixer(
      "cou",
      sangleGrelots({
        points: [
          [0.72, 1.55, 0.17],
          [0.92, 1.24, 0.2],
          [1.08, 1.05, 0.1],
          [1.11, 1.02, 0],
          [1.08, 1.05, -0.1],
          [0.92, 1.24, -0.2],
          [0.72, 1.55, -0.17],
        ],
        nombre: 9,
        taille: 1.5,
        largeur: 0.022,
      }),
    ),
  ];
  for (const k of [1, -1]) {
    colliers.push(
      fixer(
        "tete",
        sangleGrelots({
          points: [
            [1.44, 1.94, 0.1 * k],
            [1.56, 1.98, 0.1 * k],
            [1.68, 1.98, 0.085 * k],
          ],
          nombre: 0,
          largeur: 0.011,
        }),
      ),
    );
  }
  // Tapis de selle
  const selle = memoriser("selle", 1, () => {
    const s = new Sculpture({ symetrique: false });
    const r = teinte("#7e1f2c");
    const d = teinte("#d9a441");
    s.ellipsoide([-0.1, 1.74, 0], [0.42, 0.42, 0.26], { fondu: 0, teinte: r });
    s.ellipsoide([-0.1, 1.36, 0], [0.5, 0.44, 0.43], { fondu: 0.16, teinte: r });
    s.ellipsoide([-0.1, 1.68, 0], [0.38, 0.4, 0.212], { fondu: 0.004, creux: true });
    s.ellipsoide([-0.1, 1.33, 0], [0.62, 0.36, 0.375], { fondu: 0.015, creux: true });
    s.boite([-0.1, 0.84, 0], [0.8, 0.42, 0.6], 0.02, { fondu: 0.004, creux: true });
    s.boite([0.52, 1.6, 0], [0.24, 0.8, 0.6], 0.02, { fondu: 0.004, creux: true });
    s.boite([-0.72, 1.6, 0], [0.24, 0.8, 0.6], 0.02, { fondu: 0.004, creux: true });
    return s.mailler({
      pas: 0.02,
      teinte: r,
      lissage: 0.015,
      peindre: (x, y, z, nx, ny, nz, c) => {
        const b = Math.min(y - 1.27, 0.28 - x, x + 0.48);
        return b < 0.055 && b > 0.02 ? d : Math.abs(((x + 0.1) * 9) % 1) < 0.16 && y > 1.45 ? d.map((q) => q * 0.7) : c;
      },
    });
  });
  const tapisSelle = new Mesh(selle, encre({ sommets: true, double: true }));
  tapisSelle.castShadow = true;
  fixer("corps", tapisSelle);
  const pompons = [];
  for (const k of [1, -1]) for (let i = 0; i < 7; i++) pompons.push([-0.42 + i * 0.107, 1.265, 0.415 * k]);
  fixer("corps", glands({ points: pompons, longueur: 0.13 }));

  g.scale.setScalar(taille / 2.2);
  g.colliers = colliers;
  g.os = os;
  /** Balancement du cou et de la tête, vent dans les grelots (force 0 à 1). */
  g.animer = (t, vent = 0.8) => {
    os.cou.rotation.z = Math.sin(t * 0.9) * 0.05;
    os.gorge.rotation.z = Math.sin(t * 0.9 + 0.6) * 0.05;
    os.gorge.rotation.x = Math.sin(t * 0.63) * 0.05;
    os.tete.rotation.z = Math.sin(t * 0.9 + 1.4) * 0.07;
    os.tete.rotation.y = Math.sin(t * 0.5) * 0.09;
    os.queue.rotation.x = Math.sin(t * 2.3) * 0.25;
    os.corps.scale.set(1, 1 + Math.sin(t * 1.4) * 0.006, 1 + Math.sin(t * 1.4) * 0.012);
    for (const c of colliers) c.agiter(t, vent);
  };
  g.animer(0);
  return g;
}
