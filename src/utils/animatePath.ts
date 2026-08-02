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

const TRAVERSED_ANIMATION_DURATION_MS = 500;
const PATH_ANIMATION_DURATION_MS = 1500;
const ANIMATION_COMPLETION_BUFFER_MS = 100;

export const getAnimationDuration = (
  traversedTilesCount: number,
  pathTilesCount: number,
  speed: SpeedType
) => {
  const speedMultiplier = SPEEDS.find((s) => s.value === speed)!.value;
  const traversalDuration = SLEEP_TIME * traversedTilesCount * speedMultiplier;

  if (pathTilesCount > 0) {
    const lastPathTileStart =
      traversalDuration +
      EXTENDED_SLEEP_TIME * (pathTilesCount - 1) * speedMultiplier;

    return (
      lastPathTileStart +
      PATH_ANIMATION_DURATION_MS +
      ANIMATION_COMPLETION_BUFFER_MS
    );
  }

  const lastTraversalTileStart =
    traversedTilesCount > 0
      ? SLEEP_TIME * (traversedTilesCount - 1) * speedMultiplier
      : 0;

  return (
    lastTraversalTileStart +
    TRAVERSED_ANIMATION_DURATION_MS +
    ANIMATION_COMPLETION_BUFFER_MS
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
