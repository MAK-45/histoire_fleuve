---
name: verifier-rendu
description: Contrôle à l'image un asset, un personnage ou une scène avant de le dire terminé, avec la liste des défauts à chercher.
when_to_use: Après avoir créé ou modifié un asset, un personnage, une scène, le moteur ou la page.
argument-hint: '[scène, asset ou personnage]'
---

# Vérifier un rendu

À contrôler : $ARGUMENTS

Photographier, puis **ouvrir l'image** et la regarder en entier. Une capture sans message d'erreur ne prouve pas que l'image est bonne.

```bash
npm run capture -- --scene <id>                       # tous les plans
npm run capture -- --scene <id> --plan <p> --t 0,1,2,3   # un mouvement
npm run rouleau -- <id>                                # la lecture au téléphone, texte compris
npm run mains -- <id> --images                         # les bras, les mains, les objets tenus, de tout près
npm run capture -- --asset <id> --angles 4
npm run capture -- --perso <id ou graine> --cadre visage
npm run capture -- --scene <id> --scintille           # aussi avec --asset : en rouge, ce qui clignote
```

La capture utilise un rendu logiciel : elle est plus lente et un peu moins fine que la page chez le lecteur.

## Ce qu'il faut chercher

**Le récit.** L'image dit-elle ce que dit le texte, sans rien ajouter ? Comprend-on qui, où, quand, au premier regard ? L'émotion se lit-elle sur le visage et dans la lumière ?

**L'harmonie.** Personnages, objets et décor semblent peints par la même main : même taille de touches à l'image, mêmes ombres colorées, aucune surface lisse ou noire à côté d'une surface peinte.

**Les contacts.** Pieds au sol, bassin sur le siège, doigts autour de l'objet et non dedans, objets posés et non flottants, cheveux et vêtements qui ne traversent rien.

**Les corps.** Regard qui vise bien sa cible, coudes et poignets possibles, proportions justes entre les personnes et avec les meubles. `npm run mains -- <id>` le mesure en quelques secondes ; un défaut se corrige avec `/tenir-et-toucher`.

**La lumière.** Le visage reste lisible du côté sombre. Pas de trait de lumière qui passe sous un mur. Même source d'un plan à l'autre.

**Le cadre.** Sujet bien placé, rien de coupé au mauvais endroit, pas de bord de décor visible. Au téléphone, voir aussi la liste de `/cadrer-telephone`.

**Le mouvement.** La boucle se raccorde sans saut. La peinture tient en place : `--scintille` annonce 0 pixel qui tremble, et aucune plaque rouge. Avec « Pause » ou les animations réduites, l'image fixe reste belle.

**SFW.** Rien de sexuel ni de complaisant.

Corriger, puis reprendre une capture du même plan. Terminer par `npm run verifier` et, si une vue, une scène ou le moteur a changé, `npm run build && npm run controle`.
