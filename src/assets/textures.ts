import Phaser from "phaser";

// The one place that draws art. Swap this file for loaded sprite sheets later; scenes only use the keys below.

export const TILE = 16;
export const VIEW_W = 320;
export const VIEW_H = 180;

export const Tex = {
  catIdle: ["cat-idle-0", "cat-idle-1"],
  catWalk: ["cat-walk-0", "cat-walk-1", "cat-walk-2", "cat-walk-3"],
  catJump: "cat-jump",
  streetTiles: "street-tiles",
  catClimb: ["cat-climb-0", "cat-climb-1"],
  goal: "goal",
  moon: "moon",
  skylineFar: "skyline-far",
  skylineNear: "skyline-near",
  kibble: "kibble",
  heart: "heart",
  heartEmpty: "heart-empty",
  lifeIcon: "life-icon",
  glyph: (c: string) => `glyph-${c}`,
} as const;

// HUD font: 3x5 digits plus 'x'.
const GLYPHS: Record<string, string[]> = {
  "0": ["www", "w.w", "w.w", "w.w", "www"],
  "1": [".w.", "ww.", ".w.", ".w.", "www"],
  "2": ["www", "..w", "www", "w..", "www"],
  "3": ["www", "..w", ".ww", "..w", "www"],
  "4": ["w.w", "w.w", "www", "..w", "..w"],
  "5": ["www", "w..", "www", "..w", "www"],
  "6": ["www", "w..", "www", "w.w", "www"],
  "7": ["www", "..w", ".w.", ".w.", ".w."],
  "8": ["www", "w.w", "www", "w.w", "www"],
  "9": ["www", "w.w", "www", "..w", "www"],
  x: ["...", "w.w", ".w.", "w.w", "..."],
  " ": ["...", "...", "...", "...", "..."],
  C: ["www", "w..", "w..", "w..", "www"],
  E: ["www", "w..", "ww.", "w..", "www"],
  L: ["w..", "w..", "w..", "w..", "www"],
  M: ["w.w", "www", "www", "w.w", "w.w"],
  O: ["www", "w.w", "w.w", "w.w", "www"],
  P: ["www", "w.w", "www", "w..", "w.."],
  T: ["www", ".w.", ".w.", ".w.", ".w."],
  V: ["w.w", "w.w", "w.w", "w.w", ".w."],
};

// Street tileset, one 16x16 tile per index: ground, building wall, roof, wall with drainpipe.
export const StreetTile = { ground: 0, wall: 1, roof: 2, pipe: 3 } as const;
export const CLIMBABLE_TILES: readonly number[] = [StreetTile.wall, StreetTile.roof, StreetTile.pipe];

const PALETTE: Record<string, string> = {
  k: "#121218", // cat body
  o: "#3c3c55", // cat outline, keeps the black cat visible on the night sky
  y: "#ffd400", // eyes
  p: "#e07a9a", // nose
  w: "#f4f1d0", // HUD text
  r: "#e23b4a", // heart
  g: "#4a4a62", // empty heart
  b: "#b87333", // kibble
  B: "#6b3c18", // kibble shade
};

const KIBBLE = ["..bb..", ".bbbb.", "bbbbbB", "bbbbBB", ".bBBB.", "..BB.."];
const HEART = [".r.r.", "rrrrr", "rrrrr", ".rrr.", "..r.."];
const LIFE_ICON = ["o...o", "ok.ko", "okkko", "kykyk", "okkko", ".ooo."];

// Cat frames, 16x16, facing right. '.' is transparent.
const CAT_HEAD = [
  "................",
  "................",
  "..........o...o.",
  ".........oko.oko",
  ".........okkokko",
  ".........okkkkko",
  "........okykkyko",
  "........okkkkpko",
  ".o.....oookkkko.",
];
const CAT_SIT_TAIL = ".ko....okkkkkko.";

const IDLE_0 = [
  ...CAT_HEAD,
  CAT_SIT_TAIL,
  ".ko...okkkkkkko.",
  "..ko.okkkkkkko..",
  "..okokkkkkkkko..",
  "...okkkkkkkkko..",
  "....okkoookko...",
  "....oo....oo....",
];
// Tail flick for the idle loop.
const IDLE_1 = [...IDLE_0.slice(0, 8), "o......oookkkko.", "ko.....okkkkkko.", ...IDLE_0.slice(10)];

const WALK_BODY = [
  "o......oookkkko.",
  ".ooooookkkkkkko.",
  "..okkkkkkkkkkko.",
  "..okkkkkkkkkko..",
  "..okkkkkkkkko...",
];
const WALK_LEGS = [
  ["..oko.....oko...", "..oo......oo....", "................"],
  [".oko.......oko..", ".oo.........oo..", "................"],
  ["...okko..okko...", "....oo....oo....", "................"],
  ["..oko......oko..", "..oo.......oo...", "................"],
];
const WALK = WALK_LEGS.map((legs) => [...CAT_HEAD.slice(0, 8), ...WALK_BODY, ...legs]);
const JUMP = [
  ...CAT_HEAD.slice(0, 8),
  "o......oookkkko.",
  ".oooooookkkkkko.",
  "...okkkkkkkkkko.",
  "..okokkkkkkkko..",
  ".oko.okkkkkoko..",
  ".oo...oo...oko..",
  "............oo..",
  "................",
];

// Climbing, seen from the side with the wall on the right: paws reach up, legs alternate.
const CLIMB_BODY = [
  "..........o.....",
  ".........oko....",
  "......o.okyko...",
  ".....okookkko...",
  "......okkkkkoo..",
  "......okkkkkkko.",
  ".....okkkkkkko..",
  ".....okkkkkkk...",
  ".....okkkkkko...",
  "....okkkkkkko...",
];
const CLIMB = [
  [...CLIMB_BODY, "....okkkkkkkko..", "...oko...okkko..", "..oko.....oo....", "..o.............", "................", "................"],
  [...CLIMB_BODY, "....okkkkkkkko..", "....okko..oko...", ".....oo...oko...", "...........o....", "................", "................"],
];

function drawPixels(scene: Phaser.Scene, key: string, rows: readonly string[]): void {
  const bad = rows.findIndex((r) => r.length !== rows[0].length);
  if (bad >= 0) throw new Error(`texture ${key}: row ${bad} is ${rows[bad].length} wide, expected ${rows[0].length}`);
  const canvas = scene.textures.createCanvas(key, rows[0].length, rows.length);
  if (!canvas) throw new Error(`could not create texture ${key}`);
  const ctx = canvas.getContext();
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === ".") return;
      const color = PALETTE[c];
      if (!color) throw new Error(`texture ${key}: unknown pixel '${c}' at ${x},${y}`);
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  canvas.refresh();
}

function drawWith(scene: Phaser.Scene, key: string, w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void): void {
  const canvas = scene.textures.createCanvas(key, w, h);
  if (!canvas) throw new Error(`could not create texture ${key}`);
  paint(canvas.getContext());
  canvas.refresh();
}

// Deterministic building heights so the skyline looks the same every run.
function skyline(ctx: CanvasRenderingContext2D, w: number, h: number, body: string, windowColor: string, seed: number): void {
  let x = 0;
  let i = seed;
  while (x < w) {
    const bw = 18 + ((i * 7) % 4) * 6;
    const bh = Math.floor(h * 0.35) + ((i * 13) % 5) * Math.floor(h * 0.12);
    ctx.fillStyle = body;
    ctx.fillRect(x, h - bh, bw - 2, bh);
    ctx.fillStyle = windowColor;
    for (let wy = h - bh + 4; wy < h - 4; wy += 6)
      for (let wx = x + 3; wx < x + bw - 5; wx += 5) if ((wx * 3 + wy * 5 + i) % 7 === 0) ctx.fillRect(wx, wy, 2, 2);
    x += bw;
    i++;
  }
}

export function createTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists(Tex.streetTiles)) return;
  [IDLE_0, IDLE_1].forEach((rows, i) => drawPixels(scene, Tex.catIdle[i], rows));
  WALK.forEach((rows, i) => drawPixels(scene, Tex.catWalk[i], rows));
  drawPixels(scene, Tex.catJump, JUMP);
  CLIMB.forEach((rows, i) => drawPixels(scene, Tex.catClimb[i], rows));

  drawWith(scene, Tex.streetTiles, TILE * 4, TILE, (ctx) => {
    // ground
    ctx.fillStyle = "#2a2a3a";
    ctx.fillRect(0, 0, TILE, TILE);
    ctx.fillStyle = "#4a4a62"; // curb edge
    ctx.fillRect(0, 0, TILE, 2);
    ctx.fillStyle = "#22222f"; // paving cracks
    ctx.fillRect(0, 7, TILE, 1);
    ctx.fillRect(7, 2, 1, 5);
    ctx.fillRect(3, 8, 1, 8);
    ctx.fillRect(11, 8, 1, 8);
    // building wall, roof and pipe share the brick
    for (let t = 1; t < 4; t++) {
      const x0 = t * TILE;
      ctx.fillStyle = "#2b1f33";
      ctx.fillRect(x0, 0, TILE, TILE);
      ctx.fillStyle = "#211827"; // mortar lines
      for (let y = 3; y < TILE; y += 4) ctx.fillRect(x0, y, TILE, 1);
      for (let y = 0; y < TILE; y += 4) ctx.fillRect(x0 + ((y / 4) % 2 ? 4 : 11), y, 1, 3);
    }
    ctx.fillStyle = "#c9a640"; // one lit window on the wall tile
    ctx.fillRect(TILE + 5, 5, 4, 5);
    ctx.fillStyle = "#5a4a66"; // roof ledge
    ctx.fillRect(TILE * 2, 0, TILE, 3);
    ctx.fillStyle = "#6a6a80"; // drainpipe with brackets
    ctx.fillRect(TILE * 3 + 6, 0, 4, TILE);
    ctx.fillStyle = "#8a8aa0";
    ctx.fillRect(TILE * 3 + 5, 6, 6, 2);
  });

  drawWith(scene, Tex.goal, TILE, TILE, (ctx) => {
    ctx.fillStyle = "#5a4a66"; // frame
    ctx.fillRect(1, 0, 14, 16);
    ctx.fillStyle = "#ffe066"; // warm light
    ctx.fillRect(3, 2, 10, 12);
    ctx.fillStyle = "#5a4a66"; // window cross
    ctx.fillRect(7, 2, 2, 12);
    ctx.fillRect(3, 7, 10, 2);
  });

  drawWith(scene, Tex.moon, 32, 32, (ctx) => {
    ctx.fillStyle = "#f4f1d0"; // pixel disc, no anti-aliased edge
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x - 15.5) ** 2 + (y - 15.5) ** 2 <= 15 ** 2) ctx.fillRect(x, y, 1, 1);
    ctx.fillStyle = "#d8d4ad"; // craters
    ctx.fillRect(9, 10, 4, 3);
    ctx.fillRect(19, 18, 5, 4);
    ctx.fillRect(14, 23, 3, 2);
  });

  drawPixels(scene, Tex.kibble, KIBBLE);
  drawPixels(scene, Tex.heart, HEART);
  drawPixels(scene, Tex.heartEmpty, HEART.map((row) => row.replaceAll("r", "g")));
  drawPixels(scene, Tex.lifeIcon, LIFE_ICON);
  for (const [c, rows] of Object.entries(GLYPHS)) drawPixels(scene, Tex.glyph(c), rows);

  drawWith(scene, Tex.skylineFar, 256, 120, (ctx) => skyline(ctx, 256, 120, "#141a3d", "#3a4070", 1));
  drawWith(scene, Tex.skylineNear, 256, 100, (ctx) => skyline(ctx, 256, 100, "#0a0d22", "#c9a640", 3));
}
