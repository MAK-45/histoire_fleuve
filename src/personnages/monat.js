/** Monat, p. 15. Repères du patron humain en mètres, avant la pose et les expressions. */
import * as THREE from 'three';
import { lisse } from '../moteur/geo.js';
import { bruit } from '../moteur/bruit.js';

const rayonOeil = 0.023;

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
      p[i + 1] += (p[i + 1] - neutre[i + 1]) * w;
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
  const voute = lisse(0.696, 0.788, y);
  const arriere = lisse(0.15, 0.0, z);
  const sommet = lisse(0.737, 0.847, y);
  const face = lisse(0.052, 0.127, z);
  const machoire = lisse(0.71, 0.638, y);
  // Voûte bilobée, étirée vers l'arrière ; les deux reliefs se rejoignent à la nuque.
  const crete = cloche((x - 0.036) / 0.018, (y - 0.803) / 0.086);
  p[i] *= 1 + 0.38 * lisse(0.64, 0.72, y) + 0.29 * voute - 0.33 * machoire;
  p[i + 1] += 0.079 * sommet - 0.022 * arriere * voute + (0.012 * crete - 0.005 * cloche(x / 0.019, 0)) * voute;
  p[i + 2] += -0.111 * voute * arriere - 0.036 * sommet + 0.014 * crete * face * voute;
  // Rapprocher le pavillon de la tempe et l'incliner vers l'arrière.
  const pavillon = lisse(0.058, 0.078, x) * lisse(0.09, 0.05, z);
  p[i + 2] -= 0.028 * pavillon;
  p[i + 1] += 0.013 * pavillon;
  if (!face) return;
  const joue = cloche((x - 0.055) / 0.022, (y - 0.7) / 0.016) * face;
  const orb = orbite(x, y, z);
  const arc = cloche((x - 0.035) / 0.034, (y - 0.75) / 0.012) * face;
  const nez = cloche(x / 0.022, (y - 0.693) / 0.013) * lisse(0.135, 0.153, z);
  const sillon = cloche(x / 0.003, (y - 0.695) / 0.013) * lisse(0.15, 0.163, z);
  const coin = cloche((x - 0.024) / 0.012, (y - 0.661) / 0.012) * lisse(0.122, 0.145, z);
  const museau = lisse(0.105, 0.15, z) * cloche(x / 0.042, (y - 0.663) / 0.038);
  p[i] += s * (0.016 * joue + 0.58 * x * nez + 0.008 * coin + 0.009 * orb);
  p[i + 1] += orb * ((y - 0.728) * 1.12 + (x - 0.031) * 0.26) - 0.004 * coin - 0.004 * nez;
  p[i + 2] += 0.015 * joue + 0.011 * arc + 0.015 * museau - 0.012 * sillon;
  p[i + 2] -= 0.021 * cloche(x / 0.019, (y - 0.71) / 0.019) * face + 0.022 * machoire * face;
  // Dégager l'arête pour que le nez fendu avance en deux coussinets.
  p[i + 2] += 0.012 * nez + 0.015 * orb;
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
      sommet.lerp(projection, 0.28 * w).toArray(p, i * 3);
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
    // Le cou est long et grêle. Le bassin et la taille tiennent dans la largeur du crâne.
    const cou = lisse(0.497, 0.59, y) * lisse(0.68, 0.605, y);
    const buste = lisse(-0.74, 0.12, y) * lisse(0.61, 0.48, y);
    const taille = cloche((y - 0.207) / 0.16, 0);
    const corpsFin = 0.77 - 0.12 * buste - 0.13 * taille - 0.19 * cou;
    const bras = lisse(0.147, 0.243, x) * lisse(0.025, 0.14, y);
    const main = lisse(0.12, 0.29, z) * bras;
    const teteSeule = lisse(0.575, 0.631, y);
    const mince = corpsFin + (1 - corpsFin) * teteSeule;
    // Déployer le bras en diagonale dans la pose d'atelier. Le recalage
    // du squelette mesure les nouveaux segments avant de jouer les gestes.
    p[i] = p[i] * mince + s * bras * (x - 0.158) * 0.48;
    p[i + 1] += 0.075 * lisse(0.515, 0.637, y) - bras * (0.53 - y) * 0.13 - 0.034 * main;
    p[i + 2] *= mince;
    p[i + 2] += bras * (z - 0.015) * 0.55 + main * 0.036;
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
        p[i + 2] += (axe > 0.239 ? 0.04 : 0.034) * t;
        p[i + 1] -= 0.005 * t * lisse(-0.813, -0.79, y);
      }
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
const carmin = new THREE.Color('#a42d4a');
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
  if (z > 0.065 && y > 0.37 && y < 0.52) {
    const t = Math.hypot((u - 0.086) / 0.021, (y - 0.435 + 0.18 * (u - 0.086)) / 0.014);
    c.lerp(carmin, lisse(1.13, 0.69, t + 0.13 * bruit(88 * x, 98 * y, 1)));
  }
  if (u > 0.066 && z < 0.074 && y > 0.66 && y < 0.752) c.lerp(rose, 0.7);
  if (z < 0.105 || y < 0.635 || y > 0.77) return;
  c.lerp(encre, 0.76 * lisse(1.34, 0.72, Math.hypot((u - 0.032) / 0.023, (y - 0.729) / 0.013)));
  const arche = Math.hypot((u - 0.033) / 0.024, (y - 0.729) / 0.022);
  const relief = lisse(0.39, 0.075, Math.abs(arche - 1)) * lisse(0.709, 0.738, y);
  c.lerp(encre, 0.71 * relief);
  const duvet = Math.hypot((u - 0.048) / 0.017, (y - 0.7) / 0.016);
  c.lerp(brun, 0.88 * lisse(1.2, 0.65, duvet));
  const levre = Math.hypot(u / 0.029, (y - 0.661) / 0.0035);
  const bout = Math.hypot(u / 0.017, (y - 0.693) / 0.011);
  c.lerp(encre, Math.max(lisse(1.14, 0.87, levre), 0.84 * lisse(1.1, 0.82, bout)));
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
    // Demi-cercle qui se prolonge sur le duvet.
    for (let i = 0; i <= 36; i++) {
      const a = 2.47 - (3.35 * i) / 36;
      const x = 0.033 + 0.024 * Math.cos(a),
        y = 0.729 + 0.022 * Math.sin(a);
      trait(s * x, y, s * Math.sin(a), -Math.cos(a), 0.011, 0.003 + 0.006 * Math.sin((Math.PI * i) / 36), '#201921');
    }
    // Rebord fin de la narine, avec le jour sur le bord externe.
    trait(s * 0.012, 0.687, s * 0.86, 0.5, 0.012, 0.004, '#160e16', 0.002);
    trait(s * 0.014, 0.689, s * 0.8, 0.65, 0.012, 0.002, '#b67b81', 0.0024);
    trait(s * 0.0055, 0.698, s, 0.2, 0.007, 0.002, '#88717c');
  }
  trait(0, 0.694, 0, 1, 0.023, 0.002, '#130d13', 0.002);
  // Les grands coups du torse peuvent recouvrir une tache étroite. En reprendre le cœur au pinceau fin.
  for (const s of [-1, 1]) {
    for (let i = -7; i <= 7; i++) {
      const x = 0.086 + i * 0.0025;
      const q = S.viser(S.zones.torse, s * x, 0.435 - 0.18 * (x - 0.086));
      if (q)
        nappe.coup(q, [s * 0.18, 1, 0], {
          longueur: 0.027 * Math.sqrt(1 - (i / 7.5) ** 2),
          largeur: 0.005,
          leve: 0.0038,
          poils: 4,
          role: A.choix(['#a7364b', '#b13e4e', '#c24a52']),
        });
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
