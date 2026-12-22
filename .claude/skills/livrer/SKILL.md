---
name: livrer
description: Vérifie, enregistre dans Git, met à jour la page privée de l'auteur et lui montre le résultat. Dit aussi comment retrouver la page privée et y reprendre un texte déjà paru.
when_to_use: Des scènes sont prêtes à être lues, l'auteur demande à voir le résultat ou sa page à jour, ou il faut relire un texte ou une affiche qui n'est que dans la page privée.
argument-hint: "[ce qui vient d'être fait]"
---

# Livrer

Dans l'ordre. Ne passer à la suite que si l'étape précédente a réussi.

## 1. Vérifier

```bash
npm run fidelite     # chaque phrase des nouvelles pages, une fois, à sa place
npm run verifier     # lint, catalogue, tests, construction
npm run controle     # la vraie page, sur ordinateur et téléphone, avec la 3D
```

`npm run reprendre` ne doit plus rien signaler « en cours » d'incomplet. Pour aller plus vite, `npm run controle -- --vue telephone` et `--vue histoire` se lancent séparément, deux à la fois.

## 2. Enregistrer

- Un commit par étape cohérente, message en français qui dit ce que le lecteur y gagne. Pousser sur `Claude_work_2`, la branche du livre.
- Aucun texte du livre, aucune photo : le dépôt est public. `git status` ne doit montrer ni `livre/` ni `affiches/`.
- Pas de pull request sans demande.

## 3. Mettre à jour la page privée

L'auteur lit une page privée, l'artefact « Histoire fleuve ». Elle seule contient le texte et les affiches. Les outils (`list_artifacts`, `list_files`, `read_file`, `publish_files`) se chargent avec ToolSearch s'ils n'apparaissent pas.

**Trouver la page.** `list_artifacts` avec `query: "Histoire fleuve"` donne son `slug`. `list_files` donne ses fichiers et sa `version`. Pour reprendre un fichier, `read_file` avec `paths`, par exemple `["livre/legendes/ch01-s13.json"]` : il est enregistré sur cette machine et la réponse dit où.

**La remplacer.**

1. `npm run build`, après le dernier changement.
2. `read_file` avec `paths: ["fichiers.json"]` : la liste des fichiers en ligne.
3. `npm run livraison -- <chemin de cette liste>` : écrit `files` et `remove`, prêts à copier. Refuse si une scène devait perdre son texte ou ses affiches.
4. `publish_files` avec `slug`, `base_version` (la version rendue par `list_files`), `files`, `remove`, et un `label` court. Ne donner ni titre ni icône : ils sont gardés. Jamais `mode: "replace"`, qui effacerait le texte des scènes que cette machine n'a pas.
5. Refus pour conflit : quelqu'un a changé la page entre-temps. Relire `list_files` et `fichiers.json`, refaire la livraison.

La page reste privée : ne pas la partager, ne pas écrire son adresse dans le dépôt. Si les outils manquent dans cette session, le dire à l'auteur ; `dist/` contient la page construite.

## 4. Montrer

- Regarder la page telle que l'auteur la verra, puis lui envoyer deux à quatre images debout, prises des moments les plus forts : `npm run rouleau -- <scène> --plan a,b --nettete 2 --sortie captures/<nom>.png`.
- Message court, en français simple, sans jargon : ce qui est prêt à lire et où l'ouvrir (rubrique Téléphone) ; ce qu'on a choisi faute d'indication ; ce qu'on a adapté pour rester tout public ; ce qui reste incertain ou n'a pas pu être vérifié. Dire « mis à jour », pas « publié ».
- Terminer par la question en attente, s'il y en a une, ou par ce qu'il faut envoyer ensuite.
