---
paths:
  - 'src/histoire/telephone/**'
  - 'src/vues/telephone/**'
  - 'src/vues/telephone.js'
---

# Lecture au téléphone : le rouleau peint

- Une seule lecture, choisie par l'auteur : une longue toile par chapitre, qui se peint à mesure qu'on descend. Elle vaut aussi sur ordinateur.
- Mêmes plans, mêmes décors, mêmes acteurs que les planches : `src/histoire/telephone/<scène>.js` ne change que la caméra, et parfois la place d'une chose (`ajuster`). Écrire ou corriger une prise : skill `cadrer-telephone`.
- Le texte a sa propre hauteur, au-dessus ou au-dessous de l'image ; `ouvrirVers` décentre la caméra pour que le décor s'y prolonge. Il ne couvre jamais le sujet : `npm run controle` le mesure.
- Seules l'image en cours et la suivante ont un plateau (`Chargeur`). Les autres montrent leur affiche ; celle qu'on quitte est rendue, canvas compris.
- L'affiche est le plateau à l'instant zéro, et le temps d'une image part de zéro quand le lecteur arrive sur elle : une porte s'ouvre sous ses yeux. Un plan, un cadrage ou un texte a changé : `npm run affiches -- <scène>`. Le style ou un personnage commun : `npm run affiches -- --toutes`.
- Le texte reste du texte, entier en pause, sans animation et sans 3D.
- `affiches/<scène>.json` et `livre/legendes/<scène>.json` sont hors de Git et lus par `lirePrive`. Leur nom ne change jamais : c'est ce qui permet de mettre la page à jour sans les avoir tous.
