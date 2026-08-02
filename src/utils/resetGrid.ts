import {
  END_TILE_CONFIGURATION,
  MAX_COLS,
  MAX_ROWS,
  START_TILE_CONFIGURATION,
  TILE_STYLE,
  WALL_TILE_STYLE,
} from "./constants";
import { isEqual } from "./helpers";
import { getTileElement } from "./tileDom";
import { GridId, GridType, TileType } from "./types";

export const resetGrid = ({
  grid,
  startTile = START_TILE_CONFIGURATION,
  endTile = END_TILE_CONFIGURATION,
  gridIds = ["single"],
  keepWalls = false,
}: {
  grid: GridType;
  startTile?: TileType;
  endTile?: TileType;
  gridIds?: GridId[];
  keepWalls?: boolean;
}) => {
  for (let row = 0; row < MAX_ROWS; row++) {
    for (let col = 0; col < MAX_COLS; col++) {
      const tile = grid[row][col];
      tile.distance = Infinity;
      tile.isTraversed = false;
      tile.isPath = false;
      tile.isCurrent = false;
      tile.isFrontier = false;
      tile.parent = null;
      tile.isWall = keepWalls ? tile.isWall : false;

      if (!isEqual(startTile, tile) && !isEqual(endTile, tile)) {
        gridIds.forEach((gridId) => {
          const tileElement = getTileElement(gridId, tile.row, tile.col);

          if (tileElement) {
            tileElement.className = tile.isWall ? WALL_TILE_STYLE : TILE_STYLE;
          }

          if (tile.row === MAX_ROWS - 1) {
            tileElement?.classList.add("border-b");
          }

          if (tile.col === 0) {
            tileElement?.classList.add("border-l");
          }
        });
      }
    }
  }
};
