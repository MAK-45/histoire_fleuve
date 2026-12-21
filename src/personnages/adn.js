/**
 * L'ADN d'un personnage : tous ses traits, résolus à partir d'une graine.
 *
 * - Une même graine redonne toujours exactement la même personne.
 * - Chaque groupe (corps, visage, cheveux, signes, tenue) a son propre tirage : relancer les
 *   cheveux ne change pas le visage. relances = { cheveux: 2 } mémorise ces relances.
 * - Un personnage du livre est enregistré avec son ADN complet, pas seulement sa graine : il ne
 *   bougera pas même si ce fichier évolue.
 *
 * Module sans dépendance à Three.js, utilisable dans Node.
 */
import { creerAlea } from '../moteur/alea.js';
import { AGES, CHEVEUX, PALETTES, PEAUX, YEUX } from './listes.js';

export const VERSION_ADN = 1;
export const GROUPES = ['corps', 'visage', 'cheveux', 'signes', 'tenue'];

const arrondi = (x, n = 3) => Math.round(x * 10 ** n) / 10 ** n;

/**
 * @param {string|number} graine
 * @param {{ relances?: Record<string, number>, genre?: 'f'|'m'|'n', tranche?: keyof typeof AGES }} [options]
 */
export function creerAdn(graine, { relances = {}, genre, tranche } = {}) {
  const racine = creerAlea(`personnage/${graine}`);
  const flux = (nom) => racine.sous(`${nom}/${relances[nom] || 0}`);
  const adn = { version: VERSION_ADN, graine: String(graine), relances: { ...relances } };
  corps(adn, flux('corps'), genre, tranche);
  visage(adn, flux('visage'));
  cheveux(adn, flux('cheveux'));
  signes(adn, flux('signes'));
  tenue(adn, flux('tenue'));
  return adn;
}

/** Taille moyenne en mètres selon l'âge et le genre, d'après une courbe de croissance simplifiée. */
export function tailleMoyenne(age, genre) {
  const adulte = genre === 'm' ? 1.77 : genre === 'f' ? 1.65 : 1.71;
  if (age >= 18) return adulte - Math.max(0, age - 60) * 0.0016;
  const t = Math.max(0, age - 2) / 16;
  return 0.87 + (adulte - 0.87) * (1 - (1 - t) ** 1.25);
}

function corps(adn, r, genre, tranche) {
  const tirage = r.pondere([['f', 48], ['m', 48], ['n', 4]]);
  adn.genre = genre ?? tirage;
  const nom = tranche ?? r.pondere([['enfant', 13], ['ado', 10], ['adulte', 57], ['age', 20]]);
  adn.age = Math.round(AGES[nom].de + r() * (AGES[nom].a - AGES[nom].de));
  adn.taille = arrondi(tailleMoyenne(adn.age, adn.genre) * r.autour(1, 0.075), 2);
  adn.corpulence = arrondi(r.autour(0.02, 0.95), 2);
  adn.carrure = arrondi(r.autour(0, 0.9), 2);
}

function visage(adn, r) {
  const i = r.entier(0, PEAUX.length - 1);
  adn.peau = { teinte: PEAUX[i], rougeur: arrondi(r.entre(0.1, 0.9), 2) };
  adn.visage = {
    longueur: arrondi(r.autour(0, 1), 2),
    machoire: arrondi(r.autour(adn.genre === 'm' ? 0.25 : adn.genre === 'f' ? -0.25 : 0, 0.95), 2),
    menton: arrondi(r.autour(0, 1), 2),
    joues: arrondi(r.autour(adn.age < 14 ? 0.5 : 0, 0.9), 2),
    front: arrondi(r.autour(0, 0.9), 2),
  };
  adn.yeux = {
    couleur: r.pondere([[YEUX.brun, i > 4 ? 60 : 30], [YEUX.noir, i > 4 ? 30 : 6], [YEUX.noisette, 14], [YEUX.vert, i > 4 ? 2 : 13], [YEUX.bleu, i > 4 ? 1 : 22], [YEUX.gris, i > 4 ? 1 : 8], [YEUX.ambre, 4]]),
    taille: arrondi(r.autour(adn.age < 14 ? 0.35 : 0, 0.85), 2),
    ecart: arrondi(r.autour(0, 0.9), 2),
    inclinaison: arrondi(r.autour(0.05, 0.9), 2),
  };
  adn.sourcils = { epaisseur: arrondi(r.autour(adn.genre === 'm' ? 0.35 : -0.1, 0.8), 2), arc: arrondi(r.autour(0, 1), 2) };
  adn.nez = {
    longueur: arrondi(r.autour(adn.age < 14 ? -0.6 : 0, 0.9), 2),
    largeur: arrondi(r.autour(0, 0.95), 2),
    saillie: arrondi(r.autour(adn.age < 14 ? -0.5 : 0.05, 0.95), 2),
    retrousse: arrondi(r.autour(adn.age < 14 ? 0.4 : 0, 0.9), 2),
  };
  adn.bouche = { largeur: arrondi(r.autour(0, 0.9), 2), levres: arrondi(r.autour(adn.genre === 'f' ? 0.3 : -0.1, 0.8), 2) };
  adn.oreilles = { taille: arrondi(r.autour(0, 0.9), 2), decolle: arrondi(r.autour(0, 0.9), 2) };
}

function cheveux(adn, r) {
  const { genre, age } = adn;
  const f = genre === 'f';
  const coupe = r.pondere(
    f
      ? [['long', 15], ['ondule', 13], ['milong', 12], ['carre', 14], ['chignon', 11], ['queue', 12], ['tresses', age < 16 ? 16 : 4], ['boucle', 9], ['court', 5], ['afro', 5], ['raie', 2]]
      : [['court', 20], ['raie', 17], ['brosse', 10], ['boucle', 13], ['afro', 5], ['milong', 8], ['rase', 9], ['long', 3], ['degarni', age > 40 ? 16 : 0], ['chauve', age > 35 ? 8 : 0], ['chignon', 2]],
  );
  const claire = PEAUX.indexOf(adn.peau.teinte) < 4;
  let couleur = r.pondere([
    ['noir', claire ? 9 : 48], ['brunFonce', 20], ['brun', 22], ['chatain', claire ? 22 : 7], ['blondFonce', claire ? 13 : 1],
    ['blond', claire ? 11 : 1], ['roux', claire ? 8 : 1], ['auburn', 5], ['bleu', age > 13 && age < 45 ? 1.4 : 0], ['rose', age > 13 && age < 45 ? 1.4 : 0],
  ]);
  if (age > 48 && r.chance((age - 45) / 26)) couleur = age > 68 && r.chance(0.6) ? 'blanc' : 'gris';
  adn.cheveux = {
    coupe,
    couleur: CHEVEUX[couleur],
    raie: arrondi(r.pondere([[0, 2], [-0.6, 4], [0.6, 4]]) + r.entre(-0.15, 0.15), 2),
    volume: arrondi(r.autour(0, 0.9), 2),
    frange: ['chauve', 'degarni', 'rase', 'brosse', 'chignon'].includes(coupe) ? false : r.chance(0.36),
  };
  const barbe = genre !== 'f' && age > 19 ? r.pondere([['aucune', 46], ['naissante', 15], ['moustache', 9], ['bouc', 7], ['barbe', 17], ['longue', 6]]) : 'aucune';
  adn.pilosite = { type: barbe, couleur: adn.cheveux.couleur };
}

function signes(adn, r) {
  const claire = PEAUX.indexOf(adn.peau.teinte) < 4;
  const lunettes = r.chance(adn.age > 45 ? 0.42 : 0.16);
  adn.signes = {
    rousseur: claire && r.chance(0.3) ? arrondi(r.entre(0.3, 1), 2) : 0,
    rides: arrondi(Math.max(0, Math.min(1, (adn.age - 38) / 34 + r.entre(-0.1, 0.1))), 2),
    lunettes: lunettes ? r.choix(['rondes', 'carrees']) : 'aucune',
    cicatrice: r.chance(0.04),
    grain: r.chance(0.12) ? arrondi(r.entre(-1, 1), 2) : 0,
  };
}

function tenue(adn, r) {
  const [haut, second, veste, bas, chaussures, accent] = r.choix(PALETTES);
  const f = adn.genre === 'f';
  const typeBas = r.pondere(f ? [['pantalon', 50], ['jupe', 16], ['robe', 20], ['short', 7], ['salopette', 7]] : [['pantalon', 78], ['short', adn.age < 14 ? 18 : 6], ['salopette', 9]]);
  const typeHaut = r.pondere([['tshirt', 18], ['mariniere', 13], ['chemise', 24], ['pull', 28], ['roule', 12]]);
  const typeVeste = typeBas === 'salopette' ? 'aucune' : r.pondere([['aucune', 44], ['manteau', 15], ['cire', 9], ['veste', 20], ['gilet', 12]]);
  const coiffe = r.pondere([['aucune', 74], ['bonnet', 9], ['casquette', 7], ['chapeau', 5], ['beret', 5]]);
  adn.tenue = {
    haut: { type: typeHaut, couleur: haut, second },
    veste: { type: typeVeste, couleur: veste },
    bas: { type: typeBas, couleur: typeBas === 'robe' ? haut : bas },
    chaussures: { type: r.pondere([['bottines', 34], ['bottes', 12], ['baskets', 32], ['souliers', 22]]), couleur: chaussures },
    coiffe: { type: coiffe, couleur: accent },
    echarpe: r.chance(0.18),
    accent,
  };
}

/** Applique des retouches manuelles, par exemple { cheveux: { couleur: '#b4511f' } }. */
export function retoucher(adn, retouches) {
  const copie = structuredClone(adn);
  for (const [cle, valeur] of Object.entries(retouches)) {
    if (valeur && typeof valeur === 'object' && !Array.isArray(valeur) && copie[cle] && typeof copie[cle] === 'object') copie[cle] = retoucher(copie[cle], valeur);
    else copie[cle] = valeur;
  }
  return copie;
}

/** Phrase courte qui décrit la personne : légende, texte alternatif et recherche. */
export function decrire(adn) {
  const f = adn.genre === 'f';
  const qui = adn.age < 12 ? (f ? 'Fille' : adn.genre === 'm' ? 'Garçon' : 'Enfant') : adn.age < 18 ? (f ? 'Adolescente' : adn.genre === 'm' ? 'Adolescent' : 'Ado') : f ? 'Femme' : adn.genre === 'm' ? 'Homme' : 'Personne';
  const nomCheveux = Object.entries(CHEVEUX).find(([, c]) => c === adn.cheveux.couleur)?.[0];
  const teintes = { noir: 'noirs', brunFonce: 'brun foncé', brun: 'bruns', chatain: 'châtains', blondFonce: 'blond foncé', blond: 'blonds', roux: 'roux', auburn: 'auburn', gris: 'gris', blanc: 'blancs', bleu: 'bleus', rose: 'roses' };
  const coupes = { court: 'courts', brosse: 'en brosse', raie: 'courts à raie de côté', rase: 'rasés', degarni: 'dégarnis', boucle: 'bouclés', afro: 'en afro', carre: 'au carré', milong: 'mi-longs', long: 'longs', ondule: 'longs et ondulés', chignon: 'en chignon', queue: 'en queue de cheval', tresses: 'en deux tresses' };
  const morceaux = [`${qui} de ${adn.age} ans, ${adn.taille.toFixed(2).replace('.', ',')} m`];
  morceaux.push(adn.cheveux.coupe === 'chauve' ? 'crâne chauve' : `cheveux ${teintes[nomCheveux] || 'teints'} ${coupes[adn.cheveux.coupe]}`);
  const barbes = { naissante: 'barbe naissante', moustache: 'moustache', bouc: 'bouc', barbe: 'barbe', longue: 'barbe longue' };
  if (barbes[adn.pilosite.type]) morceaux.push(barbes[adn.pilosite.type]);
  if (adn.signes.lunettes !== 'aucune') morceaux.push(`lunettes ${adn.signes.lunettes === 'rondes' ? 'rondes' : 'carrées'}`);
  if (adn.signes.rousseur > 0) morceaux.push('taches de rousseur');
  return morceaux.join(', ');
}
