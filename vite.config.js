import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

/** npm run livre : réunit la page, les scripts, les polices et le texte dans un seul fichier HTML. */
function unSeulFichier() {
  let sortie;
  return {
    name: "un-seul-fichier",
    configResolved: (c) => {
      sortie = resolve(c.root, c.build.outDir);
    },
    closeBundle() {
      const chemin = resolve(sortie, "index.html");
      const lire = (f) => readFileSync(resolve(sortie, f), "utf8");
      const html = readFileSync(chemin, "utf8")
        .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, f) => `<style>${lire(f)}</style>`)
        .replace(
          /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g,
          (_, f) => `<script type="module">${lire(f).replace(/<\/(script)/gi, "<\\/$1")}</script>`,
        );
      writeFileSync(chemin, html);
      rmSync(resolve(sortie, "assets"), { recursive: true, force: true });
    },
  };
}

export default defineConfig(({ mode }) => {
  const livre = mode === "livre";
  return {
    base: "./",
    build: {
      target: "es2022",
      chunkSizeWarningLimit: 2500,
      ...(livre && {
        outDir: "dist/livre",
        assetsInlineLimit: Number.MAX_SAFE_INTEGER,
        cssCodeSplit: false,
        modulePreload: false,
        rolldownOptions: { output: { codeSplitting: false } },
      }),
    },
    plugins: livre ? [unSeulFichier()] : [],
  };
});
