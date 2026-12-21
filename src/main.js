import characters from "./characters.json";
import "./style.css";
import * as T from "three";
import { factories, animate } from "./assets.js";
import catalog from "./catalog.json";
import pages from "./pages.json";
import demo from "./demo.js";
const $ = (s) => document.querySelector(s);
const book = pages.length ? pages : demo;
let index = 0,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
  time = 0;
const canvas = $("canvas");
const scene = new T.Scene();
scene.background = new T.Color(0x484572);
const camera = new T.OrthographicCamera(0, 480, 0, -180, 1, 200);
camera.position.z = 100;
const renderer = canvas.getContext("webgl2")
  ? new T.WebGLRenderer({ canvas })
  : null;
renderer?.setSize(480, 180, false);
if (!renderer) {
  canvas.replaceWith(
    "Illustration indisponible. Activez WebGL 2 pour la voir.",
  );
  $("#pause").hidden = true;
}
const models = new Map();
function render(ids, t) {
  if (!renderer) return;
  scene.clear();
  for (const ref of ids) {
    const { id, variant } = typeof ref === "string" ? { id: ref } : ref;
    const key = JSON.stringify(ref);
    if (!models.has(key)) models.set(key, factories[id](variant));
    const mesh = models.get(key);
    animate(id, mesh, t);
    scene.add(mesh);
  }
  renderer.render(scene, camera);
}
const timer = new T.Timer();
timer.connect(document);
function frame(now) {
  timer.update(now);
  time += Math.min(0.08, timer.getDelta());
  render(book[index].assets, time);
}
function playback() {
  $("#pause").textContent = paused ? "▶  Animer" : "Ⅱ  Pause";
  renderer?.setAnimationLoop(paused || $("#reader").hidden ? null : frame);
}
function show(i) {
  if (!book[i]) return;
  index = i;
  const page = book[i];
  $("#label").textContent = pages.length ? page.chapter : "Hors récit · Démo";
  $("#title").textContent = page.title;
  $("#prose").textContent = page.text;
  canvas.setAttribute("aria-label", page.alt);
  $("#counter").textContent = [i + 1, book.length]
    .map((n) => String(n).padStart(2, "0"))
    .join(" / ");
  $("#prev").disabled = !i;
  $("#next").disabled = i === book.length - 1;
  render(page.assets, time);
}
const normalize = (s) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const previews = new Map();
function search() {
  const grid = $("#grid");
  grid.replaceChildren();
  for (const item of catalog) {
    if (
      !normalize($("input").value)
        .split(/\s+/)
        .every((word) =>
          normalize(Object.values(item).join(" ")).includes(word),
        )
    )
      continue;
    const card = document.createElement("figure");
    if (renderer) {
      if (!previews.has(item.id)) {
        if (item.character || item.id === "van") {
          camera.zoom = 4;
          camera.position.set(item.character ? 43 : -8, -45, 100);
          camera.updateProjectionMatrix();
        }
        render([item.id], 0);
        previews.set(item.id, canvas.toDataURL());
        camera.zoom = 1;
        camera.position.set(0, 0, 100);
        camera.updateProjectionMatrix();
      }
      const img = new Image();
      img.alt = item.name;
      img.src = previews.get(item.id);
      card.append(img);
      if (item.character) {
        for (const variant of Object.keys(
          characters[item.character].variants,
        )) {
          const btn = document.createElement("button");
          btn.textContent = variant;
          btn.onclick = () => {
            camera.zoom = 4;
            camera.position.set(43, -45, 100);
            camera.updateProjectionMatrix();
            render([{ id: item.id, variant }], 0);
            img.src = canvas.toDataURL();
            camera.zoom = 1;
            camera.position.set(0, 0, 100);
            camera.updateProjectionMatrix();
          };
          card.append(btn);
        }
      }
    }
    const caption = document.createElement("figcaption");
    const name = document.createElement("strong"),
      meta = document.createElement("small");
    name.textContent = item.name;
    meta.textContent = item.type + " · " + item.id;
    caption.append(meta, name, item.tags.join(" · "));
    card.append(caption);
    grid.append(card);
  }
  if (!grid.children.length) grid.textContent = "Aucun asset trouvé.";
}
function tab(library) {
  $("#reader").hidden = library;
  $("#shelf").hidden = !library;
  $("#read").setAttribute("aria-pressed", !library);
  $("#library").setAttribute("aria-pressed", library);
  playback();
  if (library) search();
  else show(index);
}
$("#library").onclick = () => tab(true);
$("#read").onclick = () => tab(false);
$("input").oninput = search;
$("#pause").onclick = () => {
  paused = !paused;
  playback();
};
$("#next").onclick = () => show(index + 1);
$("#prev").onclick = () => show(index - 1);
$("#expand").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
document.addEventListener("keydown", (e) => {
  if ($("#reader").hidden) return;
  if (e.key === "ArrowRight") show(index + 1);
  if (e.key === "ArrowLeft") show(index - 1);
});
tab(false);
