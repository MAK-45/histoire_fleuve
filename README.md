# Histoire fleuve

Un livre illustré interactif. Chaque scène du récit devient une planche de bande dessinée dont les cases sont de vrais plateaux de cinéma en 3D : la pluie tombe, le paysage défile, les personnages respirent et la caméra change d'angle d'une case à l'autre. Au téléphone, chaque image se peint en entier avec sa légende. Un balayage vers le haut avance, vers le bas on revient.

## Lancer la page

Il faut [Node.js](https://nodejs.org) 22 ou plus récent.

```bash
npm install
npm run dev
```

Puis ouvrir l'adresse affichée. `npm run build` construit la version à publier dans `dist/` : ce sont de simples fichiers, à déposer sur n'importe quel hébergement.

## Ce qu'on y trouve

| Rubrique    | Contenu                                                                                                  |
| ----------- | -------------------------------------------------------------------------------------------------------- |
| Histoire    | Les planches du livre. Une case s'ouvre en plein cadre ; flèches ou glissement pour avancer.             |
| Téléphone   | Une image par écran, avec sa légende. Balayer, utiliser les flèches ou les boutons.  |
| Personnages | L'éditeur : une graine donne une personne complète, chaque groupe se verrouille, se relance ou se règle. |
| Assets      | La bibliothèque d'objets et de décors, avec recherche par mots-clés en français et en anglais.           |
| Styles      | Six objets modelés dans six styles, pour comparer.                                                       |

## Donner des pages à Claude Code

1. Ouvrir une session sur ce dépôt, **branche `codex_work_1`**. Les autres branches sont d'anciens essais : Claude n'y trouverait ni le livre, ni ses procédures.
2. Envoyer les pages dans la conversation (photos, PDF ou texte), avec leur numéro visible. Un mot suffit : « Voici la suite ». Si la session s'est ouverte sur une autre branche, coller cette phrase avec les pages :

   > Passe sur la branche codex_work_1, lis CLAUDE.md et lance la skill illustrer-pages.

3. Claude suit `.claude/skills/illustrer-pages/` : il sait où en est l'histoire, lit les pages, tourne toutes les scènes, les cadre pour le téléphone et met la page à jour.
4. Relire, puis dire ce qui ne va pas : un visage, un décor, un cadrage. Les scènes déjà parues ne bougent que sur demande.

Le dépôt est public. Les pages reçues, le texte du livre et les images qui le montrent restent hors de Git, dans `livre/` et `affiches/` ; ils ne sont joints qu'à ta page privée, qui les garde d'une session à l'autre. Ne partage pas cette page.

## Commandes

| Commande                                         | Effet                                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `npm run reprendre`                              | Dit où en est le livre, et ce qu'il reste à faire                                                |
| `npm run verifier`                               | Lint, catalogue, scènes parues intactes, tests et construction                                   |
| `npm run controle`                               | Ouvre la page construite dans un navigateur, sur ordinateur et téléphone, et cherche les erreurs |
| `npm run asset -- barque`                        | Cherche un asset déjà modelé                                                                     |
| `npm run casting -- --genre f --ages 30-40 roux` | Cherche des personnages proches d'une description                                                |
| `npm run geste -- verre table`                   | Rend le code d'un geste déjà réglé : tenir, donner, toucher, s'appuyer                           |
| `npm run mains -- ch01-s03`                      | Mesure les bras, les mains et les objets tenus d'une scène, et dit comment les corriger          |
| `npm run capture -- --scene ch01-s03`            | Photographie tous les plans d'une scène dans `captures/`                                         |
| `npm run rouleau -- ch01-s03`                    | Photographie la scène comme on la lit au téléphone, texte compris                                |
| `npm run affiches -- ch01-s03`                   | Fabrique les images fixes de la lecture au téléphone, montrées le temps que chacune s'anime      |
| `npm run fidelite`                               | Compare les légendes au texte du livre, phrase par phrase                                        |
| `npm run livraison -- fichiers.json`             | Prépare la mise à jour de la page privée : les fichiers à envoyer, ceux à retirer                |
| `npm run fichier`                                | Met tout le livre dans un seul fichier HTML à télécharger                                        |
| `npm run parues`                                 | Vérifie qu'aucun changement ne touche une scène déjà parue                                       |
| `npm run catalogue`                              | Met à jour les index `docs/assets.md` et `docs/jeu.md`                                           |

`controle`, `capture`, `rouleau` et `affiches` demandent Playwright et Chromium : `npm install -g playwright && npx playwright install chromium`.

## Organisation

```
src/histoire/      le livre : ordre de lecture, scènes, prises de vue au téléphone, troupe, plateau de tournage
src/assets/        la bibliothèque : un dossier par objet
src/personnages/   création, animation et peinture des personnages
src/styles/        les six styles ; peinture/ est celui du livre
src/moteur/        rendu, géométrie, lumière, mouvement
src/vues/          les rubriques de la page ; telephone/ est la lecture image par image
public/corps/      morphologies, vêtements et gestes, fabriqués par scripts/corps/
docs/              style, mémoire du récit, index des assets et du jeu des acteurs, crédits
.claude/           règles, procédures et réglages pour Claude Code
```

## Crédits

Squelette et animations : Quaternius. Morphologies, vêtements et coiffures : MakeHuman. Détails et licences dans [docs/credits.md](docs/credits.md).
