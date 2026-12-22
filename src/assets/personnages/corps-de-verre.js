// Corps transparent : os et viscères visibles, traités comme un modèle anatomique
// de verre, stylisé et sans rien de sanglant. Même squelette que les autres.

import { effet, encre, enEffet, teinte } from "../../moteur/matieres.js";
import { memoriser } from "../../moteur/memoire.js";
import { Sculpture } from "../../moteur/sculpture.js";
import { POSES } from "../humain/corps.js";
import { articulations, OS, PENTE, plus } from "../humain/squelette.js";
import { Personnage } from "../humain/corps.js";

function squelette(m) {
  return memoriser("ossature", m, () => {
    const j = articulations(m);
    const s = new Sculpture({ symetrique: true });
    const t = (os, fondu = 0.006) => ({ os, fondu });
    // Crâne
    s.ellipsoide([0, 1.7, -0.02], [0.068, 0.08, 0.09], t("tete", 0));
    s.ellipsoide([0, 1.635, 0.035], [0.045, 0.045, 0.045], t("tete", 0.02));
    s.capsule([0.04, 1.62, 0], [0.012, 1.588, 0.066], 0.012, 0.014, t("tete", 0.012));
    s.boule([0.028, 1.672, 0.08], 0.0175, { ...t("tete", 0.008), creux: true });
    s.ellipsoide([0, 1.642, 0.09], [0.009, 0.014, 0.014], { ...t("tete", 0.004), creux: true });
    // Colonne, côtes, bassin
    for (let i = 0; i < 18; i++) {
      const y = 1.0 + i * 0.033;
      s.boule(
        [0, y, -0.055 - 0.02 * Math.sin(i * 0.35)],
        0.0175,
        t(y > 1.47 ? "cou" : y > 1.22 ? "thorax" : "ventre", 0.006),
      );
    }
    for (let i = 0; i < 8; i++) {
      const y = 1.42 - i * 0.037;
      const r = 0.075 + 0.055 * Math.sin(0.5 + i * 0.3);
      s.cordon(
        [
          [0.02, y + 0.03, -0.065, 0.008],
          [r * 1.1, y + 0.012, -0.05, 0.0085],
          [r * 1.25, y - 0.02, 0.02, 0.0085],
          [r * 0.75, y - 0.035, 0.075, 0.0075],
          [0.012, y - 0.02 + i * 0.006, 0.09, 0.007],
        ],
        t("thorax", 0.004),
      );
    }
    s.capsule([0, 1.42, 0.09], [0, 1.2, 0.098], 0.013, 0.009, t("thorax", 0.006));
    s.cordon(
      [
        [0.012, 1.44, 0.075, 0.009],
        [0.09, 1.455, 0.04, 0.0085],
        [0.165, 1.44, -0.01, 0.01],
      ],
      t("epauleG", 0.006),
    );
    s.ellipsoide([0.1, 1.36, -0.075], [0.045, 0.065, 0.009], t("epauleG", 0.008));
    s.tore([0.055, 0.985, -0.005], 0.05, 0.016, { ...t("bassin", 0.012), rot: [1.2, 0, 0.5] });
    s.ellipsoide([0, 0.99, -0.05], [0.04, 0.05, 0.02], t("bassin", 0.012));
    // Membres
    const os2 = (a, b, r, nom) => {
      s.capsule(a, b, r, r * 0.9, t(nom, 0.004));
      s.boule(a, r * 1.8, t(nom, 0.01));
      s.boule(b, r * 1.7, t(nom, 0.01));
    };
    os2(j.brasG, plus(j.avbrasG, PENTE, -0.02), 0.0125, "brasG");
    os2(
      plus(plus(j.avbrasG, PENTE, 0.015), [0, 0, 0.012]),
      plus(plus(j.mainG, PENTE, -0.01), [0, 0, 0.01]),
      0.0085,
      "avbrasG",
    );
    os2(
      plus(plus(j.avbrasG, PENTE, 0.015), [0, 0, -0.012]),
      plus(plus(j.mainG, PENTE, -0.01), [0, 0, -0.01]),
      0.0075,
      "avbrasG",
    );
    os2(j.cuisseG, plus(j.jambeG, [0, 0.03, 0]), 0.017, "cuisseG");
    os2(plus(j.jambeG, [-0.008, -0.03, 0.004]), plus(j.piedG, [0, 0.02, 0]), 0.0135, "jambeG");
    os2(plus(j.jambeG, [0.026, -0.05, -0.012]), plus(j.piedG, [0.026, 0.02, -0.006]), 0.0065, "jambeG");
    s.boule(plus(j.jambeG, [0, 0.005, 0.04]), 0.02, t("jambeG", 0.006));
    return s.mailler({ pas: 0.0075, os: OS, souplesse: 0.01, lissage: 0.006 });
  });
}

function organes() {
  return memoriser("organes", 1, () => {
    const s = new Sculpture();
    const t = (couleur, fondu = 0.003, os = "thorax") => ({ teinte: teinte(couleur), fondu, os });
    s.ellipsoide([0.062, 1.33, 0.01], [0.05, 0.095, 0.05], t("#8fa9c9", 0));
    s.ellipsoide([-0.065, 1.335, 0.01], [0.053, 0.095, 0.05], t("#8fa9c9"));
    s.ellipsoide([0.022, 1.31, 0.045], [0.032, 0.04, 0.03], t("#d8534a"));
    s.capsule([0.015, 1.345, 0.045], [0.0, 1.4, 0.03], 0.011, 0.009, t("#d8534a", 0.008));
    s.ellipsoide([-0.045, 1.2, 0.03], [0.075, 0.04, 0.05], t("#b9785e", 0.003, "ventre"));
    s.ellipsoide([0.05, 1.195, 0.035], [0.042, 0.045, 0.038], t("#d3a45f", 0.003, "ventre"));
    const boucle = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      boucle.push([
        Math.sin(u * 26) * 0.068 * (1 - u * 0.25),
        1.135 - u * 0.135,
        0.04 + Math.cos(u * 15) * 0.022,
        0.0135,
      ]);
    }
    s.cordon(boucle, t("#d79c86", 0.0015, "ventre"));
    return s.mailler({
      pas: 0.0062,
      os: OS,
      souplesse: 0.012,
      teinte: teinte("#d79c86"),
      lissage: 0.005,
      nettete: 0.002,
    });
  });
}

export function corpsDeVerre() {
  const p = new Personnage({ finTete: 0.004, finCorps: 0.013 });
  p.name = "dormeur-squelette";
  const verre = effet({
    couleur: "#bcd3dd",
    double: false,
    marge: 0.0001,
    fragment: /* glsl */ `
      float rasV = 1.0 - abs( normalize( vNormale ).z );
      teinte = mix( teinte, vec3( 0.32, 0.45, 0.52 ), pow( rasV, 3.0 ) );
      alpha = ( 0.1 + 0.75 * pow( rasV, 2.2 ) ) * nettete();`,
  });
  // L'effet lit les os comme une matière standard
  verre.vertexShader = verre.vertexShader
    .replace("void main() {", "#include <common>\n#include <skinning_pars_vertex>\nvoid main() {")
    .replace(
      "vec3 p = position;",
      "vec3 p = position; vec3 objectNormal = normal; vec3 transformed = position;\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\np = transformed;",
    )
    .replace("normalMatrix * normal", "normalMatrix * objectNormal");
  p.corps.material = verre;
  enEffet(p.corps);
  for (const tete of p.tetes.values()) {
    tete.material = verre;
    enEffet(tete);
  }
  for (const b of p.bouches.values()) b.visible = false;
  p.yeux.groupe.visible = false;
  for (const c of ["G", "D"]) {
    for (const main of p["mains" + c].values()) main.material = mainVerre();
    p["pied" + c].material = mainVerre();
    for (const m of p["mains" + c].values()) enEffet(m);
    enEffet(p["pied" + c]);
  }
  p.habiller(squelette(p.morpho), encre({ couleur: "#efe8d6", hachure: 0.8 }));
  p.habiller(organes(), encre({ sommets: true, hachure: 0.6 }));
  p.expression = () => p;
  p.paupieres = () => p;
  p.regarder = () => p;
  p.gestes = () => p;
  p.poser(POSES.dormeur);
  return p;
}

let matiereMain;
function mainVerre() {
  return (matiereMain ??= effet({
    couleur: "#bcd3dd",
    double: false,
    marge: 0.0001,
    fragment:
      "float rasV = 1.0 - abs( normalize( vNormale ).z ); teinte = mix( teinte, vec3( 0.32, 0.45, 0.52 ), pow( rasV, 3.0 ) ); alpha = ( 0.1 + 0.75 * pow( rasV, 2.2 ) ) * nettete();",
  }));
}
