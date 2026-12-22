# Outils de fabrication

## Trois façons de donner une forme

**Assembler** des formes simples (mobilier, véhicules, bâtiments) :

```js
import { CylinderGeometry, Group, Mesh } from "three";
import { souder } from "../../moteur/formes.js";
import { encre } from "../../moteur/matieres.js";
import { halo } from "../effets/champ.js";

/** Phare de côte. .eclairer(angle) oriente le faisceau. */
export function phare({ hauteur = 18, couleur = "#f3efe6" } = {}) {
  const g = new Group();
  const fut = new Mesh(
    souder([
      { geo: new CylinderGeometry(1.4, 2.2, hauteur, 40), p: [0, hauteur / 2, 0], couleur },
      { geo: new CylinderGeometry(1.8, 1.8, 0.35, 40), p: [0, hauteur, 0], couleur: "#c8382c" },
    ]),
    encre({ sommets: true }),
  );
  const faisceau = halo({ couleur: "#fff2c4", rayon: 3 });
  g.add(fut, faisceau);
  g.eclairer = (angle) => faisceau.position.set(Math.sin(angle) * 1.3, hauteur + 1, Math.cos(angle) * 1.3);
  g.animer = (t) => g.eclairer(t * 0.8);
  g.animer(0);
  return g;
}
```

`souder(pièces)` réunit des géométries colorées en une seule, `tour(profil)` tourne un profil (vases, lampes), `trait3D(points, rayon)` suit une courbe (câbles, anses).

**Sculpter** des volumes fondus (corps, animaux, tissus, nuages) avec `Sculpture`, décrit en tête de `src/moteur/sculpture.js` :

```js
const geometrie = memoriser("oreiller", { taille }, () => {
  const s = new Sculpture({ symetrique: true });
  s.boite([0, 0, 0], [0.35, 0.06, 0.22], 0.05);
  s.ellipsoide([0, 0.03, 0], [0.3, 0.09, 0.18], { fondu: 0.06 });
  return s.mailler({ pas: 0.012 });
});
```

`memoriser` est obligatoire autour d'une sculpture : elle est calculée une fois, dans un fil séparé. Ne plus modifier la géométrie ensuite.

**Semer** des particules (pluie, neige, braises, sable) avec `nuee`, décrit en tête de `src/moteur/particules.js`. Le mouvement s'écrit en GLSL à partir de `uTemps` et de quatre nombres aléatoires par grain. `mini` garde les traits visibles de loin.

## Matières

- `encre({ couleur, hachure, lueur, double, sommets, paliers, greffe })` : tout ce qui est opaque. Reçoit le trait, les aplats et les hachures.
- `peau(couleur)` : modelé plus doux.
- `effet({ couleur, opacite, fragment, sommet, tete, addition, panneau, marge })` puis `enEffet(objet)` : tout ce qui est transparent ou lumineux. Le `fragment` écrit `teinte` et `alpha`. `enEffet` range l'objet dans le calque dessiné après le trait ; sans lui, il apparaît en noir.
- Ne pas employer les matières de Three.js directement : elles n'écrivent ni contour ni profondeur.

Un même `id` donné à deux matières supprime le trait entre deux pièces qui se touchent.

## Animation

- Fonction de `t` seule. Outils dans `src/moteur/outils.js` : `lisse(a, b, x)`, `vague(t, durée)`, `bosse`, `bruit(x, graine)`, `battement(t, parMinute)`, `alea(graine)`.
- Mouvement sans fin : reprendre une position modulo la période du décor pour que le raccord ne se voie pas (`src/assets/decors/route.js`).
- Pas de `new` dans `animer` : créer vecteurs et géométries une fois.

## Coût

Beaucoup d'exemplaires d'un même objet : `InstancedMesh` (`src/assets/decors/dormeurs.js`). Un asset ordinaire tient sous 20 000 triangles.
