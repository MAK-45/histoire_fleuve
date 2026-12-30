#!/usr/bin/env node
/**
 * Ouvre la page construite (dist/) dans un vrai navigateur, sur ordinateur et sur téléphone, et échoue si
 * une rubrique lève une erreur, déborde en largeur, laisse une image vide, risque de mélanger deux images ou perd un bouton.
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

/** Compte les copies de l'image 3D dans une case ; differees : celles que la carte graphique fera quand elle voudra. */
const compterCopies = () => {
  const { drawImage } = CanvasRenderingContext2D.prototype;
  window.copies = { toutes: 0, differees: 0 };
  CanvasRenderingContext2D.prototype.drawImage = function (source, ...o) {
    if (window.carte && source === window.carte.canvas) {
      window.copies.toutes++;
      if (!this.getContextAttributes().willReadFrequently) window.copies.differees++;
    }
    return drawImage.call(this, source, ...o);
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
    attendre: '.tel-accueil a.bouton',
    async essayer(page) {
      if (await page.locator('.tel-accueil li a').evaluateAll((l) => !l.length || l.some((a) => a.innerText.trim().length < 6))) return 'la liste des scènes est incomplète';
      await page.locator('.tel-accueil a.bouton').click();
      const vivante = async () => {
        await page.waitForSelector('.tel-jour[data-prete]', { timeout: 90000 });
        // Avec une affiche, la lecture en pause n'a pas besoin du plateau.
        if (await page.locator('.tel-affiche').evaluate((im) => im.naturalWidth > 0)) {
          await basculer(page);
          await page.waitForSelector('.tel-image[data-direct]', { timeout: 90000 });
          await basculer(page);
        }
      };
      await vivante();
      const verifier = async () =>
        page.evaluate(() => {
          const [jour, encre, pied] = ['.tel-jour', '.tel-encre', '.tel-pied'].map((q) => document.querySelector(q)?.getBoundingClientRect());
          const haut = document.querySelector('.tel-barre').getBoundingClientRect().bottom;
          if (!jour?.width || document.querySelectorAll('.tel-page').length !== 1) return 'il faut une seule image';
          if (encre && Math.min(encre.bottom, jour.bottom) - Math.max(encre.top, jour.top) > 1) return 'le texte couvre l’image';
          for (const r of [jour, encre].filter(Boolean)) {
            if (r.top < haut - 1 || r.bottom > pied.top + 1 || r.left < -1 || r.right > innerWidth + 1) return 'le plan sort de l’écran';
          }
          if (document.querySelector('.tel-ruban').scrollTop || pied.bottom > innerHeight + 1) return 'la lecture défile';
        });
      const souci = await verifier();
      if (souci) return souci;
      const doigt = page.viewportSize().width < 700;
      const cdp = doigt ? await page.context().newCDPSession(page) : null;
      const tourner = async (sens) => {
        if (!doigt) return page.keyboard.press(sens === 1 ? 'ArrowDown' : 'ArrowUp');
        for (const [type, y] of [['touchStart', 425 + 250 * sens], ['touchMove', 425], ['touchMove', 425 - 250 * sens], ['touchEnd']]) {
          await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 180, y }] : [] });
        }
      };
      const rang = () => page.locator('.tel-rang').textContent();
      const debut = await rang();
      await tourner(1);
      const avance = await rang();
      if (avance === debut || !/^(2 |1 .*Texte 2\/)/.test(avance)) return 'un geste doit avancer d’une seule image ou page de texte';
      await tourner(-1);
      if ((await rang()) !== debut) return 'le geste inverse ne revient pas au début';
      const scenes = await page.locator('.tel-barre option').evaluateAll((l) => l.map((o) => o.value));
      await page.locator('.tel-barre select').selectOption(scenes.at(-1));
      await vivante();
      const apresSaut = await verifier();
      if (apresSaut) return apresSaut;
      await page.waitForTimeout(750);
      await page.screenshot({ path: `captures/controle/lecture-${page.viewportSize().width}.png` });
      if (doigt) await page.locator('.tel-fermer').tap();
      else await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('.tel') && document.querySelector('.tel-accueil'));
      if (!/^Reprendre/.test(await page.locator('.tel-accueil a.bouton').innerText())) return 'la page ne propose pas de reprendre où l’on s’est arrêté';
    },
  },
  'telephone sans 3D': {
    page: 'telephone/ch01-s01',
    sans3D: true,
    ecrans: ['telephone'],
    attendre: '.tel-page',
    async essayer(page) {
      const mots = page.locator('.tel-encre span');
      if (await mots.count()) {
        await page.waitForFunction(() => getComputedStyle(document.querySelector('.tel-encre span')).opacity === '1', null, { timeout: 5000 });
      }
      if (await page.locator('.tel-pause').isVisible()) return 'sans 3D, le bouton Pause n’a pas de sens';
      // Rejouer sans le livre, puis avec deux légendes de contrôle. Les descriptions
      // restent accessibles au lecteur d'écran, jamais dans le récit.
      const textes = {};
      await page.route('**/livre/legendes/*.json', (r) => r.fulfill({ json: r.request().url().endsWith('/ch01-s01.json') ? textes : {} }));
      await page.route('**/affiches/*.json', (r) => r.fulfill({ json: {} }));
      const verifierTexte = async (attendu) => {
        const bloc = page.locator('.tel-page');
        const lu = (await bloc.textContent()).replace(/\s+/gu, ' ').trim();
        return lu === attendu && !!(await bloc.locator('.tel-image').getAttribute('aria-label'));
      };
      await page.reload();
      if (!(await verifierTexte(''))) return 'sans légendes, une description remplace le récit';
      textes.etreinte = 'Première ligne.';
      textes.cri = '« Bonjour ! »';
      await page.reload();
      if (!(await verifierTexte(textes.etreinte))) return 'le récit a changé';
      await page.keyboard.press('ArrowDown');
      if (!(await verifierTexte(textes.cri)) || !(await page.locator('.tel-dite').count())) return 'le dialogue a changé';
      await page.keyboard.press('ArrowDown');
      if (!(await verifierTexte(''))) return 'un plan muet doit rester muet';
      await page.keyboard.press('ArrowUp');
      if (!(await verifierTexte(textes.cri))) return 'le retour a changé les paroles';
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
/** L'auteur lit sur un téléphone Android, avec Firefox : la page doit s'y croire. */
const FIREFOX = 'Mozilla/5.0 (Android 14; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0';
const ECRANS = {
  ordinateur: { viewport: { width: 1280, height: 860 } },
  telephone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: FIREFOX },
};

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
  await contexte.addInitScript(compterCopies);
  const onglet = await contexte.newPage();
  const attendue = sans3D ? /ERR_FAILED|WebGL/ : /ERR_FAILED/;
  // Un clone public n'a ni le texte du livre ni les affiches : la page s'en passe.
  const prive = (m) => /\/(livre\/legendes|affiches)\/[^/]+\.json/.test(m.location().url);
  onglet.on('console', (m) => m.type() === 'error' && !attendue.test(m.text()) && !prive(m) && maux.push(`${nom} : ${m.text().slice(0, 400)}`));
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
    // Firefox fait les copies différées trop tard : une case y reçoit l'image d'une autre. Ailleurs, elles sont justes et plus rapides.
    const { toutes, differees } = await page.evaluate(() => window.copies);
    if (!sans3D && !toutes) maux.push(`${nom} : aucune image 3D n’a été copiée dans une case`);
    if (differees !== (ECRANS[ecran].userAgent === FIREFOX ? 0 : toutes))
      maux.push(`${nom} : ${differees} copies sur ${toutes} sont différées ; toute toile qui reçoit une image 3D passe par pinceau(), dans src/moteur/studio.js`);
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
