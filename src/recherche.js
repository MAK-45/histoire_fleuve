// Recherche dans la bibliothèque, partagée par la page web et par la ligne de
// commande (npm run assets -- mots). Sans accents, au singulier ou au pluriel, en
// français ou en anglais, avec une faute de frappe tolérée.

export const normaliser = (t) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe");

const VIDES = new Set(
  "le la les un une des de du d l et ou a au aux en dans sur avec pour qui que the of and an in on with".split(" "),
);
const racine = (m) =>
  m.length > 3
    ? m
        .replace(/eaux$/, "eau")
        .replace(/aux$/, "al")
        .replace(/(es|s|x|e)$/, "")
    : m;
const decouper = (t) => normaliser(t).match(/[a-z0-9]+/g) ?? [];

/** Une lettre d'écart au plus (ajoutée, oubliée ou changée). */
function voisins(a, b) {
  if (Math.abs(a.length - b.length) > 1 || a.length < 4 || b.length < 4) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  let j = 0;
  while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return Math.max(a.length, b.length) - i - j <= 1;
}

const index = new WeakMap();
function indexer(asset, extra) {
  let champs = index.get(asset);
  if (!champs) {
    champs = [
      [9, decouper(`${asset.id} ${asset.nom}`)],
      [6, [...asset.motsCles, ...asset.keywords].flatMap(decouper)],
      [4, decouper(asset.categorie)],
      [2, decouper(`${asset.description} ${extra ?? ""}`)],
    ].map(([poids, mots]) => [poids, [...new Set(mots.map(racine))]]);
    index.set(asset, champs);
  }
  return champs;
}

function note(champs, mot) {
  let meilleur = 0;
  for (const [poids, mots] of champs)
    for (const m of mots) {
      const x =
        m === mot
          ? 1
          : mot.length > 2 && m.startsWith(mot)
            ? 0.7
            : m.length > 3 && mot.startsWith(m)
              ? 0.45
              : voisins(m, mot)
                ? 0.4
                : 0;
      if (x * poids > meilleur) meilleur = x * poids;
    }
  return meilleur;
}

/**
 * Assets classés par pertinence. Tous les mots ne sont pas exigés : une phrase
 * entière (« il pleut sur la route ») renvoie d'abord ce qui répond le mieux.
 *   precisions(asset) : texte supplémentaire où chercher (variantes, rôle…)
 */
export function chercher(assets, requete, precisions = () => "") {
  const mots = [
    ...new Set(
      decouper(requete)
        .filter((m) => !VIDES.has(m))
        .map(racine),
    ),
  ];
  if (!mots.length) return assets.map((asset) => ({ asset, score: 0 }));
  return assets
    .map((asset) => {
      const champs = indexer(asset, precisions(asset));
      const notes = mots.map((m) => note(champs, m));
      const trouves = notes.filter(Boolean).length;
      return { asset, score: notes.reduce((a, b) => a + b, 0) * (trouves / mots.length) };
    })
    .filter((r) => r.score > 0.8)
    .sort((a, b) => b.score - a.score);
}
