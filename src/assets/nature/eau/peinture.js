import { hasard } from '../../../moteur/mouvement.js';
import { grille, mailler } from '../../../moteur/geo.js';

/** Eau peinte : de longues touches couchées, un ton par lame ; les reflets passent par-dessus, plus fins et plus courts. */
export default function eauPeinture(k, { largeur: L, profondeur: P, couleurs, reflets, courant, brosse: b }) {
  // En carreaux de trois mètres : une seule facette sous la caméra se dessine mal sur certains téléphones (voir moteur/demesure.js).
  k.fond(
    mailler(
      grille(2, 2, (u, v, p) => p.set((u - 0.5) * L, -0.03 * b, (0.5 - v) * P)),
      3,
    ),
    couleurs.at(-1),
    { force: 0.9, voile: 0.05 },
  );
  const NAPPES = 6;
  const n = Math.round((L * P * 9) / (b * b) / NAPPES);
  const nappes = Array.from({ length: NAPPES }, (_, c) => {
    const reflet = c === NAPPES - 1;
    const g = k.groupe(
      `lames${c}`,
      (g) => {
        const A = g.alea;
        for (let i = 0; i < (reflet ? n * 0.6 : n); i++) {
          const l = (reflet ? A.entre(0.1, 0.4) : A.entre(0.35, 1.1)) * b;
          const x = A.entre(-L / 2 + l / 2, L / 2 - l / 2);
          const z = A.entre(-P / 2 + 0.06 * b, P / 2 - 0.06 * b);
          const w = (reflet ? A.entre(0.012, 0.035) : A.entre(0.05, 0.13)) * b;
          const bombe = A.entre(-0.03, 0.03) * b;
          g.coup(
            [-0.5, -0.17, 0.17, 0.5].map((u) => [x + u * l, 0.004 * b * c, z + bombe * (1 - 4 * u * u)]),
            [0, 1, A.entre(-0.25, 0.25)],
            w,
            A.choix(reflet ? reflets : couleurs),
            { poils: reflet ? 2 : 4, leve: 0.003 * b * A(), varie: 0.6, valeur: reflet ? 0.3 : 0 },
          );
        }
      },
      { ombre: false },
    );
    if (!courant) return [g];
    const copie = g.clone();
    k.cible.add(copie);
    return [g, copie];
  });
  return (t) =>
    nappes.forEach((paire, c) => {
      const s = Math.sin(t * (0.55 + 0.3 * hasard(c)) + c * 2.1);
      const d = courant ? (((t * courant * (0.8 + 0.08 * c)) % L) + L) % L : 0;
      paire.forEach((g, i) => g.position.set(d - i * L + 0.09 * b * s, 0.004 * b * (1 + s), 0.03 * b * Math.cos(t * 0.5 + c)));
    });
}
