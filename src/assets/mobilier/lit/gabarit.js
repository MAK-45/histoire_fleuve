import { grille, borne, lisse } from '../../../moteur/geo.js';

/** Dimensions communes à tous les styles. La tête du lit est du côté -Z. */
export const LIT = { l: 1.4, p: 2, sommier: 0.3, dessus: 0.52 };

/**
 * Tissu drapé sur un matelas : dessus plat, coins arrondis, pans qui tombent en ondulant.
 * z0, z1 : début et fin le long du lit. tombe : hauteur des pans latéraux et du pied.
 */
export function drape({
  l = LIT.l,
  y = LIT.dessus,
  z0 = -0.35,
  z1 = 1,
  tombe = 0.24,
  pied = true,
  tombePied = tombe,
  gonfle = 0.02,
  onde = 0.012,
  plis = 7,
  nu = 44,
  nv = 36,
  r = 0.06,
  bruit = () => 0,
}) {
  const a = l / 2 - r;
  const arc = (Math.PI / 2) * r;
  const S = a + arc + tombe;
  const L = z1 - z0 - r;
  const T = pied ? L + arc + tombePied : z1 - z0;
  const profil = (s, plat, chute) => {
    if (s <= plat) return [s, 0, 0];
    if (s <= plat + arc) {
      const b = (s - plat) / r;
      return [plat + Math.sin(b) * r, -(1 - Math.cos(b)) * r, 0];
    }
    const d = s - plat - arc;
    return [plat + r, -r - d, d / chute];
  };
  return grille(
    nu,
    nv,
    (u, v, p) => {
      const s = (u * 2 - 1) * S;
      const [x, dy, bas] = profil(Math.abs(s), a, tombe);
      const m = v * T;
      let z = z0 + m;
      let dz = 0;
      let basZ = 0;
      if (pied) {
        const [zz, d, b] = profil(m, L, tombePied);
        z = z0 + zz;
        dz = d;
        basZ = b;
      }
      const coin = Math.min(bas, 1) * Math.min(basZ, 1);
      const bombe = gonfle * (1 - (s / S) ** 4) * lisse(0, 0.12, v);
      const oX = Math.sin(m * plis * 2.1 + s) * onde * lisse(0, 1, bas) * 2;
      const oZ = Math.sin(s * plis * 2.4) * onde * lisse(0, 1, basZ) * 2;
      p.set(
        Math.sign(s) * (x + oX + coin * 0.02),
        y + bombe + Math.min(dy, 0) + Math.min(dz, 0) * borne(1 + dy / tombe, 0.15, 1) + bruit(s, m) * (1 - bas) * (1 - basZ),
        z + oZ + coin * 0.02,
      );
    },
    { inverser: true },
  );
}
