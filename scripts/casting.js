#!/usr/bin/env node
/**
 * Cherche des graines qui donnent déjà une personne proche d'une description, avant toute retouche.
 *   npm run casting -- --genre h --ages 40-55 barbe grisonnants
 *   npm run casting -- --genre f --ages 8-10 roux "taches de rousseur" --n 12
 * Les mots sont ceux de la description française (peau, cheveux, allure, barbe, yeux).
 * Chaque ligne commence par graine:genre:tranche, que la capture comprend :
 *   npm run capture -- --perso casting-3:h:adulte,casting-7:h:adulte --cadre visage
 *   npm run casting -- --adn casting-3:h:adulte        écrit l'ADN complet, à copier dans src/histoire/personnages.js
 */
import { creerAdn, decrire, TRANCHES } from '../src/personnages/adn.js';

const args = process.argv.slice(2);
const option = (nom, defaut = null) => {
  const i = args.indexOf(`--${nom}`);
  return i < 0 ? defaut : args.splice(i, 2)[1];
};
const choisi = option('adn');
if (choisi) {
  const [g, genre, tranche] = choisi.split(':');
  console.log(JSON.stringify(creerAdn(g, { genre: genre || null, tranche: tranche || null })));
  process.exit(0);
}
const genre = option('genre');
const [de, a] = (option('ages') || '6-84').split('-').map(Number);
const voulus = Number(option('n', 8));
const mots = args.map((m) => m.toLowerCase());
const tranches = Object.entries(TRANCHES).filter(([, { ages }]) => ages[0] <= (a || de) && ages[1] >= de);
if (!tranches.length || (genre && !['f', 'h'].includes(genre))) {
  console.error('Usage : npm run casting -- [--genre f|h] [--ages 30-45] [--n 8] mots de la description');
  process.exit(1);
}

const trouves = [];
for (let i = 1; i <= 6000 && trouves.length < voulus; i++) {
  const tranche = tranches[i % tranches.length][0];
  const graine = `casting-${i}`;
  const adn = creerAdn(graine, { genre, tranche });
  if (adn.age < de || adn.age > (a || de)) continue;
  const phrase = decrire(adn);
  if (mots.every((m) => phrase.toLowerCase().includes(m))) trouves.push(`${graine}:${genre ?? ''}:${tranche}  ${phrase}`);
}
if (!trouves.length) console.log('Personne ne correspond à tous ces mots. En retirer un, puis finir avec retoucher().');
console.log(trouves.join('\n'));
