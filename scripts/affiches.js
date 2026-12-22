#!/usr/bin/env node
/**
 * Fabrique les affiches de la lecture au téléphone : l'image fixe que chaque case montre avant de s'animer.
 *
 *   npm run affiches -- ch02-s01 ch02-s02      (ces scènes, tous leurs plans)
 *   npm run affiches -- ch02-s01 --plan cri    (ce plan seulement, le reste de la scène est gardé)
 *   npm run affiches -- --toutes               (tout le livre : quelques minutes)
 *
 * Une scène donne un fichier, affiches/<scene>.json, hors de Git, joint à la page par la construction.
 * À refaire pour une scène dont un plan, un cadrage ou un texte a changé ; pour toutes si le style a changé.
 */
import { createServer } from 'vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { ouvrirNavigateur } from './navigateur.js';

const scenes = [];
let [toutes, plans] = [false, null];
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === '--toutes') toutes = true;
  else if (process.argv[i] === '--plan') plans = process.argv[++i].split(',');
  else scenes.push(process.argv[i]);
}
if (!scenes.length && !toutes) {
  console.error('Donne des scènes (npm run affiches -- ch02-s01 ch02-s02), ou --toutes.');
  process.exit(1);
}

const serveur = await createServer({ server: { port: 0, hmr: false }, logLevel: 'error' });
await serveur.listen();
const navigateur = await ouvrirNavigateur();
const maux = new Set();
try {
  // Deux pages à la fois : le rendu logiciel occupe déjà plusieurs cœurs.
  const pages = await Promise.all(
    [0, 1].map(async () => {
      const page = await navigateur.newPage();
      page.on('pageerror', (e) => maux.add(String(e.stack || e).slice(0, 800)));
      page.on('console', (m) => m.type() === 'error' && !/GPU stall|ERR_FAILED/.test(m.text()) && maux.add(m.text().slice(0, 800)));
      await page.goto(`${serveur.resolvedUrls.local[0]}banc.html`);
      await page.waitForSelector('html[data-pret="oui"]', { timeout: 60000, state: 'attached' });
      return page;
    }),
  );
  if (toutes) scenes.push(...(await pages[0].evaluate(() => window.banc.duLivre)));
  await mkdir('affiches', { recursive: true });
  const reste = [...scenes];
  await Promise.all(
    pages.map(async (page) => {
      for (let scene; (scene = reste.shift());) {
        const images = await page.evaluate((o) => window.banc.affiches(o), { scene, plans });
        const sortie = `affiches/${scene}.json`;
        const avant = plans ? JSON.parse(await readFile(sortie, 'utf8').catch(() => '{}')) : {};
        const texte = JSON.stringify({ ...avant, ...images });
        await writeFile(sortie, texte);
        console.log(`${scene} : ${Object.keys(images).length} affiches, ${(texte.length / 1e6).toFixed(1)} Mo`);
      }
    }),
  );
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
