# Consignes pour Codex

Travailler en français depuis la racine. Lire README.md et CONTINUITE.md avant de modifier le récit. Utiliser Node 24, npm ci et npm run dev. Lire les SKILL.md pertinents dans .agents/skills, en particulier threejs-fundamentals, threejs-animation et threejs-performance.

## À chaque livraison de pages

1. Lire tout le lot, les pages précédentes et les fiches des personnages. Repérer le point de vue, les lieux, l’heure, l’ambiance, les actions et les indices implicites. Préserver l’ordre des révélations. Signaler les passages illisibles. Demander une précision si une ambiguïté change le sens.
2. Distinguer les faits des choix visuels dans CONTINUITE.md. Conserver la voix et le texte transmis sauf demande d’adaptation. Ne pas inventer de dialogue ou de suite. Les démonstrations restent hors récit.
3. Rechercher les synonymes dans src/catalog.json avant de créer un asset. Réutiliser sa fabrique ou ajouter une variante. Pour chaque création, ajouter un id stable, un nom, une catégorie, des mots-clés français et anglais et la fabrique correspondante. Vérifier son aperçu isolé.
4. Donner à chaque personnage récurrent une fiche dans src/characters.json et une fabrique stable. Fixer proportions, visage, silhouette, palette et accessoires. Pour une évolution, créer une variante datée par sa source, conserver les traits inchangés et référencer explicitement la variante sur les pages concernées. Ne jamais modifier rétroactivement les scènes antérieures.
5. Composer les pages dans src/pages.json selon le README. Adapter le cadrage et le mouvement à chaque passage. Privilégier des formes simples détaillées, des plans lisibles et des animations discrètes liées au récit. Pour un trajet, animer les plans à différentes vitesses. Pour un propulseur, attacher la flamme au moteur et synchroniser son intensité avec la poussée. Éviter les effets sans justification.
6. Préserver le texte HTML, les descriptions accessibles, la pause et la réduction des mouvements. Ne pas créer de géométrie à chaque image. Tester les raccords des boucles et le cadrage mobile.
7. Exécuter npm test et npm run build. Vérifier dans un navigateur la lecture, les retours en arrière, les variantes, la recherche et la pause. Rapporter les vérifications et les incertitudes restantes. Ne pas publier les fichiers source du livre ou envoyer de nouveaux passages sur GitHub sans autorisation.
