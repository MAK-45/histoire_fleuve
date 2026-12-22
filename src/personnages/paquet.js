/**
 * Paquet « corps » (public/corps/) : morphologies, garde-robe et gestes communs à tous les personnages.
 * Fabriqué par scripts/corps/, chargé une seule fois, à la première demande.
 */
import * as THREE from 'three';
import { ajouterCouture } from './couture.js';

const adresse = (nom) => new URL(`corps/${nom}`, globalThis.document?.baseURI ?? import.meta.url).href;

function octets(b64) {
  if (typeof Uint8Array.fromBase64 === 'function') return Uint8Array.fromBase64(b64);
  const s = atob(b64);
  const o = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
  return o;
}

/** Décode un bloc écrit par scripts/corps/preparer.py (quantifié, octets séparés, éventuellement différencié). */
export function decoder(bloc, { brut = false } = {}) {
  const o = octets(bloc.b);
  let a;
  if (bloc.t === 'i16' || bloc.t === 'u16') {
    const n = o.length / 2;
    a = bloc.t === 'i16' ? new Int16Array(n) : new Uint16Array(n);
    for (let i = 0; i < n; i++) a[i] = o[i] | (o[i + n] << 8);
  } else if (bloc.t === 'f32') a = new Float32Array(o.buffer, o.byteOffset, o.byteLength / 4).slice();
  else a = bloc.t === 'i8' ? new Int8Array(o.buffer, o.byteOffset, o.length) : o;
  if (bloc.delta) {
    const pas = bloc.n.slice(1).reduce((x, y) => x * y, 1);
    for (let i = pas; i < a.length; i++) a[i] += a[i - pas];
  }
  if (!bloc.pas || brut) return a;
  const f = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) f[i] = a[i] * bloc.pas;
  return f;
}

const suiveurs = new Set();
const recu = new Map();
/** Prévient à chaque morceau reçu : fn(octets reçus). Renvoie de quoi se désabonner. */
export function suivreChargement(fn) {
  suiveurs.add(fn);
  return () => suiveurs.delete(fn);
}

async function lireJson(nom) {
  const r = await fetch(adresse(nom));
  if (!r.ok) throw new Error(`${nom} : ${r.status}`);
  if (!r.body?.getReader) return r.json();
  const lecteur = r.body.getReader();
  const decodeur = new TextDecoder();
  let texte = '';
  let n = 0;
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    n += value.length;
    texte += decodeur.decode(value, { stream: true });
    recu.set(nom, n);
    const total = [...recu.values()].reduce((x, y) => x + y, 0);
    for (const f of suiveurs) f(total);
  }
  return JSON.parse(texte + decodeur.decode());
}

function preparerCorps(j) {
  const sommets = decoder(j.sommets);
  const uv = decoder(j.uv);
  const faces = decoder(j.faces);
  const facesUv = decoder(j.facesUv);
  // Un sommet affiché par couple (position, uv) : les coutures de la texture sont dédoublées.
  const cles = new Map();
  const de = [];
  const uvs = [];
  const quads = new Uint32Array(faces.length);
  for (let i = 0; i < faces.length; i++) {
    const cle = faces[i] * 65536 + facesUv[i];
    let k = cles.get(cle);
    if (k === undefined) {
      k = de.length;
      cles.set(cle, k);
      de.push(faces[i]);
      uvs.push(uv[facesUv[i] * 2], uv[facesUv[i] * 2 + 1]);
    }
    quads[i] = k;
  }
  const g = j.globales;
  const [nCibles, nComp] = g.coef.n;
  return {
    sommets,
    n: sommets.length / 3,
    faces,
    affichage: { de: Uint32Array.from(de), uv: new Float32Array(uvs), quads },
    collant: decoder(j.collant),
    jupe: decoder(j.jupe),
    globales: {
      mots: g.mots.map((m) => m.split('-')),
      coef: decoder(g.coef),
      nCibles,
      nComp,
      pas: g.composantes[0].pas,
      composantes: g.composantes.map((c) => decoder(c, { brut: true })),
    },
    traits: { table: j.traits.table, indices: decoder(j.traits.indices), deltas: decoder(j.traits.deltas) },
    expressions: { table: j.expressions.table, indices: decoder(j.expressions.indices), deltas: decoder(j.expressions.deltas) },
    masques: decoder(j.masques),
    occlusion: decoder(j.occlusion),
    os: j.os,
    joints: j.joints,
    peau: { os: decoder(j.peau.os), poids: decoder(j.peau.poids) },
  };
}

function preparerPiece(d) {
  return {
    ref: decoder(d.ref),
    poids: decoder(d.poids),
    ecart: decoder(d.ecart),
    echelles: d.echelles,
    sommet: decoder(d.sommet),
    uv: decoder(d.uv),
    tissu: d.tissu,
    caches: d.caches ? decoder(d.caches) : new Uint16Array(0),
    panneaux: d.panneaux.map((p) => ({ nom: p.nom, matiere: p.matiere, index: decoder(p.index) })),
  };
}

function preparerGestes(j) {
  const [nOs, , nImages] = j.rotations.n;
  return { ...j, nOs, nImages, rotations: decoder(j.rotations), translations: decoder(j.translations) };
}

let promesse = null;
/** @returns {Promise<{corps: object, garderobe: object, gestes: object, images: object}>} */
export function chargerPaquet() {
  promesse ??= Promise.all(['corps.json', 'garde-robe.json', 'gestes.json', 'images.json'].map(lireJson)).then(([c, g, a, images]) => {
    const garderobe = {};
    for (const [famille, table] of Object.entries(g)) {
      if (typeof table !== 'object') continue;
      garderobe[famille] = {};
      // Décodage paresseux : on n'ouvre une pièce que lorsqu'un personnage la porte.
      for (const [nom, d] of Object.entries(table)) {
        let piece = null;
        Object.defineProperty(garderobe[famille], nom, { enumerable: true, get: () => (piece ??= { nom, famille, ...preparerPiece(d) }) });
      }
    }
    const corps = preparerCorps(c);
    return { corps, garderobe: ajouterCouture(garderobe, corps), gestes: preparerGestes(a), images };
  });
  promesse.catch(() => (promesse = null));
  return promesse;
}

const textures = new Map();
const chargeur = new THREE.TextureLoader();
/** Texture partagée du paquet. couleur : vraie image en couleurs (sinon données ou niveaux de gris). */
export function texture(nom, { couleur = false } = {}) {
  const cle = `${nom}|${couleur}`;
  if (!textures.has(cle)) {
    textures.set(
      cle,
      chargeur
        .loadAsync(adresse(nom))
        .catch(() => {
          throw new Error(`Image introuvable : corps/${nom}`);
        })
        .then((t) => {
          t.colorSpace = couleur ? THREE.SRGBColorSpace : THREE.NoColorSpace;
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.anisotropy = 8;
          t.userData.partage = true;
          return t;
        }),
    );
    textures.get(cle).catch(() => textures.delete(cle));
  }
  return textures.get(cle);
}
