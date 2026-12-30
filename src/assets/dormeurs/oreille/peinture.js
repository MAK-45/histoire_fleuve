import { ton } from '../../../moteur/couleurs.js';
import { mix } from '../../../moteur/geo.js';

/** Oreille peinte : un fond sombre, puis deux bourrelets de chair enroulés en sens contraires, chacun avec sa lumière. */
export default function oreillePeinture(k, { chair, cote, sansLobe = false }) {
  const s = cote === 'droite' ? -1 : 1;
  const sombre = ton(chair, -0.3, 0.06, -0.01);
  k.rond(0.0195, 0.033, 0.006, [0, 0.004, 0], sombre, { largeur: 0.005, longueur: 0.016 });
  /** Spirale aplatie : centre, rayons, angle de départ, nombre de tours et sens. */
  const spirale = ({ x, y, r, a, tours, sens, z }) =>
    Array.from({ length: 34 }, (_, i) => {
      const t = i / 33;
      const o = a + sens * tours * Math.PI * 2 * t;
      const e = mix(r[0], r[1], t ** 0.9);
      return [s * (x + e * 0.62 * Math.cos(o)), y + e * Math.sin(o), mix(z[0], z[1], t)];
    });
  for (const [forme, epais] of [
    [{ x: 0, y: 0.009, r: [0.034, 0.005], a: -1.9, tours: 2.35, sens: 1, z: [0.004, 0.009] }, [0.0048, 0.0031]],
    [{ x: -0.002, y: -0.0265, r: [0.0135, 0.003], a: 1.2, tours: 1.6, sens: -1, z: [0.007, 0.01] }, [0.0036, 0.0024]],
  ]) {
    if (sansLobe && forme.y < 0) forme.y = -0.012;
    const pts = spirale(forme);
    const rayon = (t) => mix(epais[0], epais[1], t);
    k.tige(pts, rayon, chair, {
      tours: 6,
      largeur: 0.0034,
      longueur: 0.013,
      seg: 70,
      varie: 0.5,
      couleurPar: (u, v) => ton(chair, 0.05 * Math.cos((v - 0.2) * Math.PI * 2) + k.alea.entre(-0.03, 0.03), 0.02),
    });
    // Le jour accroche le dos du bourrelet.
    for (let i = 2; i < 30; i += 4)
      k.coup(
        [0, 1, 2, 3].map((j) => [pts[i + j][0], pts[i + j][1] + 0.0004, pts[i + j][2] + rayon((i + j) / 33)]),
        [0, 0.2, 1],
        0.0021,
        ton(chair, 0.13, -0.02),
        { poils: 2, leve: 0.0005, varie: 0.4 },
      );
  }
}
