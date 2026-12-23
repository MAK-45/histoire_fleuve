/**
 * Un bras qui tient ou qui touche. La main va là où on la veut ; l'épaule, le coude et le poignet la suivent comme ceux de
 * n'importe qui : on cherche, parmi toutes les façons d'y arriver, la moins fatigante, celle qui n'entre ni dans les côtes ni
 * dans une cuisse. La direction demandée pour la main est un souhait : elle cède un peu quand le corps ne peut pas la suivre.
 *
 * Tout se calcule dans les axes du buste, en nombres nus : ce calcul tourne à chaque image, pour chaque main.
 */
import { amplitudeEpaule, axesBras, LIMITES } from './anatomie.js';

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
/** Barrière douce : nulle jusqu'à `seuil`, puis de plus en plus raide. */
const mur = (x, seuil, force) => (x > seuil ? force * (x - seuil) * (x - seuil) : 0);

/** Du tour a au tour b par le plus court : b + ecartAngle(a, b) est a, à un tour près. */
const ecartAngle = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** Coût au-delà duquel un bras qui suit sa position précédente en cherche une autre. */
const IMPASSE = 5;
/** Images entre deux recherches, quand c'est de pire en pire ; et quand la dernière n'a rien trouvé de mieux et que rien n'a changé. */
const REPIT = { court: 15, long: 300 };

/** Points du bras surveillés contre les corps : [part du bras (négative) ou de l'avant-bras, rayon en mètres]. */
const SONDES = [
  [-0.62, 0.045],
  [0, 0.04],
  [0.35, 0.04],
  [0.7, 0.031],
  [1, 0.025],
];

export class Bras {
  constructor(perso, c) {
    const { s, avant, plisAvant } = axesBras(perso, c);
    const { joints: j, echelle } = perso.sq;
    this.s = s;
    this.k = echelle;
    this.l1 = j[`upperarm_${c}`].distanceTo(j[`lowerarm_${c}`]);
    this.l2 = j[`lowerarm_${c}`].distanceTo(j[`hand_${c}`]);
    // Avant-bras de la base : son axe, la charnière du coude, et leur perpendiculaire.
    const t = [avant.y * plisAvant.z - avant.z * plisAvant.y, avant.z * plisAvant.x - avant.x * plisAvant.z, avant.x * plisAvant.y - avant.y * plisAvant.x];
    // Au plus court, le coude est plié autant que la chair le permet.
    this.court = Math.sqrt(this.l1 ** 2 + this.l2 ** 2 + 2 * this.l1 * this.l2 * Math.cos(LIMITES.coude.max * RAD));
    this.repos = [avant.x, avant.y, avant.z, plisAvant.x, plisAvant.y, plisAvant.z, ...t];
    /** Réglages trouvés : tour du coude, puis écarts de la main autour de la paume, de la barre et des doigts (radians). */
    this.x = new Float64Array(4);
    this.plage = [0, 0];
    this.pret = false;
    /** Quand il change d'attitude : où il va, en combien d'images. */
    this.but = null;
    this.glisse = 0;
    /** Dernière recherche : il y a combien d'images, et ce que coûtait le bras si elle n'a rien trouvé de mieux. */
    this.depuis = this.vain = 0;
    /** Résultat : axes du bras (u), de l'avant-bras (f), charnière (h), orientation de la main (q), poignet visé. */
    this.u = new Float64Array(3);
    this.f = new Float64Array(3);
    this.h = new Float64Array(3);
    this.q = new Float64Array(4);
    this.poignet = new Float64Array(3);
    this.torsion = this.epaule = this.flexion = this.deviation = this.manque = this.dos = this.cout = 0;
  }

  /**
   * Pose le problème. epaule, point : lieux dans les axes du buste ; main : orientation voulue (quaternion) ;
   * prise : le point de la main qui touche, dans la main ; axe : la barre tenue, dans la main (le pouce, par défaut) ;
   * jeu : écarts permis en radians, autour de la paume, de la barre et des doigts ; coude : direction souhaitée ;
   * autreBras : c'est l'autre bras du même corps que l'on tient ; corps : l'Encombrement à éviter, déjà placé dans ces axes.
   */
  viser({ epaule, point, main, prise, axe, jeu, coude, tenue = 0.5, autreBras = false, corps = null }) {
    this.P = epaule;
    this.C = point;
    this.H = main;
    this.c = prise;
    this.b = axe;
    this.jeu = jeu;
    this.pole = coude;
    this.tenue = tenue;
    this.autreBras = autreBras;
    this.corps = corps;
  }

  /** Coût d'une attitude : ce qu'elle fatigue, ce qu'elle trahit de la demande, ce qu'elle traverse. */
  evaluer(x) {
    const { s, k, l1, l2, court, P, C, H, c, b, jeu, pole, repos } = this;
    const [phi, ra, rb, rc] = x;
    // Main : l'orientation voulue, tournée autour de la barre, puis de la paume, puis des doigts.
    let [qx, qy, qz, qw] = [H.x, H.y, H.z, H.w];
    const tourner = (ax, ay, az, angle) => {
      const m = Math.sin(angle / 2);
      const w = Math.cos(angle / 2);
      const [bx, by, bz] = [ax * m, ay * m, az * m];
      const nx = qx * w + qw * bx + qy * bz - qz * by;
      const ny = qy * w + qw * by + qz * bx - qx * bz;
      const nz = qz * w + qw * bz + qx * by - qy * bx;
      qw = qw * w - qx * bx - qy * by - qz * bz;
      qx = nx;
      qy = ny;
      qz = nz;
    };
    if (rb) tourner(b[0], b[1], b[2], rb);
    if (ra) tourner(0, 1, 0, ra);
    if (rc) tourner(1, 0, 0, rc);
    // Colonnes de sa matrice : doigts, dos de la main, pouce.
    const m00 = 1 - 2 * (qy * qy + qz * qz);
    const m10 = 2 * (qx * qy + qw * qz);
    const m20 = 2 * (qx * qz - qw * qy);
    const m01 = 2 * (qx * qy - qw * qz);
    const m11 = 1 - 2 * (qx * qx + qz * qz);
    const m21 = 2 * (qy * qz + qw * qx);
    const m02 = 2 * (qx * qz + qw * qy);
    const m12 = 2 * (qy * qz - qw * qx);
    const m22 = 1 - 2 * (qx * qx + qy * qy);
    const wx = C.x - (m00 * c[0] + m01 * c[1] + m02 * c[2]);
    const wy = C.y - (m10 * c[0] + m11 * c[1] + m12 * c[2]);
    const wz = C.z - (m20 * c[0] + m21 * c[1] + m22 * c[2]);

    // Bras : deux os et un tour libre, celui du coude.
    let [dx, dy, dz] = [wx - P.x, wy - P.y, wz - P.z];
    const loin = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
    dx /= loin;
    dy /= loin;
    dz /= loin;
    const tendu = (l1 + l2) * 0.998;
    const d = Math.min(tendu, Math.max(court, loin));
    const manque = loin > tendu ? loin - tendu : loin < court ? court - loin : 0;
    const cos = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
    const sin = Math.sqrt(1 - cos * cos);
    const pd = pole.x * dx + pole.y * dy + pole.z * dz;
    let [ex, ey, ez] = [pole.x - pd * dx, pole.y - pd * dy, pole.z - pd * dz];
    let n = Math.sqrt(ex * ex + ey * ey + ez * ez);
    if (n < 1e-3) {
      [ex, ey, ez] = [-dz * dx, -dz * dy, 1 - dz * dz];
      n = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1;
    }
    ex /= n;
    ey /= n;
    ez /= n;
    const [cp, sp] = [Math.cos(phi), Math.sin(phi)];
    const px = cp * ex + sp * (dy * ez - dz * ey);
    const py = cp * ey + sp * (dz * ex - dx * ez);
    const pz = cp * ez + sp * (dx * ey - dy * ex);
    const ux = dx * cos + px * sin;
    const uy = dy * cos + py * sin;
    const uz = dz * cos + pz * sin;
    const fx = (dx * d - ux * l1) / l2;
    const fy = (dy * d - uy * l1) / l2;
    const fz = (dz * d - uz * l1) / l2;
    // Charnière du coude, et troisième axe de l'avant-bras.
    const hx = py * dz - pz * dy;
    const hy = pz * dx - px * dz;
    const hz = px * dy - py * dx;
    const kx = fy * hz - fz * hy;
    const ky = fz * hx - fx * hz;
    const kz = fx * hy - fy * hx;

    // Rotation du bras sur lui-même.
    const g = (s * uy) / Math.max(0.05, 1 + s * ux);
    const [bx, by, bz] = [g * (s + ux), -s + g * uy, g * uz];
    const epaule = Math.atan2((by * hz - bz * hy) * ux + (bz * hx - bx * hz) * uy + (bx * hy - by * hx) * uz, bx * hx + by * hy + bz * hz) * DEG * s;
    const plage = amplitudeEpaule(ux, uy, uz, this.plage);

    // Main vue depuis le coude : torsion de l'avant-bras, puis poignet.
    const ligne = (i, vx, vy, vz) => repos[i] * (vx * fx + vy * fy + vz * fz) + repos[i + 3] * (vx * hx + vy * hy + vz * hz) + repos[i + 6] * (vx * kx + vy * ky + vz * kz);
    const t = Math.atan2(ligne(2, m01, m11, m21) - ligne(1, m02, m12, m22), ligne(1, m01, m11, m21) + ligne(2, m02, m12, m22));
    const [gx, gy, gz] = [ligne(0, m00, m10, m20) * s, ligne(1, m00, m10, m20) * s, ligne(2, m00, m10, m20) * s];
    const [ct, st] = [Math.cos(t), Math.sin(t)];
    const flexion = Math.atan2(-(ct * gy + st * gz), s * gx) * DEG;
    const deviation = Math.atan2(-st * gy + ct * gz, s * gx) * DEG;
    const torsion = t * DEG;

    const { poignet: P0, avantBras: A0 } = LIMITES;
    const pf = flexion / (flexion > 0 ? P0.flexion : P0.extension);
    const pg = deviation / (deviation > 0 ? P0.pouce : P0.auriculaire);
    const tension = Math.sqrt(pf * pf + pg * pg);
    const vrille = Math.abs(torsion - 8) / (A0.max - 8);
    const roule = Math.abs(epaule - (plage[0] + plage[1]) / 2) / ((plage[1] - plage[0]) / 2);
    let cout = 1.1 * tension * tension + mur(tension, 0.72, 22);
    cout += 0.45 * vrille * vrille + mur(vrille, 0.82, 26);
    cout += 0.3 * roule * roule + mur(roule, 0.86, 26);
    // Bras rejeté trop loin en arrière, ou ramené trop loin en travers du buste.
    cout += mur(-uz, 0.72, 30) + mur(-s * ux - 0.55 * Math.max(0, uz), 0.24, 30);
    // Un coude levé plus haut que l'épaule fatigue : on ne le lève que s'il le faut.
    cout += mur(uy, -0.15, 1.6);
    // On ne passe pas la main dans son dos pour prendre ce que l'on a devant soi, ni l'autre bras quand il pend, un peu en arrière.
    const devant = this.autreBras && Math.abs(C.x) > 0.12 * k ? -0.1 : -0.03;
    let dos = 0;
    if (C.z > devant * k && Math.abs(P.x + ux * l1 + 0.5 * l2 * fx) < 0.2 * k) dos = Math.max(0, -(P.z + uz * l1 + 0.5 * l2 * fz) - 0.02 * k);
    cout += 1100 * dos * dos;
    cout += this.tenue * (1 - cp);
    const plie = Math.acos(Math.min(1, Math.max(-1, (d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2)))) * DEG;
    cout += mur(plie, LIMITES.coude.aise, 0.014);
    if (ra) cout += (ra / jeu[0]) * (ra / jeu[0]);
    if (rb) cout += (rb / jeu[1]) * (rb / jeu[1]);
    if (rc) cout += (rc / jeu[2]) * (rc / jeu[2]);
    cout += (manque / 0.012) * (manque / 0.012);
    if (this.corps)
      for (const [o, r] of SONDES) {
        const p =
          o < 0
            ? this.corps.profondeur(P.x - o * l1 * ux, P.y - o * l1 * uy, P.z - o * l1 * uz, r * k)
            : this.corps.profondeur(P.x + ux * l1 + o * l2 * fx, P.y + uy * l1 + o * l2 * fy, P.z + uz * l1 + o * l2 * fz, r * k);
        if (p > 0) cout += (p / 0.014) * (p / 0.014);
      }

    const { u, f, h, q, poignet: w } = this;
    [u[0], u[1], u[2], f[0], f[1], f[2], h[0], h[1], h[2]] = [ux, uy, uz, fx, fy, fz, hx, hy, hz];
    [q[0], q[1], q[2], q[3], w[0], w[1], w[2]] = [qx, qy, qz, qw, wx, wy, wz];
    this.torsion = torsion;
    this.epaule = epaule;
    this.flexion = flexion;
    this.deviation = deviation;
    this.manque = manque;
    this.dos = dos;
    return (this.cout = cout);
  }

  /** Descend vers le creux le plus proche, un réglage après l'autre. pas : écart d'essai, en radians. */
  descendre(x, pas, y0) {
    let y = y0;
    for (let i = 0; i < 4; i++) {
      if (i && !this.jeu[i - 1]) continue;
      const depart = x[i];
      x[i] = depart - pas;
      const a = this.evaluer(x);
      x[i] = depart + pas;
      const b = this.evaluer(x);
      const courbe = a + b - 2 * y;
      const saut = courbe > 1e-9 ? Math.min(3 * pas, Math.max(-3 * pas, ((a - b) / courbe) * 0.5 * pas)) : a < b ? -pas : pas;
      x[i] = depart + saut;
      const n = this.evaluer(x);
      if (n < y) y = n;
      else if (Math.min(a, b) < y) {
        x[i] = depart + (a < b ? -pas : pas);
        y = Math.min(a, b);
      } else x[i] = depart;
    }
    return y;
  }

  /** Cherche partout : [coût, réglages] de la meilleure attitude. */
  chercher() {
    const { jeu } = this;
    // Le réglage le plus libre de la main est essayé tout autour, avec chaque tour du coude.
    const libre = jeu[0] >= jeu[1] ? 0 : 1;
    const tour = Math.min(Math.PI, jeu[libre] * 1.5);
    const essais = tour > 0.5 ? Math.ceil(tour / 0.35) : 0;
    const pistes = [];
    const e = new Float64Array(4);
    for (let i = -essais; i <= essais; i++)
      for (let k = 0; k < 18; k++) {
        e.fill(0);
        e[0] = (k * Math.PI) / 9;
        if (essais) e[1 + libre] = (tour * i) / essais;
        pistes.push([this.evaluer(e), Float64Array.from(e)]);
      }
    pistes.sort((a, b) => a[0] - b[0]);
    const choisies = [];
    for (const [y, p] of pistes) {
      if (choisies.length === 4) break;
      if (choisies.every(([, q]) => Math.abs(ecartAngle(q[0], p[0])) > 0.5 || Math.abs(q[1 + libre] - p[1 + libre]) > 0.6)) choisies.push([y, p]);
    }
    let mieux = [Infinity, null];
    for (const [y0, p] of choisies) {
      let y = y0;
      for (const pas of [10, 8, 6, 5, 4, 3, 3, 2, 2, 1, 1, 0.8]) y = this.descendre(p, pas * RAD, y);
      if (y < mieux[0]) mieux = [y, p];
    }
    return mieux;
  }

  /**
   * Trouve l'attitude. La première fois, partout ; ensuite, en suivant la précédente : le bras ne saute jamais d'une solution à l'autre.
   * Un geste ample peut l'avoir mené dans une impasse : il cherche alors ailleurs, de temps en temps, et y glisse en quelques images.
   * Une recherche coûte dix fois une image : tant que rien n'empire, on ne refait pas celle qui n'a rien donné.
   */
  resoudre() {
    const { x } = this;
    if (!this.pret) {
      x.set(this.chercher()[1]);
      this.pret = true;
      this.glisse = this.depuis = this.vain = 0;
    } else if (this.glisse) {
      for (let i = 0; i < 4; i++) x[i] += (i ? this.but[i] - x[i] : ecartAngle(this.but[0], x[0])) / this.glisse;
      this.glisse--;
      if (!this.glisse) this.descendre(x, 2.5 * RAD, this.evaluer(x));
    } else {
      let y = this.evaluer(x);
      for (const p of [2.5, 0.8]) y = this.descendre(x, p * RAD, y);
      this.depuis++;
      if (y > IMPASSE && this.depuis >= (y > 1.25 * this.vain ? REPIT.court : REPIT.long)) {
        const [autre, but] = this.chercher();
        this.depuis = 0;
        this.vain = autre < 0.4 * y ? 0 : y;
        if (!this.vain) {
          this.but = but;
          this.glisse = 8;
        }
      }
    }
    return this.evaluer(x);
  }
}
