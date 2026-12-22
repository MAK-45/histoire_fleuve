#!/usr/bin/env node
/**
 * Réunit le livre dans un seul fichier HTML, qui s'ouvre dans n'importe quel navigateur, sans serveur ni compte.
 *
 *   npm run fichier                          (tout le livre)
 *   npm run fichier -- ch01-s06 ch01-s07     (ces scènes seulement : plus léger)
 *
 * --sortie captures/histoire-fleuve.html
 *
 * Il contient le texte du livre : il s'envoie à l'auteur seul et ne va jamais dans Git. Il lui faut le texte et les affiches
 * de chaque scène ; ceux que cette machine n'a pas se reprennent dans la page privée (skill livrer), et se rangent dans
 * captures/page/ : à la racine, les scènes parues passeraient pour des scènes en travail. Les personnages, les assets et les
 * styles n'y sont pas : ils demanderaient toutes les images. Le fichier fini est ouvert et essayé.
 */
import { build } from 'vite';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { CHAPITRES } from '../src/histoire/chapitres.js';
import { PERSONNAGES } from '../src/histoire/personnages.js';
import { creerAdn, retoucher } from '../src/personnages/adn.js';
import { RACINE } from './fiches.js';
import { ouvrirNavigateur } from './navigateur.js';

const args = process.argv.slice(2);
const s = args.indexOf('--sortie');
const sortie = resolve(s < 0 ? join(RACINE, 'captures/histoire-fleuve.html') : args.splice(s, 2)[1]);
const livre = CHAPITRES.flatMap((c) => c.scenes);
const scenes = args.length ? livre.filter((id) => args.includes(id)) : livre;
const lire = (f) => readFileSync(join(RACINE, f), 'utf8');
/** Texte et affiches d'une scène, et où les trouver : ceux de cette machine, sinon ceux repris dans la page privée. */
const prives = (id) => [`livre/legendes/${id}.json`, `affiches/${id}.json`];
const trouver = (f) => [join(RACINE, f), join(RACINE, 'captures/page', f)].find((x) => existsSync(x));

function refuser(...lignes) {
  console.error(lignes.join('\n'));
  process.exit(1);
}

const inconnues = args.filter((id) => !livre.includes(id));
if (inconnues.length) refuser(`Pas dans le livre : ${inconnues.join(', ')}.`);
const manquent = scenes.filter((id) => !prives(id).every(trouver));
if (manquent.length) {
  const parQuatre = Array.from({ length: Math.ceil(manquent.length / 4) }, (_, i) => manquent.slice(i * 4, i * 4 + 4));
  refuser(
    `Cette machine n’a pas le texte ou les affiches de : ${manquent.join(', ')}.`,
    'Ils sont dans la page privée. Les y reprendre avec read_file, un appel par ligne :',
    ...parQuatre.map((l) => `  paths: ${JSON.stringify(l.flatMap(prives))}`),
    'puis copier les dossiers livre/ et affiches/ reçus dans captures/page/ (pas à la racine), et recommencer. Ou ne demander que des scènes présentes ici.',
  );
}

/** Images de corps à joindre : toutes les peaux et tous les sourcils, puis les coiffures et les étoffes que portent la troupe et les figurants. */
function images() {
  const sources = [
    ...readdirSync(join(RACINE, 'src/histoire'))
      .filter((f) => f.endsWith('.js') && f !== 'personnages.js')
      .map((f) => `src/histoire/${f}`),
    ...scenes.map((id) => `src/histoire/scenes/${id}.js`),
  ]
    .map(lire)
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  // Un figurant porte ce que sa graine lui a donné. Une graine calculée ne se devine pas : son plan garderait son affiche.
  const figurants = [...sources.matchAll(/creerAdn\(\s*'([^']+)'(?:,\s*(\{[^{}]*\}))?/g)].map(([, graine, o = '']) =>
    creerAdn(graine, { genre: o.match(/genre: '(\w)'/)?.[1] ?? null, tranche: o.match(/tranche: '(\w+)'/)?.[1] ?? null }),
  );
  const troupe = PERSONNAGES.flatMap(({ adn, tenues, evolutions = [] }) => [
    tenues,
    ...[adn, ...evolutions.map((e) => retoucher(adn, e.changements ?? {}))].map((a) => ({ ...a, cheveux: a.glabre ? null : a.cheveux })),
    ...evolutions.map((e) => e.tenues),
  ]);
  const cites = new Set([...(sources + JSON.stringify([troupe, figurants])).matchAll(/['"](\w+)['"]/g)].map((m) => m[1]));
  const { hauts, bas, chaussures } = JSON.parse(lire('public/corps/garde-robe.json'));
  const etoffes = new Set(Object.entries({ ...hauts, ...bas, ...chaussures }).flatMap(([nom, { tissu }]) => (cites.has(nom) ? tissu : [])));
  const garder = {
    peaux: () => true,
    poils: (n) => n.startsWith('sourcils'),
    cheveux: (n) => cites.has(n),
    tissus: (n) => etoffes.has(n.replace(/-(ombre|relief)$/, '')),
  };
  return Object.entries(garder).flatMap(([d, oui]) =>
    readdirSync(join(RACINE, 'public/corps', d))
      .filter((f) => oui(f.replace(/\.webp$/, '')))
      .map((f) => `corps/${d}/${f}`),
  );
}

/** Dans la page, une adresse du livre se lit dans le fichier lui-même, pas sur le réseau. */
const amorce = `(() => {
  const trouver = (url) => { const s = String(url?.url ?? url); return [...document.querySelectorAll('script[data-f]')].find((e) => s.endsWith('/' + e.dataset.f)); };
  const reseau = window.fetch.bind(window);
  window.fetch = async (url, o) => {
    const e = trouver(url);
    if (!e) return reseau(url, o);
    const r = await reseau('data:application/octet-stream;base64,' + e.textContent);
    return new Response(e.dataset.z ? r.body.pipeThrough(new DecompressionStream('gzip')) : r.body);
  };
  const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) { const e = /\\.webp$/.test(v) && trouver(v); src.set.call(this, e ? 'data:image/webp;base64,' + e.textContent : v); } });
})();`;

/** Le sommaire ne garde que les scènes demandées. */
const choix = {
  name: 'scenes-choisies',
  load: (id) =>
    id.endsWith('/src/histoire/chapitres.js')
      ? `export const CHAPITRES = ${JSON.stringify(CHAPITRES.map((c) => ({ ...c, scenes: c.scenes.filter((x) => scenes.includes(x)) })).filter((c) => c.scenes.length))};`
      : null,
};

const { output } = await build({
  root: RACINE,
  logLevel: 'error',
  plugins: [choix],
  build: { write: false, copyPublicDir: false, cssCodeSplit: false, rolldownOptions: { output: { codeSplitting: false } } },
});
const js = output.filter((o) => o.type === 'chunk');
if (js.length !== 1) refuser(`Le code devait tenir en un morceau, il y en a ${js.length}.`);
const css = output.filter((o) => o.fileName.endsWith('.css')).map((o) => o.source);
const joints = [
  ...scenes.flatMap(prives).map((f) => [f, readFileSync(trouver(f))]),
  ...['corps/corps.json', 'corps/garde-robe.json', 'corps/gestes.json', 'corps/images.json', ...images()].map((f) => [f, readFileSync(join(RACINE, 'public', f))]),
];
const blocs = joints.map(([f, b]) => {
  const z = f.endsWith('.json');
  return `<script type="text/plain" data-f="${f}"${z ? ' data-z="1"' : ''}>${(z ? gzipSync(b, { level: 9 }) : b).toString('base64')}</script>`;
});
const absentes = '[href="#personnages"],[href="#assets"],[href="#styles"]';
const html = output
  .find((o) => o.fileName === 'index.html')
  .source.replace(/\s*<script type="module"[^>]*><\/script>/, '')
  .replace(/\s*<link rel="(?:stylesheet|modulepreload)" crossorigin[^>]*>/g, '')
  .replace(/\s*<meta\s+name="claude:search"[\s\S]*?\/>/, '')
  .replace('</head>', () => `<style>${css.join('\n')}\nheader nav a:is(${absentes}){display:none}</style>\n<script>${amorce}</script>\n</head>`)
  .replace('</body>', () => `${blocs.join('\n')}\n<script type="module">${js[0].code.replace(/<\/script/gi, '<\\/script')}</script>\n</body>`);
if (/(?:src|href)="\.\/assets/.test(html)) refuser('Un fichier de la page est resté dehors.');
mkdirSync(dirname(sortie), { recursive: true });
writeFileSync(sortie, html);
console.log(`${sortie}\n${scenes.length} scènes, ${(html.length / 1e6).toFixed(1)} Mo.`);

// L'essai : le fichier ouvert comme au téléphone, jusqu'à la première image animée.
const navigateur = await ouvrirNavigateur();
const maux = new Set();
try {
  const page = await navigateur.newPage({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });
  page.on('pageerror', (e) => maux.add(String(e.stack || e).slice(0, 800)));
  page.on('console', (m) => m.type() === 'error' && !/fonts\.g/.test(m.location().url) && maux.add(m.text().slice(0, 800)));
  await page.goto(`file://${sortie}#telephone/${scenes[0]}`);
  await page.waitForSelector('.tel-image[data-direct]', { timeout: 60000 });
  console.log('Essayé : il s’ouvre et la première image s’anime.');
} catch (e) {
  maux.add(e.message);
} finally {
  await navigateur.close();
}
if (maux.size) refuser('Le fichier ne s’ouvre pas bien :', ...maux);
