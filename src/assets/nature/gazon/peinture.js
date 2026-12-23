import * as THREE from 'three';
import { bruit } from '../../../moteur/bruit.js';
import { borne } from '../../../moteur/geo.js';

const VERTS = ['#5fa03a', '#6bae41', '#559435', '#78ba4a', '#4c8a33'];

/** Gazon peint : des touches couchées dont la taille suit la distance au centre, puis des brins courts là où l'on regarde de près. */
export default function gazonPeinture(k, { rayon: R, brins, centre: [cx, cz], berge }) {
  const A = k.alea;
  const zMin = berge ? -berge : -R;
  // Le sol : des mailles serrées là où l'on regarde, larges au loin ; aucune n'est géante sous la caméra.
  const mailles = 64;
  const sol = new THREE.PlaneGeometry(2, 2, mailles, mailles).rotateX(-Math.PI / 2);
  const ecarter = (u, c, min, max) => c + u * Math.abs(u) * (u > 0 ? max - c : c - min);
  const places = sol.attributes.position;
  for (let i = 0; i < places.count; i++) places.setXYZ(i, ecarter(places.getX(i), cx, -R, R), -0.03, ecarter(places.getZ(i), cz, zMin, R));
  k.fond(sol, VERTS[2], { force: 0.92, voile: 0.05 });
  let d = 0.12;
  while (d < R * 1.35) {
    const w = borne(0.035 + 0.052 * d, 0.035, 1.5);
    const l = w * 3.4;
    const n = Math.ceil((Math.PI * 2 * d) / (l * 0.62));
    for (let i = 0; i < n; i++) {
      const a = ((i + A.entre(-0.4, 0.4)) / n) * Math.PI * 2;
      const r = d + A.entre(-0.4, 0.4) * w;
      const [x, z] = [cx + Math.sin(a) * r, cz + Math.cos(a) * r];
      if (Math.hypot(x, z) > R - l / 2 || z < zMin + 0.1) continue;
      const t = a + Math.PI / 2 + A.entre(-0.35, 0.35);
      const [dx, dz] = [Math.sin(t), Math.cos(t)];
      const clair = 0.05 * bruit(x * 0.12, z * 0.12);
      k.coup(
        [-0.5, 0, 0.5].map((s) => [x + dx * s * l, 0, z + dz * s * l]),
        [0, 1, 0],
        w * A.entre(0.85, 1.3),
        new THREE.Color(A.choix(VERTS)).offsetHSL(clair * 0.3, 0, clair),
        { poils: d < 5 ? 4 : 3, leve: 0.004 + 0.018 * A(), varie: 0.6 },
      );
    }
    d += w * 0.72;
  }
  const n = Math.round(brins * brins * Math.PI * 2400);
  for (let i = 0; i < n; i++) {
    const [r, a] = [brins * Math.sqrt(A()), A.entre(0, Math.PI * 2)];
    const [x, z] = [cx + Math.sin(a) * r, cz + Math.cos(a) * r];
    if (z < zMin) continue;
    const h = A.entre(0.022, 0.055);
    const [px, pz] = [A.entre(-0.016, 0.016), A.entre(-0.016, 0.016)];
    const face = A.entre(0, Math.PI);
    k.coup(
      [
        [x, 0.008, z],
        [x + px, 0.008 + h, z + pz],
      ],
      [Math.sin(face), 0.6, Math.cos(face)],
      A.entre(0.003, 0.0062),
      new THREE.Color(A.choix(VERTS)).offsetHSL(0.01, 0.03, A.entre(-0.04, 0.12)),
      { poils: 1, leve: 0, varie: 0.5 },
    );
  }
}
