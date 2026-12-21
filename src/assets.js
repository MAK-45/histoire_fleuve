import characters from "./characters.json" with { type: "json" };
import * as T from "three";

// Coordinates in illustration pixels, measured from the top left.
function batch(draw) {
  const blocks = [];
  draw((x, y, w, h, color, z = 0) => blocks.push([x, y, w, h, color, z]));
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial(),
    blocks.length,
  );
  blocks.forEach(([x, y, w, h, c, z], i) => {
    mesh.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(w, h, 1)
        .setPosition(Math.round(x) + w / 2, -Math.round(y) - h / 2, z),
    );
    mesh.setColorAt(i, new T.Color(c));
  });
  return mesh;
}
function random(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
function sky() {
  return batch((b) => {
    const rand = random(55);
    for (let y = 0; y < 180; y++) {
      let c = new T.Color(0x484892)
        .lerp(new T.Color(0xe579a2), Math.min(y / 60, 1))
        .lerp(new T.Color(0xffbf78), Math.max(0, (y - 60) / 40));
      b(0, y, 480, 1, c);
    }
    for (let i = 0; i < 96; i++) {
      let x = rand() * 480,
        y = rand() * 55;
      b(x, y, 1, 1, 0xffefcd, 1);
      if (i % 11 === 0) {
        b(x - 1, y, 3, 1, 0xffefcd, 1);
        b(x, y - 1, 1, 3, 0xffefcd, 1);
      }
    }
    for (let i = 0; i < 24; i++) {
      let x = rand() * 480,
        y = 19 + rand() * 55;
      for (let j = 0; j < 7; j++)
        b(
          x + rand() * 43,
          y - rand() * 5,
          4 + Math.floor(rand() * 27),
          1 + Math.floor(rand() * 3),
          j < 5 ? 0xd37ea9 : 0xffabad,
          2 + j,
        );
    }
    for (let i = -21; i <= 21; i++) {
      const w = Math.round(Math.sqrt(462 - i * i));
      b(320 - w, 68 + i, w * 2, 1, i < 6 ? 0xfff1bc : 0xffd690, 12);
    }
  });
}
function lake() {
  return batch((b) => {
    const rand = random(42);
    for (let x = 0; x < 480; x += 2) {
      for (let j = 0; j < 3; j++) {
        let height = 0;
        for (const [p, h] of [
          [
            [36, 54],
            [114, 66],
            [152, 49],
            [241, 38],
            [416, 55],
            [462, 70],
          ],
          [
            [20, 65],
            [174, 35],
            [380, 31],
            [455, 53],
          ],
          [
            [57, 40],
            [126, 24],
            [420, 32],
          ],
        ][j]) {
          height = Math.max(
            height,
            h - Math.abs(x - p) * [0.68, 0.46, 0.39][j],
          );
        }
        let y = Math.round(
          105 - height + 3 * Math.sin(x * 0.17 + j) + rand() * 3,
        );
        if (y >= 108) continue;
        b(x, y, 2, 109 - y, [0xa26192, 0x684d88, 0x423e73][j], 14 + j * 2);
        if (!j && height > 40)
          b(x, y, 2, Math.ceil(rand() * 7 + (height - 40) / 5), 0xffadad, 15);
        if (j === 2 && height > 6) b(x, y - rand() * 6, 1, 7, 0x423e73, 19);
      }
    }
    b(0, 105, 480, 43, 0x79609b, 20);
    for (let i = 0; i < 400; i++)
      b(
        rand() * 480,
        105 + rand() * 40,
        Math.ceil(rand() * 22),
        1,
        i % 2 ? 0xb076a2 : 0x58518a,
        21,
      );
    for (let i = 0; i < 100; i++)
      b(
        285 + rand() * 55,
        105 + rand() * 34,
        Math.ceil(rand() * 25),
        1,
        i % 3 ? 0xffb090 : 0xffdc98,
        22,
      );
  });
}
function pines() {
  return batch((b) => {
    let rand = random(90);
    for (let offset of [0, 480])
      for (let [x, h] of [
        [4, 146],
        [39, 104],
        [63, 76],
        [94, 48],
        [134, 28],
        [370, 39],
        [407, 75],
        [435, 120],
        [470, 100],
      ]) {
        x += offset;
        b(x - 2, 146 - h, 4, h, 0x191c40, 25);
        for (let y = 0; y < h * 0.88; y += 2) {
          const w = Math.ceil(
            1 + ((y % (h * 0.19)) + y * 0.32) * 0.49 + rand() * 3,
          );
          b(x - w, 146 - h + y, w * 2, 3, 0x191c40, 26);
          b(x + w - 2, 146 - h + y, 2, 2, 0x35305b, 27);
        }
      }
  });
}
function road() {
  return batch((b) => {
    b(0, 140, 960, 40, 0x181934, 28);
    b(0, 146, 960, 13, 0x504465, 29);
    b(0, 146, 960, 1, 0xe39fa0, 30);
    const rand = random(7);
    for (let x = 0; x < 960; x += 48) {
      b(x, 155, 25, 1, 0xffca99, 30);
      b(x, 133, 2, 10, 0x30274b, 30);
      b(x, 133, 2, 2, 0xffdf9a, 31);
    }
    for (let i = 0; i < 550; i++) {
      let x = rand() * 480,
        y = 160 + rand() * 19;
      for (let d of [0, 480])
        b(x + d, y, Math.ceil(rand() * 7), 2, i % 8 ? 0x342e55 : 0xb66080, 30);
    }
  });
}
function van() {
  const rows = [
    "       kkkkkkk kkkkkk",
    "       obbbbbo occcco",
    "     kkkkkkkkkkkkkkkkkk",
    "   wwwwwwwwwwwwwwwwwwwww",
    "  wwwwwwwwwwwwwwwwwwwwwww",
    "  wddddddwdddddwdddddwdddw",
    "  wdhhdddwddhhdwddhhdwddhdw",
    "  wdhddddwdhhddwdhhddwdddhw",
    "  wddddddwdddddwdddddwdddddw",
    "  wwwwwwwwwwwwwwwwwwwwwwwwww",
    "  roooooooooooooooooooooooooo",
    "  rooooooooookkooooookkooooyy",
    "  roooookkkoooooooooookkkooyy",
    "  bbbbkkkkkbbbbbbbbbbkkkkkbbb",
    " kkkkkkkwkkkkkkkkkkkkkkwkkkkkk",
    "      kkwkk          kkwkk",
    "       kkk            kkk",
  ];
  const colors = {
    k: 0x171630,
    w: 0xffe6bc,
    o: 0xff7846,
    b: 0xb44235,
    d: 0x283051,
    h: 0x526088,
    y: 0xffffb0,
    r: 0xff2746,
    c: 0x599090,
  };
  return batch((b) => {
    rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch !== " ") b(202 + x * 2, 118 + y * 2, 2, 2, colors[ch], 36);
      }),
    );
    for (let i = 0; i < 4; i++) b(260, 141 + i, 10 + i * 7, 1, 0xffce88, 35);
  });
}
function rain() {
  return batch((b) => {
    let rand = random(8);
    for (let i = 0; i < 460; i++) {
      const x = rand() * 480,
        y = rand() * 180;
      for (let d of [-180, 0])
        b(x, y + d, 1, Math.ceil(rand() * 4), i % 2 ? 0xb8bbdf : 0x807eae, 40);
    }
  });
}
export const factories = { sky, lake, pines, road, van, rain, walker };
export function animate(id, mesh, t) {
  if (id === "road" || id === "pines")
    mesh.position.x = -Math.floor((t * (id === "road" ? 90 : 12)) % 480);
  if (id === "van") mesh.position.y = Math.round(0.6 * Math.sin(t * 7));
  if (id === "rain") mesh.position.y = -Math.floor((t * 135) % 180);
}

function walker(variant = "base") {
  const palette = {
    h: 0x432338,
    s: 0xffbb8c,
    e: 0x1d1636,
    j: characters["demo-walker"].variants[variant].coat,
    p: 0x31304c,
    w: 0xffe6c6,
  };
  const sprite = [
    "  hhhhh ",
    " hhhhhhh",
    " hhsshhh",
    " hhsssse",
    " hhsssss",
    " hhhsss ",
    "  wwww  ",
    " jjjjjj ",
    " jjjjjj ",
    " jsjjjs ",
    " jjjjjj ",
    "  pp pp ",
    "  pp pp ",
    "  ee ee ",
    "  eeeeee",
  ];
  return batch((b) =>
    sprite.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch !== " ") b(275 + x * 2, 122 + y * 2, 2, 2, palette[ch], 38);
      }),
    ),
  );
}
