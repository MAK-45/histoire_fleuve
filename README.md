# Histoire fleuve

Livre illustré en français, en pixel art animé avec Three.js. Deux pages de démonstration montrent une route au crépuscule puis une averse. Elles disparaissent dès que `src/pages.json` contient une page du livre. Aucun passage du livre n’est encore intégré.

## Lancer le projet

Utiliser Node.js 24 et npm. Exécuter depuis la racine du dépôt.

```sh
npm ci
npm run dev
```

Ouvrir l’adresse indiquée par Vite. WebGL 2 est nécessaire aux illustrations. Utiliser les flèches du clavier ou les boutons pour tourner les pages. Pause arrête l’animation. La préférence système de réduction des mouvements est respectée.

L’onglet Assets permet de rechercher par nom, identifiant, catégorie ou mots-clés français et anglais. Essayer « foret » ou « voiture ». Les boutons du personnage témoin permettent de comparer ses tenues.

## Ajouter des pages avec Codex

Fournir les pages dans l’ordre avec leur numéro, si possible le titre du chapitre et les éventuelles références visuelles. Préciser si le texte doit être repris ou adapté. Codex suit [AGENTS.md](AGENTS.md). L’intégration se fait dans le dépôt. La liseuse ne traite pas de fichiers envoyés depuis le navigateur.

Exemple de structure pour une page fictive dans le tableau de `src/pages.json` (les deux variantes du témoin sont réservées aux essais).

```json
{
  "source": "Essai, p. 1",
  "chapter": "Essai",
  "title": "Au bord du lac",
  "text": "Elle attendait sous la pluie.",
  "alt": "Une voyageuse en bleu attend devant un lac.",
  "assets": ["sky", "lake", {"id":"walker","variant":"blue"}, "rain"]
}
```

## Bibliothèque et continuité

- [Catalogue JSON](src/catalog.json) — index consultable par un agent, par exemple avec `rg -i 'forêt|pin|forest' src/catalog.json`. Chaque id correspond à une fabrique de [src/assets.js](src/assets.js).
- [Personnages](src/characters.json) — identité, source et variantes. Le champ character de l’asset pointe vers la fiche. Chaque variante dispose d’une source. Conserver les anciennes versions.
- [Journal](CONTINUITE.md) — contexte des passages et points à confirmer.
- [Moteur](src/main.js) — caméra orthographique, scène de 480 × 180 pixels, cache de modèles et aperçus. Les coordonnées commencent en haut à gauche. Un z élevé rapproche un élément du lecteur. Chaque id ou variante est utilisable une fois par scène. Grouper les répétitions dans sa fabrique.

## Contrôles

`npm test` vérifie les références des pages, le catalogue et la construction des modèles. `npm run build` produit le site statique dans dist. Utiliser `npm run preview` pour contrôler cette version. Les fichiers sources privés peuvent être conservés dans le dossier ignoré sources/. Tout texte intégré aux pages sera lisible dans le site compilé.

## Compétences Codex

13 compétences de [CloudAI-X/threejs-skills](https://github.com/cloudai-x/threejs-skills/tree/0e181866f095b5f06d005133876e926515390d95) sont intégrées dans .agents/skills sous [licence MIT](.agents/THREEJS-LICENSE). Elles sont disponibles au niveau du dépôt. Aucune installation globale n’est nécessaire.
