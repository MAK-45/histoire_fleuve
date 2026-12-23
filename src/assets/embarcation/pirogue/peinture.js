import { grille } from '../../../moteur/geo.js';
import { coque, lisseDe } from '../canoe/gabarit.js';

const VERT = ['#2fbf4a', '#28b044', '#3fce58', '#22a03d'];
const DEDANS = ['#1f8a3b', '#197a35', '#279945'];
/** La coque du canoë, un peu plus grande. */
const E = 1.12;

/** Pirogue peinte : la même matière partout, en longues touches lisses ; la spirale des deux côtés de la proue. */
export default function piroguePeinture(k) {
  const A = k.alea;
  k.en([0, 0, 0], [0, 0, 0], E, (k) => {
    for (const cote of [-1, 1]) {
      k.fond(
        grille(56, 14, (u, v, p) => coque((u * 2 - 1) * 0.995, cote * v, 0.006, p), { inverser: cote > 0 }),
        VERT[1],
      );
      k.fond(
        grille(56, 14, (u, v, p) => coque((u * 2 - 1) * 0.985, cote * v, 0.024, p), { inverser: cote < 0 }),
        DEDANS[1],
      );
      k.couvrir((u, v, p) => coque(u * 2 - 1, cote * (0.02 + v * 0.97), 0, p), VERT[0], {
        largeur: 0.075,
        longueur: 0.9,
        deborde: 0.01,
        inverser: cote > 0,
        poils: 7,
        varie: 0.4,
        couleurPar: () => A.choix(VERT),
      });
      k.couvrir((u, v, p) => coque((u * 2 - 1) * 0.975, cote * (0.02 + v * 0.95), 0.03, p), DEDANS[0], {
        largeur: 0.085,
        longueur: 0.8,
        deborde: 0.004,
        inverser: cote < 0,
        poils: 6,
        couleurPar: () => A.choix(DEDANS),
      });
      k.tige(lisseDe(cote, -0.99, 0.99, 30, 0.006), 0.02, '#5fe070', { tours: 5, longueur: 0.7, seg: 60 });
      // La spirale, à plat sur la coque : a, b en mètres autour de son milieu ; vers la droite de qui la regarde.
      const pose = (a, b) => {
        const t = 0.83 - (cote * a) / 2;
        const { s } = [...Array(25)].reduce(
          (m, _, i) => {
            const s = i / 24;
            const d = Math.abs(coque(t, s).y - 0.335 - b);
            return d < m.d ? { d, s } : m;
          },
          { d: 9, s: 0 },
        );
        const q = coque(t, cote * s);
        q.y = 0.335 + b;
        return q;
      };
      const n = [cote, -0.12, 0.28];
      const tour = Array.from({ length: 40 }, (_, i) => {
        const [w, r] = [(i / 39) * Math.PI * 4.5, 0.008 + 0.062 * (i / 39)];
        return pose(Math.cos(w) * r - 0.02, Math.sin(w) * r);
      });
      for (let i = 0; i + 4 < 40; i += 3) k.coup(tour.slice(i, i + 5), n, 0.0135, '#ffffff', { poils: 2, leve: 0.012, valeur: 0.3, varie: 0.1 });
      for (let i = -3; i <= 3; i++) {
        const w = i * 0.3;
        const [r0, r1] = [0.074, i % 2 ? 0.112 : 0.14];
        k.coup(
          [
            pose(Math.cos(w) * r0 - 0.02, Math.sin(w) * r0),
            pose((Math.cos(w) * (r0 + r1)) / 2 - 0.02, (Math.sin(w) * (r0 + r1)) / 2),
            pose(Math.cos(w) * r1 - 0.02, Math.sin(w) * r1),
          ],
          n,
          0.012,
          '#ffffff',
          {
            poils: 2,
            leve: 0.012,
            valeur: 0.3,
            varie: 0.1,
          },
        );
      }
    }
    for (const bout of [-1, 1])
      k.tige(
        Array.from({ length: 10 }, (_, i) => coque(bout, 0.05 + (i / 9) * 0.95, -0.004)),
        0.02,
        VERT[2],
        { tours: 5, longueur: 0.3, seg: 20 },
      );
  });
}
