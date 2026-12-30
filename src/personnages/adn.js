/**
 * ADN d'un personnage : des données simples (JSON) qui suffisent à le reconstruire à l'identique.
 * Une graine donne toujours le même personnage. Chaque groupe (silhouette, visage, peau, cheveux, tenue)
 * se tire à part : on peut relancer la tenue sans toucher au visage.
 */
import { creerAlea } from '../moteur/alea.js';
import { BARBES, COULEURS_CHEVEUX, COULEURS_YEUX, COUPES, PIECES, TEINTURES } from './listes.js';

export const GROUPES = { silhouette: 'Silhouette', visage: 'Visage', peau: 'Peau et yeux', cheveux: 'Cheveux et barbe', tenue: 'Tenue' };

export const TRANCHES = {
  enfant: { titre: 'Enfant', ages: [6, 12] },
  ado: { titre: 'Adolescent', ages: [13, 17] },
  jeune: { titre: 'Jeune adulte', ages: [18, 34] },
  adulte: { titre: 'Adulte', ages: [35, 59] },
  ancien: { titre: 'Âge mûr', ages: [60, 84] },
};

const rond = (x, n = 3) => Math.round(x * 10 ** n) / 10 ** n;
const borner = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Amplitude au tirage de chaque trait du visage : assez pour que chacun soit unique, sans caricature.
const VISAGE = {
  'tete.largeur': 0.3,
  'tete.hauteur': 0.3,
  'tete.rondeurs': 0.35,
  'tete.nuque': 0.4,
  'front.hauteur': 0.4,
  'front.bombe': 0.4,
  'front.tempes': 0.4,
  'sourcils.angle': 0.45,
  'sourcils.hauteur': 0.5,
  'sourcils.arcade': 0.35,
  'yeux.taille': 0.4,
  'yeux.ecart': 0.4,
  'yeux.position': 0.25,
  'yeux.hauteurCentre': 0.35,
  'yeux.hauteurExterne': 0.35,
  'yeux.coinInterne': 0.4,
  'yeux.coinExterne': 0.5,
  'yeux.pli': 0.5,
  'yeux.pliAngle': 0.45,
  'yeux.enfonces': 0.4,
  'nez.bosse': 0.55,
  'nez.courbe': 0.5,
  'nez.longueur': 0.45,
  'nez.largeur': 0.45,
  'nez.saillie': 0.4,
  'nez.pointe': 0.45,
  'nez.pointeLargeur': 0.5,
  'nez.narinesLargeur': 0.4,
  'nez.racine': 0.4,
  'nez.arete': 0.4,
  'nez.ailes': 0.4,
  'nez.volume': 0.35,
  'bouche.largeur': 0.45,
  'bouche.hautVolume': 0.5,
  'bouche.basVolume': 0.5,
  'bouche.position': 0.3,
  'bouche.arc': 0.5,
  'bouche.saillie': 0.3,
  'bouche.philtrum': 0.4,
  'menton.largeur': 0.45,
  'menton.hauteur': 0.4,
  'menton.saillie': 0.4,
  'menton.os': 0.45,
  'menton.machoire': 0.35,
  'joues.pommettes': 0.5,
  'joues.creux': 0.4,
  'joues.volume': 0.35,
  'oreilles.taille': 0.45,
  'oreilles.decollees': 0.5,
  'oreilles.lobe': 0.5,
};
// Au repos, un visage détendu : sourcils ouverts, commissures à peine relevées.
const DETENTE = { 'sourcils.angle': 0.3, 'bouche.coins': 0.12 };
const FORMES = ['ronde', 'ovale', 'carree', 'rectangle', 'triangle', 'triangleInverse', 'diamant'];
const ASYMETRIES = [
  'brown1',
  'brown2',
  'cheek1',
  'cheek2',
  'ear1',
  'ear2',
  'eye1',
  'eye2',
  'eye3',
  'eye5',
  'jaw1',
  'jaw2',
  'mouth1',
  'mouth2',
  'nose1',
  'nose2',
  'nose3',
  'temple1',
  'top1',
];

function silhouette(r, { genre, tranche }) {
  const g = genre || r.choix(['f', 'h']);
  const t =
    tranche ||
    r.pondere([
      ['enfant', 1],
      ['ado', 1],
      ['jeune', 4],
      ['adulte', 4],
      ['ancien', 2.2],
    ]);
  const age = r.entier(...TRANCHES[t].ages);
  const origine = r.pondere([
    ['europe', 5],
    ['afrique', 1.8],
    ['asie', 1.8],
    ['mixte', 2],
  ]);
  const origines = { europe: 0, afrique: 0, asie: 0 };
  if (origine === 'mixte') {
    const [a, b] = r.choix([
      ['europe', 'afrique'],
      ['europe', 'asie'],
      ['afrique', 'asie'],
    ]);
    origines[a] = rond(r.entre(0.35, 0.65));
    origines[b] = rond(1 - origines[a]);
  } else {
    origines[origine] = 0.9;
    origines[r.choix(Object.keys(origines).filter((o) => o !== origine))] = 0.1;
  }
  const mince = tranche === 'enfant' ? 0.06 : 0;
  const ventru = Math.max(0, age - 35) / 300;
  return {
    genre: g === 'h' ? 1 : 0,
    age,
    origines,
    taille: rond(borner(r.autour(0.52, 0.34))),
    muscle: rond(borner(r.autour(g === 'h' ? 0.54 : 0.48, 0.24) - Math.max(0, age - 60) / 200)),
    corpulence: rond(borner((r.chance(0.16) ? r.entre(0.66, 0.86) : r.autour(0.48, 0.16)) + ventru - mince)),
    proportions: rond(r.entre(0.55, 0.92)),
    buste: rond(borner(r.autour(0.46, 0.3))),
  };
}

function visage(r, { age }) {
  const traits = {};
  const jeune = age < 14 ? 0.55 : 1;
  for (const [nom, a] of Object.entries(VISAGE)) traits[nom] = rond(r.autour(0, a) * jeune * 0.8 + (DETENTE[nom] || 0));
  traits['bouche.coins'] = rond(r.autour(DETENTE['bouche.coins'], 0.25));
  const formes = FORMES.filter(() => r.chance(0.28)).slice(0, 2);
  for (const f of formes) traits[`forme.${f}`] = rond(r.entre(0.15, 0.6) * jeune);
  for (const a of ASYMETRIES) traits[`asymetrie.${a}`] = rond(r.autour(0, 0.3));
  if (age > 55) {
    traits['yeux.poches'] = rond(r.entre(0, 0.6));
    traits['oreilles.lobe'] = rond(traits['oreilles.lobe'] + 0.3);
  }
  traits['epaules.largeur'] = rond(r.autour(0, 0.3));
  traits['taille.tour'] = rond(r.autour(0, 0.3));
  traits['hanches.tour'] = rond(r.autour(0, 0.3));
  traits['cou.longueur'] = rond(r.autour(0, 0.3));
  return traits;
}

function peau(r, { origines, genre, age }) {
  const moyenne = { europe: 0.84, asie: 0.72, afrique: 0.27 };
  const ecart = { europe: 0.1, asie: 0.09, afrique: 0.15 };
  let clarte = 0;
  let e = 0;
  for (const [o, p] of Object.entries(origines)) {
    clarte += moyenne[o] * p;
    e += ecart[o] * p;
  }
  clarte = rond(borner(r.autour(clarte, e), 0.08, 0.97));
  const claire = clarte > 0.74;
  const brun = [
    ['noir', 1],
    ['marronFonce', 4],
    ['marron', 4],
    ['noisette', 1.4],
  ];
  const varie = [
    ['marronFonce', 1],
    ['marron', 3],
    ['noisette', 2.4],
    ['ambre', 0.7],
    ['vert', 1.6],
    ['vertGris', 1],
    ['bleuGris', 1.6],
    ['bleu', 2],
    ['bleuClair', 1],
  ];
  return {
    teint: {
      clarte,
      chaleur: rond(r.entre(-0.35, 0.55)),
      rougeurs: rond(claire ? r.entre(0.12, 0.6) : r.entre(0.05, 0.25)),
      taches: claire && r.chance(0.28) ? rond(r.entre(0.3, 1)) : 0,
    },
    yeux: COULEURS_YEUX[r.pondere(origines.europe > 0.45 ? varie : brun)],
    levres:
      genre < 0.5 && age > 17 && r.chance(0.4)
        ? { couleur: r.choix(['#a4443f', '#8c3040', '#b35b52', '#7a2a35', '#c0705f']), force: rond(r.entre(0.35, 0.8)) }
        : { couleur: '#a4443f', force: 0 },
  };
}

function cheveux(r, { origines, genre, age }) {
  const cle = genre >= 0.5 ? 'h' : 'f';
  const crepus = origines.afrique > 0.6;
  const paires = Object.entries(COUPES).map(([n, c]) => {
    let p = c[cle];
    if (n === 'afro') p = crepus ? 6 : 0;
    if (crepus && n === 'rase') p *= 2.5;
    if (crepus && /long|plaque|courtMeche|meche/.test(n)) p *= 0.25;
    if (age < 18 && /chauve|plaque/.test(n)) p = 0;
    if (age < 13 && n === 'rase') p *= 0.4;
    if (n === 'chauve') p *= Math.max(0, age - 28) / 16;
    if (age > 62 && cle === 'f' && /carre|court|queue/.test(n)) p *= 1.8;
    if (age > 62 && n === 'long') p *= 0.4;
    return [n, p];
  });
  const sombres = [
    ['noir', 6],
    ['brunFonce', 3],
    ['brun', 1],
  ];
  const varies = [
    ['noir', 0.6],
    ['brunFonce', 2.2],
    ['brun', 3],
    ['chatain', 3],
    ['chatainClair', 2.2],
    ['blondFonce', 1.6],
    ['blond', 1.4],
    ['blondClair', 0.7],
    ['auburn', 1],
    ['roux', 0.9],
  ];
  const couleur = COULEURS_CHEVEUX[r.pondere(origines.europe > 0.6 ? varies : sombres)];
  const gris = age < 38 ? 0 : rond(borner(((age - 38) / 38) * r.entre(0.35, 1.45)));
  const teints = cle === 'f' && gris > 0.2 && r.chance(0.45);
  let barbe = 'aucune';
  if (cle === 'h' && age >= 18)
    barbe = r.pondere([
      ['aucune', 5],
      ['troisJours', age < 60 ? 3 : 1],
      ['courte', 2.6],
      ['moyenne', 1.3],
      ['longue', age > 40 ? 0.7 : 0.25],
      ['moustache', age > 35 ? 0.8 : 0.3],
      ['bouc', 0.6],
    ]);
  const { titre: _titre, ...poils } = BARBES[barbe];
  return {
    cheveux: { coupe: r.pondere(paires), couleur, gris: teints ? 0.05 : gris },
    sourcils: { forme: r.entier(1, 12), densite: rond(r.entre(0.72, 1)) },
    cils:
      cle === 'h' || age < 13
        ? 1
        : r.pondere([
            [1, 1],
            [2, 2],
            [3, 1.4],
            [4, 1],
          ]),
    barbe: { modele: barbe, ombre: cle === 'h' && age >= 16 ? rond(r.entre(0.08, 0.3)) : 0, ...poils },
  };
}

const COULEURS_PAR_USAGE = {
  haut: ['marine', 'ardoise', 'olive', 'sauge', 'moutarde', 'terracotta', 'brique', 'bordeaux', 'canard', 'ciel', 'creme', 'sable', 'charbon', 'gris', 'blanc', 'rose', 'prune'],
  jean: ['#3f5877', '#2d3b52', '#54708c', '#33363b', '#6b7f94', '#28303d'],
  pantalon: ['charbon', 'marine', 'chocolat', 'sable', 'olive', 'ardoise', 'gris'],
  chaussures: {
    baskets: ['blanc', 'gris', 'marine', 'charbon', 'brique'],
    tennis: ['blanc', 'marine', 'bordeaux', 'charbon'],
    derbies: ['chocolat', 'camel', '#241c18'],
    mocassins: ['chocolat', '#241c18', 'camel'],
    bottines: ['chocolat', '#241c18', 'camel'],
    montagne: ['camel', 'chocolat', 'olive'],
  },
};
const teinture = (n) => TEINTURES[n] || n;

/** Tire une tenue complète. occasion : quotidien, ville, soiree, sport, voyage, chantier. */
export function tirerTenue(r, { genre, age, occasion = null }) {
  const cle = genre >= 0.5 ? 'h' : 'f';
  const o =
    occasion ||
    r.pondere([
      ['quotidien', 5],
      ['ville', 2.5],
      ['voyage', 2],
      ['soiree', age > 17 ? 1.2 : 0],
      ['sport', 0.8],
      ['chantier', cle === 'h' && age > 17 ? 0.5 : 0],
    ]);
  const enfant = age < 14;
  const couleur = (l) => teinture(r.choix(l));
  const jean = (piece) => ({ piece, couleur: r.choix(COULEURS_PAR_USAGE.jean), accent: '#a9b7c4' });
  const toile = (piece = 'pantalon') => ({ piece, couleur: couleur(COULEURS_PAR_USAGE.pantalon) });
  const pieds = (liste) => {
    const piece = r.choix(liste);
    return { piece, couleur: couleur(COULEURS_PAR_USAGE.chaussures[piece]) };
  };
  const rayures = (piece) => ({
    piece,
    ...r.choix([
      { fonce: '#26334d', couleur: '#8b93a3', accent: '#dfe4ea' },
      { fonce: '#7d2f35', couleur: '#b98a7c', accent: '#eee4d6' },
      { fonce: '#37503f', couleur: '#92a08c', accent: '#e8e6d6' },
      { fonce: '#4d4a47', couleur: '#99948c', accent: '#ece7dc' },
    ]),
  });
  const teeshirt = (piece) => {
    const c = couleur(COULEURS_PAR_USAGE.haut);
    return { piece, couleur: c, accent: r.chance(0.35) ? TEINTURES.creme : c, fonce: r.chance(0.3) ? TEINTURES.charbon : c };
  };
  const veste = () => ({ piece: 'veste', teintes: { tissu: { couleur: couleur(['olive', 'sable', 'camel', 'marine', 'ardoise', 'bordeaux']) }, chemise: rayures() } });
  let t;
  if (o === 'soiree' && cle === 'h')
    t = {
      haut: {
        piece: 'costume',
        teintes: {
          tissu: { couleur: couleur(['marine', 'charbon', 'ardoise', '#23252a', '#4a4641', '#2c3340']) },
          chemise: { couleur: '#a7a7ae', accent: '#f1eee8', fonce: couleur(['bordeaux', 'marine', 'canard', 'charbon']) },
        },
      },
      chaussures: pieds(['derbies', 'mocassins']),
    };
  else if (o === 'chantier')
    t = {
      haut: {
        piece: 'salopette',
        teintes: { tissu: { couleur: couleur(['marine', 'denim', 'olive', 'chocolat']) }, tshirt: { couleur: couleur(['gris', 'creme', 'brique', 'ciel']) } },
      },
      chaussures: pieds(['montagne']),
    };
  else if (cle === 'h') {
    const haut = o === 'ville' ? r.choix(['chemise', 'chemiseRayee']) : r.choix(enfant ? ['tshirt', 'tshirtLong'] : ['tshirt', 'tshirtAmple', 'tshirtLong', 'chemiseRayee']);
    t = {
      haut:
        haut === 'chemiseRayee' ? rayures(haut) : haut === 'chemise' ? { piece: haut, couleur: couleur(['blanc', 'ciel', 'creme', 'sauge', 'gris', 'charbon']) } : teeshirt(haut),
      bas: o === 'ville' ? toile() : r.chance(0.7) ? jean(r.choix(['jean', 'jeanUse'])) : toile(),
      chaussures: pieds(o === 'ville' ? ['derbies', 'mocassins'] : o === 'voyage' ? ['montagne', 'baskets'] : ['baskets', 'tennis', 'baskets']),
    };
  } else {
    const haut =
      o === 'ville' || o === 'soiree'
        ? r.choix(['chemisier', 'veste'])
        : o === 'voyage'
          ? r.choix(['veste', 'tshirtLong'])
          : r.choix(enfant ? ['tshirt', 'tshirtLong'] : ['tshirtAjuste', 'tshirtLong', 'chemisier', 'tshirt', 'veste']);
    t = {
      haut: haut === 'chemisier' ? rayures(haut) : haut === 'veste' ? veste() : teeshirt(haut),
      bas:
        o === 'sport'
          ? { piece: 'legging', couleur: couleur(['charbon', 'marine', 'prune']) }
          : r.chance(0.72)
            ? jean(r.choix(enfant ? ['jean'] : ['jeanAjuste', 'jeanUse', 'jean']))
            : toile(),
      chaussures: pieds(o === 'sport' || enfant ? ['baskets', 'tennis'] : o === 'voyage' ? ['montagne', 'bottines'] : ['bottines', 'derbies', 'baskets', 'mocassins']),
    };
  }
  t.bas ??= null;
  if (o === 'soiree' && cle === 'h') t.bas = { piece: 'pantalon', couleur: t.haut.teintes.tissu.couleur };
  t.couvreChef =
    age > 25 && r.chance(o === 'voyage' ? 0.18 : 0.05) ? { piece: r.choix(['fedora', 'fedoraIncline']), couleur: couleur(['charbon', 'chocolat', 'camel', 'marine']) } : null;
  t.occasion = o;
  return t;
}

/**
 * Crée l'ADN correspondant à une graine.
 * @param {string} graine
 * @param {{ relances?: Record<string, number>, genre?: 'f'|'h', tranche?: string, occasion?: string }} [o]
 *   relances : nombre de nouveaux tirages par groupe (voir GROUPES)
 */
export function creerAdn(graine, { relances = {}, genre = null, tranche = null, occasion = null } = {}) {
  const source = creerAlea(`personnage/${graine}`);
  const flux = (g) => source.sous(relances[g] ? `${g}#${relances[g]}` : g);
  const s = silhouette(flux('silhouette'), { genre, tranche });
  const adn = {
    v: 1,
    graine: String(graine),
    ...s,
    traits: visage(flux('visage'), s),
    ...peau(flux('peau'), s),
    ...cheveux(flux('cheveux'), s),
    tenue: tirerTenue(flux('tenue'), { ...s, occasion }),
  };
  adn.expression = { 'bouche.sourire': 0.18, 'sourcilG.haut': 0.1, 'sourcilD.haut': 0.1, 'sourcilG.interne': 0.18, 'sourcilD.interne': 0.18 };
  return adn;
}

/**
 * Copie modifiée d'un ADN : retoucher(adn, { 'cheveux.couleur': '#222', 'traits.nez.longueur': 0.3, age: 52 }).
 * L'original n'est jamais touché : une évolution du personnage est toujours un nouvel ADN.
 */
export function retoucher(adn, changements) {
  const r = structuredClone(adn);
  for (const [chemin, v] of Object.entries(changements)) {
    if (chemin.startsWith('traits.')) {
      r.traits[chemin.slice(7)] = v;
      continue;
    }
    const morceaux = chemin.split('.');
    let o = r;
    for (const m of morceaux.slice(0, -1)) o = o[m] ??= {};
    o[morceaux.at(-1)] = v;
  }
  return r;
}

/** Problèmes d'une fiche collée ou écrite à la main ; liste vide si tout va bien. */
export function verifierAdn(adn, corps = null) {
  const p = [];
  if (!adn || typeof adn !== 'object') return ['La fiche n’est pas un objet JSON.'];
  const nombre = (cle, a, b) => {
    if (typeof adn[cle] !== 'number' || adn[cle] < a || adn[cle] > b) p.push(`« ${cle} » doit être un nombre entre ${a} et ${b}.`);
  };
  nombre('age', 1, 100);
  for (const c of ['genre', 'taille', 'muscle', 'corpulence', 'proportions', 'buste']) nombre(c, 0, 1);
  if (!adn.teint || typeof adn.teint.clarte !== 'number') p.push('Il manque « teint.clarte ».');
  if (!adn.cheveux || !(adn.cheveux.coupe in COUPES)) p.push(`Coupe inconnue. Choix : ${Object.keys(COUPES).join(', ')}.`);
  for (const [place, t] of Object.entries(adn.tenue || {}))
    if (PIECES[place] && t && !(t.piece in PIECES[place])) p.push(`« ${t.piece} » n’existe pas pour ${place}. Choix : ${Object.keys(PIECES[place]).join(', ')}.`);
  // Torse nu, un homme reste présentable ; sinon il faut un haut et un bas, ou une pièce qui couvre tout.
  const { haut, bas } = adn.tenue || {};
  if (!(PIECES.haut[haut?.piece]?.entier || (bas && (haut || adn.genre >= 0.5)))) p.push('La tenue doit comporter un haut et un bas.');
  if (corps) for (const t of Object.keys(adn.traits || {})) if (!corps.traits.table[t]) p.push(`Trait inconnu : ${t}.`);
  return p;
}

const plusProche = (table, couleur) => {
  const c = parseInt(couleur.slice(1), 16);
  const d = (a) => {
    const b = parseInt(a.slice(1), 16);
    return ((b >> 16) - (c >> 16)) ** 2 + (((b >> 8) & 255) - ((c >> 8) & 255)) ** 2 + ((b & 255) - (c & 255)) ** 2;
  };
  return Object.entries(table).sort((a, b) => d(a[1]) - d(b[1]))[0][0];
};
const MOTS_CHEVEUX = {
  noir: 'noirs',
  brunFonce: 'brun foncé',
  brun: 'bruns',
  chatain: 'châtains',
  chatainClair: 'châtain clair',
  blondFonce: 'blond foncé',
  blond: 'blonds',
  blondClair: 'blond clair',
  auburn: 'auburn',
  roux: 'roux',
};
const MOTS_YEUX = {
  noir: 'noirs',
  marronFonce: 'marron foncé',
  marron: 'marron',
  noisette: 'noisette',
  ambre: 'ambre',
  vert: 'verts',
  vertGris: 'gris-vert',
  bleuGris: 'bleu-gris',
  bleu: 'bleus',
  bleuClair: 'bleu clair',
};

/** Phrase de présentation, telle qu'on la lirait dans une distribution. metres : taille mesurée, si on la connaît. */
export function decrire(adn, metres = null) {
  if (adn.espece === 'monat')
    return 'Monat, bipède filiforme de 2 m, peau rose, deux grands arcs noirs issus du front, oreilles évasées, yeux ambrés, museau fendu, pommettes duveteuses et quatre doigts par main.';
  const f = adn.genre < 0.5;
  const qui = adn.age < 13 ? (f ? 'Fille' : 'Garçon') : adn.age < 18 ? (f ? 'Adolescente' : 'Adolescent') : f ? 'Femme' : 'Homme';
  const c = adn.corpulence;
  const allure =
    c < 0.36
      ? 'très mince'
      : c < 0.44
        ? 'mince'
        : c > 0.74
          ? f
            ? 'forte'
            : 'fort'
          : c > 0.6
            ? f
              ? 'ronde'
              : 'rond'
            : adn.muscle > 0.62
              ? f
                ? 'athlétique'
                : 'athlétique'
              : null;
  const peauMot = ['ébène', 'noire', 'brune', 'mate', 'dorée', 'claire', 'très claire'][Math.min(6, Math.floor(adn.teint.clarte * 7))];
  const g = adn.cheveux.gris || 0;
  const teinte = g > 0.75 ? 'blancs' : g > 0.35 ? 'grisonnants' : MOTS_CHEVEUX[plusProche(COULEURS_CHEVEUX, adn.cheveux.couleur)];
  const coupes = {
    chauve: f ? 'chauve' : 'chauve',
    rase: `cheveux ras ${teinte}`,
    afro: `cheveux afro ${teinte}`,
    tresse: `cheveux ${teinte} tressés`,
    queueDeCheval: `cheveux ${teinte} en queue de cheval`,
    long: `longs cheveux ${teinte}`,
    carre: `cheveux ${teinte} au carré`,
    carreAsymetrique: `cheveux ${teinte} en carré plongeant`,
  };
  const tete = coupes[adn.cheveux.coupe] || `cheveux courts ${teinte}`;
  const barbe = { troisJours: 'barbe de trois jours', courte: 'barbe courte', moyenne: 'barbe fournie', longue: 'longue barbe', moustache: 'moustache', bouc: 'bouc' }[
    adn.barbe?.modele
  ];
  return (
    [
      `${qui}, ${adn.age} ans`,
      metres ? `${metres.toFixed(2).replace('.', ',')} m` : null,
      allure,
      `peau ${peauMot}`,
      tete,
      barbe,
      `yeux ${MOTS_YEUX[plusProche(COULEURS_YEUX, adn.yeux)]}`,
      adn.teint.taches > 0.3 ? 'taches de rousseur' : null,
    ]
      .filter(Boolean)
      .join(', ') + '.'
  );
}
