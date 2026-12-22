// Tige métallique rouge laqué, sans début ni fin visibles.

import { CylinderGeometry, InstancedMesh, Matrix4 } from "three";
import { encre } from "../../moteur/matieres.js";

export const RAYON_TIGE = 0.021;

let matiere;
function metalRouge() {
  return (matiere ??= encre({
    couleur: "#e0231a",
    lueur: 0.42,
    hachure: 0.35,
    greffe: {
      couleur: /* glsl */ `
        float nx = normalize( vNormal ).x;
        diffuseColor.rgb *= mix( 0.62, 1.0, smoothstep( 0.95, 0.35, nx ) );
        diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0, 0.52, 0.4 ), smoothstep( 0.16, 0.08, abs( nx + 0.42 ) ) * 0.85 );
      `,
    },
  }));
}

// Anneaux serrés près de la caméra, espacés au loin : un seul triangle de 85 m
// vu en enfilade fausse la profondeur calculée par la carte graphique.
const ANNEAUX = [0, 0.4, 0.9, 1.6, 2.6, 4, 6.5, 11, 19, 34, 58, 85];

/** positions : [[x, z], …] ; longueur en mètres, centrée sur hauteur (celle de la caméra). */
export function tiges(positions = [[0, 0]], { longueur = 170, rayon = RAYON_TIGE, hauteur = 0, cotes = 20 } = {}) {
  const n = ANNEAUX.length - 1;
  const geo = new CylinderGeometry(rayon, rayon, 2 * n, cotes, 2 * n, true);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const rang = Math.round(p.getY(i));
    p.setY(i, (Math.sign(rang) * ANNEAUX[Math.abs(rang)] * longueur) / 170);
  }
  const mesh = new InstancedMesh(geo, metalRouge(), positions.length);
  const m = new Matrix4();
  positions.forEach(([x, z], i) => mesh.setMatrixAt(i, m.makeTranslation(x, hauteur, z)));
  mesh.frustumCulled = false;
  mesh.liberer = () => {
    geo.dispose();
    mesh.dispose();
  };
  return mesh;
}
