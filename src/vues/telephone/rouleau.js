/** Proposition 3. Un rouleau de toile : les images s'y peignent à mesure qu'on descend, le texte s'écrit à l'encre là où la toile reste nue. */
import { creerAlea } from '../../moteur/alea.js';
import { calme, h } from '../dom.js';
import { paragraphe, paroles } from './phrase.js';
import { Toile } from './pinceau.js';

const ECRU = '#eee6d6';
const TRAME = 96;
const borner = (x) => Math.min(1, Math.max(0, x));

/** Un carré de toile brute : des fils croisés, à peine visibles, qui se raccordent d'un carré à l'autre. */
function tisser() {
  const c = document.createElement('canvas');
  c.width = c.height = TRAME * 2;
  const g = c.getContext('2d');
  const r = creerAlea('toile-ecrue');
  g.fillStyle = ECRU;
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < TRAME; i++) {
    g.fillStyle = `rgb(94 74 44 / ${r.entre(0.015, 0.075).toFixed(3)})`;
    g.fillRect(i * 2, 0, 1, c.height);
    g.fillStyle = `rgb(94 74 44 / ${r.entre(0.015, 0.075).toFixed(3)})`;
    g.fillRect(0, i * 2, c.width, 1);
  }
  return c;
}

/**
 * Bords de la peinture à chaque hauteur v (de 0 à 1) : toute la largeur, sauf autour du texte, où la toile reste nue.
 * Mesurés sur le texte tel qu'il est mis en page : aucune ligne ne passe jamais sur l'image, quel que soit l'écran.
 */
function bordsAutour(texte, w, h, enHaut) {
  const jeu = w * 0.05;
  const mots = [...texte.querySelectorAll('span')];
  const droite = (texte.offsetLeft + Math.max(...mots.map((m) => m.offsetLeft + m.offsetWidth)) + jeu * 1.6) / w;
  const gauche = (texte.offsetLeft - jeu * 1.6) / w;
  const limite = enHaut ? texte.offsetTop + texte.offsetHeight + jeu : texte.offsetTop - jeu;
  // Le texte laisse de la place à droite ou à gauche : la peinture descend de ce côté.
  const aDroite = 1 - droite > gauche;
  return (v) => {
    if (v < 0.03 || v > 0.965) return null;
    const coin = borner(1 - Math.min(v, 1 - v) / 0.09);
    const b = [-0.06 + 0.12 * coin, 1.06 - 0.1 * coin];
    const dedans = borner(1 + (enHaut ? limite - v * h : v * h - limite) / (w * 0.15));
    if (aDroite) b[0] += (droite - b[0]) * dedans;
    else b[1] += (gauche - b[1]) * dedans;
    return b[1] - b[0] > 0.07 ? b : null;
  };
}

/** Les paragraphes d'un plan. Une parole qui se détache a le sien, plus grand, à l'encre rouge. */
function phrases(plan, detacher) {
  const textes = [plan.texte].flat().filter(Boolean);
  if (!detacher) return textes.map(paragraphe);
  return textes.flatMap(paroles).map((m) => {
    const p = paragraphe(m.parole ? `« ${m.texte} »` : m.texte);
    p.classList.toggle('tel-dite', m.parole);
    return p;
  });
}

export default {
  id: 'rouleau',
  nom: 'Rouleau peint',
  resume: 'Une longue toile. Les images s’y peignent à mesure que tu descends, et le texte s’écrit à l’encre là où la toile reste nue.',
  parPages: false,
  vue: (d) => ({ cadre: { ampleur: 0.07, ...(d.rouleau.cadre ?? d.cadre) }, ajuster: d.ajuster, format: d.rouleau.format }),

  composer({ ruban, vignettes, donnees }) {
    const trame = tisser();
    const blocs = vignettes.map((v) => {
      const d = donnees[v.plan.id].rouleau;
      const enHaut = d.texte.haut !== undefined;
      const bache = h('canvas.tel-bache', { 'aria-hidden': 'true' });
      const texte = h(
        'div.tel-encre',
        { style: { left: `${d.texte.x}cqw`, width: `${d.texte.l}cqw`, [enHaut ? 'top' : 'bottom']: `${d.texte.haut ?? d.texte.bas}cqw` } },
        phrases(v.plan, d.texte.parole),
      );
      const bloc = h('section.tel-toile', { style: { '--format': String(d.format), '--haut': `${d.avant ?? 0}cqw` } }, v.boite, bache, texte);
      return {
        bloc,
        bache,
        texte,
        enHaut,
        graine: `${v.scene}/${v.plan.id}`,
        rangs: Math.round(16 / d.format),
        mots: [...texte.querySelectorAll('span')],
        lignes: [],
        toile: null,
        fait: -1,
        elan: 1,
        tire: null,
      };
    });
    const bande = h(
      'div.tel-bande-r',
      {},
      blocs.map((b) => b.bloc),
    );
    // La toile brute continue sous la fin de la lecture.
    ruban.style.setProperty('--trame', `url(${trame.toDataURL()})`);
    ruban.style.setProperty('--maille', `${TRAME}px`);
    ruban.append(bande);

    /** Toile brute partout, sauf là où l'on a peint : l'image vivante, dessous, paraît dans les coups. */
    function tendre(b, q) {
      const g = b.bache.getContext('2d');
      const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      const [w, haut] = [b.bloc.clientWidth, q.h];
      const [W, H] = [Math.round(w * dpr), Math.round(haut * dpr)];
      if (b.bache.width !== W || b.bache.height !== H) [b.bache.width, b.bache.height] = [W, H];
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over';
      const motif = g.createPattern(trame, 'repeat');
      motif.setTransform(new DOMMatrix([dpr / 2, 0, 0, dpr / 2, -b.bloc.offsetLeft * dpr, -q.haut * dpr]));
      g.fillStyle = motif;
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'destination-out';
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = '#000';
      // Chaque rang se peint quand il monte dans le bas de l'écran.
      b.toile.dessiner(g, w, haut, (v) => borner((b.fait - v * haut) / b.elan));
    }

    return {
      reperes: blocs.map((b) => b.bloc),
      mesurer(places) {
        blocs.forEach((b, i) => {
          b.toile = new Toile(b.graine, { rangs: b.rangs, bords: bordsAutour(b.texte, b.bloc.clientWidth, places[i].h, b.enHaut) });
          b.tire = null;
          // Ligne par ligne, et dans une ligne mot après mot : jamais une phrase coupée au milieu d'une ligne.
          b.lignes = [];
          for (const m of b.mots) {
            const l = b.lignes.at(-1);
            if (l && Math.abs(l.y - m.offsetTop) < m.offsetHeight / 2) l.mots.push(m);
            else b.lignes.push({ y: m.offsetTop, mots: [m] });
          }
          for (const l of b.lignes) l.mots.forEach((m, k) => m.style.setProperty('transition-delay', `${k * 55}ms`));
        });
      },
      maj({ y, H, places }) {
        places.forEach((q, i) => {
          const b = blocs[i];
          const proche = q.haut < y + H * 1.6 && q.haut + q.h > y - H * 0.6;
          if (!proche) {
            if (b.bache.width) b.bache.width = b.bache.height = 0;
            b.tire = null;
            return;
          }
          b.elan = H * 0.3;
          // On ne dépeint pas en remontant.
          const atteint = calme() ? Infinity : y + H * 0.97 - q.haut;
          if (atteint > b.fait) b.fait = Math.min(atteint, q.h + b.elan + 1);
          const cle = Math.round(b.fait);
          if (cle !== b.tire) {
            b.tire = cle;
            tendre(b, q);
          }
          const encre = y + H * 0.88 - q.haut - b.texte.offsetTop;
          for (const l of b.lignes) if (encre > l.y) for (const m of l.mots) m.dataset.ecrit = '';
          if (calme()) return;
          const milieu = (q.haut + q.h / 2 - (y + H / 2)) / ((H + q.h) / 2);
          if (Math.abs(milieu) <= 1) vignettes[i].vise.y = -milieu;
        });
      },
      liberer() {},
    };
  },
};
