# Histoire fleuve

Un livre illustré interactif. Chaque scène du récit devient une planche de bande dessinée dont les cases sont de vrais plateaux de cinéma en 3D : la pluie tombe, le paysage défile, les personnages respirent et la caméra change d'angle d'une case à l'autre.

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
| Téléphone   | La lecture qui défile, image par image, au format d'un téléphone. Quatre propositions à comparer.        |
| Personnages | L'éditeur : une graine donne une personne complète, chaque groupe se verrouille, se relance ou se règle. |
| Assets      | La bibliothèque d'objets et de décors, avec recherche par mots-clés en français et en anglais.           |
| Styles      | Six objets modelés dans six styles, pour comparer.                                                       |

## Donner des pages à Claude Code

1. Envoyer les pages dans la conversation (photos, PDF ou texte).
2. Demander : « Illustre ces pages ». Claude suit la procédure de `.claude/skills/illustrer-pages/`.
3. Relire la page, puis dire ce qui ne va pas : un visage, un décor, un cadrage. Les scènes déjà validées ne bougent plus.

Le dépôt est public. Les pages reçues restent dans le dossier `livre/`, que Git ignore ; aucun passage du livre n'est poussé sans ton accord. Le texte affiché sous les cases est donc gardé avec ta page privée, et une nouvelle session l'y reprend : ne partage pas cette page.

## Commandes

| Commande                                         | Effet                                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `npm run verifier`                               | Lint, catalogue, tests et construction                                                           |
| `npm run controle`                               | Ouvre la page construite dans un navigateur, sur ordinateur et téléphone, et cherche les erreurs |
| `npm run asset -- barque`                        | Cherche un asset déjà modelé                                                                     |
| `npm run casting -- --genre f --ages 30-40 roux` | Cherche des personnages proches d'une description                                                |
| `npm run capture -- --scene ch01-s03`            | Photographie tous les plans d'une scène dans `captures/`                                         |
| `npm run affiches`                               | Fabrique les images fixes de la lecture au téléphone, montrées le temps que chacune s'anime      |
| `npm run fidelite`                               | Compare les légendes au texte du livre, phrase par phrase                                        |
| `npm run catalogue`                              | Met à jour l'index `docs/assets.md`                                                              |

`controle`, `capture` et `affiches` demandent Playwright et Chromium : `npm install -g playwright && npx playwright install chromium`.

## Organisation

```
src/histoire/      le livre : ordre de lecture, scènes, troupe, plateau de tournage
src/assets/        la bibliothèque : un dossier par objet
src/personnages/   création, animation et peinture des personnages
src/styles/        les six styles ; peinture/ est celui du livre
src/moteur/        rendu, géométrie, lumière, mouvement
src/vues/          les rubriques de la page ; telephone/ est la lecture qui défile
public/corps/      morphologies, vêtements et gestes, fabriqués par scripts/corps/
docs/              style, mémoire du récit, index des assets, crédits
.claude/           règles, procédures et réglages pour Claude Code
```

## Crédits

Squelette et animations : Quaternius. Morphologies, vêtements et coiffures : MakeHuman. Détails et licences dans [docs/credits.md](docs/credits.md).
