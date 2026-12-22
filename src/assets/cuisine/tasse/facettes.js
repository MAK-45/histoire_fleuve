/** Tasse taillée : octogone évasé, anse en trois segments. */
export default function tasseFacettes(k) {
  k.prisme([0, 0, 0], [0, 0.095, 0], [0.034, 0.042, 0.046], '#f4efe6', { n: 8, varie: 0.03 });
  k.prisme([0, 0.062, 0], [0, 0.078, 0], [0.047, 0.0475], '#3f8fa0', { n: 8, phase: 0.3 });
  k.prisme([0, 0.094, 0], [0, 0.0965, 0], [0.038, 0.037], '#5a3524', { n: 8, varie: 0.03, jeu: 0 });
  k.ruban(
    [
      [0.043, 0.079, 0],
      [0.071, 0.074, 0],
      [0.071, 0.04, 0],
      [0.04, 0.027, 0],
    ],
    0.0085,
    '#f4efe6',
    { n: 4 },
  );
}
