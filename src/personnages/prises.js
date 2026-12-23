/**
 * Les façons de tenir et de toucher : ce que l'on donne à a.saisir(cote, …). Chacune règle la paume, les doigts et le jeu laissé
 * au bras ; la scène dit seulement où est la chose et comment elle est tournée.
 *
 *   a.saisir('r', barre({ objet: lance, p: [0, 1.1, 0], axe: [0, 1, 0], rayon: 0.015 }));
 *   a.saisir('l', bord({ objet: barque, p: [0.4, 0.5, 0], dehors: [1, 0, 0], epaisseur: 0.04 }));
 *   a.saisir('r', plat({ point: new THREE.Vector3(0, 0.74, 0.3) }));
 *   a.saisir('l', toucher({ qui: lea, sur: 'epauleD' }));
 *   a.saisir('lr', toucher({ sur: 'joueG' }));       // les deux mains, la droite en miroir de la gauche
 *
 * Où : { objet, p } (l'objet peut bouger, la main le suit), { point } (un Vector3 que l'on peut déplacer), ou un repère du corps (sur).
 * Les directions se donnent dans les axes de l'objet, sinon dans ceux du personnage.
 * Partout : coude (vers où il pointe), evite (autres personnages à ne pas traverser), ecart (mètres), force : de 0, le bras du geste, à 1,
 * la main sur la chose. Changée dans une action, elle fait venir la main, puis la fait repartir : prise.force = lisse(0.5, 1.3, t).
 */
import * as THREE from 'three';

const oppose = (v) => v.map((x) => -x);

const autreCote = (nom) => nom.replace(/[GD]$|_[lr]$/, (x) => ({ G: 'D', D: 'G', _l: '_r', _r: '_l' })[x]);
/**
 * La prise de la main droite quand la gauche fait `cible` : ce qui est à gauche passe à droite, x change de signe (voir contacts.js).
 * Point, tableaux et force restent partagés : les changer dans une action déplace les deux mains.
 */
export const enMiroir = (prise) => {
  const { sur, membre } = prise;
  return {
    ...prise,
    get force() {
      return prise.force;
    },
    miroir: true,
    ...(sur && { sur: autreCote(sur) }),
    ...(membre && { membre: { ...membre, de: autreCote(membre.de), vers: autreCote(membre.vers) } }),
  };
};

/**
 * Le poing fermé sur une barre : manche, barreau, corde, rame, verre, bouteille, cylindre.
 * axe : direction de la barre ; rayon en mètres. pouce : 1, il est du côté où va l'axe (une lame, un verre), -1, de l'autre ;
 * sans rien dire, du côté où va l'axe, sauf si le bras y est mal.
 * La main tourne librement autour ; paume, facultative, dit de quel côté elle vient, et elle s'y tient. sauf : doigts qui restent tendus.
 */
export const barre = ({ rayon = 0.016, axe = [0, 1, 0], sauf = [], ...ou }) => ({ libre: 'barre', ...ou, axe, main: { barre: rayon, sauf } });

/**
 * Une chose ronde au creux de la main : pierre, fruit, balle, pommeau, bouton de porte. paume : de quel côté elle vient
 * ([0, 1, 0] : par-dessous, [0, -1, 0] : par-dessus) ; sans rien dire, au plus facile.
 */
export const boule = ({ rayon = 0.035, ...ou }) => ({ libre: 'boule', ...ou, main: { boule: rayon } });

/** Entre le pouce et l'index : cigarette, aiguille, bague, pièce, bouchée. p : l'endroit pincé ; axe : direction de l'objet, en travers des doigts. */
export const pincer = ({ rayon = 0.004, axe = [0, 1, 0], ...ou }) => ({ libre: 'barre', ...ou, axe, main: { pince: rayon } });

/** Un petit objet allongé qui prolonge la main et que l'on pointe : baguette, clef, télécommande, pistolet. p : l'endroit tenu ; axe : vers où il pointe. */
export const braquer = ({ rayon = 0.007, axe = [0, 0, 1], ...ou }) => ({ libre: 'barre', pouce: 1, ...ou, axe, main: { clef: rayon } });

/**
 * Un crayon, un stylo, un pinceau, comme pour écrire. p : là où on le pince, à trois ou quatre centimètres de la pointe ; axe : vers la
 * pointe. Il penche en arrière, du côté du bras qui écrit, d'une trentaine de degrés.
 */
export const plume = ({ rayon = 0.005, axe = [0, 0, -1], ...ou }) => ({ libre: 'barre', pouce: 1, ...ou, axe, main: { plume: rayon } });

/** La main sur un bord : plat-bord, dossier, rebord, haut d'un mur. dehors : du côté où descendent les doigts. */
export const bord = ({ epaisseur = 0.03, dehors = [1, 0, 0], haut = [0, 1, 0], ...ou }) => ({
  libre: 'bord',
  ...ou,
  doigts: dehors,
  paume: oppose(haut),
  main: { bord: epaisseur },
});

/** La main à plat sur une surface : table, sol, mur, porte. normale : vers où regarde la surface. */
export const plat = ({ normale = [0, 1, 0], ...ou }) => ({ libre: 'paume', ...ou, paume: oppose(normale), main: { plat: true } });

/**
 * La main posée sur un corps, le sien ou celui d'un autre (qui) ; sur : un repère de peau.js. Paume et doigts suivent la peau.
 * Pour l'approcher, la retirer, caresser : garder le tableau donné à ecart et le changer dans une action.
 */
export const toucher = ({ sur, main = { peau: true }, ...ou }) => ({ ...ou, sur, main });

/** Le dos de la main contre la peau : essuyer un front, une bouche, sentir une fièvre, une main derrière le dos. */
export const revers = ({ sur, ...ou }) => ({ epaisseur: -0.016, main: 'detendue', ...ou, sur, revers: true });

/**
 * La main en l'air : tendue, levée, écartée, ouverte pour parler. doigts, paume : des souhaits, qui cèdent au confort du bras ;
 * sans eux, la main prolonge le bras. main : sa forme. Le plus sûr est de la placer depuis le corps, elle le suit alors partout :
 * tendre({ sur: 'nez', ecart: [0.1, -0.1, 0.35] }), à trente-cinq centimètres devant les yeux.
 */
export const tendre = ({ main = 'detendue', ...ou }) => ({ libre: 'air', ...ou, main });

/** Du bout d'un doigt : effleurer une joue, une vitre, montrer sur une carte. avec : pouce, index, majeur… ; main : 'pointe', 'detendue'… */
export const effleurer = ({ avec = 'index', main = 'pointe', ...ou }) => ({ ...ou, avec, main });

/**
 * La main refermée sur un membre, le sien ou celui d'un autre (qui) : articulations de départ et d'arrivée, et part du chemin entre
 * les deux. Le pouce va du côté le plus facile ; pouce : 1, vers l'arrivée, -1, vers le départ.
 */
export const membre = ({ de = 'lowerarm_l', vers = 'hand_l', part = 0.8, ...ou }) => ({ libre: 'barre', ...ou, membre: { de, vers, part }, main: {} });

/**
 * La main dans la main de quelqu'un (qui), paume contre paume ; sa : laquelle des siennes, l ou r. face : vrai si les deux bras se font
 * face, bout à bout (poignée de main, main tendue à un enfant ou à qui se relève), faux s'ils pendent côte à côte.
 * L'autre avance d'abord la sienne : tendre({ …, main: 'prise' }), et entre en scène avant.
 */
export const serrerMain = ({ sa = 'r', face = true, ...ou }) => ({ libre: 'rien', main: 'prise', ...ou, paumeDe: { sa, face } });

/**
 * Les deux mains de part et d'autre d'une chose, paumes l'une vers l'autre : carton, ballon, plat, bol, visage d'un autre ; largeur 0 :
 * mains jointes. La même prise va aux deux : a.saisir('lr', entre({ objet: carton, p: [0, 0.15, 0], largeur: 0.4 })).
 * axe : d'une main à l'autre ; rond : la chose est bombée, les doigts s'arrondissent autour.
 */
export const entre = ({ largeur = 0, axe = [1, 0, 0], rond = false, ...ou }) => ({
  libre: 'paume',
  ...ou,
  entre: { largeur, axe },
  main: rond ? { galbe: largeur / 2 } : { plat: true },
});

/** Le poing, par les jointures : frapper à une porte, taper sur une table, donner un coup. normale : vers où regarde ce que l'on frappe. */
export const cogner = ({ normale = [0, 0, 1], ...ou }) => ({ jeu: [20, 20, 120], ...ou, doigts: oppose(normale), main: 'poing', jointures: true });

/** Un objet posé debout sur la paume ouverte, tournée vers le ciel. rayon : celui de son pied. */
export const porter = ({ rayon = 0.03, haut = [0, 1, 0], ...ou }) => ({ libre: 'paume', ...ou, paume: haut, main: { debout: rayon } });

const FACONS = { barre, boule, pincer, braquer, plume, bord, plat, porter, entre };
const GRANDEURS = ['rayon', 'largeur', 'epaisseur'];
/**
 * Un objet de la bibliothèque, pris par là où sa fiche dit qu'il se tient : a.saisir('r', prendre(pagaie, 'olive')). Sa taille dans la
 * scène (ech) est suivie. autres : ce que l'on change, { p: [0, 1, 0] } pour une main plus haut, coude, pouce…
 * Les prises d'un objet : npm run asset -- <mots>.
 */
export function prendre(objet, nom, autres = {}) {
  const { par, dans, pour: _, ...ou } = objet.userData.prises?.[nom] ?? {};
  if (!par)
    throw new Error(
      `${objet.name || 'Cet objet'} ne se prend pas par « ${nom} ». Choix : ${Object.keys(objet.userData.prises ?? {}).join(', ') || 'aucun ; ajouter prises à sa fiche'}.`,
    );
  const piece = dans ? objet.getObjectByName(dans) : objet;
  piece.updateWorldMatrix(true, false);
  const ech = tampon.setFromMatrixColumn(piece.matrixWorld, 0).length();
  for (const k of GRANDEURS) if (ou[k] !== undefined) ou[k] *= ech;
  return FACONS[par]({ objet: piece, ...ou, ...autres });
}

/** Milieu entre deux points mobiles, à recalculer dans une action de la scène. */
export const milieu = (a, b, t = 0.5, r = new THREE.Vector3()) => r.copy(a).lerp(b, t);

const tampon = new THREE.Vector3();
/**
 * Amène un objet : son point p (dans ses axes) vient en `cible`, un point du monde ; il garde son orientation. C'est la chose que l'on porte
 * au corps, et la main la suit. Dans une action : amener(verre, [0, 0.12, -0.034], positionRepere(a, 'bouche')).
 */
export function amener(objet, p, cible) {
  objet.updateWorldMatrix(true, false);
  tampon.fromArray(p).applyMatrix4(objet.matrixWorld);
  objet.position.add(objet.parent.worldToLocal(cible.clone()).sub(objet.parent.worldToLocal(tampon)));
}
