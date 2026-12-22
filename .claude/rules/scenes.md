---
paths:
  - 'src/histoire/**'
  - 'docs/bible.md'
---

# Scènes et récit

- Un fichier par scène, `ch<chapitre>-s<numéro>.js` avec deux chiffres : `ch01-s03`. L'ordre alphabétique est l'ordre de lecture ; une scène intercalée s'appelle `ch01-s03b`.
- Chaque plan porte `id`, `page`, `format`, `alt` et `tourner(p)`. `alt` décrit ce qu'on voit, pour les lecteurs d'écran, sans citer le livre.
- `cadence: 60` pour un plan où tout file (chute, vue qui tourne, vent) : à 30 images par seconde, la valeur par défaut dans une planche, il saccaderait.
- Le texte du livre va dans `livre/textes.json` (hors de Git), rattaché par scène et par plan. Il n'entre dans le champ `texte` d'un plan que si l'auteur a accepté qu'il soit public.
- Le décor d'une scène est une fonction commune à tous ses plans (voir `essai-matin.js`) : même meuble, même place, même lumière d'une case à l'autre.
- Un personnage de la troupe s'appelle par son identifiant : `p.acteur('lea', …)`. Ses évolutions s'appliquent toutes seules selon la scène. `creerAdn` dans une scène ne sert qu'à un figurant.
- Une scène parue ne se modifie que si l'auteur le demande.
- Une boucle d'animation se raccorde sans saut et n'alloue rien : utiliser `defiler`, `tomber`, `semer`, `balancer` de `src/moteur/mouvement.js`.
