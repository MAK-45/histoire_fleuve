import * as THREE from 'three';
import { etager } from '../../../moteur/alea.js';
import { bruit } from '../../../moteur/bruit.js';
import { borne, lisse, mix } from '../../../moteur/geo.js';
import { CIEL } from '../../../styles/peinture/kit.js';

const R = 60;
const CIELS = ['#8fc4de', '#a3d0e2', '#80b9d8', '#b9dbe2'];
const AUBE = ['#f8e6bd', '#f6d9a6', '#fdf2d4'];
const ROCHE = ['#3fa5a4', '#2f8f93', '#55b7b1', '#267c84', '#3b9a9d'];
const NOIR = ['#1d3038', '#253d45', '#17262e'];
const LICHEN = ['#a9b98a', '#93a97c', '#c0c79b'];
const HERBE = ['#6fae45', '#7dba4c', '#62a03f', '#8bc457'];
const COLLINE = ['#5d9146', '#6b9f4d', '#4f8240'];
const FLEURS = ['#ee8fae', '#f3a9c0', '#a93a63', '#c04a6e', '#f7d43c', '#ffe25e', '#6c4186', '#56356f', '#e2779c', '#8a4f9e'];
const EAU = ['#4fa58c', '#69b79c', '#3d9280', '#8accb0', '#2f8074'];
/** Là où le soleil se lève : un peu à gauche du milieu du fleuve. */
export const AZIMUT = -0.42;

/** Vallée peinte : tout se règle sur l'angle a, compté depuis le fleuve ; les deux moitiés se raccordent donc toujours. */
export default function valleePeinture(k, { vers, arc, soleil, dore, zenith }) {
  const A = k.alea;
  const rive = (a) => Math.cos(a); // 1 : face au fleuve ; -1 : face aux collines
  const eau = (a) => 2.1 * Math.sqrt(borne(rive(a) + 0.12));
  const plaine = (a) => eau(a) + mix(2.4, 1, lisse(-0.3, 0.3, rive(a)));
  const boucle = (a, f, g) => bruit(Math.cos(a) * f + g, Math.sin(a) * f - g);
  const colline = (a, rang = 1) => plaine(a) + (3 + 2 * boucle(a, 5, 3 + rang * 9)) * rang * mix(0.8, 1.15, Math.abs(rive(a)));
  const crete = (a) => mix(14, 25, Math.sqrt(Math.abs(rive(a)))) + 3.4 * boucle(a, 3.4, 7) + 1.6 * boucle(a, 14, 2);
  let nb = 0;
  /** Une touche : a, y son milieu ; l sa longueur en mètres ; pente 0 couchée, 1 debout. */
  const trait = (a, y, l, debout, large, couleur, plan, o = {}) => {
    const r = R - plan * 0.16 - 0.14 * etager(nb++);
    const n = debout ? 2 : Math.max(2, Math.ceil(l / 2.5));
    const pts = [];
    const nor = [];
    for (let i = 0; i <= n; i++) {
      const s = (i / n - 0.5) * l;
      const b = a + (debout ? (s * (o.fil ?? 0)) / R : s / R);
      pts.push([Math.sin(b) * r, y + (debout ? s : s * (o.pente ?? 0)), -Math.cos(b) * r]);
      nor.push([-Math.sin(b), 0, Math.cos(b)]);
    }
    // Dans une vision, l'or gagne d'abord le ciel et les montagnes.
    const c = dore ? new THREE.Color(couleur).lerp(new THREE.Color(plan < 1 ? '#fbe6ac' : '#e9b765'), dore * (plan < 1 ? 0.9 : plan < 5 ? 0.62 : 0.42)) : couleur;
    k.coup(pts, nor, large, c, { poils: 3, leve: 0, valeur: CIEL, varie: 0.5, ...o });
  };
  const [a0, a1] = [vers - arc / 2, vers + arc / 2];
  const balayer = (pas, f) => {
    for (let a = a0; a < a1; a += pas / R) f(a + (A.entre(-0.4, 0.4) * pas) / R);
  };
  const distanceSoleil = (a, y) => Math.hypot(Math.atan2(Math.sin(a - AZIMUT), Math.cos(a - AZIMUT)) * R, (y - crete(AZIMUT)) * 1.3);

  // Ciel, plus clair vers l'horizon, doré autour du soleil.
  for (let y = 11; y < (zenith ? 230 : 82); y += y < 45 ? 1.7 : y < 82 ? 2.6 : 4)
    balayer(4.6, (a) => {
      const pres = soleil ? lisse(26, 4, distanceSoleil(a, y)) : 0;
      const c = new THREE.Color(A.choix(CIELS)).lerp(new THREE.Color('#dfeae0'), 0.5 * lisse(34, 14, y));
      const nuage = boucle(a, 5, y * 0.09) > 0.22 && A.chance(0.6);
      if (nuage) c.set(A.choix(['#f4efe4', '#ffffff', '#dde6ea']));
      trait(a, y + A.entre(-0.4, 0.4), A.entre(6, 9), false, A.entre(2.2, 3) * (y < 45 ? 1 : y < 82 ? 1.5 : 2.4), c.lerp(new THREE.Color(A.choix(AUBE)), pres * 0.85), 0, {
        poils: 4,
        pente: A.entre(-0.08, 0.08),
        franc: 0.5,
      });
    });
  if (soleil && Math.abs(Math.atan2(Math.sin(AZIMUT - vers), Math.cos(AZIMUT - vers))) < arc / 2)
    for (const [r, tons] of [
      [2.7, ['#fff0bd', '#ffe9a6']],
      [1.7, ['#fffdf0']],
    ])
      for (let y = -r; y <= r; y += 0.42)
        trait(AZIMUT, crete(AZIMUT) + 0.9 + y, 2 * Math.sqrt(Math.max(0.1, r * r - y * y)), false, 0.6, A.choix(tons), r > 2 ? 1 : 1.9, { varie: 0.1 });
  // Montagnes : de longues veines debout, comme un bois poli ; le noir y descend en coulées, le lichen s'y étale en plaques.
  for (const [y0, haut] of [
    [3, 8],
    [8, 8],
    [13, 8],
    [18, 8],
    [23, 7],
  ])
    balayer(0.62, (a) => {
      const h = crete(a);
      if (y0 > h) return;
      const y1 = Math.min(h, y0 + haut * A.entre(0.8, 1.1));
      const y = (y0 + y1) / 2;
      const noir = boucle(a, 26, 5) + 0.35 * boucle(a, 9, y * 0.12) > 0.2;
      const c = new THREE.Color(A.choix(noir ? NOIR : ROCHE)).lerp(new THREE.Color('#a8d3d6'), 0.24 + 0.16 * lisse(12, 3, y));
      trait(a, y, y1 - y0, true, A.entre(0.8, 1.25), c, 3, { fil: A.entre(-0.06, 0.06), franc: 0.3 });
    });
  for (let y = 5; y < 27; y += 0.85)
    balayer(1.25, (a) => {
      if (y > crete(a) - 0.7 || boucle(a, 11, y * 0.16 + 20) < 0.17) return;
      trait(a, y + A.entre(-0.4, 0.4), A.entre(0.9, 1.9), false, A.entre(0.5, 0.85), new THREE.Color(A.choix(LICHEN)).lerp(new THREE.Color('#a8d3d6'), 0.25), 4, {
        pente: A.entre(-0.5, 0.5),
      });
    });
  // Collines : deux rangs, l'herbe d'abord, puis les arbres : une cime sombre, son feuillage, sa lumière.
  for (const rang of [1.75, 1]) {
    const plan = rang > 1 ? 5 : 7;
    const voile = rang > 1 ? 0.26 : 0.04;
    const air = new THREE.Color('#9fc4c4');
    for (let y = 0; y < 11; y += 0.8)
      balayer(1.7, (a) => {
        const [b, h] = [plaine(a), colline(a, rang)];
        if (b - 0.3 + y < h) trait(a, b - 0.3 + y, A.entre(2, 3.4), false, 1.15, new THREE.Color(A.choix(COLLINE)).lerp(air, voile + 0.06), plan, { pente: A.entre(-0.2, 0.2) });
      });
    for (let y = 11; y > 0.1; y -= 0.85)
      balayer(1.15, (a) => {
        const [b, h] = [plaine(a), colline(a, rang)];
        const haut = b + y + A.entre(-0.3, 0.3);
        if (haut > h + 0.2 || haut < b + 0.2 || A.chance(0.12)) return;
        // Les arbres d'une même couleur poussent par bouquets.
        const lot = Math.floor((boucle(a, 24, y * 0.4) * 0.5 + 0.5) * FLEURS.length * 1.6);
        const c = new THREE.Color(A.chance(0.72) ? FLEURS[((lot % FLEURS.length) + FLEURS.length) % FLEURS.length] : A.choix(FLEURS));
        const r = A.entre(0.75, 1.15);
        for (const [dx, dy, l, w, ton] of [
          [0.12, -0.2, 0.85, 0.5, -0.13],
          [-0.12, 0, 0.8, 0.46, -0.02],
          [0.14, 0.16, 0.6, 0.36, 0.03],
          [-0.1, 0.3, 0.42, 0.26, 0.11],
        ])
          trait(a + (dx * r) / R, haut + dy * r, l * r, false, w * r, c.clone().offsetHSL(0, 0, ton).lerp(air, voile), plan + 1, {
            poils: 2,
            pente: A.entre(-0.5, 0.5),
            varie: 0.6,
          });
      });
  }
  // La plaine d'en face, ou celle qui monte vers les collines.
  for (let y = -1.6; y < 3.6; y += 0.8)
    balayer(4, (a) => {
      if (y < plaine(a) && y > eau(a) - 0.6) trait(a, Math.min(y, plaine(a) - 0.4), 5.6, false, 1.3, HERBE[2], 8, { franc: 1, varie: 0.2 });
    });
  for (let y = -1.6; y < 3.6; y += 0.42)
    balayer(2.6, (a) => {
      if (y > plaine(a) + 0.15 || y < eau(a) - 0.4) return;
      trait(a, y, A.entre(2.6, 4.6), false, 0.62, new THREE.Color(A.choix(HERBE)).lerp(new THREE.Color('#a9cf9a'), 0.12), 9, { pente: A.entre(-0.03, 0.03) });
    });
  // Le fleuve, vert et miroitant.
  for (let y = -1.4; y < 2.2; y += 0.25)
    balayer(2.1, (a) => {
      if (rive(a) < -0.1 || y > eau(a)) return;
      const lueur = soleil && A.chance(0.6 * lisse(9, 0, Math.abs(Math.atan2(Math.sin(a - AZIMUT), Math.cos(a - AZIMUT)) * R)));
      trait(a, y, A.entre(1.4, 3.6), false, A.entre(0.22, 0.42), lueur ? A.choix(AUBE) : A.choix(EAU), 10, { poils: 3 });
    });
}
