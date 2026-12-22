#!/usr/bin/env node
/**
 * Photographie le rouleau d'une scène tel qu'on le lit au téléphone, texte compris, images côte à côte.
 *
 *   npm run rouleau -- ch01-s03                          (toute la scène, écran de 390 px)
 *   npm run rouleau -- ch01-s03 --plan rien,melasse --largeur 320
 *   npm run rouleau -- ch01-s03 --essais captures/essais.js
 *
 * --plan p,p  --largeur 390  --colonnes 4  --sortie f.png
 * --nettete 2 : deux fois plus fin, pour une image à envoyer à l'auteur
 * --essais f.js : des prises à comparer avant d'en écrire une, export default { rien: [{ format, cadre, texte }, …] }
 */
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { ouvrirBanc, ouvrirNavigateur } from './navigateur.js';

const args = {};
const scenes = [];
for (let i = 2; i < process.argv.length; i++) {
  const m = process.argv[i].match(/^--([\w-]+)$/);
  if (m) args[m[1]] = process.argv[++i];
  else scenes.push(process.argv[i]);
}
if (scenes.length !== 1) {
  console.error('Donne une scène : npm run rouleau -- ch01-s03');
  process.exit(1);
}

const serveur = await ouvrirBanc();
const navigateur = await ouvrirNavigateur();
const maux = new Set();
try {
  const page = await navigateur.newPage({ viewport: { width: 1700, height: 1000 }, deviceScaleFactor: Number(args.nettete ?? 1), reducedMotion: 'reduce' });
  page.on('pageerror', (e) => maux.add(String(e.stack || e).slice(0, 800)));
  page.on('console', (m) => m.type() === 'error' && !/GPU stall|ERR_FAILED/.test(m.text()) && !/livre\/legendes\//.test(m.location().url) && maux.add(m.text().slice(0, 800)));
  await page.goto(`${serveur.resolvedUrls.local[0]}banc.html`);
  await page.waitForSelector('html[data-pret="oui"]', { timeout: 60000, state: 'attached' }).catch(() => {
    throw new Error(`Le banc ne démarre pas.\n${[...maux].join('\n')}`);
  });
  const lignes = await page.evaluate((o) => window.banc.rouleau(o), {
    scene: scenes[0],
    plans: args.plan?.split(',') ?? null,
    essais: args.essais ? `/@fs${resolve(args.essais)}` : null,
    largeur: Number(args.largeur ?? 390),
    colonnes: Number(args.colonnes ?? 4),
  });
  const sortie = resolve(args.sortie ?? `captures/rouleau-${scenes[0]}.png`);
  await mkdir(dirname(sortie), { recursive: true });
  await page.locator('#planche').screenshot({ path: sortie });
  console.log(`${lignes.join('\n')}\nImage : ${sortie}`);
  if (!existsSync(`livre/legendes/${scenes[0]}.json`))
    console.log(`Sans son texte : cette machine n’a pas livre/legendes/${scenes[0]}.json. À écrire avant de cadrer, la place du texte en dépend.`);
} catch (e) {
  maux.add(e.message);
} finally {
  await navigateur.close();
  await serveur.close();
}
if (maux.size) {
  console.error([...maux].join('\n'));
  process.exit(1);
}
process.exit(0);
