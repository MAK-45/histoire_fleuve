import test from "node:test";
import assert from "node:assert/strict";
import { factories, animate } from "./src/assets.js";
import demo from "./src/demo.js";
import pages from "./src/pages.json" with { type: "json" };
import catalog from "./src/catalog.json" with { type: "json" };
import characters from "./src/characters.json" with { type: "json" };
test("catalogue complet, modèles et variantes valides", () => {
  assert.deepEqual(
    catalog.map((a) => a.id).sort(),
    Object.keys(factories).sort(),
  );
  for (const { id, tags, character } of catalog) {
    assert.ok(tags.length);
    for (const variant of character
      ? Object.keys(characters[character].variants)
      : [undefined]) {
      const mesh = factories[id](variant);
      assert.ok(mesh.count > 0);
      animate(id, mesh, 1);
      mesh.computeBoundingBox();
      assert.ok(!mesh.boundingBox.isEmpty());
    }
  }
});
test("pages et références", () => {
  for (const page of [...demo, ...pages]) {
    assert.ok(page.title && page.text && page.alt && page.assets.length);
    if (pages.includes(page)) assert.ok(page.source && page.chapter);
    for (const ref of page.assets) {
      const item = catalog.find((a) => a.id === (ref.id ?? ref));
      assert.ok(item);
      if (item.character)
        assert.ok(characters[item.character].variants[ref.variant ?? "base"]);
    }
  }
});
