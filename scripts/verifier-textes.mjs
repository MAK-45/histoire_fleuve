// Le dépôt est public : le texte du livre reste dans sources/ (ignoré par git).
// Ce contrôle cherche toute suite de six mots du livre dans les fichiers versionnés
// et dans les commits qui ne sont pas encore sur GitHub, messages compris.
// Lancé par npm test, et par scripts/garde-git.mjs avant chaque commit ou envoi.
//
//   node scripts/verifier-textes.mjs

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const racine = resolve(import.meta.dirname, "..");
const LONGUEUR = 6;
const PRIVES = /^(sources|captures|dist)\//;
const git = (...args) => execFileSync("git", args, { cwd: racine, encoding: "utf8", maxBuffer: 1 << 28 });
const mots = (t) =>
  t
    .toLowerCase()
    .replace(/[’']/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .match(/[a-z0-9]+/g) ?? [];

function* suites(texte) {
  const m = mots(texte);
  for (let i = 0; i + LONGUEUR <= m.length; i++) yield m.slice(i, i + LONGUEUR).join(" ");
}

/** Toutes les suites de six mots du livre, ou null si le texte n'est pas sur cet ordinateur. */
function suitesDuLivre() {
  const dossier = resolve(racine, "sources/texte");
  if (!existsSync(dossier)) return null;
  const connues = new Set();
  for (const f of readdirSync(dossier).filter((f) => f.endsWith(".md")))
    for (const bloc of readFileSync(resolve(dossier, f), "utf8").split(/^## .*$/m))
      for (const s of suites(bloc)) connues.add(s);
  return connues;
}

/** Passages retrouvés dans les fichiers versionnés ou prêts à l'être : [{ fichier, extrait }]. */
export function chercherFuites() {
  const connues = suitesDuLivre();
  const fuites = git("ls-files", "--cached")
    .split("\n")
    .filter((f) => PRIVES.test(f))
    .map((fichier) => ({ fichier, extrait: "ce dossier ne doit pas être versionné" }));
  if (!connues) return fuites;
  const fichiers = git("ls-files", "--cached", "--others", "--exclude-standard")
    .split("\n")
    .filter(
      (f) => /\.(m?js|json|md|html|css|txt)$/.test(f) && f !== "package-lock.json" && existsSync(resolve(racine, f)),
    );
  for (const fichier of fichiers)
    for (const extrait of suites(readFileSync(resolve(racine, fichier), "utf8")))
      if (connues.has(extrait)) fuites.push({ fichier, extrait });
  return fuites;
}

/** Même recherche dans les commits locaux que GitHub n'a pas encore. */
export function chercherFuitesHistorique() {
  const connues = suitesDuLivre();
  const journal = git("log", "-p", "--no-color", "--no-renames", "--format=%x00%h%n%B", "HEAD", "--not", "--remotes");
  const fuites = [];
  for (const commit of journal.split("\0").slice(1)) {
    const [entete, ...diffs] = commit.split(/^diff --git /m);
    const nom = entete.slice(0, entete.indexOf("\n"));
    const examiner = (lieu, texte) => {
      for (const extrait of suites(texte)) if (connues?.has(extrait)) fuites.push({ fichier: lieu, extrait });
    };
    examiner(`message du commit ${nom}`, entete.slice(nom.length));
    for (const diff of diffs) {
      const fichier = /^a\/(\S+)/.exec(diff)?.[1] ?? "?";
      if (PRIVES.test(fichier))
        fuites.push({ fichier: `${fichier} (commit ${nom})`, extrait: "ce dossier ne doit pas être versionné" });
      if (fichier === "package-lock.json") continue;
      const ajouts = diff.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++"));
      examiner(`${fichier} (commit ${nom})`, ajouts.map((l) => l.slice(1)).join("\n"));
    }
  }
  return fuites;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!existsSync(resolve(racine, "sources/texte")))
    console.log("Pas de texte local (sources/texte) : seuls les dossiers privés sont contrôlés.");
  const fuites = [...chercherFuites(), ...chercherFuitesHistorique()];
  for (const { fichier, extrait } of fuites) console.error(`${fichier} : « ${extrait} »`);
  if (fuites.length) process.exit(1);
  console.log("Aucun passage du livre dans les fichiers versionnés ni dans les commits à envoyer.");
}
