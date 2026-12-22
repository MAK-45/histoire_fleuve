---
name: verifier-planches
description: Contrôle les planches illustrées, image par image et dans un vrai navigateur, face au texte du livre. À utiliser après avoir créé ou modifié des cases, un asset ou un personnage, et avant toute livraison.
argument-hint: "[page ou case]"
---

# Vérifier les planches

À contrôler : $ARGUMENTS

## 1. Les images

```sh
npm run capture -- p010 --sortie captures/p010.png
npm run capture -- p010-04 --temps 0,2,4,6 --hauteur 400
npm run capture -- p010-04 --format 0.7
```

Lire chaque PNG. Pour chaque case :

- **Sens.** L'image dit-elle la même chose que la phrase, sans son aide ? Bon moment, bon geste, bon nombre de personnes, bonnes distances.
- **Révélations.** Rien n'est montré avant que le récit ne le dise.
- **Continuité.** Même visage, même tenue, même place, même lumière que dans la case précédente. Le bras blessé reste le bon.
- **Cadrage.** Le sujet n'est ni caché ni coupé par erreur. Le plan diffère de ses voisins. Il tient encore avec `--format 0.7`, la largeur d'un téléphone.
- **Mouvement.** Le geste se comprend, la boucle ne saute pas, rien ne traverse un mur ou un corps.
- **Bulles.** Elles ne couvrent ni visage ni geste.
- **Tout public.** Corps vêtus, violence suggérée.

Pour une page entière, confier la relecture à l'agent `relecteur-fidelite` : il n'a pas vu la mise en scène se faire et remarque mieux ce qui ne se comprend pas.

## 2. Le code et la page

```sh
npm run index && npm test && npm run build
npm run parcours
```

`parcours` joue un lecteur : page tournée, retour en arrière, pause, cinéma, recherche, variantes, téléphone, animations réduites. Un échec nomme l'étape.

## 3. Le rapport

Dire ce qui a été regardé, ce qui a été corrigé et ce qui reste incertain. Ne pas annoncer une case comme bonne sans avoir lu son image.
