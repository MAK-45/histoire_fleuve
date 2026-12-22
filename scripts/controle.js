#!/usr/bin/env node
/**
 * Ouvre la page construite (dist/) dans un vrai navigateur, sur ordinateur et sur téléphone, et échoue si
 * une rubrique lève une erreur, déborde en largeur, laisse une image vide ou perd un bouton.
 *   npm run build && npm run controle            (captures dans captures/controle/)
 *   npm run controle -- --vue histoire
 */
import { preview } from 'vite';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const seule = process.argv.includes('--vue') ? process.argv[process.argv.indexOf('--vue') + 1] : null;
const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require(`${execSync('npm root -g').toString().trim()}/playwright`);
}

/** Pour chaque rubrique : ce qu'il faut attendre, puis ce qu'on y fait. Renvoie une phrase si quelque chose cloche. */
const RUBRIQUES = {
  histoire: {
    attendre: '.case[data-prete]',
    async essayer(page) {
      await page.locator('.case-image').first().click();
      await page.waitForFunction(() => document.querySelector('.cinema[open] canvas')?.width > 10);
      await page.keyboard.press('ArrowRight');
      const rang = await page.locator('.cinema-rang').textContent();
      await page.keyboard.press('Escape');
      if (await page.locator('.cinema[open]').count()) return 'le plein cadre ne se ferme pas avec Échap';
      if (!rang.startsWith('2')) return `la flèche droite n’avance pas (${rang})`;
    },
  },
  personnages: {
    attendre: '.plateau canvas',
    async essayer(page) {
      await page.waitForFunction(() => document.querySelector('.portrait')?.textContent.length > 20, null, { timeout: 60000 });
      const avant = await page.locator('.portrait').textContent();
      await page.locator('#hasard').click();
      await page.waitForFunction((a) => document.querySelector('.portrait').textContent !== a, avant, { timeout: 30000 });
      await page.getByRole('button', { name: 'Annuler' }).click();
      await page
        .waitForFunction((a) => document.querySelector('.portrait').textContent === a, avant, { timeout: 30000 })
        .catch(() => {
          throw new Error('« Annuler » ne rend pas le personnage précédent');
        });
    },
  },
  assets: {
    attendre: '.asset canvas',
    async essayer(page) {
      await page.locator('#recherche').fill('sleep');
      const n = await page.locator('.asset').count();
      if (n < 1 || !(await page.locator('#asset-lit').count())) return 'la recherche « sleep » ne trouve pas le lit';
      await page.locator('#asset-lit').click();
      if ((await page.locator('.asset-detail h2').textContent()) !== 'Lit double') return 'la fiche du lit ne s’ouvre pas';
    },
  },
  styles: {
    attendre: '.style-case canvas',
    async essayer(page) {
      await page.locator('label[for="objet-tasse"]').click();
      await page.locator('.style-case').nth(1).click();
      if ((await page.locator('.style-case[aria-pressed="true"]').count()) !== 1) return 'le choix d’un style ne se voit pas';
    },
  },
};
const ECRANS = { ordinateur: { viewport: { width: 1280, height: 860 } }, telephone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } };

await mkdir('captures/controle', { recursive: true });
const serveur = await preview({ preview: { port: 0 }, logLevel: 'error' });
const navigateur = await playwright.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const maux = [];
/** Part des pixels qui diffèrent du premier : une image vide vaut 0. */
const relief = (c) => {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 404) if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 24) n++;
  return n / (d.length / 404);
};

async function controler(rubrique, ecran) {
  const { attendre, essayer } = RUBRIQUES[rubrique];
  const nom = `${rubrique} (${ecran})`;
  const contexte = await navigateur.newContext(ECRANS[ecran]);
  // Les polices sont facultatives : le contrôle ne dépend pas du réseau.
  await contexte.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const page = await contexte.newPage();
  page.on('console', (m) => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && maux.push(`${nom} : ${m.text().slice(0, 400)}`));
  page.on('pageerror', (e) => maux.push(`${nom} : ${String(e.stack || e).slice(0, 600)}`));
  try {
    await page.goto(`${serveur.resolvedUrls.local[0]}#${rubrique}`);
    await page.waitForSelector(attendre, { timeout: 60000 });
    const souci = await essayer(page);
    if (souci) maux.push(`${nom} : ${souci}`);
    await page.waitForTimeout(700);
    const large = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (large > 0) maux.push(`${nom} : la page déborde de ${large} px en largeur`);
    const perdu = (await page.locator('main').innerText()).match(/^.*\b(null|undefined|NaN|\[object \w+\])\b.*$/m);
    if (perdu) maux.push(`${nom} : texte de programme visible, « ${perdu[0].slice(0, 80)} »`);
    const plein = await page
      .locator(attendre.includes('canvas') ? attendre : `${attendre} canvas`)
      .first()
      .evaluate(relief);
    if (plein < 0.02) maux.push(`${nom} : la première image est vide`);
    await page.screenshot({ path: `captures/controle/${rubrique}-${ecran}.png` });
  } catch (e) {
    maux.push(`${nom} : ${e.message.split('\n')[0]}`);
  }
  await contexte.close();
}

const taches = Object.keys(RUBRIQUES)
  .filter((r) => !seule || r === seule)
  .flatMap((r) => Object.keys(ECRANS).map((e) => [r, e]));
// Deux à la fois : le rendu logiciel occupe déjà plusieurs cœurs.
await Promise.all(
  [0, 1].map(async () => {
    for (let t; (t = taches.shift());) await controler(...t);
  }),
);
await navigateur.close();
await serveur.close();
if (maux.length) {
  console.error([...new Set(maux)].join('\n'));
  process.exit(1);
}
console.log('Toutes les rubriques s’ouvrent et répondent, sur ordinateur et sur téléphone.');
process.exit(0);
