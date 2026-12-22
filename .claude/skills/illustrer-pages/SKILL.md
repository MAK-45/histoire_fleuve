---
name: illustrer-pages
description: Transforme des pages du livre en planches animées en 3D, scène par scène, au plus près du texte.
when_to_use: L'auteur envoie des pages du livre (photo, PDF, texte), demande d'illustrer la suite, ou de reprendre une scène.
argument-hint: '[pages ou identifiant de scène]'
---

# Illustrer des pages

Demande : $ARGUMENTS

Avant tout, lire `docs/style.md` (le style est-il validé ? sinon s'arrêter là et le demander) et `docs/bible.md` en entier.

## 1. Lire les pages

- Si `livre/textes.json` manque (nouvelle session), le reprendre d'abord dans la page privée de l'auteur, comme le dit `CLAUDE.md` : sans lui, les scènes déjà parues perdraient leur texte.
- Ranger les pages reçues dans `livre/pages/` et leur transcription, mot pour mot, dans `livre/texte/`. Ce dossier est ignoré par Git : il doit le rester.
- Lire chaque page en entier. Noter les mots illisibles au lieu de les deviner.
- Relire pour le sens : qui parle, à qui, ce qui est dit, ce qui est tu, ce que le personnage croit, ce qui est un souvenir ou une image et non un fait.

## 2. Découper en scènes

Une scène change quand le lieu, le moment ou l'action change. Dresser la liste de **toutes** les scènes, dans l'ordre, et pour chacune :

- pages, lieu, heure, temps qu'il fait, personnes présentes ;
- ce qui se passe, ce que chacun ressent, ce qui change à la fin ;
- objets nommés, vêtements décrits, bruits, couleurs, odeurs citées ;
- le mouvement naturel de l'image : pluie, route qui défile, propulseur, eau, feu, foule, respiration.

Une scène NSFW devient SFW : garder l'enjeu et l'émotion par l'ellipse, le visage, la porte, le décor, l'instant d'avant ou d'après. Noter le choix dans `docs/bible.md`. Rien de sexuel n'est montré ni suggéré avec un personnage mineur.

Si une ambiguïté change le sens d'une scène, poser la question à l'auteur avec les interprétations possibles. Sinon, choisir et noter le choix dans la bible.

## 3. Réunir la troupe et les décors

- Personnage déjà connu : le reprendre par son identifiant. Il a changé dans le texte (âge, coupe, blessure, tenue) : ajouter une `evolution` ou une tenue avec `/creer-personnage`.
- Nouveau personnage nommé ou qui reviendra : `/creer-personnage`. Figurant : une graine suffit.
- Pour chaque lieu et chaque objet : `npm run asset -- <mots>`, en français puis en anglais. Créer avec `/creer-asset` seulement ce qui manque vraiment.

## 4. Écrire le découpage de caméra

Pour chaque scène, trois à sept plans. Chaque phrase du livre appartient à un plan, dans l'ordre. Écrire d'abord le tableau, puis le relire comme une page de BD :

| plan | phrases | ce qu'on voit | caméra (hauteur, distance, focale) | ce qui bouge |
| ---- | ------- | ------------- | ---------------------------------- | ------------ |

- Commencer par situer le lieu, sauf si le texte cache volontairement où l'on est.
- Varier : ensemble, moyen, gros plan, insert, contrechamp, par-dessus l'épaule, plongée, contre-plongée, vue subjective. Pas deux cadrages voisins semblables.
- Garder l'axe : deux personnes qui se parlent regardent chacune toujours du même côté de l'image.
- La caméra sert l'émotion : on se rapproche quand on entre dans une pensée, on s'éloigne quand quelqu'un est seul.
- Format de case : large pour un lieu, haut pour une chute ou une silhouette, carré pour un visage.

## 5. Tourner

Écrire `src/histoire/scenes/<id>.js` sur le modèle de [exemple-scene.md](exemple-scene.md), puis ajouter l'identifiant à `CHAPITRES` dans `src/histoire/livre.js`. Mettre les phrases du livre dans `livre/textes.json`.

## 6. Contrôler

1. `npm run capture -- --scene <id>` puis `/verifier-rendu`. Regarder chaque plan à côté du texte et corriger jusqu'à ce que l'image dise la même chose.
2. Pour un mouvement, capturer plusieurs instants : `--plan <plan> --t 0,1,2,3`.
3. `npm run fidelite` : aucune phrase oubliée, changée ou déplacée ; une coupe volontaire se marque « […] ».
4. `npm run verifier`, puis `npm run build && npm run controle`.

## 7. Clore

- Compléter `docs/bible.md` : personnages, lieux, objets, chronologie, scènes adaptées, questions. Résumer sans recopier le livre.
- Dire à l'auteur ce qui a été illustré, ce qui a été choisi faute d'indication, ce qui a été adapté, ce qui reste incertain.
