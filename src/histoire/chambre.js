/**
 * La chambre des dormeurs (p. 7 à 9) : une grille sans fin de corps en suspens, entre des tiges rouges.
 * Le même décor sert à toutes les scènes ; chaque dormeur nommé par le texte y garde sa place.
 *
 * Axes : x le long des corps, tête vers +x ; y vers le haut ; z d'une rangée à l'autre. L'homme de Trieste est à l'origine.
 */
import * as THREE from 'three';
import { etager } from '../moteur/alea.js';
import { hasard } from '../moteur/mouvement.js';
import { creerAdn, retoucher } from '../personnages/adn.js';
import { Foule, modelerFoule } from '../personnages/foule.js';
import { sansFin } from '../styles/peinture/kit.js';
import { positionRepere } from '../personnages/contacts.js';
import { barre } from '../personnages/prises.js';
import { convoquer } from './personnages.js';

/** Pas de la grille : vingt centimètres entre la tête ou les pieds et la tige ; deux mètres d'un corps à celui du dessus. */
export const MAILLE = [2.2, 2.1, 2.4];
/** Durée d'un tour sur soi-même, en secondes (p. 9). */
export const TOUR = 10;
export const BRUME = '#bcc4c8';
/** La tige la plus proche de la tête du héros : à vingt centimètres, dans l'axe de son corps. */
export const TIGE = [1.1, 0, 0];
const RAYON_TIGE = 0.017;
/** Couleurs de la force invisible, quand il faut la montrer. */
export const FORCE = ['#ffffff', '#e8f2f6', '#cfe0ea'];

/** Places des dormeurs que le texte décrit : [case, identifiant]. */
export const PLACES = {
  'dormeuse-pale': [0, -1, 0],
  'dormeur-noir': [1, 0, 1],
  toscan: [0, 0, 1],
  asiatique: [0, 0, -1],
  nordique: [0, 0, -2],
  'sans-visage': [1, 1, 4],
  'quatre-doigts': [0, 0, 5],
};

const LIN = '#d3d4cc';
const CALECON = { bas: { piece: 'calecon', couleur: LIN } };
const TUNIQUE = { haut: { piece: 'tunique', couleur: LIN } };
/** Figurants : [graine, genre, âge, clarté du teint, origine]. Personne n'a plus de vingt-cinq ans. */
const FIGURANTS = [
  ['rang-1', 'f', 24, 0.86, 'europe'],
  ['rang-2', 'h', 25, 0.8, 'europe'],
  ['rang-3', 'f', 21, 0.3, 'afrique'],
  ['rang-4', 'h', 23, 0.7, 'asie'],
  ['rang-5', 'f', 25, 0.62, 'asie'],
  ['rang-6', 'h', 22, 0.22, 'afrique'],
  ['rang-7', 'f', 19, 0.93, 'europe'],
  ['rang-8', 'h', 25, 0.56, 'europe'],
  ['rang-9', 'f', 11, 0.8, 'europe'],
  ['rang-10', 'h', 9, 0.45, 'afrique'],
];
const figurant = ([graine, genre, age, clarte, origine]) => ({
  adn: retoucher(creerAdn(graine, { genre, tranche: age < 14 ? 'enfant' : 'jeune' }), {
    age,
    glabre: true,
    'teint.clarte': clarte,
    origines: { europe: 0, afrique: 0, asie: 0, [origine]: 1 },
  }),
  tenue: genre === 'h' && age > 14 ? CALECON : TUNIQUE,
});

const cle = (i, j, k) => `${i},${j},${k}`;
const NOMS = Object.keys(PLACES);
const PAR_CASE = new Map(NOMS.map((n, r) => [cle(...PLACES[n]), FIGURANTS.length + r]));

/** Angle d'un dormeur autour de son axe : 0, il regarde vers le haut. Tous tournent à la même allure, d'un rang à l'autre en léger décalage. */
export const angleDe = (i, j, k, t) => ((t / TOUR + 0.11 * i + 0.045 * j + 0.07 * k + 0.13 * (hasard(i * 31 + k * 7, j) - 0.5)) % 1) * Math.PI * 2;

/** Personnage couché dans l'air : y du corps → x, regard → y. */
const COUCHE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));

/** Couleurs du lieu : une lumière vive qui vient de partout. couleurs : tons de la voûte, quand elle change le temps d'une image. */
export function eclairerVide(p, { depuis = [0.9, 3.2, 1.8], vers = [0, 0, 0], rayon = 1.7, carte = 1024, couleurs = null, brume = BRUME, ...tons } = {}) {
  p.ambiance({ lumiere: '#fcfaf1', ombre: '#7f89ab', penombre: 0.5, diffus: 0.3, ...tons });
  p.fond(brume, [brume, 4, 42]);
  p.lumiere({ depuis: depuis.map((x, i) => x + vers[i]), vers, rayon, carte });
  const voute = p.poser('vide', couleurs ? { couleurs } : {});
  p.action(() => voute.position.copy(p.camera.position), { apres: true });
  return voute;
}

/**
 * Remplit l'image de dormeurs et de tiges.
 * sauf : cases tenues par un acteur ou laissées vides ; chute(i, k, t) : mètres dont la colonne est descendue ;
 * portee : distance où tout se fond dans le gris ; paliers : voir Foule ; tiges, dormeurs : faux pour s'en passer ;
 * sansTiges : [i, k] des tiges à retirer parce qu'elles barrent la vue (tige en x = (i + 0,5) pas, z = k pas).
 * p.retraits en ajoute quand le plan est repris sous un autre angle : { vides: [case, …], sansTiges: [[i, k], …] }.
 */
export async function chambre(
  p,
  { sauf = [[0, 0, 0]], chute = null, portee = 38, paliers = [4.6, 11, 21], tiges = true, sansTiges = [], dormeurs = true, marge = 1.4, decal = [0, 0, 0] } = {},
) {
  const vides = new Set([...sauf, ...(p.retraits.vides ?? [])].map((c) => cle(...c)));
  if (dormeurs) {
    const modeles = await modelerFoule([
      ...FIGURANTS.map(figurant),
      ...NOMS.map((n) => {
        const { adn } = convoquer(n, p.moment);
        return { adn, tenue: adn.tenue };
      }),
    ]);
    const [MX, MY, MZ] = MAILLE;
    /** Une colonne qui descend : la case fixe j montre successivement les dormeurs venus d'en haut. */
    const rang = (i, j, k, t) => {
      const d = chute?.(i, k, t) || 0;
      const n = Math.floor(d / MY);
      return [j + n, d - n * MY];
    };
    const foule = new Foule(modeles, {
      maille: MAILLE,
      portee,
      paliers,
      marge,
      qui(i, j, k, t) {
        const [r] = rang(i, j, k, t);
        if (vides.has(cle(i, r, k))) return -1;
        return PAR_CASE.get(cle(i, r, k)) ?? Math.floor(etager(Math.floor(hasard(i * 13 + k * 101, r * 17) * 997)) * FIGURANTS.length);
      },
      place(i, j, k, t, s) {
        const [r, reste] = rang(i, j, k, t);
        s[0] = i * MX + decal[0];
        s[1] = j * MY - reste + decal[1];
        s[2] = k * MZ + decal[2];
        s[3] = angleDe(i, r, k, t);
      },
    });
    p.scene.add(foule.objet);
    p.action((t) => foule.maj(p.camera, t), { apres: true });
    p.surLiberer(() => foule.liberer());
  }
  if (tiges) dresserTiges(p, { portee, decal, sauf: sansTiges });
}

/** Tiges rouges : peintes de près, simples filets au loin. defile(t) : mètres dont elles montent (quand la caméra tombe avec quelqu'un). */
export function dresserTiges(p, { portee = 38, pres = 6.5, decal = [0, 0, 0], sauf = [], defile = null } = {}) {
  const [MX, , MZ] = MAILLE;
  const L = 4.2;
  const modele = p.poser('tige', { longueur: L, dans: new THREE.Group() });
  const vides = new Set([...sauf, ...(p.retraits.sansTiges ?? [])].map(([i, k]) => `${i},${k}`));
  const proches = [];
  const loin = [];
  for (let i = -Math.ceil(portee / MX) - 1; i <= portee / MX; i++)
    for (let k = -Math.ceil(portee / MZ); k <= portee / MZ; k++) {
      if (vides.has(`${i},${k}`)) continue;
      const [x, z] = [(i + 0.5) * MX + decal[0], k * MZ + decal[2]];
      (Math.hypot(x - p.camera.position.x, z - p.camera.position.z) < pres ? proches : loin).push([x, z]);
    }
  const m = new THREE.Matrix4();
  const semer = (geo, materiau, places) => {
    const mesh = new THREE.InstancedMesh(geo, materiau, places.length);
    mesh.name = 'tiges';
    places.forEach((q, i) => mesh.setMatrixAt(i, m.makeTranslation(...q)));
    mesh.frustumCulled = false;
    p.scene.add(mesh);
    p.surLiberer(() => mesh.dispose());
    return mesh;
  };
  const N = 2;
  const milieu = Math.round(p.camera.position.y / L - 0.5);
  const groupes = [];
  modele.traverse((o) => {
    if (!o.isMesh || !proches.length) return;
    o.geometry.userData.partage = true;
    groupes.push(
      semer(
        o.geometry,
        o.material,
        proches.flatMap(([x, z]) => Array.from({ length: 2 * N + 1 }, (_, j) => [x, (j - N + milieu) * L, z])),
      ),
    );
  });
  // Au-delà des tronçons peints, et pour les tiges lointaines, un simple filet qui s'arrête au bord de l'image.
  const g = new THREE.CylinderGeometry(0.0155, 0.0155, 160, 5, 1, true).toNonIndexed();
  const n = g.attributes.position.count;
  const c = new THREE.Color('#c62325');
  g.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(
      new Float32Array(n * 3).map((_, i) => c.toArray()[i % 3]),
      3,
    ),
  );
  g.setAttribute(
    'aCoup',
    new THREE.Float32BufferAttribute(
      new Float32Array(n * 2).map((_, i) => (i % 2 ? 0 : 0.5)),
      2,
    ),
  );
  semer(
    g,
    sansFin(),
    [...loin, ...proches].map(([x, z]) => [x, 0, z]),
  );
  if (defile) p.action((t) => groupes.forEach((o) => (o.position.y = defile(t) % L)));
}

/**
 * Met quelqu'un en suspens dans une case : il tourne sur lui-même comme les autres.
 * angle(t) : son angle autour de x ; par défaut celui de sa case. Renvoie { a, axe } : l'acteur et le groupe qui tourne.
 */
export async function suspendre(p, qui, { place = PLACES[qui] ?? [0, 0, 0], pos = null, angle = null, geste = 'dormeur', ...o } = {}) {
  const axe = new THREE.Group();
  axe.position.set(...(pos ?? place.map((n, i) => n * MAILLE[i])));
  const couche = new THREE.Group();
  couche.quaternion.copy(COUCHE);
  axe.add(couche);
  p.scene.add(axe);
  const a = await p.acteur(qui, { geste, dans: couche, ...o });
  // Le corps est centré entre la tête et la pointe des pieds.
  const { sommet, pelvis } = a.sq.joints;
  a.objet.position.y = -(sommet.y + a.sq.sol - 0.05) / 2 + pelvis.y;
  a.regarder(null);
  const tourner = angle ?? ((t) => angleDe(...place, t));
  p.action((t) => (axe.rotation.x = tourner(t)));
  return { a, axe, couche };
}

/**
 * Met quelqu'un en suspens, une main tendue vers un point : son corps recule ou avance pour que le bout de ses doigts
 * reste à ecart(t) mètres de ce point. cote : 'r' ou 'l', la main tendue ; vers : le point (par défaut la tige la plus proche).
 */
export async function tendreVers(p, qui, { ecart, cote = 'r', vers = TIGE, geste = cote === 'l' ? 'tendreLaMainGauche' : 'tendreLaMain', angle = () => 0, ...o }) {
  const s = await suspendre(p, qui, { geste, angle, pos: [0, 0, 0], ...o });
  const doigt = s.a.os.get(`middle_03_${cote}`);
  const bout = new THREE.Vector3();
  p.action(
    (t) => {
      s.axe.updateWorldMatrix(true, true);
      doigt.getWorldPosition(bout);
      // Rayon de la tige, puis longueur de la dernière phalange.
      s.axe.position.x += vers[0] - RAYON_TIGE - 0.024 - ecart(t) - bout.x;
      s.axe.position.y += vers[1] - bout.y;
      s.axe.position.z += vers[2] - bout.z;
      s.axe.updateWorldMatrix(true, true);
    },
    { apres: true },
  );
  return s;
}

/**
 * Lignes de force entre ses doigts et la tige. ecart(t) : la distance qui les sépare, en mètres ; plus il approche, plus elles se tassent.
 */
export function tasser(p, ecart, { vers = TIGE, rayon = 0.2, ...o } = {}) {
  const champ = p.poser('champ', { pos: vers, rayon, couleurs: FORCE, ...o });
  p.action((t) => {
    const e = (ecart(t) / rayon) * 0.92;
    champ.scale.set(e, 1, e);
  });
}

/** Un éclat posé sur un endroit du corps, tourné vers la caméra ; recul : mètres dont il passe derrière ce corps. */
export function battement(p, a, repere, { ecart = [0, 0, 0], recul = 0, ...options }) {
  const g = p.poser('eclat', options);
  p.action(
    () => {
      g.quaternion.copy(p.camera.quaternion);
      g.position.set(0, 0, -recul).applyQuaternion(g.quaternion).add(positionRepere(a, repere)).add({ x: ecart[0], y: ecart[1], z: ecart[2] });
    },
    { apres: true },
  );
  return g;
}

/** Met quelqu'un debout dans le vide. pos : milieu du corps ; rot : direction du regard autour de la verticale (par défaut vers +x, face à la tige). */
export async function dresser(p, qui, { pos, rot = Math.PI / 2, ...o }) {
  const s = await suspendre(p, qui, { pos, angle: () => 0, ...o });
  s.couche.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot);
  return s;
}

/** Ferme une main sur une tige verticale. x, z : la tige ; y : hauteur de la main, un nombre ou une fonction du temps ; coude : vers où il pointe, le même pour les deux bras. */
export function empoigner(p, a, cote, { x = TIGE[0], z = TIGE[2], y, coude = [1, -0.8, -0.2] }) {
  const s = cote === 'l' ? 1 : -1;
  const point = new THREE.Vector3(x, 0, z);
  const hauteur = typeof y === 'function' ? y : () => y;
  p.action((t) => (point.y = hauteur(t)));
  a.saisir(cote, barre({ point, axes: 'monde', rayon: RAYON_TIGE, coude: [coude[0] * s, coude[1], coude[2]] }));
  return point;
}
