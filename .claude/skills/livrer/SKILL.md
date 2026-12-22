---
name: livrer
description: Vérifie, enregistre dans Git, met à jour la page privée de l'auteur et lui montre le résultat. Dit aussi comment retrouver la page privée, y reprendre un texte déjà paru, et fabriquer un fichier à télécharger.
when_to_use: Des scènes sont prêtes à être lues, l'auteur demande à voir le résultat, sa page à jour ou un fichier à télécharger, ou il faut relire un texte ou une affiche qui n'est que dans la page privée.
argument-hint: "[ce qui vient d'être fait]"
---

# Livrer

Dans l'ordre. Ne passer à la suite que si l'étape précédente a réussi. Un message inattendu : [depannage.md](../illustrer-pages/depannage.md).

## 1. Vérifier

```bash
npm run fidelite     # chaque phrase des nouvelles pages, une fois, à sa place
npm run verifier     # lint, catalogue, scènes parues intactes, tests, construction
npm run controle     # la vraie page, sur ordinateur et téléphone, avec la 3D
```

L'un après l'autre : `verifier` reconstruit la page que `controle` ouvre. Donner `timeout: 600000` à l'outil Bash.

`npm run reprendre` ne doit plus rien signaler « en cours » d'incomplet. Pour aller plus vite, `npm run controle -- --vue telephone` et `--vue histoire` se lancent séparément, deux à la fois.

## 2. Enregistrer

- Un commit par étape cohérente, message en français qui dit ce que le lecteur y gagne. Pousser sur `Claude_work_2`, la branche du livre.
- Aucun texte du livre, aucune photo : le dépôt est public. `git status` ne doit montrer ni `livre/` ni `affiches/`.
- Pas de pull request sans demande.

## 3. Mettre à jour la page privée

L'auteur lit une page privée, l'artefact « Histoire fleuve ». Elle seule contient le texte et les affiches. Charger d'abord ses outils avec ToolSearch : `select:mcp__claude-artifacts__list_artifacts,mcp__claude-artifacts__list_files,mcp__claude-artifacts__read_file,mcp__claude-artifacts__publish_files`.

**Trouver la page.** `list_artifacts` avec `query: "Histoire fleuve"` donne son `slug`. `list_files` donne ses fichiers et sa `version`. Pour reprendre un fichier, `read_file` avec `slug` et `paths` (jamais `path`), par exemple `["livre/legendes/ch01-s13.json"]` : il est enregistré sur cette machine et la réponse dit où. Au plus 32 fichiers et 4 Mo par appel, soit quatre scènes avec leurs affiches.

**La remplacer.**

1. `npm run build`, après le dernier changement.
2. `read_file` avec `paths: ["fichiers.json"]` : la liste des fichiers en ligne.
3. `npm run livraison -- <chemin de cette liste>` : écrit `files` et `remove`, prêts à copier. Refuse si une scène devait perdre son texte ou ses affiches.
4. `publish_files` avec `slug`, `base_version` (la version rendue par `list_files`), `files`, `remove`, et un `label` court. Ne donner ni titre ni icône : ils sont gardés. Jamais `mode: "replace"`, qui effacerait le texte des scènes que cette machine n'a pas.
   Plusieurs envois annoncés : un appel par envoi, dans l'ordre, chacun avec la `version` rendue par le précédent ; `remove` va avec le dernier.
5. **Vérifier** : reprendre de nouveau `fichiers.json` et relancer `npm run livraison -- <chemin>`. Il doit répondre « La page en ligne est déjà à jour ».
6. Refus pour conflit : la page a changé entre-temps. Relire `list_files` et `fichiers.json`, refaire la livraison.

La page reste privée : ne pas la partager, ne pas écrire son adresse dans le dépôt. Si les outils manquent dans cette session, le dire à l'auteur ; `dist/` contient la page construite.

## 4. Montrer

- Regarder la page telle que l'auteur la verra, puis lui envoyer deux à quatre images debout, prises des moments les plus forts : `npm run rouleau -- <scène> --plan a,b --nettete 2 --sortie captures/<nom>.png`.
- Message court, en français simple, sans jargon : ce qui est prêt à lire et où l'ouvrir (rubrique Téléphone) ; ce qu'on a choisi faute d'indication ; ce qu'on a adapté pour rester tout public ; ce qui reste incertain ou n'a pas pu être vérifié. Dire « mis à jour », pas « publié ».
- Terminer par la question en attente, s'il y en a une, ou par ce qu'il faut envoyer ensuite : « Envoie-moi la page 13 et les suivantes ».

## Un fichier à télécharger

Seulement si l'auteur le demande. `npm run fichier` met tout le livre dans un seul fichier HTML, qui s'ouvre sans compte ni connexion ; `npm run fichier -- ch02-s01 ch02-s02`, ces scènes seulement. Il l'essaie lui-même dans un navigateur.

Il répond que des textes manquent ? C'est normal sur une machine neuve : il donne les appels `read_file` à faire. Copier les dossiers reçus dans `captures/page/`, pas à la racine, puis recommencer.

L'envoyer avec SendUserFile, `display: "attach"`. Il contient le texte du livre : à l'auteur seul, jamais dans Git.

## Avant de finir la session

- `git status` est vide et tout est poussé sur `Claude_work_2` : `npm run reprendre` ne demande plus rien « À faire d'abord ».
- La page privée est à jour : le texte et les affiches de cette machine disparaissent avec elle.
- `docs/bible.md` dit tout ce que la session suivante doit savoir : elle ne verra pas cette conversation.
