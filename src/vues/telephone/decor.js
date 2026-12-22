/** Proposition 4. L'écran reste en place : faire défiler peint l'image suivante par-dessus. Le texte est peint dans le décor lui-même. */
import { MARGE } from '../../histoire/telephone/tournage.js';
import { peindreMots } from '../../histoire/telephone/lettres.js';
import { calme, h, soigner } from '../dom.js';
import { Recouvrement } from './pinceau.js';

const DUREE = 1.3;

export default {
  id: 'decor',
  nom: 'Dans le décor',
  resume: 'Le texte est peint sur les murs, dans le ciel, au plafond. Faire défiler peint l’image suivante par-dessus, coup de pinceau après coup de pinceau.',
  parPages: true,
  /** Temps d'un passage à la molette ou au clavier, en millisecondes. */
  passage: 1100,
  vue(d, plan) {
    const texte = [plan.texte].flat().filter(Boolean).map(soigner).join(' ');
    return {
      cadre: d.decor.cadre ?? d.cadre,
      marge: MARGE,
      cadence: 60,
      async ajuster(p) {
        await (d.decor.ajuster ?? d.ajuster)?.(p);
        if (!texte) return;
        const mots = await peindreMots(p, texte, d.decor.mots);
        mots.ecrire(1);
        p.mots = mots;
      },
    };
  },

  composer({ ruban, vignettes }) {
    const compo = h('canvas.tel-passage', { 'aria-hidden': 'true' });
    const couches = vignettes.map((v) => h('div.tel-couche', {}, v.boite));
    const scene = h('div.tel-scene', {}, couches, compo);
    const bornes = vignettes.map((v) => h('section.tel-borne', {}, h('p.lecteur', {}, [v.plan.texte].flat().filter(Boolean).join(' '))));
    ruban.append(h('div.tel-piste', {}, scene, h('div', {}, bornes)));
    const recouvrements = vignettes.map((v) => new Recouvrement(`${v.scene}/${v.plan.id}`));
    const g = compo.getContext('2d');
    /** Images dont le texte a déjà été vu : il ne se réécrit pas. */
    const lues = new Set([0]);
    let etat = { base: -1, part: 0 };
    let boucle = 0;

    // Les mots se peignent quand on arrive sur l'image.
    vignettes.forEach((v, i) => {
      v.surImage = (p, t) => p.mots?.ecrire(lues.has(i) || v.st.pause ? 1 : (t - 0.15) / DUREE);
    });

    /** Dessine l'image suivante, vivante si elle est prête, sinon son affiche, à travers les coups déjà posés. */
    function composer() {
      const { base, part } = etat;
      const v = vignettes[base + 1];
      const [cw, ch] = [compo.clientWidth, compo.clientHeight];
      const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      const [w, haut] = [Math.round(cw * dpr), Math.round(ch * dpr)];
      if (compo.width !== w || compo.height !== haut) [compo.width, compo.height] = [w, haut];
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, w, haut);
      if (!v || part <= 0) return;
      if (calme()) {
        g.globalAlpha = part;
        g.fillRect(0, 0, w, haut);
        g.globalAlpha = 1;
      } else {
        g.fillStyle = '#000';
        recouvrements[base + 1].dessiner(g, w, haut, part);
      }
      g.globalCompositeOperation = 'source-in';
      if (v.plateau && v.toile.width) g.drawImage(v.toile, 0, 0, w, haut);
      else if (v.fixe.naturalWidth) {
        const [l, k] = [(v.fixe.offsetWidth / cw) * w, (v.fixe.offsetHeight / ch) * haut];
        g.drawImage(v.fixe, (w - l) / 2, (haut - k) / 2, l, k);
      } else g.fillRect(0, 0, w, haut);
    }

    function tourner() {
      boucle = 0;
      composer();
      if (etat.part > 0 && etat.part < 1) boucle = requestAnimationFrame(tourner);
    }

    return {
      reperes: bornes,
      maj({ y, H }) {
        const x = Math.max(0, Math.min(vignettes.length - 1, y / Math.max(1, H)));
        // Au repos, une image seule : un demi-pixel d'écart ne compte pas.
        const base = Math.min(vignettes.length - 1, Math.floor(x + 0.002));
        const part = Math.max(0, x - base) < 0.004 ? 0 : x - base;
        etat = { base, part };
        couches.forEach((c, i) => {
          c.dataset.place = i === base ? 'dessous' : i === base + 1 && part > 0 ? 'attente' : 'loin';
          const { prise } = vignettes[i];
          if (prise) prise.suspendue = c.dataset.place === 'loin';
        });
        // Une affiche montre déjà son texte : le plateau, s'il arrive ensuite, le montre entier.
        for (const i of part > 0 ? [base, base + 1] : [base]) if (!vignettes[i].plateau) lues.add(i);
        if (!boucle) tourner();
      },
      /** Une image rangée loin des yeux réécrira son texte au retour. */
      changer(v) {
        const i = vignettes.indexOf(v);
        if (!v.plateau && couches[i].dataset.place === 'loin') lues.delete(i);
      },
      liberer: () => cancelAnimationFrame(boucle),
    };
  },
};
