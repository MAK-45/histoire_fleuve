import * as THREE from 'three';
import { bruit } from '../../../moteur/bruit.js';
import { grille, lisse } from '../../../moteur/geo.js';

/** Dune peinte : touches longues qui épousent la pente, puis des rides fines, une claire et une sombre. */
export default function dunePeinture(k, { largeur: L, profondeur: P, relief, couleurs }) {
  const A = k.alea;
  // Le milieu et le bord avant sont presque plats ; les dunes montent vers le fond et les côtés, avec une crête franche.
  const haut = (x, z) => {
    const loin = lisse(0.18, 1, Math.hypot(x / (L / 2), (z - P * 0.12) / (P / 2))) * lisse(0.5, 0.2, z / P);
    const crete = 1 - Math.abs(bruit(x * 0.22 + 3, z * 0.3 - 5)) * 2.1;
    return relief * loin * (0.32 + 0.68 * crete) + 0.05 * bruit(x * 0.8, z * 0.8, 4) - 0.03;
  };
  const surface = (u, v, p) => {
    const [x, z] = [(u - 0.5) * L, (v - 0.5) * P];
    p.set(x, haut(x, z), z);
  };
  const g = grille(36, 30, (u, v, p) => {
    surface(u, v, p);
    p.y -= 0.02;
  });
  k.fond(g, couleurs[0], { force: 0.72, voile: 0.18 });
  k.couvrir(surface, couleurs[0], {
    largeur: 0.2,
    longueur: 0.95,
    poils: 6,
    penche: 0.8,
    pas: 0.18,
    inverser: true,
    varie: 0.55,
    charge: 1.6,
    couleurPar: () => A.choix(couleurs),
  });
  const n = Math.round(L * P * 1.6);
  for (let i = 0; i < n; i++) {
    const [x, z] = [A.entre(-L / 2 + 0.3, L / 2 - 0.3), A.entre(-P / 2 + 0.2, P / 2 - 0.2)];
    const l = A.entre(0.25, 0.7);
    const clair = i % 2;
    const pts = [-0.5, -0.17, 0.17, 0.5].map((s) => {
      const [a, b] = [x + s * l, z + 0.05 * Math.sin(s * 5 + i) + (clair ? 0 : 0.03)];
      return [a, haut(a, b), b];
    });
    k.coup(pts, [0, 1, 0.2], A.entre(0.012, 0.03), new THREE.Color(A.choix(couleurs)).offsetHSL(clair ? 0.01 : -0.02, 0, clair ? 0.1 : -0.12), {
      poils: 2,
      leve: 0.014 + 0.006 * A(),
      varie: 0.4,
    });
  }
}
