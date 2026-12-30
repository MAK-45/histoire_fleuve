/** Monat, p. 15. Repères du patron humain en mètres, avant la pose et les expressions. */
import * as THREE from 'three';
import { lisse } from '../moteur/geo.js';
import { bruit } from '../moteur/bruit.js';

const rayonOeil = 0.0185;

// Même clignement que chez les humains. Allonger la course de la paupière
// avec son ouverture et la faire glisser sur le globe, y compris au sourire.
export function paupieresMonat(corps, neutre, centres) {
  const paupieres = [];
  const r = corps.sommets;
  for (const k of corps.zoneVisage.sommets) {
    const i = 3 * k;
    const w = orbite(Math.abs(r[i]), r[i + 1], r[i + 2]);
    if (w > 0 && r[i + 2] > 0.124) paupieres.push({ i, w, o: r[i] > 0 ? centres.eye_l : centres.eye_r });
  }
  return (p) => {
    for (const { i, w, o } of paupieres) {
      p[i + 1] += (p[i + 1] - neutre[i + 1]) * 0.06 * w;
      const dx = p[i] - o.x,
        dy = p[i + 1] - o.y;
      const h = (rayonOeil + 0.0012) ** 2 - dx * dx - dy * dy;
      if (h > 0) p[i + 2] = Math.max(p[i + 2], o.z + Math.sqrt(h));
    }
  };
}

const cloche = (x, y) => Math.exp(-x * x - y * y);

// Les orbites s'ouvrent en amande, plus hautes aux tempes. Le poids atteint
// son maximum sur les deux paupières et retombe avant le nez et l'arcade.
function orbite(x, y, z) {
  return lisse(0.01, 0.019, x) * lisse(0.069, 0.045, x) * lisse(0.034, 0.006, Math.abs(y - 0.728)) * lisse(0.086, 0.118, z);
}

function modelerTete(p, i, x, y, z) {
  const s = Math.sign(p[i]);
  const dome = lisse(0.687, 0.776, y);
  const front = lisse(0.07, 0.138, z);
  const machoire = lisse(0.72, 0.669, y);
  const orb = orbite(x, y, z);
  // Dôme rond, resserré sous les tempes. Le sillon frontal rejoint le cartilage du museau.
  const sillon = cloche(x / 0.006, (y - 0.756) / 0.091) * front;
  const joue = cloche((x - 0.053) / 0.023, (y - 0.706) / 0.015) * front;
  const nez = cloche(x / 0.023, (y - 0.693) / 0.017) * lisse(0.132, 0.158, z);
  const museau = lisse(0.054, 0.148, z) * lisse(0.733, 0.663, y);
  p[i] *= 1.09 + 0.48 * dome - 0.33 * machoire - 0.16 * orb;
  p[i] += s * (0.009 * joue - 0.003 * nez);
  p[i + 1] += 0.046 * lisse(0.729, 0.85, y) - 0.029 * museau + 0.43 * orb * (x - 0.032);
  p[i + 2] += -0.028 * dome * lisse(0.166, -0.025, z) + 0.036 * museau + 0.012 * joue - 0.01 * sillon - 0.015 * nez;
  const levres = cloche(x / 0.028, (y - 0.661) / 0.014) * lisse(0.128, 0.144, z);
  p[i] += s * 0.38 * x * levres;
  p[i + 1] -= (y - 0.661) * levres * 0.63;
  // Les pavillons rapportés recouvrent l'oreille du patron.
  p[i] -= s * 0.025 * lisse(0.063, 0.086, x) * lisse(0.08, 0.044, z);
}

// Amincir les muscles perpendiculairement à l'humérus et à l'avant-bras.
// Les centres articulaires restent à leur place, quelle que soit la pose.
function affinerBras(corps, p) {
  const centre = (nom) => {
    const v = new THREE.Vector3();
    const points = corps.joints[nom];
    for (const i of points) v.add(new THREE.Vector3().fromArray(p, i * 3));
    return v.divideScalar(points.length);
  };
  const sommet = new THREE.Vector3(),
    projection = new THREE.Vector3();
  for (const cote of ['l', 'r']) {
    const coude = centre('lowerarm_' + cote);
    const segments = [new THREE.Line3(centre('upperarm_' + cote), coude), new THREE.Line3(coude, centre('hand_' + cote))];
    const poids = corps.os.map((o) => o.nom === 'upperarm_' + cote || o.nom === 'lowerarm_' + cote);
    for (let i = 0; i < corps.n; i++) {
      let w = 0;
      for (let j = 4 * i; j < 4 * i + 4; j++) if (poids[corps.peau.os[j]]) w += corps.peau.poids[j] / 255;
      if (!w) continue;
      sommet.fromArray(p, 3 * i);
      const ligne = corps.sommets[i * 3 + 1] > 0.349 ? segments[0] : segments[1];
      ligne.closestPointToPoint(sommet, true, projection);
      sommet
        .lerp(projection, (0.35 + 0.17 * cloche((corps.sommets[i * 3 + 1] - 0.408) / 0.07, 0) - 0.08 * cloche((corps.sommets[i * 3 + 1] - 0.322) / 0.028, 0)) * w)
        .toArray(p, i * 3);
    }
  }
}

export function modelerMonat(corps, p) {
  const r = corps.sommets;
  for (let i = 0; i < p.length; i += 3) {
    const x = Math.abs(r[i]),
      y = r[i + 1],
      z = r[i + 2];
    const s = Math.sign(r[i]);
    // Le cou reste grêle et le buste se resserre sous les côtes.
    const cou = lisse(0.497, 0.59, y) * lisse(0.68, 0.605, y);
    const buste = lisse(-0.74, 0.12, y) * lisse(0.61, 0.48, y);
    const taille = cloche((y - 0.207) / 0.16, 0);
    const corpsFin = 0.77 - 0.056 * buste - 0.105 * taille - 0.24 * cou;
    const bras = lisse(0.147, 0.243, x) * lisse(0.025, 0.14, y);
    const main = lisse(0.12, 0.29, z) * bras;
    const teteSeule = lisse(0.575, 0.631, y);
    const mince = corpsFin + (1 - corpsFin) * teteSeule;
    // Déployer le bras en diagonale dans la pose d'atelier. Le recalage
    // du squelette mesure les nouveaux segments avant de jouer les gestes.
    p[i] = p[i] * mince + s * bras * (x - 0.158) * 0.41;
    p[i + 1] += 0.018 * lisse(0.515, 0.637, y) - bras * (0.53 - y) * 0.17 - 0.047 * main;
    p[i + 2] *= mince;
    p[i + 2] += bras * (z - 0.015) * 0.55 + main * 0.036;
    // Longues phalanges et tibias étroits de la planche de référence.
    if (x > 0.29 && y > 0.02 && y < 0.25) {
      const phalanges = lisse(0.221, 0.288, z);
      p[i + 1] -= 0.55 * phalanges * (0.226 - y);
      p[i + 2] += 0.5 * phalanges * (z - 0.214);
    }
    const tibia = lisse(-0.4, -0.61, y) * lisse(-0.792, -0.74, y);
    p[i] -= s * (x - (0.158 - (y + 0.37) * 0.16)) * 0.25 * tibia;
    p[i + 2] *= 1 - 0.23 * tibia;
    // Rentrer la base de l’auriculaire dans le bord de la paume.
    if (x > 0.42 && y < 0.23 && y > 0.1) {
      const bord = cloche((x - 0.47) / 0.022, (y - 0.176) / 0.035) * lisse(0.232, 0.206, z);
      p[i] -= Math.sign(r[i]) * 0.008 * bord;
      p[i + 1] += 0.009 * bord;
      p[i + 2] += 0.009 * bord;
    }
    // À 13,3 cm sur le patron, le cinquième orteil se sépare du quatrième.
    // Le replier vers le métatarse. Les autres s'effilent autour de leur propre axe.
    if (y < -0.755 && x > 0.15 && z > 0.095) {
      const bord = lisse(0.245, 0.268, x) * lisse(0.095, 0.13, z);
      p[i] -= s * 0.017 * bord;
      if (x > 0.2528 && z > 0.132) {
        const t = lisse(0.132, 0.146, z);
        p[i] -= s * 0.006 * t;
        p[i + 2] -= (z - 0.123) * t;
      } else {
        const axe = x < 0.206 ? 0.192 : x < 0.2235 ? 0.215 : x < 0.239 ? 0.231 : 0.246;
        const t = lisse(axe > 0.239 ? 0.138 : 0.147, axe > 0.239 ? 0.156 : 0.166, z);
        p[i] += s * ((axe - x) * 0.32 + (axe - 0.215) * 0.15) * t;
        p[i + 2] += (axe > 0.239 ? 0.068 : 0.057) * t;
        p[i + 1] -= 0.005 * t * lisse(-0.813, -0.79, y);
      }
    }
    // Légère ouverture des pieds autour de chaque cheville.
    if (y < -0.704) {
      const angle = 0.33 * lisse(-0.704, -0.784, y);
      const dx = p[i] * s - 0.146,
        dz = p[i + 2];
      p[i] = s * (0.146 + dx * Math.cos(angle) + dz * Math.sin(angle));
      p[i + 2] = dz * Math.cos(angle) - dx * Math.sin(angle);
    }
    if (y > 0.601) modelerTete(p, i, x, y, z);
  }
  affinerBras(corps, p);
  // Ramener le maillage complet à deux mètres avant le recalage du squelette et du linge.
  let sol = Infinity;
  for (const i of corps.faces) sol = Math.min(sol, p[3 * i + 1]);
  const k = 2 / (p[3 * corps.joints.sommet[0] + 1] - sol);
  for (let i = 0; i < p.length; i++) p[i] *= k;
  return p;
}

const nacre = new THREE.Color('#a97999');
const rose = new THREE.Color('#cf8d88');
const brun = new THREE.Color('#67402f');
const encre = new THREE.Color('#211924');

export function peauMonat([x, y, z], c) {
  // Pigmentation froide sur le dôme et les tempes.
  const voute = lisse(0.726, 0.835, y);
  c.lerp(nacre, voute * (0.41 + 0.25 * Math.cos(102 * x) + 0.1 * bruit(42 * x, 33 * y, 37 * z)));
  c.r *= 1.02;
  c.g *= 0.74;
  c.b *= 1.29;
  const u = Math.abs(x);
  // Les plis des tempes s'évasent depuis les pommettes et suivent la voûte.
  if (y > 0.685 && u > 0.045) {
    const v = lisse(0.048, 0.07, u) * lisse(0.14, 0.075, z) * lisse(0.69, 0.725, y) * lisse(0.81, 0.759, y);
    const pli = Math.cos(430 * (y + 0.3 * z - 1.6 * z * z) + 0.4 * bruit(120 * x, y * 180, 2));
    c.lerp(nacre, v * (0.35 + 0.31 * pli));
  }
  if (u > 0.066 && z < 0.074 && y > 0.66 && y < 0.752) c.lerp(rose, 0.7);
  if (y > 0.626 && y < 0.745 && z > 0.096) {
    const ligne = lisse(0.006, 0.001, u) * lisse(0.832, 0.797, y);
    c.lerp(encre, ligne * 0.8);
  }
  if (z < 0.105 || y < 0.635 || y > 0.77) return;
  c.lerp(encre, 0.76 * lisse(1.34, 0.72, Math.hypot((u - 0.032) / 0.023, (y - 0.729) / 0.013)));
  const duvet = Math.hypot((u - 0.048) / 0.017, (y - 0.7) / 0.016);
  c.lerp(brun, 0.88 * lisse(1.2, 0.65, duvet));
  const levre = Math.hypot(u / 0.029, (y - 0.661) / 0.0025);
  const bout = Math.hypot(u / 0.017, (y - 0.693) / 0.011);
  c.lerp(encre, Math.max(lisse(1.14, 0.87, levre), 0.32 * lisse(1.1, 0.82, bout)));
}

/** Les touches suivent les triangles des joues, des arcades et du cartilage. */
export function traitsMonat(nappe, S) {
  const A = nappe.alea;
  const trait = (x, y, dx, dy, longueur, largeur, role, leve = 0.0016) => {
    const q = S.viser(S.zones.tete, x, y);
    if (q) nappe.coup(q, [dx, dy, 0], { longueur, largeur, role, leve, virage: 0, poils: 3 });
  };
  for (const s of [-1, 1]) {
    for (let i = 0; i < 320; i++) {
      const a = A() * 2 * Math.PI,
        r = Math.sqrt(A());
      const x = 0.049 + 0.016 * r * Math.cos(a),
        y = 0.698 + 0.015 * r * Math.sin(a);
      trait(s * x, y, s * (0.2 + A() * 0.55), -1, A.entre(0.0028, 0.0065), 0.0016, A.choix(['#68432e', '#89553a', '#59352a', '#aa754e']), 0.0015);
    }
    // Rebord fin de la narine, avec le jour sur le bord externe.
    trait(s * 0.012, 0.687, s * 0.86, 0.5, 0.012, 0.004, '#160e16', 0.002);
    trait(s * 0.014, 0.689, s * 0.8, 0.65, 0.012, 0.002, '#b67b81', 0.0024);
    trait(s * 0.0055, 0.698, s, 0.2, 0.007, 0.002, '#88717c');
  }
  trait(0, 0.694, 0, 1, 0.023, 0.002, '#130d13', 0.002);
  // Sillon médian, interrompu aux lèvres pour garder le sourire mobile.
  for (let j = 0; j <= 60; j++) {
    const y = 0.631 + j * 0.0033;
    if (Math.abs(y - 0.661) < 0.008) continue;
    const w = 0.0026 + 0.0029 * cloche((y - 0.797) / 0.012, 0);
    trait(0, y, 0, 1, 0.012, w, '#421d2b', y > 0.742 ? 0.0058 : 0.0027);
  }
  // Souligner le sternum et les deux clavicules sur le torse étroit.
  const ombre = (x, y, dx, dy) => {
    const q = S.viser(S.zones.torse, x, y);
    if (q) nappe.coup(q, [dx, dy, 0], { longueur: 0.019, largeur: 0.0045, leve: 0.0038, virage: 0.04, poils: 3, role: '#b36a72' });
  };
  for (let i = 0; i < 17; i++) ombre(0, 0.395 + i * 0.008, 0, 1);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const x = 0.01 + i * 0.007;
      ombre(s * x, 0.509 + 0.245 * x, s, 0.245);
    }
  }
  // Les marques carmin sont peintes par petites touches sur le thorax.
  // La silhouette de chaque ovale épouse les côtes même quand le buste se plie.
  for (const s of [-1, 1]) {
    for (let i = -12; i <= 12; i++) {
      const v = i / 12.5;
      for (let j = -10; j <= 10; j++) {
        const u = j / 10.5;
        if (u * u + v * v > 1) continue;
        const x = 0.078 + 0.043 * u + 0.006 * v;
        const q = S.viser(S.zones.torse, s * x, 0.427 + 0.054 * v);
        if (q)
          nappe.coup(q, [s * 0.11, 1, 0], { longueur: 0.012, largeur: 0.007, leve: 0.0045, franc: 0.9, virage: 0, poils: 3, role: A.choix(['#720c12', '#791218', '#86151a']) });
      }
    }
  }
}

// Les yeux suivent les deux os de visée ordinaires. La couleur est posée
// directement sur la sphère, sans disque plat qui se détache de profil.
export function yeuxMonat(perso, matiere) {
  const ambre = new THREE.Color(perso.adn.yeux).multiplyScalar(3.2);
  const miel = new THREE.Color('#ffda78');
  const nuit = new THREE.Color('#100c1e');
  const bord = new THREE.Color('#482535');
  const eclat = new THREE.Color('#fff7e2').multiplyScalar(1.7);
  for (const cote of ['eye_l', 'eye_r']) {
    const centre = perso.sq.joints[cote];
    const os = perso.sq.squelette.bones.indexOf(perso.os.get(cote));
    const g = new THREE.SphereGeometry(rayonOeil, 96, 72);
    const n = g.attributes.normal;
    const couleur = new Float32Array(n.count * 3);
    const indices = new Uint16Array(n.count * 4);
    const poids = new Float32Array(n.count * 4);
    for (let i = 0; i < n.count; i++) {
      const x = n.getX(i),
        y = n.getY(i),
        z = n.getZ(i);
      const d = Math.hypot(x, y);
      const c = nuit.clone().lerp(bord, lisse(0.46, 0.96, d) * 0.63);
      if (z > 0) {
        const angle = Math.atan2(y, x);
        const rayon = 0.434 + 0.013 * Math.sin(23 * angle);
        const iris = ambre.clone().lerp(miel, lisse(0.35, 0.45, d));
        iris.multiplyScalar(Math.max(0.1, 0.52 - 0.74 * y + 0.19 * Math.sin(40 * angle)));
        c.lerp(iris, lisse(rayon + 0.035, rayon, d) * lisse(0.96, 1.14, Math.hypot(x / 0.125, y / 0.38)));
        c.lerp(eclat, lisse(0.12, 0.05, Math.hypot(x - 0.23, y - 0.11)));
      }
      c.toArray(couleur, 3 * i);
      indices[i * 4] = os;
      poids[i * 4] = 1;
    }
    g.translate(centre.x, centre.y, centre.z);
    g.setAttribute('color', new THREE.BufferAttribute(couleur, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(indices, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(poids, 4));
    perso.ajouter('yeux', g, matiere, { ombre: false, recoit: false, partage: true });
  }
}

// Repère au milieu des yeux, en mètres. Les deux arcs sont libres au-delà du front.
// Le pavillon est une conque oblique sans lobe, garnie de deux plis intérieurs.
export function ornementsMonat(k) {
  const A = k.alea;
  for (const s of [-1, 1]) {
    const ligne = (points) => points.map(([x, y, z]) => [s * x, y, z]);
    const arc = ligne([
      [0.022, 0.019, -0.009],
      [0.038, 0.038, 0.018],
      [0.081, 0.064, 0.037],
      [0.132, 0.071, 0.032],
      [0.185, 0.053, 0.024],
      [0.22, 0.016, 0.011],
      [0.233, -0.034, -0.008],
      [0.225, -0.08, -0.021],
      [0.204, -0.113, -0.027],
      [0.175, -0.129, -0.029],
    ]);
    k.tige(arc, (t) => 0.00035 + (0.006 + 0.0035 * lisse(0, 0.12, t)) * (1 - t ** 1.8), '#120f18', {
      seg: 64,
      largeur: 0.0036,
      longueur: 0.023,
      varie: 0.09,
      poils: 3,
      charge: 0.06,
      deborde: 0.0002,
      u1: 0.99,
    });
    k.en([s * 0.123, -0.013, -0.081], [0, s * 0.37, s * 0.4], () => {
      k.rond(0.061, 0.032, 0.015, [0, 0, 0], '#b7646e', { largeur: 0.005, longueur: 0.021 });
      k.rond(0.049, 0.022, 0.007, [0, 0, 0.012], '#743540', { largeur: 0.004, longueur: 0.018 });
      const bord = Array.from({ length: 27 }, (_, j) => {
        const a = (j * Math.PI) / 13;
        return [s * 0.055 * Math.cos(a), 0.029 * Math.sin(a) * (1 + 0.2 * Math.cos(a)), 0.01];
      });
      k.tige(bord, 0.005, '#db868b', { seg: 52, longueur: 0.019, largeur: 0.004 });
      for (const pts of [
        [
          [-0.05, -0.006, 0.013],
          [-0.012, -0.012, 0.021],
          [0.021, 0.001, 0.02],
          [0.028, 0.014, 0.016],
          [0.01, 0.016, 0.017],
          [0.004, 0.009, 0.02],
        ],
        [
          [-0.031, -0.01, 0.014],
          [-0.018, 0, 0.021],
          [-0.021, 0.015, 0.018],
        ],
      ])
        k.tige(ligne(pts), (t) => 0.005 - 0.003 * t, '#ce7883', { longueur: 0.012, largeur: 0.003 });
    });
    // Les mèches recouvrent le duvet peint et dépassent le bord de la joue.
    k.rond(0.03, 0.036, 0.024, [s * 0.075, -0.062, -0.006], '#623e2e', { rot: [0, 0, s * 0.38], largeur: 0.004, longueur: 0.02 });
    for (let i = 0; i < 270; i++) {
      const a = A() * Math.PI * 2,
        u = Math.cos(a),
        v = Math.sin(a);
      const x = 0.061 + 0.023 * u,
        z = -0.004 + 0.024 * v,
        y = A.entre(-0.054, -0.029);
      const l = A.entre(0.033, 0.069) * (1 - 0.23 * u * u);
      const dx = 0.016 + u * 0.006 + A.entre(-0.009, 0.009);
      k.coup(
        ligne([
          [x, y, z],
          [x + dx * 0.7, y - l * 0.46, z + v * 0.013],
          [x + dx, y - l, z + v * 0.01],
        ]),
        [s * u, 0.22, v],
        A.entre(0.0014, 0.0035),
        A.choix(['#583321', '#452719', '#744e30', '#936442', '#a47a54']),
        { poils: 3, varie: 0.38 },
      );
    }
  }
}
