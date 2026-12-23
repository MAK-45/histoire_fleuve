---
paths:
  - 'src/histoire/**'
  - 'docs/bible.md'
---

# Scènes et récit

- Un fichier par scène, `ch<chapitre>-s<numéro>.js` avec deux chiffres : `ch01-s03`. L'ordre alphabétique est l'ordre de lecture ; une scène intercalée s'appelle `ch01-s03b`.
- Chaque plan porte `id`, `page`, `format`, `alt` et `tourner(p)`. `alt` décrit ce qu'on voit, pour les lecteurs d'écran, sans citer le livre.
- `cadence: 60` pour un plan où tout file (chute, vue qui tourne, vent) : à 30 images par seconde, la valeur par défaut dans une planche, il saccaderait.
- Le texte du livre va dans `livre/legendes/<scène>.json` (hors de Git), une entrée par plan, dans l'ordre. Il n'entre dans le champ `texte` d'un plan que si l'auteur a accepté qu'il soit public.
- Chaque plan a aussi sa prise de vue debout, dans `src/histoire/telephone/<scène>.js` : skill `cadrer-telephone`.
- Le décor d'une scène est une fonction commune à tous ses plans (voir `ch01-s01.js`) : même meuble, même place, même lumière d'une case à l'autre.
- Un personnage de la troupe s'appelle par son identifiant : `p.acteur('lea', …)`. Ses évolutions s'appliquent toutes seules selon la scène. `creerAdn` dans une scène ne sert qu'à un figurant.
- Une main qui tient, touche ou s'appuie : skill `tenir-et-toucher` avant d'écrire, puis `npm run mains -- <scène>` jusqu'à « à l'aise ». La scène place la chose et le corps ; elle ne tourne jamais un os du bras.
- Une scène parue ne se modifie que si l'auteur le demande : `npm run verifier` refuse sinon. Comment faire : skill `illustrer-pages`, « Reprendre une scène parue ».
- Une boucle d'animation se raccorde sans saut et n'alloue rien : utiliser `defiler`, `tomber`, `semer`, `balancer` de `src/moteur/mouvement.js`.
