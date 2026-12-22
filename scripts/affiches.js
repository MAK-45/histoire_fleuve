#!/usr/bin/env node
/**
 * Fabrique les affiches de la lecture au téléphone : l'image fixe que chaque case montre avant de s'animer.
 *
 *   npm run affiches                                   (toutes)
 *   npm run affiches -- --proposition ecran,decor      (certaines propositions)
 *   npm run affiches -- --plan cri,porte
 *   npm run affiches -- --apercus                      (seulement les images de la page de choix)
 *
 * Elles vont dans affiches/, hors de Git : celles où le texte est peint dans le décor montrent des passages du livre.
 * À refaire après tout changement d'un cadrage, d'une scène ou du style, avant de construire la page.
 */
import { createServer } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { ouvrirNavigateur } from './navigateur.js';

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const m = process.argv[i].match(/^--([\w-]+)$/);
  if (m) args[m[1]] = process.argv[i + 1]?.startsWith('--') || !process.argv[i + 1] ? true : process.argv[++i];
}
const SCENES = ['ch01-s01'];
const LARGEUR = 640;
/** Où s'arrêter, en hauteurs d'écran, pour l'image qui présente chaque proposition : le même plan partout, pour comparer. */
const APERCUS = { ecran: 1, manhwa: 0.84, rouleau: 0.95, decor: 1 };

const serveur = await createServer({ server: { port: 0, hmr: false }, logLevel: 'error' });
await serveur.listen();
const adresse = serveur.resolvedUrls.local[0];
const navigateur = await ouvrirNavigateur();
const maux = [];
const ecouter = (page) => page.on('pageerror', (e) => maux.push(String(e.stack || e).slice(0, 800)));

async function peindreAffiches() {
  const taches = [];
  const pages = await Promise.all(
    [0, 1].map(async () => {
      const page = await navigateur.newPage();
      ecouter(page);
      await page.goto(`${adresse}banc.html`);
      await page.waitForSelector('html[data-pret="oui"]', { timeout: 60000, state: 'attached' });
      return page;
    }),
  );
  const propositions = args.proposition ? String(args.proposition).split(',') : await pages[0].evaluate(() => window.banc.propositions);
  for (const scene of SCENES) {
    const plans = args.plan ? String(args.plan).split(',') : await pages[0].evaluate((id) => window.banc.plans(id), scene);
    for (const proposition of propositions) for (const plan of plans) taches.push({ scene, plan, proposition, largeur: LARGEUR });
  }
  let poids = 0;
  const nombre = taches.length;
  // Deux à la fois : le rendu logiciel occupe déjà plusieurs cœurs.
  await Promise.all(
    pages.map(async (page) => {
      for (let t; (t = taches.shift());) {
        const image = Buffer.from((await page.evaluate((o) => window.banc.affiche(o), t)).split(',')[1], 'base64');
        const sortie = `affiches/${t.proposition}/${t.scene}-${t.plan}.webp`;
        await mkdir(dirname(sortie), { recursive: true });
        await writeFile(sortie, image);
        poids += image.length;
      }
      await page.close();
    }),
  );
  console.log(`${nombre} affiches, ${(poids / 1e6).toFixed(1)} Mo.`);
}

async function peindreApercus() {
  await mkdir('affiches/apercus', { recursive: true });
  const propositions = Object.keys(APERCUS);
  await Promise.all(
    propositions.map(async (id, i) => {
      const contexte = await navigateur.newContext({ viewport: { width: 390, height: 693 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
      const page = await contexte.newPage();
      ecouter(page);
      await page.goto(`${adresse}#telephone/${i + 1}`);
      await page.waitForSelector('.tel-ruban > *', { timeout: 60000 });
      await page.evaluate((x) => {
        const r = document.querySelector('.tel-ruban');
        r.scrollTop = x * r.clientHeight;
        document.querySelector('.tel').dataset.lecture = '';
      }, APERCUS[id]);
      // Affiches chargées, texte peint. Les personnages n'ont pas besoin d'être animés pour une image fixe.
      await page.waitForFunction(() => [...document.querySelectorAll('.tel-affiche[src]')].every((e) => e.complete && e.naturalWidth), null, { timeout: 30000 });
      await page.waitForTimeout(2500);
      await page.addStyleTag({ content: '.tel-fil, .tel-attente, .tel-barre { display: none !important }' });
      await page.screenshot({ path: `affiches/apercus/${id}.jpg`, type: 'jpeg', quality: 80 });
      await contexte.close();
    }),
  );
  console.log(`${propositions.length} aperçus.`);
}

try {
  if (!args.apercus) await peindreAffiches();
  if (!args.proposition && !args.plan) await peindreApercus();
} finally {
  await navigateur.close();
  await serveur.close();
}
if (maux.length) {
  console.error([...new Set(maux)].join('\n'));
  process.exit(1);
}
process.exit(0);
