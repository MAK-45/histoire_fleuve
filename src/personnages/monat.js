/** Monat, p. 15. Repères du patron humain en mètres, avant la pose et les expressions. */
import * as THREE from 'three';
import { lisse } from '../moteur/geo.js';
import { bruit } from '../moteur/bruit.js';

const cloche = (x, y) => Math.exp(-x * x - y * y);

export function modelerMonat(corps, p) {
  const r = corps.sommets;
  for (let i = 0; i < p.length; i += 3) {
    const x = Math.abs(r[i]),
      y = r[i + 1],
      z = r[i + 2];
    // Affiner le tronc et les membres sans rétrécir le visage.
    const mince = 1 - 0.12 * lisse(0.625, 0.5, y);
    p[i] *= mince;
    p[i + 2] *= mince;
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
      const s = Math.sign(r[i]);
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
    if (y < 0.61 || y > 0.765 || z < 0.095) continue;
    const signe = Math.sign(r[i]);
    const joue = cloche((x - 0.049) / 0.019, (y - 0.701) / 0.017) * lisse(0.1, 0.132, z);
    const nez = cloche(x / 0.021, (y - 0.693) / 0.014) * lisse(0.135, 0.153, z);
    const sillon = cloche(x / 0.0025, (y - 0.695) / 0.015) * lisse(0.15, 0.163, z);
    const coin = cloche((x - 0.024) / 0.012, (y - 0.661) / 0.012) * lisse(0.122, 0.145, z);
    p[i] += signe * (0.005 * joue + 0.42 * x * nez + 0.002 * coin);
    p[i + 1] -= 0.003 * coin;
    p[i + 2] += 0.008 * joue + 0.012 * nez - 0.005 * sillon + 0.002 * coin;
  }
  // Ramener le maillage complet à deux mètres avant le recalage du squelette et du linge.
  let sol = Infinity;
  for (const i of corps.faces) sol = Math.min(sol, p[3 * i + 1]);
  const k = 2 / (p[3 * corps.joints.sommet[0] + 1] - sol);
  for (let i = 0; i < p.length; i++) p[i] *= k;
  return p;
}

const rose = new THREE.Color('#cf8d88');
const carmin = new THREE.Color('#a42d4a');
const brun = new THREE.Color('#67402f');
const encre = new THREE.Color('#211924');

export function peauMonat([x, y, z], c) {
  c.r *= 1.02;
  c.g *= 0.8;
  c.b *= 1.18;
  const u = Math.abs(x);
  if (z > 0.065 && y > 0.37 && y < 0.52) {
    const t = Math.hypot((u - 0.086) / 0.021, (y - 0.435 + 0.18 * (u - 0.086)) / 0.014);
    c.lerp(carmin, lisse(1.13, 0.69, t + 0.13 * bruit(88 * x, 98 * y, 1)));
  }
  if (u > 0.066 && z < 0.074 && y > 0.66 && y < 0.752) c.lerp(rose, 0.7);
  if (z < 0.105 || y < 0.635 || y > 0.77) return;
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
    for (let i = 0; i < 260; i++) {
      const a = A() * 2 * Math.PI,
        r = Math.sqrt(A());
      const x = 0.048 + 0.015 * r * Math.cos(a),
        y = 0.7 + 0.014 * r * Math.sin(a);
      trait(s * x, y, s * (0.2 + A() * 0.55), -1, A.entre(0.002, 0.0055), 0.0012, A.choix(['#68432e', '#89553a', '#59352a', '#a4724f']), 0.001);
    }
    // Demi-cercle qui se prolonge sur le duvet.
    for (let i = 0; i <= 36; i++) {
      const a = 2.65 - (3.49 * i) / 36;
      const x = 0.033 + 0.024 * Math.cos(a),
        y = 0.727 + 0.023 * Math.sin(a);
      trait(s * x, y, s * Math.sin(a), -Math.cos(a), 0.011, 0.0028 + 0.005 * Math.sin((Math.PI * i) / 36), '#201921');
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
