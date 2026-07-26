import {
  EXTENDED_SLEEP_TIME,
  PATH_TILE_STYLE,
  SLEEP_TIME,
  SPEEDS,
  TRAVERSED_TILE_STYLE,
} from "./constants";
import { isEqual } from "./helpers";
import { getTileElement } from "./tileDom";
import { GridId, SpeedType, TileType } from "./types";

export const getAnimationDuration = (
  traversedTilesCount: number,
  pathTilesCount: number,
  speed: SpeedType
) => {
  const speedMultiplier = SPEEDS.find((s) => s.value === speed)!.value;

  return (
    SLEEP_TIME * (traversedTilesCount + SLEEP_TIME * 2) +
    EXTENDED_SLEEP_TIME * (pathTilesCount + 60) * speedMultiplier
  );
};

export const animatePath = ({
  gridId,
  traversedTiles,
  path,
  startTile,
  endTile,
  speed,
}: {
  gridId: GridId;
  traversedTiles: TileType[];
  path: TileType[];
  startTile: TileType;
  endTile: TileType;
  speed: SpeedType;
}) => {
  for (let i = 0; i < traversedTiles.length; i++) {
    setTimeout(() => {
      const tile = traversedTiles[i];
      if (!isEqual(tile, startTile) && !isEqual(tile, endTile)) {
        getTileElement(
          gridId,
          tile.row,
          tile.col
        )!.className = `${TRAVERSED_TILE_STYLE} animate-traversed`;
      }
    }, SLEEP_TIME * i * SPEEDS.find((s) => s.value === speed)!.value); // Calculate delay based on speed
  }

  setTimeout(() => {
    for (let i = 0; i < path.length; i++) {
      setTimeout(() => {
        const tile = path[i];
        if (!isEqual(tile, startTile) && !isEqual(tile, endTile)) {
          getTileElement(
            gridId,
            tile.row,
            tile.col
          )!.className = `${PATH_TILE_STYLE} animate-path`;
        }
      }, EXTENDED_SLEEP_TIME * i * SPEEDS.find((s) => s.value === speed)!.value); // Calculate delay based on speed
    }
  }, SLEEP_TIME * traversedTiles.length * SPEEDS.find((s) => s.value === speed)!.value); // Calculate delay based on the total traversal time
};
