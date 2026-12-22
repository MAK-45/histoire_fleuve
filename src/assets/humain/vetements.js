// Vêtements sculptés sur le corps de référence (pose de repos, bras à 42°) puis
// articulés avec lui : personnage.habiller(caftan(...), matiere).

import { memoriser } from "../../moteur/memoire.js";
import { encre, teinte } from "../../moteur/matieres.js";
import { Sculpture } from "../../moteur/sculpture.js";
import { articulations, OS, PENTE, plus } from "./squelette.js";
import { MORPHO } from "./corps.js";

/** Long caftan ouvert, manches en cloche, ceinture. Le bas se perd dans un nuage. */
export function caftan(
  morpho = {},
  { couleur = "#26305c", bordure = "#d9a441", doublure = "#7a2350", pas = 0.013 } = {},
) {
  const m = { ...MORPHO, ...morpho };
  return memoriser("caftan", [m, couleur, bordure, doublure, pas], () => {
    const j = articulations(m);
    const c = teinte(couleur);
    const d = teinte(doublure);
    const o = teinte(bordure);
    const s = new Sculpture({ symetrique: true });
    const t = (os, fondu, p) => ({ os, fondu, ...p });
    const C = m.carrure;
    // Buste et jupe en cloche
    s.ellipsoide([0, 1.3, -0.004], [0.19 * C, 0.2, 0.15], t("thorax", 0));
    s.ellipsoide([0, 1.1, 0.0], [0.185 * m.tailleFine, 0.2, 0.15 * m.tailleFine], t("ventre", 0.06));
    s.ellipsoide([0, 0.88, 0], [0.2 * m.hanches, 0.24, 0.17], t("bassin", 0.08));
    s.capsule([0, 0.86, 0], [0, 0.28, 0], 0.17, 0.29, t("bassin", 0.1));
    for (let i = 0; i < 7; i++) {
      // Grands plis verticaux
      const a = 0.2 + i * 0.44;
      s.capsule(
        [Math.sin(a) * 0.17, 0.9, Math.cos(a) * 0.14],
        [Math.sin(a) * 0.33, 0.1, Math.cos(a) * 0.3],
        0.02,
        0.05,
        t("bassin", 0.06),
      );
    }
    // Épaules et manches
    s.capsule([0.03, 1.455, -0.012], [0.16 * C, 1.44, -0.012], 0.062, 0.068, t("epauleG", 0.03));
    s.capsule([0, 1.48, -0.03], [0.1 * C, 1.46, -0.03], 0.066, 0.05, t("epauleG", 0.03));
    s.boule(plus(j.brasG, PENTE, 0.02), 0.085, t("brasG", 0.04));
    s.capsule(j.brasG, j.avbrasG, 0.074, 0.074, t("brasG", 0.03));
    s.capsule(j.avbrasG, plus(j.mainG, PENTE, -0.05), 0.075, 0.115, t("avbrasG", 0.04));
    s.boule(plus(j.mainG, PENTE, 0.055), 0.125, t("avbrasG", 0.004, { creux: true, teinte: d }));
    // Encolure et ouverture de devant
    s.boule([0, 1.61, -0.015], 0.083, t("cou", 0.004, { creux: true, teinte: o }));
    s.capsule([0, 1.5, 0.15], [0, 1.22, 0.165], 0.028, 0.006, t("thorax", 0.006, { creux: true, teinte: d }));
    s.capsule([0, 0.86, 0.19], [0, 0.0, 0.42], 0.006, 0.07, t("bassin", 0.01, { creux: true, teinte: d }));
    // Ceinture d'étoffe
    s.tore([0, 1.07, 0], 0.158 * m.tailleFine, 0.034, t("ventre", 0.004, { teinte: d }));
    s.tore([0, 1.035, 0.002], 0.163 * m.tailleFine, 0.03, t("ventre", 0.004, { teinte: d, rot: [0.08, 0, 0.05] }));
    const galon = (x, y, z) => {
      const ax = Math.abs(x);
      if (y > 1.13 && z > 0 && ax < 0.04) return true;
      if (y < 1.0 && z > 0.05 && Math.abs(ax - (0.03 + (0.95 - y) * 0.085)) < 0.016) return true;
      const l = (ax - j.avbrasG[0]) * PENTE[0] + (y - j.avbrasG[1]) * PENTE[1];
      return ax > 0.3 && l > 0.185 && l < 0.215;
    };
    return s.mailler({
      pas,
      os: OS,
      teinte: c,
      souplesse: 0.03,
      lissage: 0.016,
      nettete: 0.003,
      peindre: (x, y, z, nx, ny, nz, q) => {
        if (galon(x, y, z)) return o;
        // Semis d'étoiles brodées
        const u = Math.atan2(x, z) * 5.2;
        const v = y * 15;
        const du = u - Math.round(u + (Math.round(v) % 2) * 0.5) + (Math.round(v) % 2) * 0.5;
        return y < 1.0 && Math.hypot(du * 0.5, v - Math.round(v)) < 0.13 ? o : q;
      },
    });
  });
}

/** Jupe longue d'une femme assise, étalée autour d'elle. Assise à l'origine, face à +z. */
export function jupeAssise({ couleur = "#54364f" } = {}) {
  return memoriser("jupe-assise", couleur, () => {
    const s = new Sculpture();
    const c = teinte(couleur);
    s.ellipsoide([0, 0.06, 0], [0.26, 0.17, 0.25], { fondu: 0 });
    s.ellipsoide([0, 0.03, 0.27], [0.31, 0.14, 0.33], { fondu: 0.12 });
    s.capsule([-0.12, 0.09, 0.1], [-0.15, 0.06, 0.5], 0.11, 0.085, { fondu: 0.08 });
    s.capsule([0.12, 0.09, 0.1], [0.15, 0.06, 0.5], 0.11, 0.085, { fondu: 0.08 });
    s.capsule([-0.15, 0.05, 0.52], [-0.17, -0.4, 0.62], 0.12, 0.17, { fondu: 0.1 });
    s.capsule([0.15, 0.05, 0.52], [0.17, -0.4, 0.62], 0.12, 0.17, { fondu: 0.1 });
    for (let i = 0; i < 9; i++) {
      const x = -0.32 + i * 0.08;
      s.capsule([x * 0.8, 0.1, 0.42], [x * 1.15, -0.45, 0.7 + 0.06 * Math.cos(i * 2.2)], 0.018, 0.045, { fondu: 0.05 });
    }
    s.tore([0, 0.2, 0], 0.125, 0.02, { fondu: 0.01 });
    return s.mailler({ pas: 0.016, teinte: c, lissage: 0.018 });
  });
}

/**
 * Redingote croisée, gilet, chemise à col droit et cravate : homme du XIXe siècle.
 * Renvoie { geometrie, matiere } pour personnage.habiller().
 */
export function redingote(
  morpho = {},
  {
    couleur = "#2c303d",
    chemise = "#efe9dc",
    cravate = "#6a2027",
    gilet = "#77684f",
    boutons = "#b98a3c",
    pas = 0.0085,
  } = {},
) {
  const m = { ...MORPHO, ...morpho };
  const geometrie = memoriser("redingote", [m, couleur, chemise, cravate, boutons, pas], () => {
    const j = articulations(m);
    const c = teinte(couleur);
    const blanc = teinte(chemise);
    const soie = teinte(cravate);
    const laiton = teinte(boutons);
    const revers = c.map((x) => x * 0.72);
    const E = m.masse;
    const C = m.carrure;
    const s = new Sculpture({ symetrique: true });
    const t = (os, fondu, p) => ({ os, fondu, ...p });
    // Buste cintré
    s.ellipsoide([0, 1.29, -0.004], [0.172 * C, 0.19, 0.126], t("thorax", 0));
    s.ellipsoide([0, 1.1, 0], [0.15 * m.tailleFine, 0.15, 0.112 * m.tailleFine], t("ventre", 0.06));
    s.ellipsoide([0, 0.95, -0.004], [0.158 * m.hanches, 0.12, 0.122], t("bassin", 0.05));
    s.ellipsoide([0.075 * C, 1.345, 0.062], [0.09, 0.07, 0.044], t("thorax", 0.04));
    // Pans jusqu'au genou, fendus devant et derrière
    s.capsule([0.07, 0.9, -0.01], [0.098, 0.56, -0.008], 0.102, 0.112, t("cuisseG", 0.05));
    s.capsule([0, 0.98, 0.15], [0.0, 0.52, 0.17], 0.004, 0.1, t("bassin", 0.012, { creux: true }));
    s.capsule([0, 0.88, -0.14], [0, 0.42, -0.16], 0.002, 0.02, t("bassin", 0.01, { creux: true }));
    for (const [a, r] of [
      [0.8, 0.012],
      [1.7, 0.012],
      [2.5, 0.013],
    ])
      s.capsule(
        [0.08 + Math.sin(a) * 0.09, 0.86, Math.cos(a) * 0.095],
        [0.1 + Math.sin(a) * 0.115, 0.48, Math.cos(a) * 0.115],
        r * 0.5,
        r * 1.7,
        t("cuisseG", 0.03),
      );
    // Épaules et manches montées
    s.capsule([0.03, 1.452, -0.012], [0.155 * C, 1.436, -0.012], 0.056, 0.06, t("epauleG", 0.03));
    s.capsule([0, 1.495, -0.03], [0.11 * C, 1.462, -0.03], 0.055, 0.042, t("epauleG", 0.03));
    s.boule(plus(j.brasG, PENTE, 0.008), 0.069, t("brasG", 0.022));
    s.capsule(j.brasG, j.avbrasG, 0.06 * E, 0.05 * E, t("brasG", 0.028));
    s.capsule(j.avbrasG, plus(j.mainG, PENTE, -0.03), 0.05 * E, 0.042 * E, t("avbrasG", 0.03));
    s.boule(plus(j.mainG, PENTE, 0.02), 0.044, t("avbrasG", 0.002, { creux: true, teinte: revers }));
    s.tore(
      plus(j.mainG, PENTE, -0.014),
      0.0335 * E,
      0.0085,
      t("avbrasG", 0.002, { rot: [0, 0, 0.733], teinte: blanc }),
    );
    // Col rabattu et revers pointus
    s.tore([0, 1.512, -0.03], 0.066, 0.02, t("cou", 0.008, { rot: [0.42, 0, 0], teinte: revers }));
    s.capsule([0.058, 1.5, 0.052], [0.086, 1.405, 0.098], 0.016, 0.02, t("thorax", 0.006, { teinte: revers }));
    s.capsule([0.086, 1.405, 0.1], [0.024, 1.215, 0.128], 0.02, 0.006, t("thorax", 0.006, { teinte: revers }));
    // Faux col, nœud de cravate
    s.tore([0, 1.553, -0.024], 0.0545, 0.0125, t("cou", 0.002, { rot: [0.16, 0, 0], teinte: blanc }));
    s.ellipsoide([0, 1.518, 0.052], [0.024, 0.018, 0.016], t("cou", 0.003, { teinte: soie }));
    s.capsule([0, 1.5, 0.062], [0, 1.36, 0.128], 0.013, 0.019, t("thorax", 0.003, { teinte: soie }));
    // Deux rangées de boutons
    for (const [x, y, z] of [
      [0.062, 1.2, 0.114],
      [0.055, 1.135, 0.108],
      [0.052, 1.07, 0.107],
    ])
      s.ellipsoide([x, y, z], [0.0095, 0.0095, 0.006], t("thorax", 0.001, { teinte: laiton }));
    // Encolure et ourlet des pans
    s.boule([0, 1.625, -0.018], 0.06, t("cou", 0.002, { creux: true, teinte: revers }));
    return s.mailler({
      pas,
      os: OS,
      teinte: c,
      nettete: 0.002,
      souplesse: 0.022,
      lissage: 0.013,
    });
  });
  // Plastron et gilet : tracés par la matière dans l'ouverture des revers, bord net de près
  const glsl = (x) =>
    `vec3( ${teinte(x)
      .map((n) => n.toFixed(4))
      .join(", ")} )`;
  const matiere = encre({
    sommets: true,
    hachure: 0.8,
    greffe: {
      sommetTete: "varying vec3 vPv;",
      sommet: "vPv = position;",
      fragmentTete: "varying vec3 vPv;",
      couleur: /* glsl */ `
        float drapV = 1.0 - smoothstep( 0.0035, 0.008, distance( diffuseColor.rgb, ${glsl(couleur)} ) );
        float bordV = 0.006 + ( vPv.y - 1.2 ) * 0.29 - abs( vPv.x );
        float ouvertV = step( 0.045, vPv.z ) * step( vPv.y, 1.535 ) * smoothstep( 0.0, max( fwidth( bordV ), 0.0004 ), bordV );
        vec3 dessousV = mix( ${glsl(gilet)}, ${glsl(chemise)}, smoothstep( -0.0006, 0.0006, vPv.y - 1.3 - abs( vPv.x ) * 0.5 ) );
        diffuseColor.rgb = mix( diffuseColor.rgb, dessousV, ouvertV * drapV );`,
    },
  });
  return { geometrie, matiere };
}
