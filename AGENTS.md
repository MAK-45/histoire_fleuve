# Consignes du projet

Livre illustré animé en Three.js : chaque page du livre devient une planche de bande dessinée dont chaque case est une scène 3D filmée. Ces consignes valent pour tout agent (Claude Code, Codex).

Travailler en français depuis la racine. Lire README.md et CONTINUITE.md avant de modifier le récit. Node 22.12 ou plus récent, `npm ci`, `npm run dev`. Lire les SKILL.md pertinents dans .agents/skills, en particulier threejs-fundamentals, threejs-animation et threejs-performance.

## À chaque livraison de pages

1. Lire tout le lot, les pages précédentes et les fiches des personnages. Repérer le point de vue, les lieux, l’heure, l’ambiance, les actions et les indices implicites. Préserver l’ordre des révélations. Signaler les passages illisibles. Demander une précision si une ambiguïté change le sens.
2. Illustrer toutes les scènes, pas seulement les moments clés : en général une case par phrase ou par geste. Rendre tout public ce qui ne l’est pas (corps toujours vêtus, violence suggérée) et noter l’adaptation.
3. Distinguer les faits des choix visuels dans CONTINUITE.md. Conserver la voix et le texte transmis sauf demande d’adaptation. Ne pas inventer de dialogue ou de suite. Les essais restent hors récit.
4. Chercher avant de créer un asset : `npm run assets -- mots` (français ou anglais, essayer des synonymes). Réutiliser sa fabrique ou ajouter une option. Pour chaque création, ajouter un id stable, un nom, une catégorie, des mots-clés français et anglais dans src/catalog.json et la fabrique dans src/assets/index.js. Vérifier son aperçu isolé.
5. Donner à chaque personnage récurrent une fiche dans src/characters.json. Fixer proportions, visage, silhouette, palette et accessoires. Pour une évolution, créer une variante datée par sa source, conserver les traits inchangés et référencer explicitement la variante sur les pages concernées. Ne jamais modifier rétroactivement les scènes antérieures.
6. Composer les pages dans src/pages/pNNN.json, puis les inscrire dans src/pages.json. Adapter le cadrage et le mouvement à chaque passage. Privilégier des formes simples détaillées, des plans lisibles et des animations discrètes liées au récit. Pour un trajet, animer les plans à différentes vitesses. Pour un propulseur, attacher la flamme au moteur et synchroniser son intensité avec la poussée. Éviter les effets sans justification.
7. Préserver le texte HTML, les descriptions accessibles, la pause et la réduction des mouvements. Ne pas créer de géométrie à chaque image. Tester les raccords des boucles et le cadrage mobile.
8. Exécuter `npm run index`, `npm test` et `npm run build`. Vérifier dans un navigateur la lecture, les retours en arrière, les variantes, la recherche et la pause (`npm run parcours`). Rapporter les vérifications et les incertitudes restantes.

## Texte du livre

Le dépôt GitHub est public. Le texte et les photos du livre restent dans sources/ (ignoré par git). Ne jamais les écrire ailleurs : ni dans les descriptions des cases, ni dans CONTINUITE.md, ni dans un commentaire ou un message de commit. Le site construit dans dist/ contient le texte : ne pas le mettre en ligne. Aucune publication sans autorisation.
