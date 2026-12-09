import { StreetTile, TILE, VIEW_H } from "../assets/textures";

export const STREET_TILES_W = 120; // 1920 px, six screens wide
export const STREET_TILES_H = Math.ceil(VIEW_H / TILE); // 12 rows; the lowest row sits partly below the 180 px view
const GROUND_ROW = STREET_TILES_H - 2;

// [first column, width, height in tiles]. Anything 4 tiles or taller is above a full jump, so its roof needs climbing.
const BUILDINGS: readonly [number, number, number][] = [
  [16, 6, 4],
  [26, 5, 6],
  [34, 8, 5],
  [47, 4, 7],
  [54, 10, 5],
  [68, 6, 6],
  [78, 5, 4],
  [87, 7, 7],
  [98, 6, 5],
  [108, 10, 6],
];
// Left-wall columns that carry a drainpipe.
const PIPES: readonly number[] = [26, 47, 87];

export type StreetLayout = {
  tiles: number[][];
  spawn: { x: number; y: number };
  goal: { x: number; y: number };
};

export function streetLayout(): StreetLayout {
  const tiles = Array.from({ length: STREET_TILES_H }, () => Array<number>(STREET_TILES_W).fill(-1));
  tiles[GROUND_ROW].fill(StreetTile.ground);
  tiles[GROUND_ROW + 1].fill(StreetTile.ground);
  for (const [x0, w, h] of BUILDINGS)
    for (let x = x0; x < x0 + w; x++)
      for (let y = GROUND_ROW - h; y < GROUND_ROW; y++) tiles[y][x] = y === GROUND_ROW - h ? StreetTile.roof : StreetTile.wall;
  for (const x of PIPES) for (let y = 0; y < GROUND_ROW; y++) if (tiles[y][x] === StreetTile.wall) tiles[y][x] = StreetTile.pipe;

  // The Goal is a lit window standing on the last roof, near its right edge.
  const [lastX, lastW, lastH] = BUILDINGS[BUILDINGS.length - 1];
  const goalCol = lastX + lastW - 2;
  return {
    tiles,
    spawn: { x: 40, y: (GROUND_ROW - 1) * TILE },
    goal: { x: goalCol * TILE + TILE / 2, y: (GROUND_ROW - lastH) * TILE - TILE / 2 },
  };
}

// Kibble along the street and on the roofs: each spot sits above the highest solid tile under it.
export function kibbleSpots(tiles: number[][]): [number, number][] {
  const spots: [number, number][] = [];
  for (let x = 80; x < STREET_TILES_W * TILE - 56; x += 24) {
    // A Kibble is 6 px wide, so check both columns its edges fall in.
    const cols = [Math.floor((x - 3) / TILE), Math.floor((x + 2) / TILE)];
    const top = tiles.findIndex((row) => cols.some((c) => row[c] !== -1)) * TILE;
    spots.push([x, top - (x % 96 === 8 ? 40 : 8)]);
  }
  return spots;
}
