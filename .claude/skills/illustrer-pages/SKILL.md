---
name: illustrer-pages
description: Point de départ de toute session du livre. Transforme des pages reçues en planches 3D animées puis en lecture au téléphone, scène par scène, au plus près du texte, jusqu'à la page privée mise à jour. Donne l'état du livre et toutes les étapes.
when_to_use: L'auteur envoie des pages du livre (photo, PDF ou texte), même sans un mot ; il demande la suite, ou de reprendre une scène. À lancer avant d'explorer le dépôt.
argument-hint: '[pages ou identifiant de scène]'
allowed-tools: Bash(node "${CLAUDE_SKILL_DIR}/../../../scripts/reprendre.js"), Bash(npm run reprendre), Bash(npm ci)
---

# Illustrer des pages

Demande : $ARGUMENTS

Suivre les étapes dans l'ordre, sans explorer le dépôt : tout est ici ou dans les fichiers cités. L'état du livre, à l'instant :

!`node "${CLAUDE_SKILL_DIR}/../../../scripts/reprendre.js"`

(Rien au-dessus ? `npm run reprendre`, à la racine du dépôt.)

| L'auteur…                                   | Faire                                                                                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| envoie des pages, même sans un mot          | Étapes 1 à 6                                                                                                                                      |
| dit « continue » ou « la suite », sans page | Finir les scènes « à tourner » ou « en cours » de l'état. Il n'y en a pas ? Lui demander les pages qui suivent la dernière parue, par leur numéro |
| veut changer une scène déjà parue           | « Reprendre une scène parue », en bas                                                                                                             |
| veut un fichier à télécharger               | `/livrer`, « Un fichier à télécharger »                                                                                                           |
| signale un défaut sur son téléphone         | [depannage.md](depannage.md), « Défauts vus par l'auteur »                                                                                        |

Les mots d'ici :

| Mot              | Sens                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| scène            | Un lieu, un moment, une action. `ch01-s14` : chapitre 1, scène 14                                      |
| plan             | Une image animée de la scène, pour une phrase ou presque ; une case de la planche sur ordinateur       |
| prise debout     | Le même plan cadré pour le téléphone. Elles se suivent dans le **rouleau** : c'est là que l'auteur lit |
| légende          | Les phrases du livre qui accompagnent un plan, mot pour mot                                            |
| affiche          | L'image fixe d'une prise debout, montrée avant qu'elle s'anime                                         |
| asset            | Un objet, un décor ou un effet de la bibliothèque                                                      |
| graine, ADN      | Un mot qui redonne toujours la même personne ; la fiche complète de cette personne                     |
| tenue, évolution | Ce qu'elle porte dans une occasion ; ce qui change en elle à partir d'une scène                        |

## 1. Se préparer

1. Régler les points « À faire d'abord » de l'état.
2. Lire en entier, d'un seul coup : `docs/bible.md` (mémoire du récit), `docs/style.md`, `docs/jeu.md` (gestes, expressions, vêtements), [exemple-scene.md](exemple-scene.md) (écrire une scène, pièges connus) et [recettes.md](recettes.md) (dialogue, marche, canoë, veillée, foule ; index des plans déjà tournés).
3. Voir le niveau attendu : `npm run capture -- --scene ch01-s07 --plan trieste,nordique --sortie captures/niveau.png`, puis ouvrir l'image avec l'outil Read. Les nouvelles images doivent le valoir.
4. Dire à l'auteur, en une phrase, quelles pages on a reçues et que le travail commence.

Commandes lourdes (`capture`, `rouleau`, `affiches`, `verifier`, `controle`) : deux à la fois au plus, et `timeout: 600000` à l'outil Bash. Ne pas couper leur sortie avec `| head` ou `| tail` : on y perdrait l'échec. Durées normales : 10 à 30 secondes pour une scène à photographier ou à cadrer, 15 secondes pour `verifier`, 3 minutes pour `controle`.

## 2. Lire les pages

- Chaque photo arrive avec son chemin, `[Image: source: …]`. La copier dans `livre/pages/p010.jpg`, d'après le numéro **imprimé** : l'ordre d'envoi n'est pas celui des pages. Un numéro manque entre deux pages ? Le demander.
- Lire chaque page en entier. Un passage courbé ou flou s'agrandit avant d'être lu :

  ```bash
  python3 -c "
  from PIL import Image, ImageOps
  i = ImageOps.exif_transpose(Image.open('livre/pages/p010.jpg')); l, h = i.size
  i.crop((0, int(h * 0.3), l, int(h * 0.5))).resize((l * 2, int(h * 0.2) * 2)).save('captures/zoom.png')"
  ```

- Transcrire mot pour mot dans `livre/texte/ch01.txt` (un fichier par chapitre ; s'il manque, il ne contient que les nouvelles pages). Chaque page commence par sa ligne `[p. 10]`. Recoller les mots coupés en fin de ligne. Un mot illisible se signale à l'auteur, il ne se devine pas.
- La première page commence au milieu d'une phrase ? La fin du texte déjà paru est dans la page privée, fichier `livre/legendes/<dernière scène>.json` : skill `livrer`, « Trouver la page ».
- Relire pour le sens : qui parle, à qui, ce qui est dit, ce qui est tu, ce que le personnage croit, ce qui est un souvenir, une comparaison ou une image et non un fait.

**N'utiliser que les pages reçues**, même si le livre semble connu : ni nom, ni événement, ni explication qui n'y soit pas encore. Et `livre/` reste hors de Git : ni le code, ni les `alt`, ni la bible, ni un commit ne citent le livre. Un test refuse toute suite de sept mots.

## 3. Découper en scènes et en plans

Une scène change quand le lieu, le moment ou l'action change. Lister **toutes** les scènes, dans l'ordre, à la suite de la dernière parue, et noter dans `livre/decoupage.md` pour chacune :

- pages, lieu, heure, temps qu'il fait, personnes présentes ;
- ce qui se passe, ce que chacun ressent, ce qui change à la fin ;
- objets nommés, vêtements décrits, bruits, couleurs, odeurs ;
- le mouvement naturel de l'image : pluie, route qui défile, propulseur, eau, feu, foule, respiration ;
- son tableau de plans, trois à neuf : à peu près un par phrase, chaque phrase dans un seul plan, dans l'ordre.

| plan | phrases | ce qu'on voit | caméra (hauteur, distance, focale) | ce qui bouge |
| ---- | ------- | ------------- | ---------------------------------- | ------------ |

Relire ce tableau comme une page de BD :

- Commencer par situer le lieu, sauf si le texte cache volontairement où l'on est.
- Deux plans voisins ne se ressemblent pas : ensemble, moyen, gros plan, insert, contrechamp, par-dessus l'épaule, plongée, contre-plongée, vue subjective.
- Dès que des personnages se parlent, suivre `/filmer-dialogues` avant le découpage et au contrôle des images. Garder les deux partenaires sur le plateau et vérifier leurs regards dans les deux sens.
- On se rapproche quand on entre dans une pensée, on s'éloigne quand quelqu'un est seul.
- Une comparaison du texte devient une image. Un mouvement dit par le texte se voit bouger.
- Format de case : large pour un lieu (1,6 à 2), haut pour une chute ou une silhouette (0,6 à 0,8), carré pour un visage.

Une scène NSFW devient SFW : garder l'enjeu et l'émotion par l'ellipse, le visage, la porte, le décor, l'instant d'avant ou d'après ; noter le choix dans la bible. Rien de sexuel n'est montré ni suggéré, encore moins avec un personnage mineur.

Puis ajouter une ligne par scène à la chronologie de `docs/bible.md`, sans citer le livre, et la pousser : si la session s'arrête, la suivante verra ce qui reste à tourner.

## 4. Réunir la troupe et les décors

- Quelqu'un de connu : le reprendre par son identifiant. Le texte le change (âge, coupe, blessure, tenue) : `/creer-personnage`, « Évolution ».
- Quelqu'un de nommé, ou qui reviendra : `/creer-personnage`. Un figurant : une graine suffit.
- Chaque lieu, chaque objet : `npm run asset -- <mots>`, en français puis en anglais. `/creer-asset` pour ce qui manque vraiment, avant de tourner.
- Un lieu qui sert à plusieurs scènes a son fichier dans `src/histoire/`, comme `chambre.js`.

## 5. Tourner : une scène jusqu'au bout avant la suivante

1. Écrire ses trois fichiers : `src/histoire/scenes/<id>.js` (modèles : [exemple-scene.md](exemple-scene.md), [recettes.md](recettes.md)) ; son identifiant dans `src/histoire/chapitres.js` ; `livre/legendes/<id>.json`, `{ "<plan>": "phrases du livre, mot pour mot" }`, tous les plans, dans l'ordre. Une coupe voulue se marque « […] ».
   Une main tient, touche ou s'appuie, un corps en approche un autre ? `/tenir-et-toucher` **avant** d'écrire ce plan : le geste y est souvent déjà réglé.
2. `npm run mains -- <id>` : jusqu'à lire « à l'aise » partout. Quelques secondes, et les bras impossibles ne vont pas jusqu'à l'image.
3. `npm run capture -- --scene <id> --sortie captures/<id>.png`, puis **ouvrir l'image avec Read**. Pour chaque plan, répondre à six questions :
   - Au premier regard, comprend-on ce que dit sa phrase : qui, où, quoi ?
   - Rien n'est-il inventé, ni contraire au texte ou à la bible ?
   - Le visage est-il éclairé, et son émotion la bonne ?
   - Les pieds, les mains et les corps touchent-ils vraiment ce qu'ils doivent toucher ?
   - Le sujet est-il assez grand, rien de coupé au mauvais endroit, aucun bord de décor visible ?
   - Est-ce un autre cadrage que celui du plan d'avant ?
4. Un non : corriger, puis reprendre ce plan seul, `--plan <plan>`. Un geste ou un mouvement se regarde en quatre temps, `--t 0,1,2,3` ; un plan animé vite, avec `--scintille`. Défauts et remèdes : [exemple-scene.md](exemple-scene.md), « Pièges connus », et `/verifier-rendu`.
5. `/cadrer-telephone <id>` : ses prises debout. C'est l'écran de l'auteur, celui qui compte le plus.
6. `npm run affiches -- <id>`, puis `npm run fidelite` : aucun écart.
7. Mettre à jour la bible : ce que la scène établit (personnages, lieux, objets), sa ligne dans la chronologie, nos choix, les questions.
8. `npm run verifier`, puis un commit et un push sur `codex_work_1`.

## 6. Mettre à jour la page de l'auteur

`/livrer` **à chaque page du livre terminée**, au plus tard toutes les trois scènes, et à la fin. Le texte et les affiches n'existent que sur cette machine, effacée quand elle ne sert plus : ce qui n'est pas dans la page privée serait à refaire. Le travail n'est fini que quand l'auteur peut le lire.

## Quand on hésite

- Le livre ne dit pas à quoi ressemble une chose : choisir sobre et vraisemblable, le noter dans la bible comme « Notre choix », continuer.
- Un passage a deux sens et l'histoire en dépend : poser la question à l'auteur avec les deux interprétations, et avancer sur les autres scènes.
- Un geste, un vêtement ou un objet manque : le plus proche qui existe, puis l'adapter. `/tenir-et-toucher`, `/creer-personnage` et `/creer-asset` disent comment.
- Une commande échoue : lire son message en entier, puis [depannage.md](depannage.md). Ne jamais contourner un test.
- Relire une scène délicate avec un œil neuf : agent `relecteur-fidelite`.

## Reprendre une scène parue

Seulement si l'auteur le demande, et cette scène seule.

1. Reprendre son texte et ses affiches dans la page privée (skill `livrer`, « Trouver la page ») et les copier à leur place, `livre/legendes/<id>.json` et `affiches/<id>.json`.
2. Photographier avant : `npm run capture -- --scene <id> --sortie captures/avant.png`. Corriger. Photographier après, comparer.
3. Refaire ses prises debout si le cadrage change, puis `npm run affiches -- <id>`, `npm run verifier` et `/livrer`.

Un asset, un personnage ou un décor commun change d'autres scènes : lui ajouter un paramètre, une tenue ou une évolution, sans toucher à ce qui existe.
