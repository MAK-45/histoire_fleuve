// Petites aides pour écrire du HTML sans jamais y glisser de texte non échappé.

/** el("button", { class: "x", onclick: f }, "texte", autreElement) */
export function el(nom, attributs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [cle, v] of Object.entries(attributs)) {
    if (v === null || v === undefined || v === false) continue;
    if (cle.startsWith("on")) e.addEventListener(cle.slice(2), v);
    else if (cle === "style") e.style.cssText = v;
    else e.setAttribute(cle, v === true ? "" : v);
  }
  e.append(...enfants.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return e;
}

const TRACES = {
  agrandir: "M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6",
  fermer: "M5 5l14 14M19 5L5 19",
  avant: "M9 5l7 7-7 7",
  arriere: "M15 5l-7 7 7 7",
  lecture: "M7 4.5v15l12-7.5z",
  pause: "M8 5v14M16 5v14",
  explorer:
    "M12 3v18M3 12h18M12 3l-2.5 3M12 3l2.5 3M12 21l-2.5-3M12 21l2.5-3M3 12l3-2.5M3 12l3 2.5M21 12l-3-2.5M21 12l-3 2.5",
  cinema: "M3 6h18v12H3zM3 10h18M7 6l-2 4M12 6l-2 4M17 6l-2 4",
  histoire: "M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14",
  assets: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  chercher: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21",
};

/** Pictogramme décoratif, dessiné au trait. */
export function picto(nom) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("aria-hidden", "true");
  const p = document.createElementNS(s.namespaceURI, "path");
  p.setAttribute("d", TRACES[nom]);
  if (nom === "lecture") p.setAttribute("fill", "currentColor");
  s.append(p);
  return s;
}
