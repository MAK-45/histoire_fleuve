// Attributs de la vision du désert : cimeterre, grelots, harnais, turban.

import { ExtrudeGeometry, Group, Mesh, Shape, SphereGeometry, TorusGeometry } from "three";
import { souder, tour, trait3D } from "../../moteur/formes.js";
import { encre, teinte } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { Sculpture } from "../../moteur/sculpture.js";

const maille = (geo, matiere) => {
  const m = new Mesh(geo, matiere);
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** Cimeterre : poignée à l'origine, lame vers +y, tranchant vers +x. */
export function cimeterre({ longueur = 1.1 } = {}) {
  const g = new Group();
  const L = longueur;
  const forme = new Shape();
  forme.moveTo(-0.03, 0);
  forme.bezierCurveTo(-0.045, L * 0.35, 0.02, L * 0.62, 0.16 * L + 0.03, L * 0.93);
  forme.lineTo(0.2 * L + 0.04, L);
  forme.bezierCurveTo(0.2 * L + 0.02, L * 0.72, 0.13 * L + 0.05, L * 0.42, 0.045, 0);
  forme.closePath();
  const geo = new ExtrudeGeometry(forme, {
    depth: 0.006,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.005,
    bevelSegments: 2,
    curveSegments: 26,
  });
  geo.translate(0, 0, -0.003);
  const lame = maille(
    geo,
    encre({
      couleur: "#d6dde4",
      lueur: 0.12,
      hachure: 0.7,
      paliers: [0.1, 0.55, 0.5],
      greffe: {
        sommetTete: "varying vec3 vP;",
        sommet: "vP = position;",
        fragmentTete: "varying vec3 vP;",
        couleur: /* glsl */ `
          float bL = sin( vP.y * 46.0 + vP.x * 21.0 ) * 0.004;
          float gL = vP.x - ( vP.y * vP.y * ${(0.16 / L).toFixed(3)} + 0.012 ) + bL;
          diffuseColor.rgb = mix( diffuseColor.rgb * 0.72, diffuseColor.rgb * 1.12, smoothstep( -0.002, 0.002, gL ) );`,
      },
    }),
  );
  const or = encre({ couleur: "#d9a441", paliers: [0.05, 0.5, 0.55] });
  const garde = maille(
    souder([
      {
        geo: trait3D(
          [
            [-0.13, 0.03, 0],
            [-0.07, -0.005, 0],
            [0, -0.01, 0],
            [0.07, -0.005, 0],
            [0.13, 0.03, 0],
          ],
          0.014,
          { segments: 20, cotes: 8 },
        ),
      },
      { geo: new SphereGeometry(0.02, 14, 10), p: [-0.135, 0.034, 0] },
      { geo: new SphereGeometry(0.02, 14, 10), p: [0.135, 0.034, 0] },
      {
        geo: tour(
          [
            [0, -0.21],
            [0.026, -0.2],
            [0.03, -0.185],
            [0.017, -0.165],
            [0.017, -0.02],
            [0.024, 0],
            [0, 0],
          ],
          16,
        ),
      },
    ]),
    or,
  );
  const cuir = maille(
    souder(
      Array.from({ length: 7 }, (_, i) => ({
        geo: new TorusGeometry(0.0165, 0.0052, 6, 18),
        p: [0, -0.035 - i * 0.0185, 0],
        r: [Math.PI / 2, 0, 0],
      })),
    ),
    encre({ couleur: "#5e1f2a" }),
  );
  g.add(lame, garde, cuir);
  return g;
}

/** Grelot de laiton : sphère fendue, anneau à l'origine, corps vers -y. */
function geoGrelot() {
  return memoriser("grelot", 1, () => {
    const s = new Sculpture();
    const or = teinte("#e0a63e");
    const noir = teinte("#2a1a10");
    s.boule([0, -0.034, 0], 0.026, { fondu: 0, teinte: or });
    s.tore([0, -0.034, 0], 0.0262, 0.0022, { fondu: 0.002, teinte: or });
    s.tore([0, -0.004, 0], 0.0062, 0.0024, { fondu: 0.002, teinte: or, rot: [Math.PI / 2, 0, 0] });
    s.capsule([-0.02, -0.0545, 0], [0.02, -0.0545, 0], 0.0032, 0.0032, { creux: true, fondu: 0.001, teinte: noir });
    s.boule([-0.0205, -0.051, 0], 0.006, { creux: true, fondu: 0.001, teinte: noir });
    s.boule([0.0205, -0.051, 0], 0.006, { creux: true, fondu: 0.001, teinte: noir });
    return s.mailler({ pas: 0.0016, teinte: or, nettete: 0.0008 });
  });
}

/**
 * Sangle garnie de grelots.
 *   points  courbe de la sangle [[x, y, z], …]
 *   nombre  nombre de grelots ; taille : 1 = 5 cm de diamètre
 * .agiter(t, force) les fait tinter.
 */
export function sangleGrelots({
  points = [
    [-0.3, 0, 0],
    [0, -0.08, 0.03],
    [0.3, 0, 0],
  ],
  nombre = 6,
  taille = 1,
  largeur = 0.016,
  couleur = "#8e2430",
} = {}) {
  const g = new Group();
  const ruban = trait3D(points, largeur, { segments: 50, cotes: 8 });
  g.add(maille(ruban, encre({ couleur, hachure: 0.8 })));
  const laiton = encre({ sommets: true, paliers: [0.0, 0.5, 0.55] });
  const geo = geoGrelot();
  const pos = ruban.attributes.position;
  const uvs = ruban.attributes.uv;
  const grelots = [];
  for (let i = 0; i < nombre; i++) {
    const u = (i + 0.5) / nombre;
    // Milieu de l'anneau de sommets le plus proche de u
    let best = 0;
    for (let k = 0; k < uvs.count; k += 8) if (Math.abs(uvs.getX(k) - u) < Math.abs(uvs.getX(best) - u)) best = k;
    const c = [0, 0, 0];
    for (let k = 0; k < 8; k++) {
      c[0] += pos.getX(best + k) / 8;
      c[1] += pos.getY(best + k) / 8;
      c[2] += pos.getZ(best + k) / 8;
    }
    const m = maille(geo, laiton);
    m.position.set(c[0], c[1] - largeur * 0.8, c[2]);
    m.scale.setScalar(taille);
    m.userData.phase = i * 1.7;
    g.add(m);
    grelots.push(m);
  }
  g.agiter = (t, force = 1) => {
    for (const m of grelots) {
      const p = m.userData.phase;
      m.rotation.z = Math.sin(t * 8.4 + p) * 0.42 * force + 0.25 * force;
      m.rotation.x = Math.sin(t * 6.7 + p * 1.3) * 0.25 * force;
    }
  };
  g.animer = (t) => g.agiter(t, 1);
  return g;
}

/** Turban à torsades, aigrette et joyau. Repère de la tête humaine. */
export function turban({ couleur = "#7a2350", second = "#a8385f", or = "#e0a63e" } = {}) {
  const g = new Group();
  const geo = memoriser("turban", [couleur, second], () => {
    const s = new Sculpture();
    const a = teinte(couleur);
    const b = teinte(second);
    s.ellipsoide([0, 0.2, -0.012], [0.105, 0.075, 0.118], { fondu: 0, teinte: a });
    // Tours d'étoffe croisés
    [
      [0.152, 0.094, 0.026, 0.1, 0.05],
      [0.17, 0.103, 0.029, -0.16, 0.12],
      [0.192, 0.106, 0.031, 0.2, -0.14],
      [0.214, 0.1, 0.031, -0.24, -0.1],
      [0.234, 0.086, 0.031, 0.16, 0.2],
      [0.252, 0.065, 0.03, -0.1, -0.2],
      [0.268, 0.036, 0.028, 0.05, 0.1],
    ].forEach(([y, R, r, rx, rz], i) =>
      s.tore([0, y, -0.012], R, r, { rot: [rx, 0, rz], fondu: 0.0035, teinte: i % 2 ? b : a }),
    );
    return s.mailler({ pas: 0.0042, teinte: a, nettete: 0.0016, lissage: 0.004 });
  });
  const etoffe = encre({ sommets: true, hachure: 0.8 });
  g.add(maille(geo, etoffe));
  const dore = encre({ couleur: or, paliers: [0, 0.5, 0.55] });
  const joyau = maille(
    new SphereGeometry(0.014, 18, 14),
    encre({ couleur: "#d8231c", lueur: 0.35, paliers: [0, 0.6, 0.55] }),
  );
  joyau.position.set(0, 0.182, 0.123);
  joyau.scale.z = 0.7;
  const monture = maille(new TorusGeometry(0.017, 0.0036, 8, 28), dore);
  monture.position.set(0, 0.182, 0.121);
  const aigrette = maille(
    trait3D(
      [
        [0, 0.2, 0.122],
        [0, 0.25, 0.134],
        [0.004, 0.3, 0.13],
        [0.016, 0.345, 0.106],
      ],
      (u) => 0.0035 + 0.013 * Math.sin(Math.PI * Math.min(1, u * 1.15)),
      { segments: 30, cotes: 10, effile: 0.1 },
    ),
    encre({ couleur: "#f2efe6" }),
  );
  aigrette.scale.x = 1.15;
  g.add(joyau, monture, aigrette);
  return g;
}

/** Couleurs aléatoires stables pour un rang de glands de laine. */
export function glands({ points, longueur = 0.12, couleurs = ["#a8323a", "#d9a441", "#2f5d77"] }) {
  const pieces = points.flatMap(([x, y, z], i) => [
    { geo: new SphereGeometry(longueur * 0.16, 10, 8), p: [x, y, z], couleur: couleurs[i % couleurs.length] },
    {
      geo: tour(
        [
          [0, -longueur],
          [longueur * 0.2, -longueur],
          [longueur * 0.13, -longueur * 0.1],
          [0, 0],
        ],
        10,
      ),
      p: [x, y, z],
      couleur: couleurs[i % couleurs.length],
    },
  ]);
  const geo = souder(pieces);
  geo.attributes.color.needsUpdate = true;
  return maille(geo, encre({ sommets: true }));
}
