---
paths:
  - 'src/histoire/telephone/**'
  - 'src/vues/telephone/**'
  - 'src/vues/telephone.js'
---

# Lecture au téléphone

- En cours : quatre propositions (`ecran`, `manhwa`, `rouleau`, `decor`) à l'essai sur `ch01-s01`. L'auteur choisit ; ensuite, retirer les autres (code, données, affiches) et cadrer les scènes suivantes avec celle qui reste.
- Mêmes plans, mêmes décors, mêmes acteurs que les planches : `src/histoire/telephone/<scène>.js` ne change que la caméra, et parfois la place d'une chose (`ajuster`). Le fichier de la scène ne bouge pas.
- L'image prévue est en 9:16. Tout ce qui compte y tient ; un écran plus long ou plus large montre seulement plus de décor. Vérifier à 0,46, 0,56 et 0,68 de proportion.
- Seules l'image en cours et la suivante ont un plateau (`Chargeur`). Les autres montrent leur affiche ; celle qu'on quitte est rendue, canvas compris.
- L'affiche est le plateau à l'instant zéro, et le temps d'une image part de zéro quand le lecteur arrive sur elle : une porte s'ouvre sous ses yeux. Après un changement de cadrage, de scène ou de style : `npm run affiches`.
- Le texte reste du texte : posé dans la page, ou, quand il est peint dans le décor, doublé d'un paragraphe pour les lecteurs d'écran. Il est entier en pause et sans animation.
- `affiches/` est hors de Git : certaines montrent le texte du livre.
