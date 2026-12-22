---
paths:
  - 'src/moteur/**'
  - 'src/styles/**'
  - 'src/personnages/**'
---

# Moteur, styles et personnages

- Tout changement ici touche chaque scène parue : capturer avant et après, comparer. `npm run parues` dit lesquelles un changement atteint.
- Three.js 0.188. `getHSL({})` rend des valeurs linéaires sans `SRGBColorSpace` ; passer par `src/moteur/couleurs.js`.
- Le studio copie chaque vue dans son canvas 2D et répartit le temps entre elles. Passer par `studio().ajouter`, `montrer`, `retirer`, `photographier`.
- La peinture ne bouge jamais d'elle-même : aucun shader du style Peinture ne lit l'heure (choix de l'auteur, vérifié par un test). Après un changement ici : `npm run capture -- --asset lit,chaise --scintille`.
- `cadence` et `remanence` d'un style : images par seconde, et durée du fondu qui empêche les traits fins de scintiller. La cadence d'une vue ne fait que l'alléger.
- Libérer ce qu'on crée : `Plateau.liberer`, `Personnage.detruire`, `liberer` de `geo.js`. Une géométrie marquée `userData.partage` reste.
- La peinture d'un corps est accrochée aux triangles (`nappe.js`) : le plan de pose se calcule une fois par pièce, les couleurs et volumes par personnage.
- Les gestes de la base viennent d'un héros de jeu d'action, voûté et genoux pliés : `src/personnages/redresser.js` redresse ceux des gens ordinaires. Une pose déjà employée ne change plus : en ajouter une.
- Le même ADN doit redonner la même personne pour toujours. Ne jamais insérer un tirage au milieu d'un flux de `creerAlea` : ouvrir un sous-flux (`r.sous('nom')`).
- `sourcils.angle` négatif fronce ; `bouche.ouverte` au-dessus de 0,6 traverse les joues.
