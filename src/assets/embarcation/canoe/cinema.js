import { grille, mix, placer, tube, V } from '../../../moteur/geo.js';
import { M } from '../../../styles/cinema/kit.js';
import { coque, largeurA, lisseDe, membrure, section } from './gabarit.js';
import pagaie from '../pagaie/cinema.js';

/** Canoë entoilé : coque laquée brillante, vaigrage de cèdre à clins, membrures ployées, assises cannées, visserie de laiton. */
export default function canoeCinema(k, { pagaie: avecPagaie }) {
  const laque = M.laque('#8f1f16', { rugosite: 0.3, vernis: 1 });
  const filet = M.laque('#e8dcc0', { rugosite: 0.35 });
  const cedre = M.bois('#a8693c', { vernis: 0.6 });
  const frene = M.bois('#c39a66', { vernis: 0.7 });
  const cannage = M.tissu('#c8a062', { fil: 0.007, relief: 5 });
  const NT = 96;
  for (const cote of [-1, 1]) {
    k.poser(
      grille(NT, 20, (u, v, p) => coque(u * 2 - 1, cote * v, 0, p), { inverser: cote > 0 }),
      laque,
    );
    // Filet peint en légère surépaisseur.
    k.poser(
      grille(NT, 2, (u, v, p) => coque((u * 2 - 1) * 0.985, cote * mix(0.735, 0.785, v), -0.0012, p), { inverser: cote > 0 }),
      filet,
      { ombre: false },
    );
    // Vaigrage : sept lattes à joints creux.
    for (let i = 0; i < 7; i++) {
      const s0 = i / 7 + 0.004;
      const s1 = (i + 1) / 7 - 0.004;
      k.poser(
        grille(NT, 4, (u, v, p) => coque((u * 2 - 1) * 0.985, cote * mix(s0, s1, v), 0.0085 + 0.0025 * Math.sin(v * Math.PI), p), { inverser: cote < 0 }),
        cedre,
      );
    }
    k.poser(
      grille(NT, 12, (u, v, p) => coque((u * 2 - 1) * 0.998, cote * v, 0.0055, p), { inverser: cote < 0 }),
      M.bois('#5d3a22'),
      { piece: false },
    );
    // Plats-bords intérieur et extérieur.
    k.cintre(lisseDe(cote, -0.985, 0.985, 36, -0.006), [0.013, 0.0085], frene, { segL: 72, segR: 12 });
    k.cintre(lisseDe(cote * 0.995, -0.96, 0.96, 36, 0.02), [0.011, 0.008], frene, { segL: 72, segR: 12 });
    // Vis de laiton.
    for (let i = -8; i <= 8; i++) {
      const p = coque(i * 0.104, cote, -0.006);
      const vis = grille(
        10,
        3,
        (u, v, q) =>
          q.set(
            Math.cos(u * Math.PI * 2) * 0.0042 * Math.sin((v * Math.PI) / 2),
            Math.cos((v * Math.PI) / 2) * 0.0022,
            Math.sin(u * Math.PI * 2) * 0.0042 * Math.sin((v * Math.PI) / 2),
          ),
        { inverser: true },
      );
      k.poser(placer(vis, [p.x, p.y + 0.0125, p.z]), M.laiton(), { ombre: false, piece: false });
    }
  }
  // Étraves ferrées de laiton et pontets.
  for (const bout of [-1, 1]) {
    const pts = Array.from({ length: 16 }, (_, i) => coque(bout * 0.997, i / 15, -0.003));
    k.cintre(pts, (t) => [0.0085, 0.006 + 0.003 * t], M.laiton(), { segL: 28, segR: 10 });
    k.poser(
      grille(
        12,
        16,
        (u, v, p) => {
          const t = bout * mix(0.79, 0.982, v);
          coque(t, 1, 0.002, p);
          const w = Math.max(0.003, section(t).demi - 0.002);
          const x = u * 2 - 1;
          const echancre = v < 0.25 ? (1 - x * x) * 0.05 * (1 - v * 4) : 0;
          p.set(x * w, p.y + 0.009 + (1 - x * x) * 0.012, p.z + bout * echancre * 1.2);
        },
        { inverser: bout > 0 },
      ),
      frene,
    );
  }
  // Membrures ployées à la vapeur.
  for (let i = -11; i <= 11; i++) {
    const t = i * 0.072;
    k.cintre(membrure(t, 0.0145, 18, -0.97, 0.97), [0.0038, 0.017], cedre, { segL: 30, segR: 10 });
  }
  // Assises cannées sur cadre, suspendues ; joug central galbé.
  for (const z of [-0.75, 0.95]) {
    const y = 0.265;
    const w = largeurA(z / 2, y) * 2 - 0.01;
    for (const s of [-1, 1]) {
      k.planche(w, 0.02, 0.026, [0, y, z + s * 0.095], frene);
      k.planche(0.026, 0.02, 0.17, [s * (w / 2 - 0.11), y, z], frene);
    }
    k.planche(w - 0.25, 0.006, 0.17, [0, y + 0.004, z], cannage, { r: 0.0025, usure: 0 });
  }
  const w = largeurA(0.05, 0.335) * 2;
  k.poser(
    grille(
      40,
      16,
      (u, v, p) => {
        const x = (u * 2 - 1) * (w / 2);
        const a = v * Math.PI * 2;
        const e = Math.abs(u * 2 - 1);
        const large = 0.034 - 0.012 * Math.cos(e * Math.PI) - 0.02 * Math.exp(-((e / 0.18) ** 2));
        p.set(x, 0.338 + Math.sin(a) * 0.009, 0.1 + Math.cos(a) * large + 0.02 * Math.exp(-((e / 0.2) ** 2)));
      },
      { ferme: true },
    ),
    frene,
  );
  // Bout d'amarrage lové à l'avant.
  const corde = M.tissu('#c9b48a', { fil: 0.004, relief: 3 });
  const lové = [];
  for (let i = 0; i <= 60; i++) {
    const a = i * 0.42;
    const r = 0.07 + 0.0009 * i;
    lové.push(V(Math.cos(a) * r, 0.05 + i * 0.0006, 1.32 + Math.sin(a) * r * 1.1));
  }
  k.poser(tube(lové, 0.0062, { segL: 220, segR: 7 }), corde);
  if (avecPagaie) k.en([0.2, 0.345, -0.72], [Math.PI / 2 - 0.015, 0, -0.2], () => pagaie(k));
}
