/** Tige de métal clair, un anneau sombre, une pointe. */
export default function crayonPeinture(k) {
  const A = k.alea;
  k.tige(
    [
      [0, 0.008, -0.085],
      [0, 0.008, 0],
      [0, 0.008, 0.085],
    ],
    (t) => 0.007 * (t > 0.82 ? 1 - (t - 0.82) * 4 : 1),
    '#a4b0ba',
    { tours: 5, longueur: 0.05, seg: 20, charge: 0.3, couleurPar: () => A.choix(['#a4b0ba', '#c5ced3', '#8c98a4']) },
  );
  k.barre([0, 0.008, 0.028], [0, 0.008, 0.036], 0.0152, 0.0152, '#3f4a55', { largeur: 0.005, longueur: 0.014 });
}
