// La terreur qui fond sur sa proie : ombre d'encre en forme de rapace, ailes
// déchiquetées et serres. Vole vers +z, envergure 4 m.

import { Bone, Group, Matrix4, Mesh, Skeleton, SkinnedMesh, SphereGeometry, Vector3 } from "three";
import { encre } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { Sculpture } from "../../moteur/sculpture.js";

const OS = ["corps", "aileG", "aileD", "mainG", "mainD", "tete"];
const J = {
  corps: [0, 0, 0],
  aileG: [0.16, 0.08, 0.05],
  aileD: [-0.16, 0.08, 0.05],
  mainG: [0.95, 0.22, 0.12],
  mainD: [-0.95, 0.22, 0.12],
  tete: [0, 0.05, 0.42],
};
const PARENT = { aileG: "corps", aileD: "corps", mainG: "aileG", mainD: "aileD", tete: "corps" };

export function ombre({ couleur = "#14121c" } = {}) {
  const g = new Group();
  const geo = memoriser("ombre", 1, () => {
    const s = new Sculpture({ symetrique: true });
    const t = (os, fondu = 0.05) => ({ os, fondu });
    s.ellipsoide([0, 0, 0], [0.2, 0.19, 0.46], t("corps", 0));
    s.ellipsoide([0, 0.05, 0.46], [0.12, 0.12, 0.16], t("tete", 0.1));
    s.cordon(
      [
        [0, 0.05, 0.56, 0.06],
        [0, 0.03, 0.68, 0.035],
        [0, -0.05, 0.75, 0.008],
      ],
      t("tete", 0.03),
    );
    // Bras de l'aile puis rémiges
    s.cordon(
      [
        [0.12, 0.08, 0.05, 0.1],
        [0.55, 0.24, 0.16, 0.06],
        [0.95, 0.22, 0.12, 0.05],
      ],
      t("aileG", 0.05),
    );
    s.cordon(
      [
        [0.95, 0.22, 0.12, 0.05],
        [1.4, 0.26, 0.16, 0.035],
        [1.85, 0.18, 0.02, 0.01],
      ],
      t("mainG", 0.04),
    );
    for (let i = 0; i < 7; i++) {
      const u = i / 6;
      const x = 0.95 + u * 0.8;
      s.cordon(
        [
          [x, 0.22, 0.12, 0.05],
          [x + 0.16 + u * 0.2, 0.16, -0.28 + u * 0.14, 0.045],
          [x + 0.3 + u * 0.42, 0.04, -0.72 + u * 0.5, 0.006],
        ],
        t("mainG", 0.045),
      );
    }
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      const x = 0.16 + u * 0.78;
      s.cordon(
        [
          [x, 0.14 + u * 0.08, 0.08, 0.06],
          [x + 0.05, 0.08, -0.3 - 0.1 * Math.sin(i * 2), 0.05],
          [x + 0.1, -0.03, -0.66 - 0.12 * Math.sin(i * 2.4), 0.006],
        ],
        t("aileG", 0.05),
      );
    }
    // Queue et serres
    for (let i = 0; i < 4; i++)
      s.cordon(
        [
          [0.03 + i * 0.03, 0, -0.34, 0.06],
          [0.05 + i * 0.1, -0.02, -0.92 + i * 0.05, 0.007],
        ],
        t("corps", 0.05),
      );
    s.cordon(
      [
        [0.09, -0.12, 0.12, 0.06],
        [0.12, -0.32, 0.26, 0.035],
      ],
      t("corps", 0.05),
    );
    for (const [dx, dz] of [
      [-0.09, 0.14],
      [0.0, 0.19],
      [0.09, 0.14],
      [0.01, -0.09],
    ])
      s.cordon(
        [
          [0.12, -0.32, 0.26, 0.032],
          [0.12 + dx, -0.36, 0.26 + dz, 0.026],
          [0.12 + dx * 1.35, -0.47, 0.26 + dz * 1.25, 0.004],
        ],
        t("corps", 0.015),
      );
    return s.mailler({ pas: 0.024, os: OS, souplesse: 0.08, lissage: 0.02 });
  });
  const os = {};
  for (const nom of OS) {
    const b = (os[nom] = new Bone());
    const p = new Vector3(...J[nom]);
    if (PARENT[nom]) {
      p.sub(new Vector3(...J[PARENT[nom]]));
      os[PARENT[nom]].add(b);
    } else g.add(b);
    b.position.copy(p);
  }
  g.updateMatrixWorld(true);
  const m = new SkinnedMesh(geo, encre({ couleur, hachure: 0.4, paliers: [0.35, 0.8, 0.5] }));
  m.frustumCulled = false;
  g.add(m);
  m.bind(new Skeleton(OS.map((n) => os[n])), new Matrix4());
  for (const c of [1, -1]) {
    const oeil = new Mesh(new SphereGeometry(0.022, 12, 10), encre({ couleur: "#e0231a", lueur: 1, hachure: 0 }));
    oeil.position.set(0.075 * c, 0.05, 0.13);
    oeil.scale.set(0.8, 0.6, 1.3);
    os.tete.add(oeil);
  }
  g.animer = (t) => {
    const b = Math.sin(t * 3.1);
    os.aileG.rotation.z = 0.35 * b + 0.12;
    os.aileD.rotation.z = -os.aileG.rotation.z;
    os.mainG.rotation.z = 0.4 * Math.sin(t * 3.1 - 0.8) + 0.05;
    os.mainD.rotation.z = -os.mainG.rotation.z;
    os.tete.rotation.x = 0.12 * Math.sin(t * 1.7);
  };
  g.animer(0);
  return g;
}
