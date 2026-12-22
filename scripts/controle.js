#!/usr/bin/env node
/**
 * Ouvre la page construite (dist/) dans un vrai navigateur, sur ordinateur et sur téléphone, et échoue si
 * une rubrique lève une erreur, déborde en largeur, laisse une image vide ou perd un bouton.
 *   npm run build && npm run controle            (captures dans captures/controle/)
 *   npm run controle -- --vue histoire
 */
import { preview } from 'vite';
import { mkdir } from 'node:fs/promises';
import { ouvrirNavigateur } from './navigateur.js';

const seule = process.argv.includes('--vue') ? process.argv[process.argv.indexOf('--vue') + 1] : null;

/** Garde la carte graphique de la page sous la main, ou la refuse comme le ferait un appareil sans 3D. */
const tenirCarte = (refuser) => {
  const { getContext } = HTMLCanvasElement.prototype;
  HTMLCanvasElement.prototype.getContext = function (type, ...o) {
    if (!/webgl/.test(type)) return getContext.call(this, type, ...o);
    return refuser ? null : (window.carte ??= getContext.call(this, type, ...o));
  };
};

/** Le bouton Pause de la page. À l'arrêt, le rendu logiciel laisse la main aux gestes et aux mesures. */
const basculer = (page) => page.evaluate(() => document.getElementById('pause').click());

/**
 * Pour chaque rubrique : ce qu'il faut attendre, l'image qui doit être peinte, puis ce qu'on y fait.
 * Renvoie une phrase si quelque chose cloche.
 */
const RUBRIQUES = {
  histoire: {
    attendre: '.case[data-prete]',
    image: '.case[data-prete] canvas',
    async essayer(page) {
      await page.locator('.case-image').first().click();
      await page.waitForFunction(() => document.querySelector('.cinema[open] canvas')?.width > 10);
      await page.keyboard.press('ArrowRight');
      const rang = await page.locator('.cinema-rang').textContent();
      await page.keyboard.press('Escape');
      if (await page.locator('.cinema[open]').count()) return 'le plein cadre ne se ferme pas avec Échap';
      if (!rang.startsWith('2')) return `la flèche droite n’avance pas (${rang})`;
      // En veille, un téléphone reprend la carte graphique : les cases qui bougent gardent leur image, puis se redessinent.
      await basculer(page);
      const agir = (geste) => page.evaluate((g) => (window.perte ??= window.carte.getExtension('WEBGL_lose_context'))[g](), geste);
      await agir('loseContext');
      await page.waitForTimeout(400);
      const reste = await page.locator('.case[data-prete] canvas').first().evaluate(relief);
      await agir('restoreContext');
      await basculer(page);
      if (reste < 0.02) return 'les cases se vident quand la carte graphique est reprise';
    },
  },
  'histoire dans un cadre': {
    page: 'histoire',
    cadre: true,
    ecrans: ['ordinateur'],
    attendre: '.case[data-prete]',
    image: '.case[data-prete] canvas',
    async essayer(page) {
      const enAvance = () => [...document.querySelectorAll('.case[data-prete]')].some((c) => c.getBoundingClientRect().top > innerHeight);
      const prete = await page.waitForFunction(enAvance, null, { timeout: 30000 }).catch(() => null);
      if (!prete) return 'aucune case ne se prépare avant d’arriver à l’écran';
    },
  },
  'histoire sans 3D': {
    page: 'histoire',
    sans3D: true,
    attendre: '.case-decrite',
    async essayer(page) {
      const [cases, vides] = await page.locator('.case').evaluateAll((l) => [l.length, l.filter((c) => c.innerText.trim().length < 20).length]);
      if (cases < 1 || vides) return `sans 3D, ${vides} cases sur ${cases} n’ont pas de texte`;
    },
  },
  telephone: {
    attendre: '.tel-propositions a',
    async essayer(page) {
      const directes = () => page.locator('.tel-image').evaluateAll((l) => l.flatMap((e, i) => (e.hasAttribute('data-direct') ? [i] : [])));
      const enCours = () => [...document.querySelectorAll('.tel-fil i')].findIndex((e) => e.hasAttribute('data-ici'));
      const vivante = (fn) => page.waitForFunction(`document.querySelectorAll('.tel-image')[(${fn})()]?.hasAttribute('data-direct')`, null, { timeout: 60000 });
      const noms = await page.locator('.tel-propositions strong').allTextContents();
      for (const [i, nom] of noms.entries()) {
        await page.locator('.tel-propositions a').nth(i).click();
        await page.waitForSelector('.tel-ruban > *');
        await vivante(enCours);
        await page.evaluate(() => {
          const r = document.querySelector('.tel-ruban');
          r.scrollTop = r.clientHeight * 3;
        });
        await page.waitForFunction(`(${enCours})() > 1`);
        await vivante(enCours);
        const rang = await page.evaluate(enCours);
        const vives = await directes();
        if (vives.includes(0) || vives.length > 4) return `${nom} : à l’image ${rang + 1}, les images ${vives.map((x) => x + 1)} sont encore chargées`;
        const deborde = await page.evaluate(() => document.querySelector('.tel-ruban').scrollWidth - document.querySelector('.tel-ruban').clientWidth);
        if (deborde > 0) return `${nom} : la lecture déborde de ${deborde} px en largeur`;
        await page.screenshot({ path: `captures/controle/telephone-${i + 1}-${page.viewportSize().width}.png` });
        // Échap au clavier ; au doigt, toucher l'image rappelle la barre, puis « Fermer ».
        if (page.viewportSize().width > 700) await page.keyboard.press('Escape');
        else {
          await page.touchscreen.tap(195, 420);
          await page.locator('.tel-barre button', { hasText: 'Fermer' }).tap({ timeout: 5000 });
        }
        await page.waitForFunction(() => !document.querySelector('.tel') && document.querySelector('.tel-propositions'));
      }
    },
  },
  'telephone sans 3D': {
    page: 'telephone/1',
    sans3D: true,
    ecrans: ['telephone'],
    attendre: '.tel-page',
    async essayer(page) {
      const textes = await page.locator('.tel-page .tel-phrase').count();
      if (textes && !(await page.locator('.tel-page[data-lue] .tel-phrase').first().isVisible())) return 'sans 3D, le texte ne paraît pas';
      if (await page.locator('.tel-barre button', { hasText: /Pause|Animer/ }).isVisible()) return 'sans 3D, le bouton Pause n’a pas de sens';
    },
  },
  personnages: {
    attendre: '.plateau canvas',
    image: '.plateau canvas',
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
    image: '.asset canvas',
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
    image: '.style-case canvas',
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
// Ce réglage laisse une page d'un autre site ouvrir, dans un cadre, celle de cette machine.
const navigateur = await ouvrirNavigateur('--disable-features=LocalNetworkAccessChecks');
const maux = [];
/** Part des pixels qui diffèrent du premier : une image vide vaut 0. */
const relief = (c) => {
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 404) if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 24) n++;
  return n / (d.length / 404);
};

async function controler(rubrique, ecran) {
  const { attendre, image, essayer, sans3D = false, cadre = false, page: adresse = rubrique } = RUBRIQUES[rubrique];
  const nom = `${rubrique} (${ecran})`;
  const contexte = await navigateur.newContext(ECRANS[ecran]);
  // Les polices sont facultatives : le contrôle ne dépend pas du réseau.
  await contexte.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await contexte.addInitScript(tenirCarte, sans3D);
  const onglet = await contexte.newPage();
  const attendue = sans3D ? /ERR_FAILED|WebGL/ : /ERR_FAILED/;
  onglet.on('console', (m) => m.type() === 'error' && !attendue.test(m.text()) && maux.push(`${nom} : ${m.text().slice(0, 400)}`));
  onglet.on('pageerror', (e) => maux.push(`${nom} : ${String(e.stack || e).slice(0, 600)}`));
  try {
    const lien = `${serveur.resolvedUrls.local[0]}#${adresse}`;
    // Ouverte dans Claude, la page vit dans le cadre d'un autre site.
    await onglet.goto(cadre ? `data:text/html,<iframe src="${encodeURIComponent(lien)}" style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>` : lien);
    const page = cadre ? onglet.frames()[1] : onglet;
    await page.waitForSelector(attendre, { timeout: 60000 });
    await basculer(page);
    const souci = await essayer(page);
    if (souci) maux.push(`${nom} : ${souci}`);
    // Tout bouge encore un instant avec ce que les gestes ont changé, puis s'arrête pour les mesures.
    await basculer(page);
    await page.waitForTimeout(1200);
    await basculer(page);
    // La largeur de l'écran, pas innerWidth : un téléphone dézoome pour faire tenir ce qui déborde.
    const large = await page.evaluate((l) => document.documentElement.scrollWidth - l, ECRANS[ecran].viewport.width);
    if (large > 0) maux.push(`${nom} : la page déborde de ${large} px en largeur`);
    const perdu = (await page.locator('main').innerText()).match(/^.*\b(null|undefined|NaN|\[object \w+\])\b.*$/m);
    if (perdu) maux.push(`${nom} : texte de programme visible, « ${perdu[0].slice(0, 80)} »`);
    if (image && (await page.locator(image).first().evaluate(relief)) < 0.02) maux.push(`${nom} : la première image est vide`);
    await onglet.screenshot({ path: `captures/controle/${rubrique}-${ecran}.png` });
  } catch (e) {
    maux.push(`${nom} : ${e.message.split('\n')[0]}`);
  }
  await contexte.close();
}

const taches = Object.keys(RUBRIQUES)
  .filter((r) => !seule || r === seule)
  .flatMap((r) => (RUBRIQUES[r].ecrans ?? Object.keys(ECRANS)).map((e) => [r, e]));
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
