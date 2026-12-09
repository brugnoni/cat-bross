import { TILE, VIEW_H } from "../view";
import { StreetTile } from "./streetTiles";

export const STREET_TILES_W = 120; // 1920 px, six screens wide
export const STREET_TILES_H = Math.ceil(VIEW_H / TILE); // 12 rows; the lowest row sits partly below the 180 px view
const GROUND_ROW = STREET_TILES_H - 2;
const HUD_BAND = 18; // px from the top of the screen the HUD covers

type Building = { col: number; width: number; height: number }; // in tiles
// Anything 4 tiles or taller is above a full jump, so its roof needs climbing.
const BUILDINGS: readonly Building[] = [
  { col: 16, width: 6, height: 4 },
  { col: 26, width: 5, height: 6 },
  { col: 34, width: 8, height: 5 },
  { col: 47, width: 4, height: 7 },
  { col: 54, width: 10, height: 5 },
  { col: 68, width: 6, height: 6 },
  { col: 78, width: 5, height: 4 },
  { col: 87, width: 7, height: 7 },
  { col: 98, width: 6, height: 5 },
  { col: 108, width: 10, height: 6 },
];
// Left-wall columns that carry a drainpipe.
const PIPES: readonly number[] = [26, 47, 87];

export type StreetLayout = {
  tiles: number[][];
  spawn: { x: number; y: number };
  goal: { x: number; y: number };
};

export function streetLayout(): StreetLayout {
  const tiles = Array.from({ length: STREET_TILES_H }, () => Array<number>(STREET_TILES_W).fill(StreetTile.empty));
  tiles[GROUND_ROW].fill(StreetTile.ground);
  tiles[GROUND_ROW + 1].fill(StreetTile.ground);
  for (const { col, width, height } of BUILDINGS)
    for (let x = col; x < col + width; x++)
      for (let y = GROUND_ROW - height; y < GROUND_ROW; y++) tiles[y][x] = y === GROUND_ROW - height ? StreetTile.roof : StreetTile.wall;
  for (const x of PIPES) for (let y = 0; y < GROUND_ROW; y++) if (tiles[y][x] === StreetTile.wall) tiles[y][x] = StreetTile.pipe;

  // The Goal is a lit window standing on the last roof, near its right edge.
  const last = BUILDINGS[BUILDINGS.length - 1];
  const goalCol = last.col + last.width - 2;
  return {
    tiles,
    spawn: { x: 40, y: (GROUND_ROW - 1) * TILE },
    goal: { x: goalCol * TILE + TILE / 2, y: (GROUND_ROW - last.height) * TILE - TILE / 2 },
  };
}

// Kibble along the street and on the roofs: each spot sits above the highest solid tile under it.
export function kibbleSpots(tiles: number[][]): [number, number][] {
  const spots: [number, number][] = [];
  for (let x = 80; x < STREET_TILES_W * TILE - 56; x += 24) {
    // Check the Kibble's column and one on each side, so it never sits against the face of a taller column
    // where the Cat would hit the wall before touching it (#16).
    const col = Math.floor(x / TILE);
    const cols = [col - 1, col, col + 1].filter((c) => c >= 0 && c < STREET_TILES_W);
    const top = tiles.findIndex((row) => cols.some((c) => row[c] !== StreetTile.empty)) * TILE;
    // High spots stay below the HUD band at the top of the screen.
    spots.push([x, Math.max(HUD_BAND, top - (x % 96 === 8 ? 40 : 8))]);
  }
  return spots;
}
