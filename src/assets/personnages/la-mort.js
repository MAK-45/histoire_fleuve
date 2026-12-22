// La Mort telle que le mourant la voit : eunuque gigantesque, turban et
// cimeterre, porté par un nuage. Figure surnaturelle, visage d'ombre.

import { Group, Mesh, TorusGeometry } from "three";
import { encre } from "../../moteur/matieres.js";
import { caftan } from "../humain/vetements.js";
import { cimeterre, turban } from "../objets/orient.js";
import { nuage } from "../decors/nuage.js";
import { personnage } from "./fabrique.js";

export function laMort(variante) {
  const p = personnage("la-mort", variante, { finCorps: 0.014, finTete: 0.003 });
  p.habiller(caftan(p.morpho), encre({ sommets: true, hachure: 0.85, paliers: [0.05, 0.5, 0.55] }));
  p.corps.visible = false;
  p.turban = turban();
  p.os.tete.add(p.turban);
  const or = encre({ couleur: "#e0a63e", paliers: [0, 0.5, 0.55] });
  for (const c of [1, -1]) {
    const boucle = new Mesh(new TorusGeometry(0.0145, 0.0026, 8, 26), or);
    boucle.position.set(0.084 * c, 0.046, 0.002);
    boucle.rotation.y = 0.5;
    p.os.tete.add(boucle);
    const bracelet = new Mesh(new TorusGeometry(0.034, 0.007, 8, 26), or);
    bracelet.rotation.x = Math.PI / 2;
    bracelet.position.y = 0.006;
    p.os[c > 0 ? "mainG" : "mainD"].add(bracelet);
  }
  // Cimeterre dans le poing droit : lame du côté du pouce, tranchant vers l'avant
  p.arme = new Group();
  const lame = cimeterre({ longueur: 0.95 });
  lame.position.y = 0.09;
  p.arme.add(lame);
  p.arme.position.set(0, -0.085, 0.03);
  p.arme.rotation.set(0, Math.PI, -Math.PI / 2);
  p.os.mainD.add(p.arme);
  p.piedG.visible = p.piedD.visible = false;
  p.nuage = nuage({
    etendue: [0.95, 0.24, 0.95],
    nombre: 22,
    taille: 0.26,
    couleur: "#b9bfd6",
    lueur: 0.25,
    derive: [0, 0.01, -0.03],
  });
  p.nuage.position.y = 0.12;
  p.add(p.nuage);
  p.paupieres(0.72);
  p.animer = (t) => p.nuage.animer(t);
  return p;
}
