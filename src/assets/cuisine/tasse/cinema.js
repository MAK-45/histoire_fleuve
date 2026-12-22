import { tournage, tube } from '../../../moteur/geo.js';
import { M } from '../../../styles/cinema/kit.js';

/** Tasse en grès émaillé : lèvre fine, pied non émaillé, anse étirée, café et liseré de mousse. */
export default function tasseCinema(k) {
  const email = M.ceramique('#e9e4d8');
  k.poser(
    tournage(
      [
        [0, 0.002],
        [0.026, 0.002],
        [0.0285, 0],
        [0.031, 0.004],
        [0.036, 0.012],
        [0.0425, 0.034],
        [0.044, 0.062],
        [0.0435, 0.09],
        [0.0425, 0.0945],
        [0.0408, 0.0925],
        [0.0405, 0.06],
        [0.036, 0.022],
        [0.0, 0.014],
      ],
      40,
      { sub: 5 },
    ),
    email,
  );
  k.poser(
    tube(
      [
        [0.0415, 0.077, 0],
        [0.056, 0.082, 0],
        [0.0695, 0.068, 0],
        [0.068, 0.045, 0],
        [0.056, 0.03, 0],
        [0.0405, 0.029, 0],
      ],
      (t) => [0.0045 + 0.0018 * Math.abs(t - 0.5) * 2, 0.0075],
      { segL: 32, segR: 12 },
    ),
    email,
  );
  k.poser(
    tournage(
      [
        [0, 0.079],
        [0.0375, 0.079],
        [0.0402, 0.0815],
        [0.0402, 0.075],
        [0, 0.075],
      ],
      36,
      { doux: false, angle: 0.9 },
    ),
    M.liquide('#3a1f12'),
    { ombre: false },
  );
  k.poser(
    tournage(
      [
        [0.0442, 0.0665],
        [0.0447, 0.069],
        [0.0447, 0.074],
        [0.0442, 0.0765],
      ],
      40,
      { doux: false },
    ),
    M.ceramique('#3f6f7d'),
    { ombre: false },
  );
}
