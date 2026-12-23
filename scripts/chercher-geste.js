#!/usr/bin/env node
/**
 * Cherche un geste déjà réglé : tenir une chose, se toucher, toucher quelqu'un. Rend le code à recopier dans la scène.
 *   npm run geste -- verre
 *   npm run geste -- main épaule consoler
 *   npm run geste                      la liste de tous les gestes
 * Les plans viennent des planches d'essai, src/histoire/scenes/essai-objets.js et essai-corps.js : un test y mesure chaque main.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseAst } from 'vite';
import { classer } from '../src/assets/recherche.js';
import { RACINE } from './fiches.js';

const PLANCHES = ['essai-objets', 'essai-corps'];
/** Combien de gestes sont donnés en entier ; les suivants ne sont que nommés. */
const ENTIERS = 2;

/** Parcourt un arbre de syntaxe. */
function visiter(n, faire) {
  if (!n || typeof n !== 'object') return;
  if (Array.isArray(n)) return n.forEach((x) => visiter(x, faire));
  if (n.type) faire(n);
  for (const [k, v] of Object.entries(n)) if (k !== 'type' && v && typeof v === 'object') visiter(v, faire);
}

/** Les gestes d'une planche : leur fiche, leur code, et ce qu'il faut importer. */
async function lireGestes(planche) {
  const code = await readFile(join(RACINE, `src/histoire/scenes/${planche}.js`), 'utf8');
  const arbre = parseAst(code);
  const imports = arbre.body
    .filter((n) => n.type === 'ImportDeclaration' && /\/(personnages|moteur)\//.test(n.source.value))
    .map((n) => ({ de: n.source.value, noms: n.specifiers.map((x) => x.local.name) }));
  // Les petites aides de la planche dont un geste se sert : on les donne avec lui.
  const aides = new Map();
  for (const n of arbre.body) {
    const noms = n.type === 'VariableDeclaration' ? n.declarations.map((d) => d.id.name) : n.type === 'FunctionDeclaration' ? [n.id.name] : [];
    const cites = new Set();
    visiter(n, (x) => x.type === 'Identifier' && cites.add(x.name));
    for (const nom of noms) aides.set(nom, { code: code.slice(n.start, n.end), cites });
  }
  const gestes = [];
  visiter(arbre.body, (n) => {
    if (n.type !== 'CallExpression' || n.callee.name !== 'essai') return;
    const [id, nom, mots, alt, jouer] = n.arguments;
    const vus = new Set();
    visiter(jouer.body, (x) => x.type === 'Identifier' && vus.add(x.name));
    // Une aide peut se servir d'une autre, écrite plus haut.
    for (const [nom, { cites }] of [...aides].reverse()) if (vus.has(nom)) for (const c of cites) vus.add(c);
    const corps = jouer.body.type === 'BlockStatement' ? code.slice(jouer.body.start + 1, jouer.body.end - 1) : code.slice(jouer.body.start, jouer.body.end);
    const lignes = corps.split('\n').filter((l) => l.trim());
    const retrait = Math.min(...lignes.map((l) => l.match(/^ */)[0].length));
    gestes.push({
      id: id.value,
      nom: nom.value,
      planche,
      categorie: planche,
      description: alt.value,
      motsCles: mots.value.split(' '),
      keywords: [],
      code: lignes.map((l) => l.slice(retrait)),
      imports: imports.map(({ de, noms }) => ({ de, noms: noms.filter((x) => vus.has(x)) })).filter((x) => x.noms.length),
      aides: [...aides].filter(([a]) => vus.has(a)).map(([, a]) => a.code),
    });
  });
  return gestes;
}

const gestes = (await Promise.all(PLANCHES.map(lireGestes))).flat();
const mots = process.argv.slice(2).join(' ');
const nommer = (l) => l.map((g) => `${g.id} (${g.nom})`).join(', ');

if (!mots) {
  for (const p of PLANCHES)
    console.log(
      `${p}\n${gestes
        .filter((g) => g.planche === p)
        .map((g) => `  ${g.id} : ${g.nom}`)
        .join('\n')}`,
    );
} else {
  let trouves = classer(gestes, mots);
  // Aucun geste ne répond à tous les mots : ceux qui répondent au plus grand nombre d'entre eux.
  if (!trouves.length) {
    const notes = new Map();
    for (const m of mots.split(/\s+/)) for (const [i, g] of classer(gestes, m).entries()) notes.set(g, (notes.get(g) ?? 0) + 1 - i / 1000);
    trouves = [...notes].sort((a, b) => b[1] - a[1]).map(([g]) => g);
  }
  if (!trouves.length) {
    console.log(
      `Rien pour « ${mots} ». Essayer le nom d'une chose de même forme (barre, bol, rebord), ou choisir la prise dans la skill tenir-et-toucher. Les gestes connus : ${nommer(gestes)}.`,
    );
  } else {
    for (const g of trouves.slice(0, ENTIERS)) {
      console.log(`\n— ${g.id} : ${g.nom} (${g.planche})`);
      for (const { de, noms } of g.imports) console.log(`import { ${noms.join(', ')} } from '${de}';`);
      for (const a of g.aides) console.log(a);
      console.log(g.code.join('\n'));
    }
    if (trouves.length > ENTIERS) console.log(`\nAussi : ${nommer(trouves.slice(ENTIERS, ENTIERS + 6))}.`);
    console.log(
      '\nÀ adapter : lui, elle, enfant sont des figurants, mettre p.acteur(…) ; gabarit est un objet d’essai, mettre p.poser(…) ; tige(a, b, rayon) dit où passe la barre et sa grosseur.\n' +
        `Voir : npm run capture -- --scene ${trouves[0].planche} --plan ${trouves[0].id}. Puis mesurer sa scène : npm run mains -- <scène>.`,
    );
  }
}
