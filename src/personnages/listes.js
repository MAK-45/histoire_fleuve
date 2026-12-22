/** Vocabulaire des personnages : tout ce que l'éditeur propose et que le tirage au sort utilise. */

export const COULEURS_CHEVEUX = {
  noir: '#17120f',
  brunFonce: '#2b1e16',
  brun: '#3f2d20',
  chatain: '#5c4330',
  chatainClair: '#7b5d40',
  blondFonce: '#94754a',
  blond: '#b7965f',
  blondClair: '#cfb587',
  auburn: '#5f3020',
  roux: '#88431f',
};

export const COULEURS_YEUX = {
  noir: '#2a180f',
  marronFonce: '#3b2314',
  marron: '#5a3a20',
  noisette: '#725632',
  ambre: '#80592f',
  vert: '#666f52',
  vertGris: '#757f70',
  bleuGris: '#66788a',
  bleu: '#617c92',
  bleuClair: '#86a4b8',
};

/** Coupes : qui les porte volontiers (f, h), poids au tirage. */
export const COUPES = {
  courtNet: { titre: 'Court net', h: 5, f: 0.4 },
  courtMeche: { titre: 'Court, frange balayée', h: 5, f: 0.8 },
  plaque: { titre: 'Plaqué en arrière', h: 3, f: 0.3 },
  meche: { titre: 'Mèche sur le côté', h: 0.6, f: 3 },
  rase: { titre: 'Ras', h: 2.4, f: 0.1 },
  chauve: { titre: 'Chauve', h: 0.5, f: 0 },
  afro: { titre: 'Afro', h: 0.4, f: 0.4 },
  carre: { titre: 'Carré', h: 0.1, f: 2.6 },
  carreAsymetrique: { titre: 'Carré plongeant', h: 0, f: 1.4 },
  tresse: { titre: 'Tresse', h: 0, f: 2.6 },
  queueDeCheval: { titre: 'Queue de cheval', h: 0.4, f: 3.2 },
  long: { titre: 'Longs lisses', h: 0.25, f: 2.4 },
};

export const BARBES = {
  aucune: { titre: 'Rasé de près' },
  troisJours: { titre: 'Barbe de trois jours', ombre: 0.75 },
  courte: { titre: 'Courte', longueur: 0.004, densite: 0.85 },
  moyenne: { titre: 'Fournie', longueur: 0.009, densite: 0.95 },
  longue: { titre: 'Longue', longueur: 0.022, densite: 1 },
  moustache: { titre: 'Moustache', longueur: 0.006, densite: 1, style: 1 },
  bouc: { titre: 'Bouc', longueur: 0.007, densite: 0.95, style: 2 },
};

/** Teintures réelles, un peu passées : elles vont toutes ensemble. */
export const TEINTURES = {
  marine: '#2b3a4f',
  denim: '#3f5877',
  ardoise: '#4a5560',
  olive: '#5c6044',
  sauge: '#84947c',
  moutarde: '#b8892f',
  terracotta: '#a5543a',
  brique: '#8a3b32',
  bordeaux: '#5f2a33',
  prune: '#59405c',
  canard: '#2f6062',
  ciel: '#8fa9bd',
  creme: '#e0d8c7',
  sable: '#c0ab8a',
  camel: '#a98255',
  chocolat: '#4b3527',
  charbon: '#33363b',
  gris: '#7f8489',
  blanc: '#ebe8e0',
  rose: '#c4958e',
};

export const PIECES = {
  haut: {
    tshirt: { titre: 'T-shirt', genre: 'hf' },
    tshirtAmple: { titre: 'T-shirt ample', genre: 'h' },
    tshirtAjuste: { titre: 'T-shirt ajusté', genre: 'f' },
    tshirtLong: { titre: 'Manches longues', genre: 'hf' },
    chemise: { titre: 'Chemise rentrée', genre: 'h' },
    chemiseRayee: { titre: 'Chemise rayée', genre: 'h', rayures: true },
    chemisier: { titre: 'Chemisier rayé', genre: 'f', rayures: true },
    veste: { titre: 'Veste de toile', genre: 'f', panneaux: { tissu: 'Veste', chemise: 'Chemise' } },
    costume: { titre: 'Costume cravate', genre: 'h', panneaux: { tissu: 'Costume', chemise: 'Chemise et cravate' } },
    salopette: { titre: 'Salopette de travail', genre: 'h', panneaux: { tissu: 'Salopette', tshirt: 'T-shirt' }, entier: true },
    corsage: { titre: 'Corsage à col montant', genre: 'f' },
    chemiseNuit: { titre: 'Chemise de nuit', genre: 'hf', entier: true },
    tunique: { titre: 'Linge : fourreau', genre: 'f', entier: true },
  },
  bas: {
    jean: { titre: 'Jean droit', genre: 'hf' },
    jeanUse: { titre: 'Jean usé', genre: 'hf' },
    jeanAjuste: { titre: 'Jean ajusté', genre: 'f' },
    pantalon: { titre: 'Pantalon droit', genre: 'hf' },
    legging: { titre: 'Collant de sport', genre: 'f' },
    jupe: { titre: 'Jupe', genre: 'f' },
    jupeLongue: { titre: 'Jupe longue', genre: 'f' },
    calecon: { titre: 'Linge : caleçon', genre: 'h' },
  },
  chaussures: {
    baskets: { titre: 'Baskets', genre: 'hf' },
    tennis: { titre: 'Tennis', genre: 'hf' },
    derbies: { titre: 'Derbies', genre: 'hf' },
    mocassins: { titre: 'Mocassins', genre: 'hf' },
    bottines: { titre: 'Bottines', genre: 'f' },
    montagne: { titre: 'Chaussures de marche', genre: 'hf', panneaux: { cuir: 'Cuir', chaussette: 'Chaussette' } },
  },
  couvreChef: {
    fedora: { titre: 'Chapeau', genre: 'hf' },
    fedoraIncline: { titre: 'Chapeau incliné', genre: 'hf' },
  },
};

/** Curseurs de l'éditeur, regroupés comme on décrit quelqu'un. [clé du trait, libellé, effet à −1, effet à +1] */
export const CURSEURS = {
  Visage: [
    ['forme.ronde', 'Rond', '', 'très rond', true],
    ['forme.ovale', 'Ovale', '', 'très ovale', true],
    ['forme.carree', 'Carré', '', 'très carré', true],
    ['forme.triangleInverse', 'En pointe', '', 'très pointu', true],
    ['tete.hauteur', 'Hauteur', 'court', 'long'],
    ['tete.largeur', 'Largeur', 'étroit', 'large'],
    ['tete.rondeurs', 'Rondeurs', 'émacié', 'joufflu'],
    ['joues.pommettes', 'Pommettes', 'effacées', 'saillantes'],
    ['joues.creux', 'Creux des joues', 'pleines', 'creusées'],
  ],
  Front: [
    ['front.hauteur', 'Hauteur', 'bas', 'haut'],
    ['front.bombe', 'Courbure', 'fuyant', 'bombé'],
    ['sourcils.hauteur', 'Sourcils', 'bas', 'hauts'],
    ['sourcils.angle', 'Pente des sourcils', 'froncés', 'attendris'],
    ['sourcils.arcade', 'Arcade', 'douce', 'marquée'],
  ],
  Yeux: [
    ['yeux.taille', 'Taille', 'petits', 'grands'],
    ['yeux.ecart', 'Écart', 'rapprochés', 'écartés'],
    ['yeux.coinExterne', 'Coin externe', 'tombant', 'relevé'],
    ['yeux.pli', 'Paupière', 'dégagée', 'lourde'],
    ['yeux.epicanthus', 'Pli épicanthique', 'absent', 'marqué'],
    ['yeux.enfonces', 'Profondeur', 'à fleur', 'enfoncés'],
    ['yeux.poches', 'Poches', 'lisses', 'marquées'],
  ],
  Nez: [
    ['nez.longueur', 'Longueur', 'court', 'long'],
    ['nez.largeur', 'Largeur', 'fin', 'large'],
    ['nez.bosse', 'Bosse', 'droit', 'busqué'],
    ['nez.courbe', 'Profil', 'retroussé', 'aquilin'],
    ['nez.pointe', 'Pointe', 'basse', 'haute'],
    ['nez.pointeLargeur', 'Bout', 'fin', 'rond'],
    ['nez.narinesLargeur', 'Narines', 'serrées', 'évasées'],
  ],
  Bouche: [
    ['bouche.largeur', 'Largeur', 'petite', 'grande'],
    ['bouche.hautVolume', 'Lèvre du haut', 'mince', 'pulpeuse'],
    ['bouche.basVolume', 'Lèvre du bas', 'mince', 'pulpeuse'],
    ['bouche.coins', 'Commissures', 'tombantes', 'relevées'],
    ['bouche.position', 'Position', 'basse', 'haute'],
    ['bouche.arc', 'Arc de Cupidon', 'plat', 'dessiné'],
  ],
  Menton: [
    ['menton.largeur', 'Largeur', 'étroit', 'large'],
    ['menton.hauteur', 'Hauteur', 'court', 'haut'],
    ['menton.saillie', 'Profil', 'en retrait', 'volontaire'],
    ['menton.os', 'Mâchoire', 'douce', 'anguleuse'],
    ['menton.fossette', 'Fossette', 'lisse', 'marquée'],
  ],
  Oreilles: [
    ['oreilles.taille', 'Taille', 'petites', 'grandes'],
    ['oreilles.decollees', 'Écartement', 'plaquées', 'décollées'],
    ['oreilles.lobe', 'Lobe', 'court', 'long'],
  ],
  Corps: [
    ['epaules.largeur', 'Épaules', 'étroites', 'larges'],
    ['taille.tour', 'Taille', 'fine', 'épaisse'],
    ['hanches.tour', 'Hanches', 'étroites', 'larges'],
    ['cou.longueur', 'Cou', 'court', 'long'],
    ['cou.largeur', 'Encolure', 'fine', 'forte'],
    ['cuisses.longueur', 'Jambes', 'courtes', 'longues'],
    ['ventre.grossesse', 'Grossesse', '', 'à terme', true],
  ],
};
