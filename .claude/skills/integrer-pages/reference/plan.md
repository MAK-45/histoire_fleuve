# Écrire un plan

Une page est un fichier `src/pages/pNNN.json` :

```json
{
  "id": "p010",
  "numero": 10,
  "bandes": [["p010-01"], ["p010-02", "p010-03"]],
  "plans": [ … ]
}
```

`bandes` range les cases dans l'ordre de lecture. Dans une bande, toutes les cases ont la même hauteur ; leur largeur suit leur `format`.

## Exemple complet (hors du livre)

Une voiture file sous la pluie, le décor défile sans fin :

```json
{
  "id": "p010-02",
  "plateau": "libre",
  "format": 2.2,
  "duree": 12,
  "boucle": "cycle",
  "camera": {
    "focale": 35,
    "de": [4.2, 1.5, 4.6],
    "vers": [0, 0.7, 0],
    "vivant": 0.4
  },
  "ambiance": { "base": "orage" },
  "jeu": {
    "decor": [
      { "asset": "route-defilante", "fait": { "defiler": { "vitesse": 16 } } },
      { "asset": "voiture", "nom": "voiture", "fait": { "rouler": { "vitesse": 16 } } },
      { "asset": "pluie", "options": { "boite": [14, 5, 10], "inclinaison": -0.3 } }
    ],
    "lumiere": { "ciel": 1.6, "cle": 0.8, "position": [-4, 5, 3] }
  },
  "alt": "Une voiture roule sous l'averse, la campagne défile derrière elle."
}
```

## Champs d'un plan

| Champ | Sens |
| --- | --- |
| `id` | `pNNN-NN`, numéros continus dans la page |
| `plateau` | `libre`, `nef`, `chambre` ([plateaux.md](plateaux.md)) |
| `format` | largeur divisée par hauteur. 2 à 2,8 : bande entière ; 0,8 à 1,6 : case partagée |
| `duree` | secondes |
| `boucle` | `cycle` : le temps avance sans fin, pour un mouvement continu. `reprise` : l'action recommence après un fondu dans le papier |
| `raccord` | durée du fondu de `reprise`, 0,45 s par défaut |
| `teinteFondu` | couleur du fondu, celle du papier par défaut |
| `pose` | instant montré quand le lecteur a réduit les animations. Choisir le moment le plus parlant |
| `alt` | description de l'image pour qui ne la voit pas |
| `bulle` | place d'une réplique : `x`, `y`, `largeur` en % de la case, `pointe` : `bas-gauche` ou `bas-droite`, `forme: "absente"` pour une parole qui n'est pas dite |
| `camera`, `ambiance`, `jeu` | voir ci-dessous |

## Caméra

| Champ | Sens |
| --- | --- |
| `focale` | mm. 18 à 24 : démesure ; 35 : naturel ; 50 à 85 : portrait ; 100 et plus : écrase la profondeur |
| `de`, `vers` | position et cible : `[x, y, z]` en mètres, ancre `"heros.tete"`, ou `{ "ancre": "heros.tete", "plus": [0, 0.1, 0] }` |
| `jusqua` | état d'arrivée (`de`, `vers`, `focale`, `roulis`) |
| `mouvement` | `va-et-vient` (défaut, `duree` = aller-retour) ou `aller` (une fois ; `depart` et `arrivee` en secondes) |
| `orbite` | tourne autour de la cible, en degrés |
| `vivant` | caméra à l'épaule, 0 à 1 |
| `roulis`, `tour` | inclinaison en degrés ; un tour complet toutes les n secondes |
| `panorama`, `axe` | le regard fait un tour complet en n secondes autour de l'axe |
| `haut` | verticale de l'image, `[0, 1, 0]` par défaut. À changer pour une plongée totale |

Ancres d'un acteur : `tete`, `yeux`, `coeur`, `ventre`, `bassin`, `mainG`, `mainD`, `coudeG`, `coudeD`, `piedG`, `piedD`. Sur un écran plus étroit que `format`, l'image s'élargit d'elle-même pour ne rien couper sur les côtés.

## Ambiance

`base` reprend un réglage du plateau ; les autres champs le corrigent. Liste complète et valeurs par défaut : `AMBIANCE` dans `src/moteur/encrage.js`.

- Ciel : `haut`, `milieu`, `bas` (couleurs), `horizon`
- Profondeur : `brume: [début, portée, dureté]` ; `autour: true` compte ces distances à partir du sujet
- Trait : `encre`, `epaisseur`, `hachures`, `bouillir`
- Finition : `grain`, `vignette`, `saturation`, `virage` (photo ancienne)
- Perception : `flou`, `flouDes: [net jusqu'à, portée]`, `eblouir`, `carte`
- Vitesse : `vitesse` (0 à 1), `vitesseSens` (`"centre"` ou un angle), `vitesseFoyer`, `vitesseRythme`
- Changement en cours de plan : `jusqua: { … }` et `temps: [début, fin]`

## Valeurs animées

Dans le `jeu` des plateaux `libre` et `chambre`, un nombre ou une liste peut devenir :

```json
{ "de": 0, "a": 1.4, "temps": [0.5, 2.5] }
{ "vitesse": 12, "depart": 0 }
{ "vague": [0, 1], "duree": 6 }
```
