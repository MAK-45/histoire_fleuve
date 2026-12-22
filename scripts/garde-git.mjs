// Crochet Claude Code, déclaré dans .claude/settings.json : refuse « git commit » et
// « git push » tant qu'un passage du livre se trouve hors de sources/. Le dépôt est
// public. Code de sortie 2 : la commande est bloquée et Claude reçoit l'explication.

import { readFileSync } from "node:fs";
import { chercherFuites, chercherFuitesHistorique } from "./verifier-textes.mjs";

const commande = JSON.parse(readFileSync(0, "utf8")).tool_input?.command ?? "";
const [, action] = /\bgit\b[^|;&\n]*\b(commit|push)\b/.exec(commande) ?? [];
if (!action) process.exit(0);

const envoi = /\bgit\b[^|;&\n]*\bpush\b/.test(commande);
const fuites = [...chercherFuites(), ...(envoi ? chercherFuitesHistorique() : [])];
if (!fuites.length) process.exit(0);

const lieux = [...new Set(fuites.map((f) => f.fichier))];
console.error(
  [
    `git ${envoi ? "push" : "commit"} refusé : le dépôt est public et ces fichiers contiennent des passages du livre.`,
    ...lieux.slice(0, 12).map((l) => `  ${l} : « ${fuites.find((f) => f.fichier === l).extrait} »`),
    "Reformuler avec d'autres mots, ou déplacer le texte dans sources/. Détail : node scripts/verifier-textes.mjs",
    "Si l'extrait est dans un commit déjà fait, réécrire ce commit avant l'envoi.",
  ].join("\n"),
);
process.exit(2);
