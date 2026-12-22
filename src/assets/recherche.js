/** Recherche d'assets, partagée par la page et par « npm run asset ». Aucune dépendance. */

/** Minuscules, sans accents ni pluriels simples : « Canoës » et « canoe » se valent. */
export const simplifier = (texte) =>
  String(texte)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/œ/g, 'oe');
const radical = (m) => (m.length > 3 ? m.replace(/(aux|s|x)$/, '') : m);

/** Note d'un asset pour un mot : nom exact, mot-clé, puis simple présence dans la description. */
function noter(a, mot) {
  const cles = [...a.motsCles, ...a.keywords].map(simplifier);
  const nom = simplifier(`${a.nom} ${a.id}`);
  if (nom.split(/\W+/).some((x) => radical(x) === mot)) return 10;
  // Les mots-clés vont du plus au moins caractéristique : « rain » désigne la pluie avant la fenêtre.
  const rang = cles.findIndex((c) => radical(c) === mot);
  const place = rang < a.motsCles.length ? rang : rang - a.motsCles.length;
  if (rang >= 0) return 8 - Math.min(place, 90) / 100;
  if (nom.includes(mot)) return 6;
  if (cles.some((c) => c.split(/\W+/).some((x) => radical(x).startsWith(mot)))) return 5;
  if (cles.some((c) => c.includes(mot))) return 3;
  if (simplifier(`${a.categorie} ${a.description}`).includes(mot)) return 1;
  return 0;
}

/** Assets classés par pertinence ; tous les mots doivent trouver un écho. Sans mot : ordre alphabétique. */
export function classer(assets, recherche = '') {
  const mots = simplifier(recherche)
    .split(/[^a-z0-9]+/)
    .filter((m) => m.length > 1)
    .map(radical);
  if (!mots.length) return [...assets].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  return assets
    .map((a) => ({ a, notes: mots.map((m) => noter(a, m)) }))
    .filter((x) => x.notes.every(Boolean))
    .sort((x, y) => y.notes.reduce((s, n) => s + n, 0) - x.notes.reduce((s, n) => s + n, 0))
    .map((x) => x.a);
}
