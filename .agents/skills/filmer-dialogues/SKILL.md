---
name: filmer-dialogues
description: Utiliser dès que des personnages se parlent dans Histoire fleuve, même si la demande se limite à illustrer la suite, recadrer une réplique ou corriger un regard dans le vide. Organiser le champ-contrechamp, varier les angles et vérifier que chaque interlocuteur regarde son partenaire sur la planche et au téléphone.
---

# Filmer un dialogue

Le lecteur doit pouvoir désigner à qui chaque réplique s'adresse, même en cachant le texte. Respecter les pages reçues et les scènes déjà parues. Ne jamais inventer de réplique ni ajouter une personne que le récit exclut.

## Placer les partenaires avant la caméra

1. Pour chaque temps de l'échange, noter qui parle, qui écoute et où chacun se trouve. Relever les changements de destinataire, de place et de hauteur.
2. Construire une fonction de placement commune aux plans du même échange. Dans **chaque** plan, monter les deux acteurs, même si l'un sort du cadre. Conserver leurs places, leurs gestes et leurs hauteurs d'un raccord à l'autre.
3. Orienter les bustes l'un vers l'autre. Avec +Z devant et des positions dans le même repère, calculer la rotation Y de A vers B par `Math.atan2(bx - ax, bz - az)`. Tourner le corps si le cou force.
4. Viser les yeux du partenaire vivant. Le moteur suit sa pose, sa taille et son mouvement. Une cible fixe, la caméra ou une direction approximative peuvent donner l'impression de parler dans le vide.

```js
// A et B désignent ici les fiches des deux personnages du récit.
async function duo(p, A, B) {
  const a = await p.acteur(A, { pos: [-0.6, 0, 0], rot: Math.PI / 2, geste: 'discussion' });
  const b = await p.acteur(B, { pos: [0.6, 0, 0], rot: -Math.PI / 2 });
  a.regarder(b);
  b.regarder(a);
  return { a, b };
}
```

À trois, faire regarder le locuteur par les auditeurs. Le locuteur vise la personne à qui il parle. Lorsqu'il change de destinataire, montrer le pivot, puis vérifier la nouvelle paire. Si le texte impose un regard détourné, en montrer la raison et le retour dès que le récit le permet. Pour une voix distante, établir la source indiquée par le texte sans fabriquer de face-à-face.

## Varier les angles sans inverser les regards

- Ouvrir sur les deux profils ou trois-quarts. Dans l'exemple, placer la caméra côté Z positif. A est à gauche et regarde à droite, B fait l'inverse. Garder la caméra de ce côté de la ligne A–B, dérive comprise, pour conserver ces directions.
- Passer au-dessus de l'épaule de B pour voir A, puis de celle de A pour la réponse de B. Laisser une amorce d'épaule ou de joue au bord du cadre, les yeux dégagés et de l'air devant le visage. Déplacer la caméra pour changer le point de vue. Un simple zoom répète le même angle.
- Choisir une réaction en plan serré quand l'émotion le justifie. Si le partenaire disparaît entièrement de l’image, garder la direction du regard établie par le plan voisin et sa présence physique sur le plateau. Si la destination paraît ambiguë, élargir pour retrouver l'épaule ou les deux profils.
- Adapter la hauteur à la personne qui regarde. Pour un adulte debout face à quelqu'un d'assis, filmer légèrement vers le bas depuis le debout et vers le haut depuis l'assis. Si quelqu'un change de place ou si l'axe change, rétablir les positions dans un plan à plusieurs avant de resserrer.

Reprendre les caméras `deux`, `champ` et `contrechamp` du [modèle du projet](../../../.claude/skills/illustrer-pages/recettes.md). Pour [le téléphone](../../../.claude/skills/cadrer-telephone/SKILL.md), déplacer d'abord la caméra afin de conserver les mêmes côtés et l'amorce dans le cadre vertical.

## Vérifier avant de valider

À la racine, remplacer SCENE et PLAN par leurs identifiants. Les indices 0 et 1 désignent les partenaires dans `p.acteurs`, à compter de zéro. Adapter les instants en secondes à la durée de la réplique. Tester chaque paire pendant son échange.

```sh
node .agents/skills/filmer-dialogues/scripts/regards.js SCENE PLAN 0 1 0,1,2,3
npm run mains -- SCENE --plan PLAN --t 0,1,2,3
npm run capture -- --scene SCENE --plan PLAN --t 0,1,2,3
npm run rouleau -- SCENE --largeur 360
```

Pour un changement de destinataire à 1 s entre trois acteurs 0, 1 et 2, contrôler la paire `0 1` à `0,0.5` puis la paire `0 2` à `1.5,2`. Inspecter aussi le pivot en images pour détecter un regard qui s’arrête entre les visages.

Le premier contrôle vérifie la présence et les deux cibles sur la planche. Le deuxième signale les grands écarts de regard. Aucun des deux ne juge l'image. Ouvrir les captures et lire les plans voisins à la suite, au début, au milieu et à la fin de chaque mouvement. Sur téléphone, vérifier aussi les éventuels déplacements par `ajuster`.

Cacher les légendes. Les yeux rejoignent-ils le bon visage sans obstacle ? Le partenaire reste-t-il identifiable ? Les regards se répondent-ils au raccord, avec un angle nouveau ? Si un doute subsiste, corriger d'abord le placement et les cibles, puis le cadre, et refaire les contrôles. Signaler toute vue non vérifiée.
