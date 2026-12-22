---
name: illustrer-pages
description: Point de départ de toute session du livre. Transforme des pages reçues en planches 3D animées puis en lecture au téléphone, scène par scène, au plus près du texte, jusqu'à la page privée mise à jour. Donne l'état du livre et toutes les étapes.
when_to_use: L'auteur envoie des pages du livre (photo, PDF ou texte), même sans un mot ; il demande la suite, ou de reprendre une scène. À lancer avant d'explorer le dépôt.
argument-hint: '[pages ou identifiant de scène]'
allowed-tools: Bash(node "${CLAUDE_SKILL_DIR}/../../../scripts/reprendre.js"), Bash(npm run reprendre), Bash(npm ci)
---

# Illustrer des pages

Demande : $ARGUMENTS

Tout ce qu'il faut pour commencer est ici : ne pas explorer le dépôt. L'état du livre, à l'instant :

!`node "${CLAUDE_SKILL_DIR}/../../../scripts/reprendre.js"`

(Rien au-dessus ? `npm run reprendre`, à la racine du dépôt.)

## 1. Se préparer

1. Régler les points « À faire d'abord » de l'état.
2. Lire en entier, d'un seul coup : `docs/bible.md` (mémoire du récit), `docs/style.md`, `docs/jeu.md` (gestes, poses, expressions, vêtements) et [exemple-scene.md](exemple-scene.md) (écrire une scène, pièges connus). Rien d'autre n'est nécessaire pour commencer.
3. Dire à l'auteur, en une phrase, quelles pages on a reçues et que le travail commence. Ne poser une question que si une ambiguïté change le sens du récit.

## 2. Lire les pages

- Chaque photo arrive avec son chemin, `[Image: source: …]`. Les copier dans `livre/pages/p010.jpg`, d'après le numéro **imprimé** : l'ordre d'envoi n'est pas celui des pages.
- Lire chaque page en entier. Un passage courbé ou flou s'agrandit avant d'être lu : recadrer avec PIL, grossir deux fois, regarder. Un mot illisible se signale, il ne se devine pas.
- Transcrire mot pour mot dans `livre/texte/ch01.txt` (un fichier par chapitre ; s'il manque, il ne contient que les nouvelles pages). Chaque page commence par sa ligne `[p. 10]`. Recoller les mots coupés en fin de ligne.
- La première page commence au milieu d'une phrase ? La fin du texte déjà paru est dans la page privée, fichier `livre/legendes/<dernière scène>.json` ; comment le reprendre : skill `livrer`, « Trouver la page ».
- Relire pour le sens : qui parle, à qui, ce qui est dit, ce qui est tu, ce que le personnage croit, ce qui est un souvenir, une comparaison ou une image et non un fait.

`livre/` est ignoré par Git et doit le rester. Ni le code, ni les `alt`, ni la bible ne citent le livre : un test refuse toute suite de sept mots.

## 3. Découper en scènes

Une scène change quand le lieu, le moment ou l'action change. Dresser la liste de **toutes** les scènes, dans l'ordre, numérotées à la suite de la dernière parue, avec pour chacune :

- pages, lieu, heure, temps qu'il fait, personnes présentes ;
- ce qui se passe, ce que chacun ressent, ce qui change à la fin ;
- objets nommés, vêtements décrits, bruits, couleurs, odeurs citées ;
- le mouvement naturel de l'image : pluie, route qui défile, propulseur, eau, feu, foule, respiration.

Une scène NSFW devient SFW : garder l'enjeu et l'émotion par l'ellipse, le visage, la porte, le décor, l'instant d'avant ou d'après. Noter le choix dans la bible. Rien de sexuel n'est montré ni suggéré avec un personnage mineur.

Si une ambiguïté change le sens d'une scène, poser la question à l'auteur avec les interprétations possibles, et avancer sur les autres scènes en attendant. Sinon, choisir et noter le choix dans la bible.

## 4. Réunir la troupe et les décors

- Personnage déjà connu : le reprendre par son identifiant. Il a changé dans le texte (âge, coupe, blessure, tenue) : une `evolution` ou une tenue, avec `/creer-personnage`.
- Nouveau personnage nommé ou qui reviendra : `/creer-personnage`. Figurant : une graine suffit.
- Chaque lieu, chaque objet : `npm run asset -- <mots>`, en français puis en anglais. `/creer-asset` seulement pour ce qui manque vraiment. Faire tous les assets du lot avant de tourner.
- Un lieu qui sert à plusieurs scènes a son fichier dans `src/histoire/`, comme `chambre.js`.

## 5. Écrire le découpage de caméra

Trois à neuf plans par scène, à peu près un par phrase : une page du livre a donné une trentaine de plans. Chaque phrase appartient à un plan, dans l'ordre. Écrire d'abord le tableau, puis le relire comme une page de BD :

| plan | phrases | ce qu'on voit | caméra (hauteur, distance, focale) | ce qui bouge |
| ---- | ------- | ------------- | ---------------------------------- | ------------ |

- Commencer par situer le lieu, sauf si le texte cache volontairement où l'on est.
- Varier : ensemble, moyen, gros plan, insert, contrechamp, par-dessus l'épaule, plongée, contre-plongée, vue subjective. Pas deux cadrages voisins semblables.
- Garder l'axe : deux personnes qui se parlent regardent chacune toujours du même côté de l'image.
- La caméra sert l'émotion : on se rapproche quand on entre dans une pensée, on s'éloigne quand quelqu'un est seul.
- Une comparaison du texte devient une image. Un mouvement dit par le texte se voit bouger.
- Format de case : large pour un lieu, haut pour une chute ou une silhouette, carré pour un visage.

## 6. Tourner, scène par scène

Pour chaque scène, trois fichiers :

1. `src/histoire/scenes/<id>.js`, sur le modèle de [exemple-scene.md](exemple-scene.md) ;
2. l'identifiant, ajouté à `src/histoire/chapitres.js` ;
3. `livre/legendes/<id>.json` : `{ "<plan>": "phrases du livre, mot pour mot" }`, tous les plans, dans l'ordre. Une coupe voulue se marque « […] ».

Puis regarder avant de passer à la suivante :

- `npm run capture -- --scene <id> --sortie captures/<id>.png`, puis ouvrir l'image et suivre `/verifier-rendu`. L'image dit-elle ce que dit la phrase, au premier regard ?
- Un mouvement : `--plan <plan> --t 0,1,2,3`. Un plan animé vite : `--scintille`.
- `npm run fidelite` : aucune phrase oubliée, changée ou déplacée.

Une capture prend 15 à 30 secondes ; en lancer deux à la fois, jamais plus.

## 7. Cadrer pour le téléphone

L'auteur lit sur son téléphone : c'est l'écran qui compte le plus. `/cadrer-telephone <scènes>`, puis `npm run affiches -- <scènes>`.

## 8. Noter

Compléter `docs/bible.md` : pages reçues, personnages, lieux, objets, chronologie, scènes adaptées, questions. Résumer sans recopier le livre. C'est tout ce que la session suivante saura.

## 9. Livrer

`/livrer` : vérifications, Git, page privée, message à l'auteur. Le travail n'est pas fini tant que l'auteur ne peut pas le lire.
