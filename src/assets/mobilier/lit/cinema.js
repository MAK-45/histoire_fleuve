import { boite, deformer, placer, tournage, tube } from '../../../moteur/geo.js';
import { bruit, fbm } from '../../../moteur/bruit.js';
import { M } from '../../../styles/cinema/kit.js';
import { drape, LIT } from './gabarit.js';

/** Lit de campagne : colonnes tournées, tête à panneaux moulurés, courtepointe matelassée, plaid tricoté. */
export default function litCinema(k) {
  const noyer = M.bois('#7a5236', { vernis: 0.5 });
  const drap = M.tissu('#e9e3d6', { fil: 0.0022, relief: 0.8 });
  const taie = M.tissu('#efeae0', { fil: 0.0022, relief: 0.8 });
  const passe = M.tissu('#6f93a6', { fil: 0.002 });
  const couette = M.tissu('#2f5f7c', { fil: 0.003, relief: 1.1 });
  const { l, p } = LIT;
  const zT = -p / 2 - 0.035;
  const zP = p / 2 + 0.045;
  // Colonnes.
  const colonne = [
    [0.022, 0],
    [0.032, 0.025],
    [0.036, 0.06],
    [0.028, 0.1],
    [0.034, 0.12],
    [0.036, 0.32],
    [0.036, 0.62],
    [0.034, 0.7],
    [0.026, 0.735],
    [0.036, 0.755],
    [0.03, 0.785],
    [0.033, 0.9],
    [0.026, 0.955],
    [0.036, 0.975],
    [0.034, 1],
  ];
  for (const s of [-1, 1]) {
    k.tourne([s * 0.745, 0, zT], [s * 0.745, 1.05, zT], colonne, noyer, { seg: 28 });
    k.tourne([s * 0.745, 0, zP], [s * 0.745, 0.58, zP], colonne, noyer, { seg: 28 });
    for (const [z, y] of [
      [zT, 1.05],
      [zP, 0.58],
    ]) {
      k.poser(
        placer(
          tournage(
            [
              [0.02, 0],
              [0.016, 0.01],
              [0.034, 0.03],
              [0.041, 0.055],
              [0.034, 0.082],
              [0.012, 0.096],
              [0, 0.099],
            ],
            26,
            { sub: 5 },
          ),
          [s * 0.745, y, z],
        ),
        noyer,
      );
    }
    k.planche(0.028, 0.14, p + 0.02, [s * 0.733, 0.28, 0], noyer, { r: 0.008, plat: 3 });
  }
  // Tête : cadre, trois panneaux à plate-bande, corniche galbée.
  const corniche = boite(1.42, 0.09, 0.046, 0.014, { coin: 4, plat: 6 });
  deformer(corniche, (q) => {
    q.y += 0.07 * Math.cos((q.x / 0.71) * Math.PI * 0.5) ** 1.5 * (q.y > 0 ? 1 : 0.65);
  });
  k.poser(placer(corniche, [0, 0.94, zT]), noyer);
  k.planche(1.42, 0.075, 0.034, [0, 0.52, zT], noyer);
  for (const x of [-0.237, 0.237]) k.planche(0.06, 0.4, 0.03, [x, 0.745, zT], noyer);
  for (const x of [-0.474, 0, 0.474]) {
    k.planche(0.42, 0.42, 0.012, [x, 0.75, zT], noyer, { r: 0.003 });
    k.planche(0.33, 0.29, 0.024, [x, 0.735, zT], noyer, { r: 0.011 });
  }
  const pied = boite(1.42, 0.2, 0.034, 0.012, { coin: 4, plat: 6 });
  deformer(pied, (q) => {
    if (q.y > 0) q.y += 0.025 * Math.cos((q.x / 0.71) * Math.PI * 0.5);
  });
  k.poser(placer(pied, [0, 0.42, zP]), noyer);
  // Matelas gansé.
  const mat = boite(l - 0.02, 0.2, p - 0.03, 0.06, { coin: 6, plat: 5 });
  deformer(mat, (q, n) => q.addScaledVector(n, bruit(q.x * 4, q.y * 4, q.z * 4) * 0.007));
  k.poser(placer(mat, [0, 0.42, 0]), drap);
  // Oreillers : plis tirés depuis les coins, passepoil bleu.
  for (const s of [-1, 1]) {
    k.en([s * 0.345, 0.635, -0.72], [0.36, s * -0.09, s * 0.035], () => {
      k.coussin(0.64, 0.23, 0.44, taie, { passepoil: passe, plis: 0.011, gonfle: 0.38, pince: 0.1, n: 48, rPasse: 0.0045 });
    });
  }
  // Courtepointe : losanges matelassés, vrais plis sur les pans.
  const pas = 0.155;
  const matelasse = (x, z) => {
    const a = ((x + z) / pas) * Math.PI;
    const b = ((x - z) / pas) * Math.PI;
    return Math.min(Math.abs(Math.sin(a)), Math.abs(Math.sin(b))) ** 0.55;
  };
  k.poser(
    drape({
      l: l + 0.13,
      y: 0.545,
      z0: -0.4,
      z1: p / 2 + 0.014,
      tombe: 0.26,
      tombePied: 0.12,
      r: 0.05,
      gonfle: 0.02,
      onde: 0.007,
      plis: 5,
      nu: 190,
      nv: 170,
      bruit: (x, m) => matelasse(x, m) * 0.021 + fbm(x * 3, m * 3, 1, 3) * 0.022,
    }),
    couette,
  );
  // Rabat de drap avec ourlet.
  k.poser(
    drape({
      l: l + 0.155,
      y: 0.578,
      z0: -0.47,
      z1: -0.17,
      tombe: 0.24,
      r: 0.05,
      gonfle: 0.018,
      onde: 0.007,
      plis: 6,
      pied: false,
      nu: 90,
      nv: 22,
      bruit: (x, m) => fbm(x * 6, m * 9, 4, 3) * 0.016,
    }),
    drap,
  );
  const ourlet = [];
  for (let i = 0; i <= 40; i++) {
    const s = (i / 40) * 2 - 1;
    const x = s * 0.83;
    const bas = Math.max(0, Math.abs(x) - 0.735);
    ourlet.push([Math.min(0.781, Math.abs(x)) * Math.sign(x || 1), 0.602 - 0.02 * s ** 4 - bas * 2.6, -0.17]);
  }
  k.poser(tube(ourlet, [0.011, 0.008], { segL: 60, segR: 8 }), drap);
  // Plaid tricoté jeté au pied, avec franges.
  const laine = M.maille('#b9822c', { pas: 0.024, relief: 2.4 });
  k.poser(
    drape({
      l: l + 0.17,
      y: 0.59,
      z0: 0.5,
      z1: 0.86,
      tombe: 0.21,
      r: 0.05,
      gonfle: 0.022,
      onde: 0.008,
      plis: 4,
      pied: false,
      nu: 90,
      nv: 26,
      bruit: (x, m) => fbm(x * 4, m * 6, 7, 3) * 0.02,
    }),
    laine,
  );
  for (const s of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const z = 0.512 + i * 0.0178;
      const x = s * (0.787 + 0.003 * Math.sin(i * 1.7));
      k.poser(
        tube(
          [
            [x, 0.33, z],
            [x + s * 0.004, 0.305, z + 0.003],
            [x + s * k.alea.entre(-0.004, 0.008), 0.268, z + k.alea.entre(-0.006, 0.006)],
          ],
          [0.0042, 0.0032],
          { segL: 6, segR: 5, boutK: 2 },
        ),
        laine,
        { piece: i === 0 },
      );
    }
  }
}
