// Le studio : un seul moteur de rendu WebGL pour toutes les cases.
// Chaque case est un canvas 2D ordinaire ; le studio dessine la vue hors écran
// puis la recopie. Aucun décalage au défilement, et une case hors champ garde
// sa dernière image.

import {
  DepthTexture,
  HalfFloatType,
  Mesh,
  NoToneMapping,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  UnsignedByteType,
  UnsignedIntType,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { AMBIANCE, matiereEncrage, regler } from "./encrage.js";
import { CALQUE_EFFETS, communs } from "./matieres.js";

export class Studio {
  constructor({ echantillons = 4 } = {}) {
    this.toile = document.createElement("canvas");
    const contexte = this.toile.getContext("webgl2", {
      antialias: true, // lisse les effets, dessinés directement sur la toile
      alpha: false,
      powerPreference: "high-performance",
    });
    if (!contexte) throw new Error("WebGL 2 indisponible");
    this.renderer = new WebGLRenderer({
      canvas: this.toile,
      context: contexte,
    });
    this.renderer.setPixelRatio(1);
    this.renderer.autoClear = false;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.echantillons = echantillons;
    this.cibles = new Map();
    this.largeur = 0;
    this.hauteur = 0;
    this.encrage = matiereEncrage();
    this.ecran = new Scene();
    this.ecran.add(new Mesh(new PlaneGeometry(2, 2), this.encrage));
    this.camEcran = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    communs.uRT.value = new Vector2();
    communs.uVue.value = new Vector2();
    communs.uBrume.value = new Vector3();
  }

  // Quelques tailles de tampon suffisent : on évite de réallouer à chaque case.
  #cible(l, h) {
    const arrondi = (n, p) => Math.ceil(n / p) * p;
    const L = arrondi(l, 512);
    const H = arrondi(h, 384);
    const cle = `${L}x${H}`;
    let rt = this.cibles.get(cle);
    if (rt) {
      this.cibles.delete(cle);
      this.cibles.set(cle, rt);
      return rt;
    }
    if (this.cibles.size >= 5) {
      const [vieille, cible] = this.cibles.entries().next().value;
      cible.depthTexture.dispose();
      cible.dispose();
      this.cibles.delete(vieille);
    }
    rt = new WebGLRenderTarget(L, H, {
      count: 2,
      samples: this.echantillons,
      type: HalfFloatType,
      depthTexture: new DepthTexture(L, H, UnsignedIntType),
    });
    rt.textures[1].type = UnsignedByteType;
    this.cibles.set(cle, rt);
    return rt;
  }

  /** Prépare les matières d'une vue pendant que la page continue de vivre. */
  async prechauffer({ scene, camera }) {
    const { renderer } = this;
    renderer.setRenderTarget(this.#cible(512, 384));
    const dessin = renderer.compileAsync(scene, camera);
    renderer.setRenderTarget(null);
    const effets = renderer.compileAsync(scene, camera);
    await Promise.all([dessin, effets]);
  }

  /**
   * Dessine une vue dans un canvas 2D.
   *   vue = { scene, camera, ambiance, t, fondu, fige }
   *   px  = pixels d'écran par pixel CSS (épaisseur des traits)
   */
  rendre(vue, canvas, { px = 1 } = {}) {
    const l = canvas.width;
    const h = canvas.height;
    if (l < 2 || h < 2) return;
    const { renderer, encrage } = this;
    const { scene, camera, t = 0 } = vue;
    if (l > this.largeur || h > this.hauteur) {
      this.largeur = Math.max(l, this.largeur);
      this.hauteur = Math.max(h, this.hauteur);
      renderer.setSize(this.largeur, this.hauteur, false);
    }
    const rt = this.#cible(l, h);
    const a = { ...AMBIANCE, ...vue.ambiance };

    // 1. Rendu opaque : couleur, trait, profondeur.
    rt.viewport.set(0, 0, l, h);
    rt.scissor.set(0, 0, l, h);
    rt.scissorTest = true;
    camera.layers.set(0);
    renderer.shadowMap.autoUpdate = true;
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(scene, camera);

    // 2. Encrage vers la toile.
    const u = encrage.uniforms;
    regler(u, a);
    u.tCouleur.value = communs.tCouleur.value = rt.textures[0];
    u.tTrait.value = rt.textures[1];
    u.tProfondeur.value = communs.tProfondeur.value = rt.depthTexture;
    u.uRT.value.set(rt.width, rt.height);
    u.uVue.value.set(l, h);
    const tan = Math.tan((camera.getEffectiveFOV() * Math.PI) / 360);
    u.uTan.value.set(tan * camera.aspect, tan);
    u.uOrient.value.setFromMatrix4(camera.matrixWorld);
    u.uPx.value = px;
    u.uProche.value = camera.near;
    u.uLoin.value = camera.far;
    u.uGraine.value = vue.fige ? 3 : (Math.floor(t * 8) % 64) * 5.13;
    u.uVitesseTemps.value = t * a.vitesseRythme;
    u.uFondu.value = vue.fondu ?? 0;
    u.uFonduTeinte.value.set(vue.teinteFondu ?? "#f4f4f1");
    renderer.setRenderTarget(null);
    renderer.setViewport(0, 0, l, h);
    renderer.setScissor(0, 0, l, h);
    renderer.setScissorTest(true);
    renderer.render(this.ecran, this.camEcran);

    // 3. Effets lumineux, par-dessus le dessin.
    communs.uRT.value.copy(u.uRT.value);
    communs.uVue.value.copy(u.uVue.value);
    communs.uBrume.value.copy(u.uBrume.value);
    communs.uProche.value = camera.near;
    communs.uLoin.value = camera.far;
    communs.uTemps.value = t;
    communs.uPx.value = px;
    if (!(vue.fondu >= 1)) {
      camera.layers.set(CALQUE_EFFETS);
      renderer.shadowMap.autoUpdate = false;
      renderer.render(scene, camera);
      camera.layers.set(0);
    }

    // 4. Copie dans la case.
    const ctx = (canvas.contexte2d ??= canvas.getContext("2d", {
      alpha: false,
    }));
    ctx.drawImage(this.toile, 0, this.hauteur - h, l, h, 0, 0, l, h);
  }
}
