/**
 * Fidélité au livre : les légendes, mises bout à bout dans l'ordre de lecture, doivent redonner le texte des pages.
 *
 *   npm run fidelite
 *
 * Compare livre/textes.json (légendes) à livre/texte/ch<NN>.txt (transcription), tous deux hors de Git.
 * Signale chaque passage oublié, déplacé ou modifié. « […] » dans une légende marque une coupe voulue : elle est listée, pas refusée.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Ne compte ni la casse, ni les blancs, ni le tracé des apostrophes et des guillemets. */
export const normaliser = (s) =>
  s
    .replace(/\[p\. \d+\]/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/** Compare des légendes [{ lieu, texte }] à un texte suivi. Renvoie { ecarts, coupes, fin } : fin est ce qui n'est pas encore illustré. */
export function comparer(legendes, livre) {
  const source = normaliser(livre);
  const ecarts = [];
  const coupes = [];
  let ici = 0;
  for (const { lieu, texte } of legendes) {
    const morceaux = normaliser(texte).split(/\s*\[…\]\s*/);
    morceaux.forEach((m, i) => {
      // Une virgule ou un point collé à la coupe reste attaché au morceau suivant.
      if (!m) return;
      const j = source.indexOf(m, ici);
      if (j < 0) return void ecarts.push(`${lieu} : ce passage n'est pas dans le livre à cet endroit : « ${m.slice(0, 90)} »`);
      const saut = source.slice(ici, j).trim();
      if (saut) (i ? coupes : ecarts).push(i ? `${lieu} : « ${saut} »` : `${lieu} : oublié juste avant : « ${saut.slice(0, 200)} »`);
      ici = j + m.length;
    });
  }
  return { ecarts, coupes, fin: source.slice(ici).trim() };
}

function lancer() {
  const lire = (f) => readFileSync(new URL(`../livre/${f}`, import.meta.url), 'utf8');
  if (!existsSync(new URL('../livre/textes.json', import.meta.url))) return void console.log('livre/textes.json est absent : rien à comparer dans un clone public.');
  const textes = JSON.parse(lire('textes.json'));
  let faute = false;
  for (const f of readdirSync(new URL('../livre/texte', import.meta.url)).filter((x) => /^ch\d+\.txt$/.test(x))) {
    const ch = f.slice(0, 4);
    const legendes = Object.entries(textes)
      .filter(([id]) => id.startsWith(`${ch}-`))
      .flatMap(([id, plans]) => Object.entries(plans).map(([plan, texte]) => ({ lieu: `${id} ${plan}`, texte: [texte].flat().join(' ') })));
    const { ecarts, coupes, fin } = comparer(legendes, lire(`texte/${f}`));
    console.log(`${ch} : ${legendes.length} légendes, ${ecarts.length} écart(s), ${coupes.length} coupe(s) voulue(s)`);
    for (const e of ecarts) console.log(`  écart  ${e}`);
    for (const c of coupes) console.log(`  coupe  ${c}`);
    if (fin) console.log(`  reste à illustrer : « ${fin.slice(0, 160)}… »`);
    faute ||= ecarts.length > 0;
  }
  if (faute) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) lancer();
