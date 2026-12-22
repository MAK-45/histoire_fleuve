# Histoire fleuve

Un roman qui se lit comme une bande dessinée animée. Chaque page du livre devient une planche ; chaque case est une scène 3D, filmée avec son propre angle de caméra et dessinée à l'encre par le navigateur avec Three.js. Rien n'est une image toute faite : la pluie tombe, le décor défile, les personnages respirent.

Pages illustrées : 7, 8 et 9, en 115 cases. Bibliothèque : 63 assets réutilisables, dont 13 personnages.

## Lire le livre

**Le plus simple.** Ouvrir le fichier HTML livré avec la session, `dist/livre/index.html`. Il contient tout et marche sans installation ni connexion.

**Depuis le projet.** Node.js 22.12 ou plus récent :

```sh
npm ci
npm run dev
```

Le texte du livre n'est pas dans ce dépôt, qui est public. Le placer dans `sources/texte/` (`p007.md`, `p008.md`, …). Sans lui, chaque case affiche une description de l'image.

| Dans la page | Effet |
| --- | --- |
| ← → | page précédente ou suivante, case en mode cinéma |
| « Lire case par case » | plein écran, lecture automatique, tour libre autour de la scène (touche E) |
| « Figer » | arrête toutes les animations |
| « Assets » | bibliothèque : recherche, variantes, aperçu à faire tourner |

La page retient où la lecture s'est arrêtée. Elle respecte le réglage « réduire les animations » du système.

## Continuer l'histoire avec Claude Code

Ouvrir le projet dans Claude Code sur la branche `Claude_work`, puis envoyer les photos :

> Voici les pages 10 à 12.

Claude lit le lot, comprend la scène, cherche les assets existants, crée ceux qui manquent, monte les cases, regarde le résultat et met à jour le journal de continuité.

Pour une retouche, donner le numéro de la case. Il s'affiche au survol de l'image et en mode cinéma :

> p007-12 : plus près du visage, et il devrait avoir l'air soulagé.

| Commande | Usage |
| --- | --- |
| `/integrer-pages 10-12` | nouvelles pages, de la photo à la planche |
| `/creer-asset un phare` | nouvel objet, décor ou effet |
| `/personnage le héros, tenue de voyage` | nouveau personnage ou évolution |
| `/verifier-planches p010` | contrôle des images et de la page |

## La bibliothèque d'assets

Chaque asset est une fonction Three.js avec une fiche : nom, description, mots-clés français et anglais, options, gestes, cases où il apparaît. Trois façons de le retrouver :

```sh
npm run assets -- "il pleut"        # tolère accents, pluriels et fautes de frappe
npm run assets -- --categorie effet
npm run assets -- --fiche voiture
```

- l'onglet « Assets » de la page, avec la même recherche ;
- le fichier [src/catalog.json](src/catalog.json), lisible par n'importe quel LLM.

Les personnages ont en plus une fiche dans [src/characters.json](src/characters.json). Leurs changements de tenue ou d'âge sont des variantes : les scènes passées ne bougent pas.

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | page en développement |
| `npm test` | contrôle du catalogue, des personnages, de chaque case et de la recherche |
| `npm run parcours` | un lecteur simulé dans un vrai navigateur |
| `npm run capture -- p007` | planche-contact des cases, en PNG |
| `npm run index` | met à jour la liste des cases où chaque asset apparaît |
| `npm run build` | site statique dans `dist/` |
| `npm run livre` | le livre en un seul fichier, `dist/livre/index.html` |

`capture` et `parcours` demandent Playwright. Il est déjà présent dans les sessions Claude Code en ligne. Ailleurs : `npm install --no-save playwright && npx playwright install chromium`.

## Organisation

```
src/pages/        les cases, en données : décor, caméra, jeu, description
src/pages.json    sommaire, titre, couverture
src/plateaux/     décors de tournage et actions des acteurs
src/assets/       fabriques 3D (personnages, créatures, objets, décors, effets)
src/moteur/       rendu encré, sculpture, caméras, particules
src/livre/        la page web : planches, cinéma, bibliothèque
scripts/          recherche, captures, index, contrôles
tests/            tests automatiques
sources/          texte et photos du livre, jamais envoyés sur GitHub
CONTINUITE.md     faits du récit, choix visuels, questions ouvertes
CLAUDE.md         consignes de Claude Code, qui reprennent AGENTS.md
.claude/          compétences, règles, relecteur, garde-fou
```

Le format d'une case est décrit dans [plan.md](.claude/skills/integrer-pages/reference/plan.md).

## Le texte reste privé

`sources/`, `captures/` et `dist/` sont ignorés par git. Avant chaque commit ou envoi fait par Claude, un contrôle cherche des passages du livre dans les fichiers et les commits, et refuse l'opération s'il en trouve. À la main : `node scripts/verifier-textes.mjs`.

Le site construit contient le texte : ne pas mettre `dist/` en ligne sans en avoir le droit.

## Licences

Three.js : MIT. Polices Jost et EB Garamond : SIL Open Font License. Compétences Three.js de `.agents/skills`, issues de [CloudAI-X/threejs-skills](https://github.com/cloudai-x/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95) : [MIT](.agents/THREEJS-LICENSE).
