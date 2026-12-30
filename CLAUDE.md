# Histoire fleuve

Livre illustré interactif : chaque scène du livre devient une planche de BD dont les cases sont des plans 3D animés (Three.js, sans framework), et une longue toile peinte à lire au téléphone. Tout est en français : code, commentaires, interface, commits.

## Commencer

- **Des pages du livre arrivent, ou l'auteur demande la suite : lancer aussitôt la skill `illustrer-pages`.** Elle donne l'état du livre et toutes les étapes, jusqu'à la page mise à jour. Ne pas explorer le dépôt avant.
- Autre demande : `npm run reprendre` dit où en est le livre, sur quelle branche se placer et ce qui manque.
- Ça bloque, un message inattendu : `.claude/skills/illustrer-pages/depannage.md`.
- Branche de travail : `codex_work_1`, choisie par l'auteur. On y travaille et on y pousse, même si la session en propose une autre. Les autres branches sont d'anciens essais sans rapport. Pas de pull request sans demande.
- La machine d'une session est effacée quand elle ne sert plus. Pousser après chaque scène, mettre la page privée à jour à chaque page du livre terminée.

## Parler à l'auteur

En français simple, en le tutoyant : phrases courtes, pas de jargon, pas de nom de fichier. Dire ce qui est prêt et où le lire, ce qu'on a choisi, ce qui reste incertain. Pour la page privée, dire « mise à jour », pas « publiée ». Une seule question à la fois, en dernier, et seulement si la réponse change la suite. La lecture se fait sur un téléphone Android (360 points de large), dans Firefox et Chrome.

## Commandes

- `npm run dev` : page en direct. `npm run build` : construit `dist/`.
- `npm run verifier` : lint, catalogue, scènes parues intactes, tests, construction. **À faire passer avant chaque commit.**
- `npm run controle` : ouvre la page construite dans un navigateur (ordinateur ; téléphone, comme le voit Firefox) ; à lancer dès qu'une vue ou une scène change.
- `npm run asset -- <mots>` : cherche un asset existant (français ou anglais).
- `npm run casting -- --genre f --ages 30-40 roux` : cherche des graines de personnages proches d'une description.
- `npm run geste -- verre table` : rend le code d'un geste déjà réglé (tenir, donner, toucher, s'appuyer), à recopier.
- `npm run mains -- <id>` : mesure en quelques secondes les bras, les mains, les objets tenus et les regards d'une scène, et dit comment corriger ; `--images` les photographie de près.
- `npm run capture -- --scene <id>` (ou `--asset`, `--perso`) : photographie le rendu dans `captures/`. Regarder l'image avant de dire que c'est réussi.
- `npm run rouleau -- <id>` : photographie la scène comme on la lit au téléphone, texte compris.
- `npm run affiches -- <id> <id>` : fabrique dans `affiches/` les images fixes du téléphone, pour les scènes dont un plan, un cadrage ou le texte a changé. `--toutes` si le style change.
- `npm run fidelite` : compare les légendes au texte transcrit ; signale toute phrase oubliée, changée ou déplacée.
- `npm run livraison -- <liste>` : dit quels fichiers envoyer à la page privée (skill `livrer`).
- `npm run fichier` : tout le livre en un seul fichier HTML à télécharger (skill `livrer`).
- `npm run parues` : refuse un changement qui toucherait une scène déjà parue ; `verifier` le lance.
- `npm run catalogue` : réécrit `docs/assets.md` et `docs/jeu.md` après l'ajout d'un asset, d'un geste ou d'un vêtement.

Ces rendus sont lourds : deux à la fois, jamais plus, avec `timeout: 600000` à l'outil Bash.

## Règles du livre

- Le texte du livre commande. Ne rien inventer : ni dialogue, ni suite, ni détail qui contredit une page. N'utiliser que les pages reçues, même si le livre semble connu. Une ambiguïté qui change le sens se demande ; une page illisible se signale.
- Illustrer **toutes** les scènes, sans résumer, avec des angles de caméra variés.
- Une scène NSFW devient une scène SFW qui garde l'enjeu et l'émotion (ellipse, hors-champ, visage, décor, objet).
- Un personnage récurrent garde son ADN pour toujours (`src/histoire/personnages.js`). Il change par une `evolution` datée ; on ne retouche jamais une scène déjà parue.
- Choix de l'auteur : style Peinture (`docs/style.md`) ; des personnages réalistes, peints comme le décor ; une peinture qui tient en place, sans frémissement ni scintillement ; le rouleau peint pour la lecture au téléphone, son écran.

## Texte du livre et page privée

- Le dépôt est **public** : ne jamais pousser les pages du livre ni de nouveaux passages de son texte sans accord explicite. Un test le vérifie.
- Hors de Git : `livre/` (photos, transcriptions, `livre/legendes/<scène>.json`) et `affiches/`. La construction les joint à la page, que l'auteur lit dans un artefact privé ; elle doit le rester.
- Une nouvelle session démarre sans eux, et c'est normal : ceux des scènes parues sont dans la page et y restent quand on la met à jour. Elle ne fait que ceux de ses scènes.

## Où est quoi

- `src/histoire/` : `chapitres.js` (ordre de lecture), `scenes/<id>.js` (une scène, ses plans), `telephone/<id>.js` (ses prises de vue debout), `personnages.js` (la troupe), `plateau.js` (décor, acteurs, lumière et caméra d'un plan), `chambre.js` (le décor des dormeurs).
- `src/assets/<categorie>/<id>/` : `fiche.js` (mots-clés, taille, paramètres) et un fichier par style.
- `src/personnages/` : ADN, morphologie, gestes, contacts des mains, peinture des corps. `public/corps/` : données fabriquées par `scripts/corps/`, jamais éditées à la main.
- `src/styles/peinture/` : la technique du livre. `src/moteur/` : rendu partagé. `src/vues/` : les rubriques de la page ; `src/vues/telephone/` : le rouleau peint.
- `docs/bible.md` : mémoire du récit (personnages, lieux, objets, chronologie). La lire avant et la compléter après chaque lot de pages. `docs/assets.md` et `docs/jeu.md` : index des objets et de ce que savent faire les acteurs.

## Conventions qui surprennent

- Mètres, Y vers le haut, tout objet regarde vers +Z, origine au sol.
- Jamais `Math.random` ni tri au hasard : `creerAlea(graine)`, et son `melanger(liste)`. Le livre doit se redessiner à l'identique, dans tous les navigateurs.
- Un seul contexte WebGL pour toute la page (`studio()`), copié dans des canvas 2D. Ne jamais créer de `WebGLRenderer`, ni recopier son image hors du studio : Firefox, sur téléphone, mettrait dans une case l'image d'une autre.
- Aucune géométrie créée à chaque image : on anime des positions, des rotations, des instances.
- Pas de facette géante qui passe sous la caméra (tige sans fin, sol d'une seule pièce) : certains téléphones la font clignoter. `capture`, `rouleau` et `affiches` la refusent ; remèdes au début de `src/moteur/demesure.js`.
- Un nouvel asset se découvre tout seul (`import.meta.glob`) : rien à déclarer.
- Le texte affiché passe par `h()` de `src/vues/dom.js`, donc par `textContent`.
- Un crochet reformate chaque fichier écrit (Prettier) : relire avant une modification exacte.

## Skills

`/illustrer-pages` : des pages reçues à la page mise à jour, avec un exemple de scène, des recettes essayées et une fiche de dépannage. Elle appelle les autres : `/creer-personnage`, `/creer-asset`, `/tenir-et-toucher`, `/verifier-rendu`, `/cadrer-telephone`, `/livrer`.

`/tenir-et-toucher` : **dès qu'un personnage tient, prend, donne, touche ou s'appuie**, avant d'écrire le geste. Ne jamais tourner à la main un os du bras ou des doigts.

`/filmer-dialogues` : dès que des personnages se parlent, régler ensemble leurs regards, les angles et les raccords sur la planche et au téléphone.
