// Texte du livre. Il reste sur l'ordinateur du lecteur, dans sources/texte/ (dossier
// ignoré par git) ; la page fonctionne aussi sans lui, avec les descriptions.

const fichiers = import.meta.glob("/sources/texte/p*.md", { query: "?raw", import: "default" });

/** Découpe un fichier « ## p007-01 » en { recit: [paragraphes], bulles: [répliques] } par case. */
export function analyser(source) {
  const cases = new Map();
  for (const bloc of source.split(/^## /m).slice(1)) {
    const fin = bloc.indexOf("\n");
    const id = bloc.slice(0, fin).trim();
    const recit = [];
    const bulles = [];
    for (const partie of bloc.slice(fin + 1).split(/\n\s*\n/)) {
      const lignes = partie
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const paroles = lignes.filter((l) => l.startsWith(">")).map((l) => l.replace(/^>\s*/, ""));
      const reste = lignes.filter((l) => !l.startsWith(">"));
      if (reste.length) recit.push(reste.join(" "));
      if (paroles.length) bulles.push(paroles.join(" "));
    }
    cases.set(id, { recit, bulles });
  }
  return cases;
}

/** Textes d'une page, ou null s'ils ne sont pas sur cet ordinateur. */
export async function lireTextes(page) {
  const lire = fichiers[`/sources/texte/${page}.md`];
  return lire ? analyser(await lire()) : null;
}

/** Écrit un passage dans un élément ; *mots* devient de l'italique. */
export function ecrire(element, passage) {
  passage.split(/\*([^*]+)\*/).forEach((bout, i) => {
    if (i % 2) element.append(Object.assign(document.createElement("em"), { textContent: bout }));
    else if (bout) element.append(bout);
  });
  return element;
}
