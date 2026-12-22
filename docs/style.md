# Le style du livre

**État : « Peinture » retenu par l'auteur le 22 décembre 2026.** Les scènes du livre peuvent être tournées.

## Ce qu'on voit

Une gouache dans laquelle on entre. Chaque chose est peinte en volume : une sous-couche sombre qui dessine la forme, puis des coups de brosse 3D posés dans le sens de la matière. Objets, décors et personnages suivent la même technique ; aucun filtre n'est passé sur l'image.

- Un coup de brosse a une seule valeur de lumière. C'est ce qui fait « peint » : pas de dégradé lisse, pas de reflet brillant.
- L'ombre est une couleur (violet, bleu), jamais du noir. L'ambiance de la scène la choisit.
- Les bords débordent un peu, la sous-couche se devine entre les touches.
- **La peinture tient en place.** L'auteur ne veut ni frémissement ni scintillement. Seuls bougent la caméra, les personnages et les effets du récit (pluie, vapeur, décor qui défile), et leur mouvement est fluide.
- Le ciel, le lointain, la pluie et la vapeur gardent leur couleur quelle que soit la lumière (`valeur: CIEL`).

## Taille des touches

| Sujet                    | Largeur                                  | Longueur   |
| ------------------------ | ---------------------------------------- | ---------- |
| Sol, mur, grand meuble   | 7 à 12 cm                                | 30 à 70 cm |
| Meuble, coque, vêtement  | 3 à 7 cm                                 | 15 à 45 cm |
| Petit objet tenu en main | 0,6 à 2 cm                               | 2 à 6 cm   |
| Visage, mains            | posées par `src/personnages/peinture.js` |            |

Un objet vu en gros plan demande des touches plus fines que le même objet vu de loin : c'est la taille à l'image qui compte.

## Couleur

- Couleurs franches et peu nombreuses par objet : une principale, deux ou trois voisines (`couleurPar`), un accent.
- Le personnage principal d'un plan porte la couleur la plus chaude ou la plus contrastée du cadre ; le décor reste en retrait.
- Ambiances prêtes : `jour`, `pluie`, `matin`, `soir`, `nuit`, `lampe`. Une scène peut régler la sienne : `{ lumiere, ombre, penombre }`.

## Lumière et caméra

- Une seule source, placée comme dans le texte (fenêtre, lampe, soleil bas). Le côté sombre du visage doit rester lisible : `penombre` entre 0,3 et 0,45.
- Varier les plans d'une planche : ensemble (24 à 31 mm), moyen (40 à 50), gros plan (75 à 90), insert (60 à 135), contrechamp, plongée ou contre-plongée quand l'émotion le demande.
- La caméra dérive de quelques centimètres. Un mouvement plus ample doit venir du récit.
- Au téléphone, une case peut devenir deux fois plus étroite : garder le sujet au centre et ne rien laisser d'inachevé juste hors du cadre.

## Limites connues

- Les textes et les très petits détails se lisent mal : une lettre ou un écran se montre en insert, avec le texte du livre à côté.
- Une chevelure ou un tissu mouillé ne change pas encore d'aspect en Peinture.
