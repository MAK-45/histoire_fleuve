---
paths:
  - "src/pages/**"
  - "src/pages.json"
  - "src/plateaux/**"
---

# Mise en scène

- Format d'un plan et vocabulaire : `.claude/skills/integrer-pages/reference/plan.md` et `plateaux.md`.
- `alt` décrit l'image avec d'autres mots que le livre. Le dépôt est public.
- Une case déjà publiée ne change pas sans raison donnée par l'utilisateur ou par le texte.
- `pose` désigne l'instant le plus parlant : c'est la seule image que voit un lecteur qui a réduit les animations.
- `cycle` pour un mouvement continu, `reprise` pour une action qui a un début et une fin.
- Les places de `PLACES` (`nef.js`) viennent du texte : ne pas les déplacer.
- Une action écrite pour une case sert à tous : la garder générale, avec ses réglages dans le plan.
- Après modification : `npm run index`, `npm run capture -- pNNN`, lire l'image, `npm test`.
