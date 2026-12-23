---
paths:
  - 'src/assets/**'
---

# Bibliothèque d'assets

- Chercher avant de créer : `npm run asset -- <mots>`. Préférer un paramètre de plus sur un asset existant à un asset presque identique.
- `fiche.js` est une donnée pure, lisible sans navigateur : aucun import.
- Mots-clés du plus au moins caractéristique : l'ordre départage les résultats. Mettre les synonymes, le lieu, l'usage, les verbes.
- Un asset ne connaît ni la scène ni les personnages. Tout ce qui change d'une scène à l'autre est un paramètre avec une valeur par défaut.
- Une ancre par endroit où l'on s'assoit, pose ou accroche quelque chose ; une entrée de `prises` par façon de le tenir (skill `tenir-et-toucher`).
- Le modèle peut renvoyer une fonction `(t, dt)` : elle est appelée à chaque image. Un asset immobile n'en renvoie pas, il est alors partagé entre les plans.
- Après toute modification : `npm run catalogue`, puis regarder une capture.
- Modifier un asset déjà utilisé change les scènes parues. Ajouter plutôt un paramètre dont le défaut garde l'ancien aspect : `npm run parues` refuse le reste.
