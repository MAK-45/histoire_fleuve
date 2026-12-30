/** Un geste terminé vaut au plus une image, quelle que soit sa longueur. */
export function sensDuGeste(dx, dy, hauteur) {
  const seuil = Math.max(32, Math.min(64, hauteur * 0.065));
  return Math.abs(dy) >= seuil && Math.abs(dy) > Math.abs(dx) * 1.25 ? -Math.sign(dy) : 0;
}

export function feuilleter(zone, changer) {
  let debut;
  zone.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button,select')) {
      debut = null;
      return;
    }
    debut = e;
    zone.setPointerCapture(e.pointerId);
  });
  zone.addEventListener('pointercancel', () => (debut = null));
  zone.addEventListener('pointerup', (e) => {
    if (debut?.pointerId !== e.pointerId) return;
    const sens = sensDuGeste(e.clientX - debut.clientX, e.clientY - debut.clientY, zone.clientHeight);
    debut = null;
    if (sens && !String(getSelection())) changer(sens);
  });
  // Un pavé tactile envoie une rafale de mouvements, puis une traîne inertielle.
  let dernier = -Infinity,
    cumul = 0,
    tourne = false;
  zone.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (e.timeStamp - dernier > 180) {
        cumul = 0;
        tourne = false;
      }
      dernier = e.timeStamp;
      cumul += e.deltaY * [1, 16, zone.clientHeight][e.deltaMode];
      if (!tourne && Math.abs(cumul) >= 32) {
        tourne = true;
        changer(Math.sign(cumul));
      }
    },
    { passive: false },
  );
  zone.closest('dialog').addEventListener('keydown', (e) => {
    if (e.target.closest('select') || e.altKey || e.ctrlKey || e.metaKey) return;
    const sens = { ArrowUp: -1, ArrowLeft: -1, PageUp: -1, ArrowDown: 1, ArrowRight: 1, PageDown: 1 }[e.key];
    if (!sens) return;
    e.preventDefault();
    if (!e.repeat) changer(sens);
  });
}
