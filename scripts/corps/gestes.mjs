// Extrait de la base « Héros » (Quaternius, CC0) le squelette au repos et les gestes, dans un format compact.
//   node scripts/corps/gestes.mjs <superhero-male.glb> <ual-standard.glb>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const [corps, gestes] = process.argv.slice(2);
if (!corps || !gestes) {
  console.error('usage : node scripts/corps/gestes.mjs <superhero-male.glb> <ual-standard.glb>');
  process.exit(1);
}
await MeshoptDecoder.ready;

const LIRE = {
  5120: ['getInt8', 1, 127],
  5121: ['getUint8', 1, 255],
  5122: ['getInt16', 2, 32767],
  5123: ['getUint16', 2, 65535],
  5125: ['getUint32', 4, 1],
  5126: ['getFloat32', 4, 1],
};
const N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

function lireGlb(fichier) {
  const b = fs.readFileSync(fichier);
  const n = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + n).toString());
  const bin = b.subarray(28 + n);
  const vues = j.bufferViews.map((v) => {
    const e = v.extensions?.EXT_meshopt_compression;
    if (!e) return bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    const sortie = new Uint8Array(e.count * e.byteStride);
    MeshoptDecoder.decodeGltfBuffer(sortie, e.count, e.byteStride, bin.subarray(e.byteOffset || 0, (e.byteOffset || 0) + e.byteLength), e.mode, e.filter || 'NONE');
    return sortie;
  });
  const acces = (i) => {
    const a = j.accessors[i];
    const c = N[a.type];
    const [methode, octets, div] = LIRE[a.componentType];
    const v = j.bufferViews[a.bufferView];
    const pas = v.extensions?.EXT_meshopt_compression?.byteStride || v.byteStride || c * octets;
    const s = vues[a.bufferView];
    const dv = new DataView(s.buffer, s.byteOffset + (a.byteOffset || 0));
    const t = new Float64Array(a.count * c);
    for (let k = 0; k < a.count; k++) for (let q = 0; q < c; q++) t[k * c + q] = dv[methode](k * pas + q * octets, true) / (a.normalized ? div : 1);
    return t;
  };
  return { j, acces };
}

const arrondi = (l, k = 1e6) => l.map((x) => Math.round(x * k) / k);

// --- squelette au repos
const { j } = lireGlb(corps);
const parent = [];
j.nodes.forEach((nd, i) => (nd.children || []).forEach((c) => (parent[c] = i)));
const monde = [];
const matrice = (i) => {
  if (monde[i]) return monde[i];
  const nd = j.nodes[i];
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...(nd.translation || [0, 0, 0])),
    new THREE.Quaternion(...(nd.rotation || [0, 0, 0, 1])),
    new THREE.Vector3(...(nd.scale || [1, 1, 1])),
  );
  return (monde[i] = parent[i] != null ? matrice(parent[i]).clone().multiply(m) : m);
};
const os = [];
const visiter = (i) => {
  const m = matrice(i);
  const nd = j.nodes[i];
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  m.decompose(p, q, new THREE.Vector3());
  if (j.skins[0].joints.includes(i))
    os.push({ nom: nd.name, parent: j.skins[0].joints.includes(parent[i]) ? j.nodes[parent[i]].name : null, p: arrondi(p.toArray()), q: arrondi(q.toArray()) });
  (nd.children || []).forEach(visiter);
};
j.nodes.forEach((_, i) => parent[i] == null && visiter(i));
fs.writeFileSync(path.join(ICI, 'squelette-base.json'), `[\n${os.map((o) => JSON.stringify(o)).join(',\n')}\n]\n`);
console.log('squelette :', os.length, 'os');

// --- gestes : rotations locales à 30 images par seconde, translation du bassin et de la racine
const FR = {
  A_TPose: 'poseT',
  Crouch_Fwd_Loop: 'marcheAccroupie',
  Crouch_Idle_Loop: 'accroupi',
  Dance_Loop: 'danse',
  Death01: 'chuteFinale',
  Driving_Loop: 'conduite',
  Fixing_Kneeling: 'reparerAGenoux',
  Hit_Chest: 'coupTorse',
  Hit_Head: 'coupTete',
  Idle_Loop: 'attente',
  Idle_Talking_Loop: 'discussion',
  Idle_Torch_Loop: 'attenteTorche',
  Interact: 'interagir',
  Jog_Fwd_Loop: 'footing',
  Jump_Land: 'atterrissage',
  Jump_Loop: 'enLAir',
  Jump_Start: 'saut',
  PickUp_Table: 'ramasserTable',
  Pistol_Aim_Down: 'viseBas',
  Pistol_Aim_Neutral: 'viseDroit',
  Pistol_Aim_Up: 'viseHaut',
  Pistol_Idle_Loop: 'attenteArme',
  Pistol_Reload: 'recharge',
  Pistol_Shoot: 'tir',
  Punch_Cross: 'directDroit',
  Punch_Jab: 'directGauche',
  Push_Loop: 'pousser',
  Roll: 'roulade',
  Sitting_Enter: 'sAsseoir',
  Sitting_Exit: 'seLever',
  Sitting_Idle_Loop: 'assis',
  Sitting_Talking_Loop: 'assisDiscussion',
  Spell_Simple_Enter: 'sortDebut',
  Spell_Simple_Exit: 'sortFin',
  Spell_Simple_Idle_Loop: 'sortTenu',
  Spell_Simple_Shoot: 'sortLance',
  Sprint_Loop: 'sprint',
  Swim_Fwd_Loop: 'nage',
  Swim_Idle_Loop: 'surPlace',
  Sword_Attack: 'coupEpee',
  Sword_Idle: 'gardeEpee',
  Walk_Formal_Loop: 'marcheDigne',
  Walk_Loop: 'marche',
};
const g = lireGlb(gestes);
const noms = os.map((o) => o.nom);
const clips = {};
const quats = [];
const trans = [];
let image = 0;
const lireA = (temps, val, c, t) => {
  let k = 0;
  while (k < temps.length - 2 && temps[k + 1] <= t) k++;
  const d = temps[k + 1] - temps[k];
  const f = temps.length < 2 || d <= 0 ? 0 : Math.min(1, Math.max(0, (t - temps[k]) / d));
  const a = Array.from(val.subarray(k * c, k * c + c));
  if (!f) return a;
  const b = Array.from(val.subarray((k + 1) * c, (k + 1) * c + c));
  if (c === 4) return new THREE.Quaternion(...a).slerp(new THREE.Quaternion(...b), f).toArray();
  return a.map((x, i) => x + (b[i] - x) * f);
};
for (const an of g.j.animations) {
  const pistes = an.channels.map((c) => ({
    os: g.j.nodes[c.target.node].name,
    chemin: c.target.path,
    t: g.acces(an.samplers[c.sampler].input),
    v: g.acces(an.samplers[c.sampler].output),
  }));
  const duree = Math.max(...pistes.map((p) => p.t[p.t.length - 1]));
  const n = an.name === 'A_TPose' ? 1 : Math.max(2, Math.round(duree * 30) + 1);
  clips[FR[an.name] || an.name] = { source: an.name, debut: image, images: n, duree: +duree.toFixed(4), boucle: /Loop|Idle|TPose/.test(an.name) };
  for (let k = 0; k < n; k++) {
    const t = n > 1 ? (k / (n - 1)) * duree : 0;
    for (const nom of noms) {
      const p = pistes.find((x) => x.os === nom && x.chemin === 'rotation');
      const q = p ? lireA(p.t, p.v, 4, t) : j.nodes.find((x) => x.name === nom).rotation || [0, 0, 0, 1];
      const l = Math.hypot(...q) * (q[3] < 0 ? -1 : 1);
      quats.push(...q.slice(0, 3).map((x) => Math.round((x / l) * 32767)));
    }
    for (const nom of ['root', 'pelvis']) {
      const p = pistes.find((x) => x.os === nom && x.chemin === 'translation');
      const v = p ? lireA(p.t, p.v, 3, t) : j.nodes.find((x) => x.name === nom).translation || [0, 0, 0];
      trans.push(...v.map((x) => Math.round(x * 5000)));
    }
  }
  image += n;
}
const bloc = (l, forme, pas) => {
  if (l.some((x) => Math.abs(x) > 32767)) throw new Error('Valeur trop grande pour 16 bits : augmenter le pas');
  const q = Uint16Array.from(l, (x) => x & 0xffff);
  const o = new Uint8Array(q.length * 2);
  q.forEach((x, i) => ((o[i] = x & 255), (o[i + q.length] = x >> 8)));
  return { t: 'i16', n: forme, pas, b: Buffer.from(o).toString('base64') };
};
// Rangement par os puis par image : les valeurs voisines se ressemblent, la page se télécharge plus vite.
const parOs = [];
for (let o = 0; o < noms.length; o++) for (let c = 0; c < 3; c++) for (let k = 0; k < image; k++) parOs.push(quats[(k * noms.length + o) * 3 + c]);
const dossier = path.join(ICI, '../../public/corps');
fs.mkdirSync(dossier, { recursive: true });
fs.writeFileSync(
  path.join(dossier, 'gestes.json'),
  JSON.stringify({
    licence: 'Universal Animation Library, Quaternius (CC0) — voir docs/credits.md',
    ips: 30,
    os: noms,
    images: image,
    clips,
    rotations: bloc(parOs, [noms.length, 3, image], 1 / 32767),
    translations: bloc(trans, [image, 2, 3], 2e-4),
  }),
);
console.log('gestes :', Object.keys(clips).length, 'clips,', image, 'images,', Math.round(fs.statSync(path.join(dossier, 'gestes.json')).size / 1024), 'Ko');
