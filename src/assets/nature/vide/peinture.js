import * as THREE from 'three';
import { etager } from '../../../moteur/alea.js';
import { bruit } from '../../../moteur/bruit.js';
import { borne, lisse } from '../../../moteur/geo.js';
import { CIEL, materiaux } from '../../../styles/peinture/kit.js';

/** Voûte peinte : une couche très large, puis des touches fines qui suivent un même courant, dans des tons à peine différents. */
export default function videPeinture(k, { couleurs, centre, rayon: R }) {
  const voute = k.groupe(
    'voute',
    (g) => {
      const A = g.alea;
      const clair = centre && { d: new THREE.Vector3(...centre.vers).normalize(), c: new THREE.Color(centre.couleur), a: centre.angle ?? 0.9 };
      const [d, e, f] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      const tons = couleurs.map((x) => new THREE.Color(x)).sort((x, y) => x.r + x.g + x.b - y.r - y.g - y.b);
      /** Le ton varie lentement d'une région à l'autre ; chaque touche s'en écarte à peine. */
      const teinte = (ecart) => {
        const x = borne(0.5 + 0.75 * bruit(d.x * 1.2 + 5, d.y * 1.5, d.z * 1.2) + A.entre(-ecart, ecart)) * (tons.length - 1);
        const i = Math.min(tons.length - 2, Math.floor(x));
        const c = tons[i].clone().lerp(tons[i + 1], x - i);
        return clair ? c.lerp(clair.c, lisse(Math.cos(clair.a), 1, d.dot(clair.d))) : c;
      };
      /** Touche couchée sur la voûte autour de d, dans le sens d'un courant qui tourne lentement. */
      const touche = (r, l, large, ecart, o) => {
        const sens = bruit(d.x * 0.9, d.y * 0.9, d.z * 0.9) * 2.4 + 0.25;
        e.set(-d.z, 0, d.x);
        if (e.lengthSq() < 1e-4) e.set(1, 0, 0);
        e.normalize();
        f.crossVectors(d, e);
        const courbe = A.entre(-0.22, 0.22);
        const pts = [-0.5, -0.25, 0, 0.25, 0.5].map((u) =>
          d
            .clone()
            .multiplyScalar(R)
            .addScaledVector(e, u * l * Math.cos(sens + courbe * u))
            .addScaledVector(f, u * l * Math.sin(sens + courbe * u) + courbe * l * u * u)
            .setLength(r),
        );
        g.coup(pts, d.clone().negate(), large, teinte(ecart), { leve: 0, valeur: CIEL, ...o });
      };
      // Points répartis également sur la sphère : d'abord une couche très large qui ne laisse aucun vide, puis la brosse.
      const semer = (n, fn) => {
        for (let i = 0; i < n; i++) {
          const y = 1 - (2 * (i + 0.5)) / n;
          const h = Math.sqrt(1 - y * y);
          d.set(Math.cos(i * 2.39996323) * h, y, Math.sin(i * 2.39996323) * h);
          fn(i);
        }
      };
      semer(190, (i) => touche(R * (1 - 0.01 * etager(i)), R * 0.62, R * 0.36, 0.05, { poils: 3, varie: 0.05, franc: 1 }));
      semer(1500, (i) => touche(R * (0.985 - 0.03 * etager(i)), R * A.entre(0.16, 0.42), R * A.entre(0.018, 0.05), 0.2, { poils: 4, varie: 0.12 }));
    },
    { ombre: false },
  );
  voute.traverse((o) => {
    if (!o.isMesh) return;
    o.material = materiaux().voute;
    o.renderOrder = -10;
    o.frustumCulled = false;
    o.receiveShadow = false;
  });
}
