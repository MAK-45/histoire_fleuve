import { placer, tournage } from '../../../moteur/geo.js';

/** Tasse montée au colombin : paroi épaisse, anse en boudin aplatie au pouce. */
export default function tasseArgile(k) {
  const creme = '#f1e6cf';
  k.presser(
    tournage(
      [
        [0, 0.002],
        [0.03, 0],
        [0.04, 0.008],
        [0.047, 0.045],
        [0.046, 0.09],
        [0.0425, 0.097],
        [0.037, 0.092],
        [0.0355, 0.06],
        [0.0, 0.05],
      ],
      30,
      { sub: 5 },
    ),
    creme,
    { bosse: 0.0016, pouces: 2, profond: 0.002, rayonPouce: 0.014 },
  );
  k.boudin(
    [
      [0.042, 0.078, 0],
      [0.069, 0.08, 0.002],
      [0.077, 0.053, 0],
      [0.062, 0.026, -0.001],
      [0.041, 0.027, 0],
    ],
    0.0095,
    creme,
    { segL: 22, segR: 10, bosse: 0.0008, pouces: 1, profond: 0.0015, rayonPouce: 0.01 },
  );
  k.presser(
    placer(
      tournage(
        [
          [0, 0.004],
          [0.03, 0.003],
          [0.036, 0],
          [0, -0.004],
        ],
        24,
        { sub: 4 },
      ),
      [0, 0.078, 0],
    ),
    '#4a2718',
    { brillant: true, bosse: 0.0006, pouces: 0 },
  );
  k.presser(
    tournage(
      [
        [0.045, 0.058],
        [0.0505, 0.062],
        [0.0505, 0.07],
        [0.045, 0.074],
      ],
      30,
      { sub: 4 },
    ),
    '#3f8f94',
    { bosse: 0.0012, pouces: 1, profond: 0.0012, rayonPouce: 0.012 },
  );
}
