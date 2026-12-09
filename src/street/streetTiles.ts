// Street tile indices, matching the order of the street tileset the asset factory draws.
export const StreetTile = { empty: -1, ground: 0, wall: 1, roof: 2, pipe: 3 } as const;

// Building walls, roofs and drainpipes can be climbed; the ground cannot.
export const CLIMBABLE_TILES: readonly number[] = [StreetTile.wall, StreetTile.roof, StreetTile.pipe];
