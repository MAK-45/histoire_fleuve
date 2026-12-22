# Histoire fleuve

Livre illustré interactif : chaque scène du livre devient une planche de BD dont les cases sont des plans 3D animés (Three.js, sans framework). Tout est en français : code, commentaires, interface, commits.

## Commandes

- `npm run dev` : page en direct. `npm run build` : construit `dist/`.
- `npm run verifier` : lint, catalogue, tests, construction. **À faire passer avant chaque commit.**
- `npm run build && npm run controle` : ouvre la vraie page dans un navigateur (ordinateur et téléphone) ; à lancer dès qu'une vue ou une scène change.
- `npm run asset -- <mots>` : cherche un asset existant (français ou anglais).
- `npm run casting -- --genre f --ages 30-40 roux` : cherche des graines de personnages proches d'une description.
- `npm run capture -- --scene <id>` (ou `--asset`, `--perso`) : photographie le rendu dans `captures/`. Regarder l'image avant de dire que c'est réussi.
- `npm run affiches` : fabrique dans `affiches/` (hors de Git) les images fixes de la lecture au téléphone. À refaire avant de construire si un cadrage, une scène ou le style a changé, ou si le dossier manque.
- `npm run fidelite` : compare les légendes de `livre/textes.json` au texte transcrit ; signale toute phrase oubliée, changée ou déplacée.
- `npm run catalogue` : réécrit `docs/assets.md` après l'ajout ou la modification d'une fiche.

## Règles du livre

- Le texte du livre commande. Ne rien inventer : ni dialogue, ni suite, ni détail qui contredit une page. Une ambiguïté qui change le sens se demande ; une page illisible se signale.
- Illustrer **toutes** les scènes, pas seulement les moments forts, avec des angles de caméra variés.
- Une scène NSFW devient une scène SFW qui garde l'enjeu et l'émotion (ellipse, hors-champ, visage, décor, objet).
- Un personnage récurrent garde son ADN pour toujours (`src/histoire/personnages.js`). Il change par une `evolution` datée ; on ne retouche jamais une scène déjà parue.
- Le dépôt est **public** : ne jamais pousser les pages du livre ni de nouveaux passages de son texte sans accord explicite. Les pages reçues vont dans `livre/`, ignoré par Git ; les légendes dans `livre/textes.json`, rattachées aux plans par `chargerScene`.
- Une nouvelle session démarre sans `livre/` ni `affiches/`. Avant de construire, reprendre `livre/textes.json` parmi les fichiers de la page privée de l'auteur (artefact « Histoire fleuve »), puis `npm run fidelite -- --reconstituer`. Mettre la page à jour sans ce fichier effacerait le texte du livre. La page reste privée : elle contient ce texte.
- Style retenu par l'auteur : Peinture (`docs/style.md`). La peinture tient en place, sans frémissement ni scintillement.

## Où est quoi

- `src/histoire/livre.js` : ordre de lecture. `src/histoire/scenes/<id>.js` : une scène, ses plans. `src/histoire/plateau.js` : décor, acteurs, lumière et caméra d'un plan.
- `src/assets/<categorie>/<id>/` : `fiche.js` (mots-clés, taille, paramètres) et un fichier par style. `docs/assets.md` : index complet.
- `src/personnages/` : ADN, morphologie, gestes, contacts des mains, peinture des corps. `public/corps/` : données fabriquées par `scripts/corps/`, jamais éditées à la main.
- `src/styles/peinture/` : la technique du livre. `src/moteur/` : rendu partagé. `src/vues/` : les rubriques de la page.
- `src/histoire/telephone/` : cadrages debout d'une scène ; `src/vues/telephone/` : la lecture qui défile et ses quatre propositions, à l'essai sur `ch01-s01`.
- `docs/bible.md` : mémoire du récit (personnages, lieux, objets, chronologie). La lire avant et la compléter après chaque lot de pages.

## Conventions qui surprennent

- Mètres, Y vers le haut, tout objet regarde vers +Z, origine au sol.
- Jamais `Math.random` : `creerAlea(graine)`. Le livre doit se redessiner à l'identique.
- Un seul contexte WebGL pour toute la page (`studio()`), copié dans des canvas 2D. Ne jamais créer de `WebGLRenderer`.
- Aucune géométrie créée à chaque image : on anime des positions, des rotations, des instances.
- Un nouvel asset se découvre tout seul (`import.meta.glob`) : rien à déclarer.
- Le texte affiché passe par `h()` de `src/vues/dom.js`, donc par `textContent`.

## Travailler ici

- Illustrer des pages : `/illustrer-pages`. Modeler un objet : `/creer-asset`. Ajouter ou faire évoluer quelqu'un : `/creer-personnage`. Contrôler une image : `/verifier-rendu`.
- Branche de travail : `Claude_work_2`. Pas de pull request sans demande.
