import { boite, deformer, placer, tube } from '../../../moteur/geo.js';
import { M } from '../../../styles/cinema/kit.js';

/** Chaise de cuisine en hêtre : pieds tournés, montants cintrés, assise creusée, coussin capitonné. */
export default function chaiseCinema(k) {
  const hetre = M.bois('#a97c50');
  const lin = M.tissu('#a3221a', { fil: 0.0026 });
  const passe = M.tissu('#6e120c', { fil: 0.002 });
  // Assise creusée, plus large devant.
  const assise = boite(0.43, 0.032, 0.42, 0.013, { coin: 4, plat: 6, decalUV: 0.4 });
  deformer(assise, (p) => {
    p.x *= 1 + p.z * 0.22;
    if (p.y > 0) p.y -= 0.009 * Math.exp(-((p.x / 0.14) ** 2) - (p.z / 0.13) ** 2);
  });
  k.poser(placer(assise, [0, 0.452, 0.01]), hetre);
  // Ceinture.
  k.planche(0.35, 0.045, 0.018, [0, 0.416, 0.165], hetre);
  for (const s of [-1, 1]) k.planche(0.018, 0.045, 0.32, [s * 0.172, 0.416, 0], hetre, { rot: [0, s * 0.05, 0] });
  // Pieds avant tournés.
  const pied = [
    [0.0125, 0],
    [0.0135, 0.03],
    [0.017, 0.12],
    [0.0205, 0.24],
    [0.0165, 0.33],
    [0.0225, 0.35],
    [0.0165, 0.37],
    [0.0195, 0.42],
    [0.0225, 0.62],
    [0.0215, 0.8],
    [0.0175, 0.83],
    [0.0235, 0.85],
    [0.022, 1],
  ];
  for (const s of [-1, 1]) {
    k.tourne([s * 0.205, 0, 0.198], [s * 0.18, 0.44, 0.168], pied, hetre);
    // Montants arrière d'une seule pièce, cintrés à la vapeur.
    k.cintre(
      [
        [s * 0.2, 0, -0.262],
        [s * 0.186, 0.22, -0.202],
        [s * 0.18, 0.45, -0.176],
        [s * 0.183, 0.68, -0.2],
        [s * 0.192, 0.89, -0.262],
      ],
      (t) => [0.0155 + 0.004 * Math.sin(t * Math.PI), 0.0135 + 0.003 * Math.sin(t * Math.PI)],
      hetre,
      { segL: 40 },
    );
    k.tourne(
      [s * 0.197, 0.17, 0.183],
      [s * 0.189, 0.2, -0.205],
      [
        [0.007, 0],
        [0.0085, 0.1],
        [0.0125, 0.5],
        [0.0085, 0.9],
        [0.007, 1],
      ],
      hetre,
    );
  }
  k.tourne(
    [-0.192, 0.235, 0.18],
    [0.192, 0.235, 0.18],
    [
      [0.007, 0],
      [0.0085, 0.08],
      [0.012, 0.35],
      [0.0145, 0.47],
      [0.0115, 0.5],
      [0.0145, 0.53],
      [0.012, 0.65],
      [0.0085, 0.92],
      [0.007, 1],
    ],
    hetre,
  );
  k.tourne(
    [-0.19, 0.245, -0.198],
    [0.19, 0.245, -0.198],
    [
      [0.007, 0],
      [0.0085, 0.1],
      [0.0125, 0.5],
      [0.0085, 0.9],
      [0.007, 1],
    ],
    hetre,
  );
  // Traverse haute galbée en plan et en élévation.
  const cintrer = (w, h, ep, arc, galbe, pos, rx) => {
    const g = boite(w, h, ep, 0.008, { coin: 4, plat: 5, decalUV: k.alea.entre(0, 2) });
    deformer(g, (p) => {
      const x = p.x / (w / 2);
      if (p.y > 0) p.y += arc * (1 - x * x);
      p.z -= galbe * (1 - x * x);
    });
    k.poser(placer(g, pos, [rx, 0, 0]), hetre);
  };
  cintrer(0.43, 0.075, 0.021, 0.03, 0.022, [0, 0.885, -0.254], -0.24);
  cintrer(0.355, 0.038, 0.016, 0.004, 0.014, [0, 0.605, -0.184], -0.12);
  const fuseau = [
    [0.0055, 0],
    [0.0065, 0.08],
    [0.0095, 0.3],
    [0.0105, 0.36],
    [0.008, 0.39],
    [0.0105, 0.42],
    [0.009, 0.55],
    [0.0065, 0.92],
    [0.0055, 1],
  ];
  for (const x of [-0.117, -0.039, 0.039, 0.117]) {
    const g = 0.014 * (1 - (x / 0.19) ** 2);
    k.tourne([x, 0.615, -0.186 - g], [x * 1.06, 0.862, -0.25 - g * 1.4], fuseau, hetre, { seg: 14 });
  }
  // Coussin de lin garni, quatre capitons, liens noués aux montants.
  const cap = [
    [-0.085, -0.075],
    [0.085, -0.075],
    [-0.085, 0.085],
    [0.085, 0.085],
  ];
  k.en([0, 0.499, 0.018], () => {
    k.coussin(0.4, 0.075, 0.375, lin, { capitons: cap, passepoil: passe, plis: 0.005 });
    for (const [x, z] of cap) k.bouton([x, 0.019, z], 0.0085, passe);
  });
  for (const s of [-1, 1]) {
    const lien = (pts, r = 0.0042) => k.poser(tube(pts, [r, r * 0.45], { segL: 26, segR: 8 }), passe);
    lien([
      [s * 0.17, 0.498, -0.15],
      [s * 0.178, 0.496, -0.166],
      [s * 0.196, 0.493, -0.19],
    ]);
    lien([
      [s * 0.196, 0.492, -0.194],
      [s * 0.216, 0.505, -0.206],
      [s * 0.225, 0.492, -0.215],
      [s * 0.2, 0.488, -0.198],
    ]);
    lien([
      [s * 0.196, 0.492, -0.194],
      [s * 0.205, 0.5, -0.224],
      [s * 0.196, 0.486, -0.236],
      [s * 0.196, 0.486, -0.2],
    ]);
    lien([
      [s * 0.197, 0.49, -0.197],
      [s * 0.212, 0.468, -0.2],
      [s * 0.21, 0.43, -0.205],
      [s * 0.217, 0.395, -0.202],
    ]);
    lien([
      [s * 0.197, 0.49, -0.197],
      [s * 0.2, 0.46, -0.218],
      [s * 0.207, 0.425, -0.22],
      [s * 0.2, 0.405, -0.223],
    ]);
  }
}
