/**
 * La plaine au bord du fleuve (à partir de la p. 11) : le gazon, la vallée tout autour, les gens couchés, assis ou debout,
 * et le cylindre de métal que chacun porte au poignet.
 *
 * Axes : le fleuve et le soleil levant vers -Z, les collines vers +Z. Couché sur le dos, la tête vers -X, on a les collines
 * à sa droite et le fleuve à sa gauche. Un mètre vaut un mètre près de nous ; la vallée est une toile à soixante mètres.
 */
import * as THREE from 'three';
import { creerAlea } from '../moteur/alea.js';
import { creerAdn, retoucher } from '../personnages/adn.js';
import { modelerFoule } from '../personnages/foule.js';
import { tendre, toucher } from '../personnages/prises.js';
import { materiaux } from '../styles/peinture/kit.js';

/** Direction d'où vient le soleil : bas, au-dessus de la rive opposée. */
const SOLEIL = [-3.2, 4.6, -5];
/**
 * Taille du cylindre, par rapport à l'asset. L'auteur le veut assez petit pour tenir dans une main (10,6 cm sur 18) :
 * tout passe par ce nombre. Son aspect définitif attend la description plus détaillée que le livre donnera plus loin.
 */
export const TAILLE = 0.24;
const BOUCLE = [-0.24 * TAILLE, 0.735 * TAILLE, 0];
/** De la main du bracelet à la boucle, en mètres. */
const BANDE = 0.185;
/** Le cylindre à pleine main, par le milieu : a.saisir('r', barre({ objet: cylindre, ...PLEINE_MAIN })). */
export const PLEINE_MAIN = { p: [0, 0.36, 0], rayon: 0.22 * TAILLE };
export const FLEUVE = 0;
export const COLLINES = Math.PI;
/** Tourne quelqu'un couché sur le dos ou assis : tête vers -X, pieds vers +X. */
export const COUCHE = Math.PI / 2;

const LIN = '#d3d4cc';
export const CALECON = { bas: { piece: 'calecon', couleur: LIN } };
export const TUNIQUE = { haut: { piece: 'tunique', couleur: LIN } };

/** Un anonyme de la plaine, chauve et glabre comme tous. origine : europe, afrique, asie. */
export function anonyme(graine, genre, { age = 24, clarte = 0.75, origine = 'europe' } = {}) {
  return retoucher(creerAdn(graine, { genre, tranche: age < 14 ? 'enfant' : 'jeune' }), {
    age,
    glabre: true,
    'teint.clarte': clarte,
    origines: { europe: 0, afrique: 0, asie: 0, [origine]: 1 },
    tenue: genre === 'h' && age > 14 ? CALECON : TUNIQUE,
  });
}
/** Ceux que l'on revoit d'une scène à l'autre. */
export const GENS = {
  blonde: anonyme('rang-7', 'f', { age: 22, clarte: 0.86 }),
  brun: anonyme('rang-2', 'h', { age: 25, clarte: 0.74 }),
  noire: anonyme('rang-3', 'f', { age: 23, clarte: 0.3, origine: 'afrique' }),
  grand: anonyme('rang-6', 'h', { age: 24, clarte: 0.24, origine: 'afrique' }),
  coreen: anonyme('rang-4', 'h', { age: 23, clarte: 0.7, origine: 'asie' }),
  menue: anonyme('rang-5', 'f', { age: 25, clarte: 0.64, origine: 'asie' }),
  pleureuse: anonyme('plaine-4', 'f', { age: 25, clarte: 0.72 }),
  enfant: anonyme('rang-9', 'f', { age: 10, clarte: 0.8 }),
};
const FIGURANTS = [GENS.blonde, GENS.brun, GENS.noire, GENS.grand, GENS.coreen, GENS.menue, GENS.enfant];

/**
 * Le décor. vues : les moitiés de la vallée que la caméra voit, [direction, angle] ; gazon : paramètres de l'herbe ;
 * dans : groupe qui porte tout le décor, pour le faire tourner sous qui court ; eau : distance du bord de l'eau, si la scène est près de la rive ; soleil : d'où vient la lumière, relativement à vers ; zenith : le ciel monte très haut.
 */
export function plaine(
  p,
  {
    vues = [[FLEUVE, 3.4]],
    gazon = {},
    eau = 0,
    vers = [0, 0.8, 0],
    soleil = SOLEIL,
    rayon = 3,
    carte = 2048,
    disque = true,
    dore = 0,
    zenith = false,
    bas = 0,
    dans = p.scene,
    ...tons
  } = {},
) {
  p.ambiance({ lumiere: '#fff3d6', ombre: '#5f77a6', penombre: 0.42, diffus: 0.2, ...tons });
  p.fond(dore ? { haut: '#fbe3a4', bas: '#f3cf86' } : { haut: '#7fb8d8', bas: '#cfe3df' });
  p.lumiere({ depuis: soleil.map((x, i) => x + vers[i]), vers, rayon, carte });
  p.poser('gazon', { dans, ...gazon, ...(eau ? { berge: eau } : {}) });
  if (zenith) {
    p.camera.far = 320; // sinon le haut du ciel serait coupé
    p.camera.updateProjectionMatrix();
  }
  for (const [v, arc] of vues) p.poser('vallee', { dans, pos: [0, bas, 0], vers: v, arc, soleil: disque, dore, zenith });
  if (eau)
    p.poser('eau', {
      dans,
      pos: [0, -0.55, -eau - 29],
      largeur: 120,
      profondeur: 58,
      brosse: 5,
      couleurs: ['#4fa58c', '#69b79c', '#3d9280', '#8accb0', '#2f8074'],
      reflets: ['#dff2dc', '#fff0c4'],
      courant: 0.6,
    });
}

/** Tourne un motif posé une seule fois en autant d'exemplaires qu'il y a de places : [Matrix4, …]. */
export function semerObjet(p, id, params, places, dans = p.scene) {
  if (!places.length) return;
  const modele = p.poser(id, { ...params, dans: new THREE.Group() });
  modele.updateMatrixWorld(true);
  const m = new THREE.Matrix4();
  modele.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.userData.partage = true;
    const mesh = new THREE.InstancedMesh(o.geometry, o.material, places.length);
    places.forEach((q, i) => mesh.setMatrixAt(i, m.multiplyMatrices(q, o.matrixWorld)));
    mesh.frustumCulled = false;
    dans.add(mesh);
    p.surLiberer(() => mesh.dispose());
  });
}

const GRANDEUR = new THREE.Vector3(TAILLE, TAILLE, TAILLE);
/** Repère d'un cylindre pendu par sa boucle en B, le bas écarté vers h (horizontal) ; il se couche à mesure que B descend. */
function pendre(m, B, h, haut = 0) {
  const c = Math.min(1, Math.max(0, (B.y - haut) / BOUCLE[1]));
  const s = Math.sqrt(1 - c * c);
  const y = new THREE.Vector3(-s * h.x, c, -s * h.z);
  const x = new THREE.Vector3(c * h.x, s, c * h.z);
  const z = new THREE.Vector3().crossVectors(x, y);
  m.makeBasis(x, y, z);
  return m.setPosition(B.clone().addScaledVector(x, -BOUCLE[0]).addScaledVector(y, -BOUCLE[1])).scale(GRANDEUR);
}

/** Hauteur du poignet gauche selon la pose : le cylindre pend plus ou moins couché. */
const POIGNET = { allonge: 0, platVentre: 0, dormirCote: 0, surUnCoude: 0.05, assisSol: 0.22, genouxContreSoi: 0.25, aGenoux: 0.45, plainte: 0.35, implorer: 0.95 };

/**
 * Sème des gens immobiles, peints comme les acteurs mais légers. A plus de quatre mètres de la caméra : leurs yeux sont clos.
 * poses : { pose: part } ; zone : [x0, x1, z0, z1] ; pas : mètres entre deux personnes ; vides : [[x, z, rayon], …] où il n'y a personne ;
 * tourne : angle du regard, un nombre, ou null pour un angle au hasard ; cylindres : chacun a le sien ; remue : ils se balancent ;
 * dans, distance(x, z) : le groupe qui les porte, s'il tourne, et le plus près qu'ils passeront alors de la caméra.
 */
export async function semerGens(
  p,
  {
    poses = { allonge: 1 },
    zone = [-22, 22, 2, 40],
    pas = 2.4,
    vides = [],
    tourne = null,
    cylindres = false,
    graine = 'plaine',
    paliers = [7, 14, 24],
    remue = 0,
    plafond = 420,
    dans = p.scene,
    distance = null,
  } = {},
) {
  const A = creerAlea(`plaine/${graine}`);
  const noms = Object.keys(poses);
  const total = noms.reduce((s, n) => s + poses[n], 0);
  // Quatre corps au plus par pose : assez pour que personne ne se ressemble, assez peu pour un téléphone.
  const modeles = {};
  for (const [r, n] of noms.entries())
    modeles[n] = await modelerFoule([0, 1, 2, 3].map((i) => ({ adn: FIGURANTS[(i * 2 + r) % FIGURANTS.length], tenue: FIGURANTS[(i * 2 + r) % FIGURANTS.length].tenue, pose: n })));
  const lots = new Map();
  const boites = [];
  const [x0, x1, z0, z1] = zone;
  const camera = p.camera.position;
  let n = 0;
  for (let x = x0; x < x1; x += pas)
    for (let z = z0; z < z1; z += pas) {
      const [px, pz] = [x + A.entre(-0.42, 0.42) * pas, z + A.entre(-0.42, 0.42) * pas];
      let tirage = A() * total;
      const pose = noms.find((q) => (tirage -= poses[q]) < 0) ?? noms[0];
      const modele = modeles[pose][Math.floor(A() * 4) % 4];
      const rot = tourne === null ? A.entre(-Math.PI, Math.PI) : tourne + A.entre(-0.5, 0.5);
      const phase = A();
      const d = distance ? distance(px, pz) : Math.hypot(px - camera.x, pz - camera.z);
      if (d < 3.2 || n >= plafond || vides.some(([a, b, r]) => Math.hypot(px - a, pz - b) < r)) continue;
      n++;
      const niveau = d < paliers[0] ? 0 : d < paliers[1] ? 1 : d < paliers[2] ? 2 : 3;
      const geo = modele.niveaux[niveau];
      if (!lots.has(geo)) lots.set(geo, []);
      lots.get(geo).push({ px, pz, rot, phase, demi: modele.taille / 2 });
      if (cylindres) {
        const w = POIGNET[pose] ?? 0.6;
        const cote = new THREE.Vector3(Math.cos(rot), 0, -Math.sin(rot));
        boites.push(pendre(new THREE.Matrix4(), new THREE.Vector3(px, w, pz).addScaledVector(cote, w > 0.5 ? 0.3 : 0.42), cote));
      }
    }
  const tour = new THREE.Matrix4();
  const lever = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)); // le modèle est couché le long de x
  const bascule = new THREE.Matrix4();
  for (const [geo, gens] of lots) {
    const mesh = new THREE.InstancedMesh(geo, materiaux().coup, gens.length);
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    const placer = (t) =>
      gens.forEach((g, i) => {
        tour.makeRotationY(g.rot);
        if (remue) tour.multiply(bascule.makeRotationX(remue * (0.5 + 0.5 * Math.sin(t * (2 + g.phase) + g.phase * 9))));
        tour.multiply(bascule.makeTranslation(0, g.demi, 0)).multiply(lever);
        tour.elements[12] += g.px;
        tour.elements[14] += g.pz;
        mesh.setMatrixAt(i, tour);
      });
    placer(0);
    if (remue)
      p.action((t) => {
        placer(t);
        mesh.instanceMatrix.needsUpdate = true;
      });
    dans.add(mesh);
    p.surLiberer(() => mesh.dispose());
  }
  semerObjet(p, 'cylindre', { fin: false }, boites, dans);
}
/**
 * Attache le cylindre au poignet gauche de quelqu'un : le bracelet suit la main, le cylindre pend au bout de sa bande et
 * traîne au sol dès que le poignet est bas. vers(t) : direction où il s'écarte ; par défaut, vers le dehors du corps.
 * fixe(t) : place du cylindre, une Matrix4, quand il est tenu ou posé : il s'y met avant les corps, une main peut donc le saisir ;
 * la bande va alors du poignet à sa boucle.
 * ballant(t) : angle ajouté, en radians, quand il est secoué ; sol : hauteur du sol ; fin : touches fines ; ouvert : angle du couvercle.
 */
export function attacher(p, a, { vers = null, ballant = null, sol = 0, fin = true, fixe = null, ouvert = 0 } = {}) {
  const cylindre = p.poser('cylindre', { fin, ouvert });
  const bracelet = p.poser('bracelet');
  cylindre.matrixAutoUpdate = false;
  bracelet.matrixAutoUpdate = false;
  const [main, coude, B, h, y, z, x] = Array.from({ length: 7 }, () => new THREE.Vector3());
  const m = new THREE.Matrix4();
  if (fixe)
    p.action((t) => {
      cylindre.matrix.copy(fixe(t)).scale(GRANDEUR);
      cylindre.matrixWorldNeedsUpdate = true;
    });
  p.action(
    (t) => {
      a.os.get('hand_l').getWorldPosition(main);
      a.os.get('lowerarm_l').getWorldPosition(coude);
      z.subVectors(main, coude).normalize();
      main.addScaledVector(z, -0.035); // un peu au-dessus du poignet
      if (vers) h.set(...(typeof vers === 'function' ? vers(t) : vers));
      else h.set(1, 0, 0).transformDirection(a.objet.matrixWorld);
      h.y = 0;
      h.normalize();
      // La bande tire vers le bas, sauf tout près du sol, où elle part de côté.
      const chute = Math.min(BANDE, Math.max(0, main.y - sol - 0.012));
      B.copy(main).addScaledVector(h, Math.sqrt(BANDE * BANDE - chute * chute));
      B.y -= chute;
      if (fixe) B.set(-0.24, 0.735, 0).applyMatrix4(cylindre.matrix);
      else {
        pendre(m, B, h, sol);
        if (ballant) {
          const b = ballant(t);
          m.premultiply(new THREE.Matrix4().makeTranslation(-B.x, -B.y, -B.z));
          m.premultiply(new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(h.z, 0, -h.x), b));
          m.premultiply(new THREE.Matrix4().makeTranslation(B.x, B.y, B.z));
        }
        cylindre.matrix.copy(m);
      }
      // L'anneau entoure l'avant-bras (axe Z), la bande descend vers la boucle (-Y).
      y.subVectors(main, B).normalize();
      x.crossVectors(y, z).normalize();
      z.crossVectors(x, y);
      m.makeBasis(x, y, z).setPosition(main);
      // Quand le cylindre est tenu, elle se tend ou se détend un peu pour toujours finir à la boucle.
      if (fixe) m.scale(h.set(1, Math.min(1.25, Math.max(0.8, main.distanceTo(B) / BANDE)), 1));
      bracelet.matrix.copy(m);
      cylindre.matrixWorldNeedsUpdate = bracelet.matrixWorldNeedsUpdate = true;
    },
    { apres: true },
  );
  return { cylindre, bracelet };
}

/**
 * La main du bracelet, pendant que l'autre tient le cylindre : son poignet reste au bout de la bande, du côté `vers` de la boucle
 * (dans le monde) ; doigts, paume : comme pour tendre(), dans les axes de la personne.
 */
export function suivre(p, a, cylindre, { vers = [0, -1, 0], doigts = [0, 0.2, 1], paume = [-1, -0.3, 0], ...o } = {}) {
  const point = new THREE.Vector3();
  const pas = new THREE.Vector3(...vers).setLength(BANDE - 0.01);
  p.action(() => point.set(-0.24, 0.735, 0).applyMatrix4(cylindre.matrix).add(pas));
  a.saisir('l', tendre({ point, bout: 0, epaisseur: 0, doigts, paume, ...o }));
}

/** Quelqu'un debout, assis ou couché dans la plaine, avec son cylindre. Mêmes options que p.acteur, plus celles d'attacher. */
export async function present(p, qui, { cylindre = true, ...o } = {}) {
  const a = await p.acteur(qui, o);
  if (cylindre) attacher(p, a, cylindre === true ? { fin: false } : cylindre);
  return a;
}

/** Les mains sur le visage ou sur le crâne. s : 1 à gauche, -1 à droite. */
const VISAGE = {
  joue: (s) => toucher({ sur: s > 0 ? 'joueG' : 'joueD', coude: [0.7 * s, -1, 0.35] }),
  crane: (s) => toucher({ sur: 'crane', coude: [0.9 * s, -0.4, 0.3] }),
};
/** Pose les mains de quelqu'un sur son visage ou sur son crâne : 'joue', 'crane', ou rien. */
export function palper(a, { l = 'joue', r = 'crane' } = {}) {
  for (const [c, ou, s] of [
    ['l', l, 1],
    ['r', r, -1],
  ])
    if (ou) a.saisir(c, VISAGE[ou](s));
}
