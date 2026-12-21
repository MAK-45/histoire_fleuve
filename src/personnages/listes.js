/** Vocabulaire des personnages : libellés affichés dans l'éditeur et valeurs tirées par l'ADN. */

export const GENRES = { f: 'Féminin', m: 'Masculin', n: 'Neutre' };

export const AGES = {
  enfant: { nom: 'Enfant', de: 5, a: 11 },
  ado: { nom: 'Adolescence', de: 12, a: 17 },
  adulte: { nom: 'Adulte', de: 20, a: 54 },
  age: { nom: 'Âgé', de: 60, a: 84 },
};

export const PEAUX = ['#f6d7c3', '#f1c9ae', '#e8b896', '#dca67f', '#cd9069', '#b87b54', '#9c6443', '#7f4e35', '#643b29', '#4d2d21'];

export const CHEVEUX = {
  noir: '#231d24', brunFonce: '#3b2822', brun: '#553522', chatain: '#7a4d2c', blondFonce: '#a87b43', blond: '#d3a75c',
  roux: '#b4511f', auburn: '#8a3621', gris: '#8f8d92', blanc: '#dcd9d4', bleu: '#2f6d9c', rose: '#cf6a86',
};

export const YEUX = { brun: '#5b3420', noisette: '#8a5a2b', vert: '#5c7f4a', bleu: '#4b86b4', gris: '#7d8b97', noir: '#2c2224', ambre: '#b3752a' };

export const COUPES = {
  court: 'Court', brosse: 'En brosse', raie: 'Court, raie de côté', rase: 'Rasé', degarni: 'Dégarni', chauve: 'Chauve',
  boucle: 'Bouclé', afro: 'Afro', carre: 'Carré', milong: 'Mi-long', long: 'Long', ondule: 'Long ondulé',
  chignon: 'Chignon', queue: 'Queue de cheval', tresses: 'Deux tresses',
};

export const PILOSITES = { aucune: 'Aucune', naissante: 'Naissante', moustache: 'Moustache', bouc: 'Bouc', barbe: 'Barbe', longue: 'Barbe longue' };
export const LUNETTES = { aucune: 'Aucune', rondes: 'Rondes', carrees: 'Carrées' };

export const HAUTS = { tshirt: 'T-shirt', mariniere: 'Marinière', chemise: 'Chemise', pull: 'Pull', roule: 'Col roulé' };
export const VESTES = { aucune: 'Aucune', manteau: 'Manteau long', cire: 'Ciré', veste: 'Veste', gilet: 'Gilet' };
export const BAS = { pantalon: 'Pantalon', short: 'Short', jupe: 'Jupe', robe: 'Robe', salopette: 'Salopette' };
export const CHAUSSURES = { bottines: 'Bottines', bottes: 'Bottes', baskets: 'Baskets', souliers: 'Souliers' };
export const COIFFES = { aucune: 'Aucune', bonnet: 'Bonnet', casquette: 'Casquette', chapeau: 'Chapeau', beret: 'Béret' };

/** Garde-robes accordées : haut, second ton du haut, veste, bas, chaussures, accent. */
export const PALETTES = [
  ['#efe4cf', '#2f4f73', '#c4622d', '#2f4358', '#5b3524', '#d9a02f'],
  ['#c8402f', '#f1e2c4', '#2c4a5c', '#3d4a57', '#3a2a26', '#e7b13c'],
  ['#e0a83a', '#fff1d2', '#3f5d49', '#54463c', '#6b4129', '#b9462f'],
  ['#4f8a8b', '#f0e6d0', '#8a5a3a', '#2d3a4f', '#403430', '#e58a4f'],
  ['#f3ead8', '#a8412f', '#e0b23a', '#35506b', '#efe6d6', '#c23b2b'],
  ['#7b9a6d', '#efe6cd', '#5c4a3b', '#46566b', '#7a4a2c', '#d8763f'],
  ['#d98a78', '#fbeedd', '#4d5f86', '#6a5044', '#4a2f2a', '#f0c25a'],
  ['#2f5f8a', '#f2ead6', '#b5532f', '#c7a877', '#4b372c', '#e9c04e'],
  ['#8b3f4a', '#f3dcc4', '#36474f', '#2a2f3a', '#241f22', '#c99a4a'],
  ['#dfe3e0', '#51707a', '#6d7f5a', '#7a6650', '#5a3b2a', '#c95a35'],
  ['#5b4f7a', '#eadfce', '#c98f3d', '#3a4256', '#38282b', '#8fb3a5'],
  ['#e8c9a0', '#7a4a35', '#2f6a66', '#4a3a34', '#9a5a30', '#d2483a'],
  ['#3e7356', '#f1e8d2', '#d3a13c', '#4c4f5a', '#e8dfd0', '#b84a34'],
  ['#c96a3f', '#f6e6cf', '#4a4a52', '#7d8a70', '#593526', '#3f7f95'],
];

export const POSES_NOMS = { debout: 'Debout', marche: 'Marche', course: 'Course', assis: 'Assis', pagaie: 'Pagaie', allonge: 'Allongé', salue: 'Salue', pense: 'Pense' };
export const EXPRESSIONS_NOMS = { neutre: 'Neutre', sourire: 'Sourire', rire: 'Rire', triste: 'Triste', colere: 'Colère', surprise: 'Surprise', peur: 'Peur', fatigue: 'Fatigue' };
