---
name: integrer-pages
description: Transforme des pages du livre (photos ou texte) en planches de bande dessinée animées en 3D, de la transcription au contrôle visuel. À utiliser dès que l'utilisateur envoie de nouvelles pages, demande la suite de l'histoire ou veut refaire le découpage d'une page.
argument-hint: "[numéros de pages]"
---

# Intégrer de nouvelles pages

Pages demandées : $ARGUMENTS

Copier cette liste dans la liste de tâches et la suivre dans l'ordre.

## 1. Lire tout le lot avant d'écrire quoi que ce soit

- Relire CONTINUITE.md, `src/characters.json` et les dernières cases de la page précédente (`src/pages/`).
- Copier les photos dans `sources/photos/pNNN.jpg`.
- Transcrire mot pour mot dans `sources/texte/pNNN.md`. Un passage illisible s'écrit `[illisible]` et se demande à l'utilisateur.

```markdown
## p010-01
Le récit de la case, avec *l'italique* du livre.

## p010-02
Une phrase d'introduction :
> « Une réplique, affichée dans une bulle »
```

- Une phrase à cheval sur deux pages s'affiche entière dans une seule case. Le noter dans `sources/adaptations.md`.

## 2. Comprendre ce que le livre veut dire

Répondre par écrit, pour soi, à ces questions :

- Qui voit la scène, et que sait ce personnage à ce moment ? Une image ne montre jamais ce que le récit n'a pas encore révélé.
- Est-ce le présent, un souvenir, une vision, une comparaison, une pensée ? Une comparaison ne s'illustre pas comme un fait : la traiter à part (cadre, teinte, matière).
- Lieu, époque, heure, météo, sources de lumière, sons, température.
- Positions et distances données par le texte. Elles font loi : les reprendre en mètres.
- Que ressent le personnage ? L'émotion choisit le cadrage.

Écrire les faits dans CONTINUITE.md, avec ses propres mots, séparés des choix visuels.

## 3. Découper en cases

- Une case par phrase ou par geste. Couper une longue phrase en deux temps si elle contient deux images. Pas plus d'une trentaine de mots par case.
- Bandes de une à trois cases, dans l'ordre de lecture. Une révélation ou un lieu nouveau mérite une bande entière.
- Varier les plans : général pour situer, moyen pour agir, gros plan pour ressentir, détail pour un indice, vue subjective pour une perception. Jamais deux cadrages voisins qui se ressemblent.
- Garder le sens des mouvements et la place des personnages d'une case à l'autre.

## 4. Chercher les assets

Pour chaque lieu, objet, véhicule, animal, temps qu'il fait et personnage :

```sh
npm run assets -- "lampe à pétrole"
```

Essayer un synonyme et le mot anglais avant de conclure qu'il manque. Classer : existe, option à ajouter, à créer. Créer avec `/creer-asset` et `/personnage`.

## 5. Mettre en scène

- Écrire `src/pages/pNNN.json`. Format complet : [reference/plan.md](reference/plan.md).
- Choisir le plateau et le jeu des acteurs : [reference/plateaux.md](reference/plateaux.md). Commencer par `libre`. Écrire un nouveau plateau seulement quand un lieu revient souvent ou obéit à des règles précises.
- Rendre la scène tout public : corps vêtus, violence suggérée. Si le texte affiché change aussi, noter la phrase d'origine et la nouvelle dans `sources/adaptations.md`.
- Rédiger `alt` avec ses propres mots : ce que l'on voit, jamais une phrase du livre.
- Inscrire la page dans `src/pages.json`.

## 6. Regarder

```sh
npm run capture -- p010 --sortie captures/p010.png
npm run capture -- p010-04 --temps 0,1.5,3,4.5
```

Lire chaque PNG et corriger jusqu'à ce que chaque case se comprenne sans son texte. Critères et relecture indépendante : `/verifier-planches p010`.

## 7. Terminer

1. `npm run index`, `npm run format`, `npm test`, `npm run build`, `npm run parcours`.
2. Compléter CONTINUITE.md : faits, choix visuels, adaptations (sans citer), questions ouvertes.
3. `npm run livre` et remettre à l'utilisateur `dist/livre/index.html` ainsi que `sources/texte/pNNN.md` : ces fichiers ne vont pas sur GitHub et disparaissent avec une session en ligne.
4. Rapporter les adaptations, les incertitudes et ce qui n'a pas pu être vérifié.
