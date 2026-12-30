/**
 * Expressions du visage : déforme la peau (et tout ce qui y est fixé) par muscles, en douceur.
 * Travaille sur le processeur, uniquement sur les sommets concernés et seulement quand quelque chose bouge.
 */
import { deformerCreux, normales } from './corps.js';
import { ajuster } from './habillage.js';

const deux = (nom, v) => ({ [nom.replace('*', 'G')]: v, [nom.replace('*', 'D')]: v });

/** Expressions prêtes à l'emploi ; chaque valeur est l'intensité d'un muscle (0 à 1). */
export const EXPRESSIONS = {
  neutre: { ...deux('sourcil*.haut', 0.16), ...deux('sourcil*.interne', 0.18), 'bouche.sourire': 0.1 },
  sourire: { 'bouche.sourire': 0.8, ...deux('oeil*.plisse', 0.22), ...deux('sourcil*.haut', 0.15), ...deux('sourcil*.interne', 0.25), ...deux('nez.leve*', 0.12) },
  sourireDents: { 'bouche.rictus': 0.78, 'bouche.sourire': 0.88, 'bouche.ouverte': 0.13, ...deux('oeil*.plisse', 0.16), ...deux('sourcil*.haut', 0.15) },
  rire: { 'bouche.rictus': 0.85, 'bouche.sourire': 0.4, 'bouche.ouverte': 0.16, ...deux('oeil*.plisse', 0.5), ...deux('sourcil*.haut', 0.35), ...deux('sourcil*.interne', 0.35) },
  fouRire: { 'bouche.rictus': 0.95, 'bouche.sourire': 0.6, 'bouche.ouverte': 0.5, ...deux('oeil*.plisse', 0.75), ...deux('sourcil*.haut', 0.5), ...deux('sourcil*.interne', 0.3) },
  tristesse: { 'bouche.triste': 0.75, ...deux('sourcil*.interne', 1), ...deux('paupiere*.fermee', 0.2), 'bouche.eversion': 0.25 },
  colere: { ...deux('sourcil*.bas', 1), ...deux('oeil*.plisse', 0.28), 'bouche.triste': 0.45, 'bouche.pincee': 0.2, ...deux('nez.dilate*', 0.7), 'nez.fronce': 0.45 },
  determination: { ...deux('sourcil*.bas', 0.9), ...deux('oeil*.grand', 0.75), 'bouche.pincee': 0.35, 'nez.fronce': 0.2, ...deux('nez.dilate*', 0.5) },
  peur: { ...deux('oeil*.grand', 1), ...deux('sourcil*.interne', 1), ...deux('sourcil*.haut', 0.5), 'bouche.parle': 0.7, 'bouche.triste': 0.3, 'cou.tendu': 0.35 },
  cri: {
    ...deux('oeil*.grand', 0.9),
    ...deux('sourcil*.interne', 1),
    ...deux('sourcil*.haut', 0.5),
    'bouche.ouverte': 0.52,
    'bouche.triste': 0.35,
    'cou.tendu': 0.6,
    ...deux('nez.dilate*', 0.4),
  },
  surprise: { ...deux('oeil*.grand', 0.9), ...deux('sourcil*.haut', 1), ...deux('sourcil*.interne', 0.9), 'bouche.avancee': 0.35, 'bouche.parle': 0.8, 'bouche.ouverte': 0.12 },
  degout: { 'nez.fronce': 0.9, ...deux('nez.leve*', 0.8), 'bouche.triste': 0.55, 'bouche.elevee': 0.25, ...deux('sourcil*.bas', 0.6), ...deux('oeil*.plisse', 0.4) },
  mefiance: { ...deux('oeil*.plisse', 0.4), 'sourcilG.bas': 0.7, 'sourcilD.haut': 0.7, 'sourcilD.interne': 0.3, 'bouche.triste': 0.25 },
  effort: { ...deux('sourcil*.bas', 0.8), ...deux('oeil*.plisse', 0.6), 'bouche.elevee': 0.55, 'nez.fronce': 0.45, ...deux('nez.dilate*', 0.5), 'cou.tendu': 0.6 },
  douleur: { ...deux('paupiere*.fermee', 0.75), ...deux('sourcil*.bas', 0.5), ...deux('sourcil*.interne', 0.8), 'bouche.elevee': 0.45, 'bouche.triste': 0.35, 'nez.fronce': 0.5 },
  fatigue: { ...deux('paupiere*.fermee', 0.42), ...deux('sourcil*.interne', 0.45), 'bouche.triste': 0.28 },
  concentration: { ...deux('sourcil*.bas', 0.5), ...deux('oeil*.plisse', 0.18), 'bouche.eversion': 0.2 },
  reverie: { ...deux('sourcil*.interne', 0.5), ...deux('sourcil*.haut', 0.22), ...deux('paupiere*.fermee', 0.14), 'bouche.sourire': 0.12 },
  sommeil: { ...deux('paupiere*.fermee', 1), ...deux('sourcil*.interne', 0.2), 'bouche.parle': 0.12 },
};

/** Sommets et faces que les expressions peuvent déplacer ; calculés une fois pour tous les personnages. */
export function zoneVisage(corps) {
  if (corps.zoneVisage) return corps.zoneVisage;
  const touche = new Uint8Array(corps.n);
  for (const i of corps.expressions.indices) touche[i] = 1;
  const quads = [];
  for (let i = 0; i < corps.faces.length; i += 4)
    if (touche[corps.faces[i]] || touche[corps.faces[i + 1]] || touche[corps.faces[i + 2]] || touche[corps.faces[i + 3]]) quads.push(i);
  const bord = new Uint8Array(corps.n);
  for (const i of quads) for (let k = 0; k < 4; k++) bord[corps.faces[i + k]] = 1;
  const affiches = [];
  corps.affichage.de.forEach((s, i) => bord[s] && affiches.push(i));
  corps.zoneVisage = {
    sommets: Uint32Array.from([...touche.keys()].filter((i) => touche[i])),
    quads: Uint32Array.from(quads),
    affiches: Uint32Array.from(affiches),
    bord: Uint32Array.from([...bord.keys()].filter((i) => bord[i])),
    touche,
  };
  return corps.zoneVisage;
}

export class Visage {
  /**
   * pieces : [{ piece, geometries }] fixées au visage (sourcils, cils, dents, langue).
   * mobiles : [{ geo, maj(geo, p, n) }] autres éléments à replacer quand la peau bouge (touches de peinture).
   */
  constructor(corps, neutre, geoCorps, pieces, mobiles = []) {
    this.corps = corps;
    this.neutre = neutre;
    this.p = new Float32Array(neutre);
    this.geo = geoCorps;
    this.pieces = pieces;
    this.mobiles = mobiles;
    this.cible = {};
    this.actuel = {};
    this.vitesse = 7;
    this.preparer();
  }

  preparer() {
    const { corps, geo } = this;
    const { affiches } = zoneVisage(corps);
    // Normales de départ, pour ne corriger que la différence dans la zone du visage.
    this.n0 = this.normalesZone(this.neutre);
    this.nor0 = new Float32Array(affiches.length * 3);
    affiches.forEach((i, k) => this.nor0.set(geo.attributes.normal.array.subarray(i * 3, i * 3 + 3), k * 3));
  }

  normalesZone(p) {
    const { corps } = this;
    const n = new Float32Array(corps.n * 3);
    const f = corps.faces;
    for (const i of corps.zoneVisage.quads) {
      const [a, b, c] = [f[i] * 3, f[i + 1] * 3, f[i + 2] * 3];
      const d = f[i + 3] === f[i] ? c : f[i + 3] * 3;
      const ux = p[c] - p[a];
      const uy = p[c + 1] - p[a + 1];
      const uz = p[c + 2] - p[a + 2];
      const vx = p[d] - p[b];
      const vy = p[d + 1] - p[b + 1];
      const vz = p[d + 2] - p[b + 2];
      const x = uy * vz - uz * vy;
      const y = uz * vx - ux * vz;
      const z = ux * vy - uy * vx;
      for (let k = 0; k < 4; k++) {
        const s = f[i + k] * 3;
        n[s] += x;
        n[s + 1] += y;
        n[s + 2] += z;
      }
    }
    return n;
  }

  /** Expression à atteindre : un nom de EXPRESSIONS ou un objet { muscle: intensité }. */
  exprimer(expression = 'neutre', intensite = 1) {
    const e = typeof expression === 'string' ? EXPRESSIONS[expression] : expression;
    if (!e) throw new Error(`Expression inconnue : ${expression}. Choix : ${Object.keys(EXPRESSIONS).join(', ')}`);
    this.cible = Object.fromEntries(Object.entries(e).map(([k, v]) => [k, v * intensite]));
  }

  /** plus : muscles ajoutés à cet instant (clignement, parole). dt nul : application immédiate. */
  maj(dt, plus = {}) {
    const k = dt > 0 ? 1 - Math.exp(-dt * this.vitesse) : 1;
    let change = false;
    const vu = {};
    for (const nom of new Set([...Object.keys(this.cible), ...Object.keys(this.actuel), ...Object.keys(plus)])) {
      const but = this.cible[nom] || 0;
      const base = this.base?.[nom] || 0;
      const suivant = Math.abs(but - base) < 0.002 ? but : base + (but - base) * k;
      const total = Math.min(1, suivant + (plus[nom] || 0));
      vu[nom] = { base: suivant, total };
      if (Math.abs(total - (this.actuel[nom] || 0)) > 0.001) change = true;
    }
    this.base = Object.fromEntries(
      Object.entries(vu)
        .map(([n, v]) => [n, v.base])
        .filter(([, v]) => v),
    );
    if (!change) return false;
    this.actuel = Object.fromEntries(
      Object.entries(vu)
        .map(([n, v]) => [n, v.total])
        .filter(([, v]) => v),
    );
    this.appliquer();
    return true;
  }

  appliquer() {
    const { corps, p, neutre, geo } = this;
    const { sommets, affiches } = corps.zoneVisage;
    for (const i of sommets) {
      p[i * 3] = neutre[i * 3];
      p[i * 3 + 1] = neutre[i * 3 + 1];
      p[i * 3 + 2] = neutre[i * 3 + 2];
    }
    for (const [nom, v] of Object.entries(this.actuel)) deformerCreux(p, corps.expressions, nom, v);
    // Recaler les paupières sur les globes avant de déplacer la peau et ses touches.
    this.ajusterPaupieres?.(p);
    const n1 = this.normalesZone(p);
    const pos = geo.attributes.position;
    const nor = geo.attributes.normal;
    const { de } = corps.affichage;
    for (let k = 0; k < affiches.length; k++) {
      const i = affiches[k];
      const s = de[i] * 3;
      for (let c = 0; c < 3; c++) pos.array[i * 3 + c] = p[s + c];
      const l0 = Math.hypot(this.n0[s], this.n0[s + 1], this.n0[s + 2]) || 1;
      const l1 = Math.hypot(n1[s], n1[s + 1], n1[s + 2]) || 1;
      const x = this.nor0[k * 3] + n1[s] / l1 - this.n0[s] / l0;
      const y = this.nor0[k * 3 + 1] + n1[s + 1] / l1 - this.n0[s + 1] / l0;
      const z = this.nor0[k * 3 + 2] + n1[s + 2] / l1 - this.n0[s + 2] / l0;
      const l = Math.hypot(x, y, z) || 1;
      nor.array[i * 3] = x / l;
      nor.array[i * 3 + 1] = y / l;
      nor.array[i * 3 + 2] = z / l;
    }
    pos.needsUpdate = nor.needsUpdate = true;
    for (const { piece, geometries } of this.pieces) {
      const q = ajuster(piece, p);
      const a = geometries[0].attributes.position;
      for (let i = 0; i < piece.sommet.length; i++) {
        const s = piece.sommet[i] * 3;
        a.array[i * 3] = q[s];
        a.array[i * 3 + 1] = q[s + 1];
        a.array[i * 3 + 2] = q[s + 2];
      }
      a.needsUpdate = true;
    }
    if (!this.mobiles.length) return;
    // Normales de tous les sommets du corps : celles du repos, corrigées là où le visage a bougé.
    this.nu ??= normales(neutre, corps.faces, 4);
    this.nuNeutre ??= new Float32Array(this.nu);
    for (const i of corps.zoneVisage.bord) {
      const s = i * 3;
      const l0 = Math.hypot(this.n0[s], this.n0[s + 1], this.n0[s + 2]) || 1;
      const l1 = Math.hypot(n1[s], n1[s + 1], n1[s + 2]) || 1;
      const v = [0, 1, 2].map((c) => this.nuNeutre[s + c] + n1[s + c] / l1 - this.n0[s + c] / l0);
      const l = Math.hypot(...v) || 1;
      for (let c = 0; c < 3; c++) this.nu[s + c] = v[c] / l;
    }
    for (const m of this.mobiles) m.maj(m.geo, p, this.nu);
  }
}
