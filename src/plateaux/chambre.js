// Plateau « chambre » : la chambre du mourant, Trieste, 1890 (p. 7).
//
//   x : du lit (-) vers la porte (+)   y : vertical, sol à 0   z : vers le spectateur
// Lit contre le mur du fond gauche, tête en x = -2,3. Porte dans le mur x = 2,7,
// centrée sur z = 0 : le lit lui fait face. Fenêtre dans le mur z = -2,05.
// Dehors, un désert qui n'a rien à faire à Trieste : c'est la vision du mourant.

import { DirectionalLight, HemisphereLight, Matrix4, Mesh, PointLight, Quaternion, Scene, Vector3 } from "three";
import { asset } from "../assets/index.js";
import { encre } from "../moteur/matieres.js";
import { bruit, lisse, mel, rad } from "../moteur/outils.js";
import { attitude, vivre } from "../assets/humain/poses.js";
import { jupeAssise } from "../assets/humain/vetements.js";
import { ancresDe, autourDuSujet, creerReserve, jouer, valeur } from "./troupe.js";

const LIT_X = -1.25;
const LAMPE = [-1.98, 0.7225, 1.18];

const NUIT = {
  haut: "#11131f",
  milieu: "#1b1e30",
  bas: "#0d0e17",
  encre: "#0b0911",
  brume: [16, 60, 1.3],
  hachures: 0.62,
  vignette: 0.42,
  lavis: 0.09,
};
const AMBIANCES = {
  nuit: NUIT,
  // La porte s'ouvre sur le désert : ciel de fournaise
  desert: {
    haut: "#c4562a",
    milieu: "#ffd489",
    bas: "#d98a45",
    horizon: 0.02,
    encre: "#160b10",
    brume: [14, 60, 1.2],
    hachures: 0.6,
    vignette: 0.3,
  },
};

export function chambre() {
  const scene = new Scene();
  const ciel = new HemisphereLight("#9aa2d8", "#4a3038", 0.85);
  const lampe = new PointLight("#ffb866", 7, 0, 1.7);
  lampe.position.set(LAMPE[0] + 0.12, LAMPE[1] + 0.45, LAMPE[2] - 0.05);
  const soleil = new DirectionalLight("#ff9b4d", 4.5);
  soleil.position.set(29, 5.4, 1.6);
  soleil.target.position.set(0, 0.9, 0);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -4, near: 2, far: 60 });
  soleil.shadow.bias = -0.001;
  soleil.shadow.normalBias = 0.025;
  scene.add(ciel, lampe, soleil, soleil.target);

  // ——— Décor fixe ———
  const mettre = (id, options, p, ry = 0, e = 1) => {
    const o = asset(id, options);
    o.position.set(...p);
    o.rotation.y = ry;
    o.scale.multiplyScalar(e);
    scene.add(o);
    return o;
  };
  mettre("chambre-murs", {}, [0, 0, 0]);
  mettre("lit-1890", { couverture: "#5b6b86" }, [LIT_X, 0, 0]);
  mettre("chevet", {}, [LAMPE[0], 0, LAMPE[2]]);
  const feu = mettre("lampe-petrole", {}, LAMPE);
  mettre("fenetre-nuit", {}, [0.7, 1.05, -2.0]);
  mettre("cadre-ovale", {}, [-0.75, 2.25, -2.02]);
  mettre("tapis", {}, [0.95, 0, 0.35]);
  const porte = mettre("porte-bois", {}, [2.7, 0, 0]);
  const dehors = mettre("desert", {}, [2, -0.16, 0]);

  // ——— Le couple : elle est assise derrière lui et le serre contre elle ———
  const mourant = asset("heros", { variante: "agonisant-1890" });
  const epouse = asset("epouse", { variante: "trieste-1890" });
  const jupe = new Mesh(jupeAssise(), encre({ sommets: true }));
  jupe.castShadow = jupe.receiveShadow = true;
  scene.add(mourant, epouse, jupe);
  // Repère du gisant : tête vers -x, visage vers le haut, gauche vers -z
  const COUCHE = new Quaternion().setFromRotationMatrix(
    new Matrix4().makeBasis(new Vector3(0, 0, -1), new Vector3(-1, 0, 0), new Vector3(0, 1, 0)),
  );
  const v = new Vector3();

  const reserve = creerReserve(scene);

  function couple(j, t, duree) {
    const c = j.couple ?? {};
    // Lui : adossé à elle, jambes sous la couverture
    const crispe = lisse(0, 1, valeur(c.crispation ?? 0, t, duree));
    const p = vivre(attitude("gisant"), t, 0.6);
    p.tete = [
      mel(8, -12, crispe) + 1.5 * bruit(t * 0.7, 3),
      mel(-16, -4, crispe) + 2 * bruit(t * 0.5, 4),
      mel(-6, 0, crispe),
    ];
    // Dans la crise, son bras libre se tend vers la porte
    p.brasG = [mel(0.34, 0.45, crispe), -0.9, mel(-0.1, 0.45, crispe)];
    p.avbrasG = [mel(0.12, 0.1, crispe), -0.95, mel(0.24, 0.5, crispe)];
    jouer(mourant, { action: "tient", expression: "tristesse", ...c.lui }, t, duree);
    mourant.poser(p);
    mourant.quaternion.copy(COUCHE);
    mourant.position.set(LIT_X + 0.92, 0.73, 0.05);
    mourant.updateMatrixWorld(true);

    // Elle : assise contre la tête du lit, penchée vers lui
    const e = vivre(attitude("etreinte"), t + 1.3, 0.8);
    e.tete = [e.tete[0] + 1.5 * bruit(t * 0.4, 8), e.tete[1] + 2 * bruit(t * 0.35, 9), e.tete[2]];
    jouer(epouse, { action: "tient", expression: "tristesse", ...c.elle }, t + 0.8, duree);
    epouse.poser(e);
    const cap = rad(84);
    epouse.rotation.set(0, cap, 0);
    epouse.position.set(LIT_X - 0.86, 0.76 - 0.97 * epouse.scale.y, -0.15);
    epouse.updateMatrixWorld(true);
    jupe.position.set(LIT_X - 0.86, 0.6, -0.17);
    jupe.rotation.y = cap;

    // Repère de sa poitrine à lui : n est la direction du buste vers l'avant
    const os = mourant.os;
    const n = v.set(0, 0, 1).transformDirection(os.thorax.matrixWorld).toArray();
    const paume = n.map((x) => -x);
    const coeur = os.thorax.localToWorld(v.set(0.03, 0.09, 0.12)).toArray();
    const pres = (dx, dn, dz) => [coeur[0] + dx + n[0] * dn, coeur[1] + n[1] * dn, coeur[2] + dz];
    // Son bras droit passe par-dessus lui, la main sur son cœur ; l'autre soutient son épaule
    epouse.gestes("detendue", "detendue");
    epouse.saisir("D", pres(-0.02, 0.035, 0.1), {
      coude: [-0.8, -0.7, 0.3],
      main: [0.25, -0.1, -0.95],
      paume,
    });
    const epaule = os.brasG.localToWorld(v.set(0, 0, 0)).toArray();
    epouse.saisir("G", [epaule[0] - 0.05, epaule[1] + 0.05, epaule[2] - 0.075], {
      coude: [0.9, -0.5, 0.1],
      main: [0.8, -0.55, 0.15],
      paume: [0, -0.3, 0.95],
    });
    // Sa main à lui s'accroche à celle posée sur son cœur
    mourant.gestes(crispe > 0.5 ? "tension" : "detendue", "detendue");
    mourant.saisir("D", pres(0.1, 0.065, 0.1), { coude: [-0.9, -0.4, -0.2], main: [-0.5, 0.15, -0.85], paume });
    mourant.updateMatrixWorld(true);
    epouse.updateMatrixWorld(true);
  }

  return {
    scene,
    ambiances: AMBIANCES,
    ambiance: AMBIANCES.nuit,
    jouer(plan, t, { duree }) {
      const j = plan.jeu ?? {};
      reserve.vider();
      // Lampe : flamme vivante, couchée par le vent qui entre
      const vie = valeur(j.lampe ?? 1, t, duree);
      const vent = valeur(j.vent ?? 0, t, duree);
      const danse = 1 + 0.07 * bruit(t * 5, 1) + 0.05 * bruit(t * 11, 2) * (1 + vent * 2);
      feu.regler(vie * danse, vent);
      const l = { ciel: 0.85, lampe: 7, soleil: 4.5, ...valeur(j.lumiere ?? {}, t, duree) };
      lampe.intensity = l.lampe * vie * danse;
      ciel.intensity = l.ciel;
      soleil.intensity = l.soleil;
      porte.ouvrir(valeur(j.porte ?? 0, t, duree));
      dehors.animer?.(t);

      const present = j.couple !== false;
      mourant.visible = epouse.visible = jupe.visible = present;
      const ancres = {};
      if (present) {
        couple(j, t, duree);
        Object.assign(ancres, ancresDe("heros", mourant), ancresDe("epouse", epouse));
      }
      if (j.dromadaire) {
        const d = reserve.prendre("dromadaire-noir", {});
        const o = { en: [9.4, 0, -0.5], cap: -140, taille: 2.1, ...valeur(j.dromadaire, t, duree) };
        d.position.set(...o.en);
        d.rotation.y = rad(o.cap);
        d.scale.setScalar(o.taille);
        d.animer(t, o.vent ?? 1);
        d.updateMatrixWorld(true);
        ancres.dromadaire = d.os.tete;
        ancres["dromadaire.grelots"] = d.localToWorld(new Vector3(1.05, 1.1, 0.1));
      }
      if (j.mort) {
        const m = reserve.prendre("la-mort", undefined);
        const o = { en: [1.6, 0, 0], cap: -90, taille: 3.1, ...valeur(j.mort, t, duree) };
        jouer(m, { action: "tient", attitude: o.leve ? "brandit" : "plane", paupieres: 0.72, ...j.mort }, t, duree);
        m.scale.setScalar(o.taille / 1.8);
        m.rotation.set(0, rad(o.cap), 0);
        m.position.set(...o.en).add(v.set(0, 0.05 * Math.sin(t * 1.3), 0));
        m.animer(t);
        m.updateMatrixWorld(true);
        Object.assign(ancres, ancresDe("la-mort", m));
      }
      if (j.poussiere)
        reserve
          .prendre("poussiere", {
            boite: [3.6, 2, 1.1],
            nombre: 80,
            taille: 0.007,
            couleur: "#ffc98a",
            opacite: 0.9,
            addition: true,
          })
          .position.set(1.1, 1.1, 0.35);
      if (j.vent)
        reserve
          .prendre("vent-de-sable", {
            boite: [5.4, 2.4, 1.6],
            sens: [-1, -0.06, 0.1],
            vitesse: 4.5,
            nombre: 60,
            longueur: 0.3,
          })
          .position.set(0.4, 1.25, 0.1);
      return { ancres };
    },
    apresCamera(plan, t, camera, ambiance) {
      autourDuSujet(ambiance, camera);
    },
  };
}
