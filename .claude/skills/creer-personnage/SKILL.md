---
name: creer-personnage
description: Crée un personnage récurrent à partir d'une graine et de ce que dit le livre, ou fait évoluer quelqu'un de la troupe sans toucher aux scènes déjà parues.
when_to_use: Une personne nommée apparaît dans le livre, ou un personnage connu change de tenue, d'âge, de coiffure ou d'apparence.
argument-hint: '[nom et ce que le livre en dit]'
---

# Créer ou faire évoluer un personnage

Demande : $ARGUMENTS

## Nouveau personnage

1. Relever dans les pages tout ce qui le décrit : âge, corps, visage, cheveux, vêtements, façon de se tenir, et ce que les autres en disent. Chercher aussi son nom dans `docs/bible.md` et `src/histoire/personnages.js` : il existe peut-être déjà.
2. Chercher des visages proches : `npm run casting -- --genre f --ages 30-40 roux mince`. Les mots sont ceux de la description française.
3. Les regarder : `npm run capture -- --perso <graine:genre:tranche>,… --cadre visage`. Choisir celui dont l'expression au repos va avec le caractère.
4. Copier son ADN complet : `npm run casting -- --adn <graine:genre:tranche>`. Le mettre dans `PERSONNAGES`, puis corriger ce que le livre précise avec les chemins de `retoucher` (`'cheveux.couleur'`, `'traits.nez.longueur'`, `age`). Vêtements, coupes, barbes : `docs/jeu.md`. Curseurs et couleurs : `src/personnages/listes.js`. Cicatrices, veines, sueur, corps glabre ou inhumain : en tête de `src/personnages/particularites.js`.
5. Donner une tenue par occasion du récit (`tenues: { voyage: …, nuit: … }`). La silhouette et une couleur propre à chacun le font reconnaître de loin.
6. Le regarder de face, de profil et en pied, puis à côté des personnages déjà créés : deux personnes d'une même scène ne doivent pas se confondre.
7. Noter dans `docs/bible.md` ce que dit le livre (page) et ce que nous avons choisi.

## Un vêtement, un geste ou un accessoire manque

La garde-robe et les coiffures sont fabriquées une fois pour toutes (`public/corps/`, jamais retouché à la main). Dans l'ordre :

1. Un vêtement : la pièce la plus proche de `docs/jeu.md`, dans la couleur du texte. Une cape, un tablier, une ceinture, un sac : un asset (`/creer-asset`), accroché avec `a.accrocher(objet, 'spine_03')`. Un chapeau, un casque : un asset et `a.coiffer(objet)`, comme `turban`.
2. Un geste des bras ou des mains : `/tenir-et-toucher`. Une attitude du corps entier : une pose proche de `docs/jeu.md`, puis `regarder`, `saisir`, `appuyer` ou `melanger`. Encore trop loin du texte ? Copier la pose la plus proche dans `src/personnages/poses.js` sous un nouveau nom, en régler les angles (expliqués en tête du fichier), la regarder de face et de profil avec `npm run capture -- --perso triestin --geste <pose> --angles 4`, puis `npm run catalogue`. Ne jamais changer une pose existante : des scènes parues s'en servent.
3. L'écart avec le livre se voit encore : le noter dans la bible et le dire à l'auteur en une phrase.

## Évolution

L'ADN de départ ne change jamais. Ajouter une entrée à `evolutions` :

```js
export const evolutions = [
  {
    depuis: 'ch02-s04', // la première scène où on la voit ainsi
    pourquoi: 'elle se coupe les cheveux (p. 31)',
    changements: { 'cheveux.coupe': 'carre' },
    tenues: { hiver: { haut: { piece: 'corsage', couleur: '#5a3f36' }, bas: { piece: 'jupeLongue', couleur: '#33343a' }, chaussures: { piece: 'bottines', couleur: '#241d1b' } } },
  },
];
```

Elle agit à partir de cette scène et laisse les précédentes intactes. Un vêtement porté une seule fois est une tenue, pas une évolution. Le même visage doit rester reconnaissable : ne pas toucher à `traits` sauf si le livre le dit (blessure, vieillissement). L'âge se change avec `age`.

## Contrôler

- `npm test` vérifie les fiches et les évolutions.
- `npm run capture -- --perso <id> --cadre visage --expression neutre,sourire,tristesse,colere` : le personnage doit rester la même personne d'une émotion à l'autre.
- `npm run capture -- --perso <id> --geste debout,marche,attable --cadre pied` : pas de vêtement traversé.
