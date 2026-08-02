import { cloneGridForRun } from "./helpers";
import { AlgorithmStep, GridType, TileType } from "./types";

const markTiles = (
  grid: GridType,
  tiles: TileType[],
  applyTileState: (tile: TileType) => void
) => {
  tiles.forEach((tile) => {
    applyTileState(grid[tile.row][tile.col]);
  });
};

export const clearStepGrid = ({
  baseGrid,
  startTile,
  endTile,
}: {
  baseGrid: GridType;
  startTile: TileType;
  endTile: TileType;
}) => cloneGridForRun(baseGrid, startTile, endTile);

export const applyStepToGrid = ({
  baseGrid,
  step,
  startTile,
  endTile,
}: {
  baseGrid: GridType;
  step: AlgorithmStep;
  startTile: TileType;
  endTile: TileType;
}) => {
  const nextGrid = clearStepGrid({ baseGrid, startTile, endTile });

  markTiles(nextGrid, step.visitedTiles, (tile) => {
    tile.isTraversed = true;
  });
  markTiles(nextGrid, step.frontierTiles, (tile) => {
    tile.isFrontier = true;
  });
  markTiles(nextGrid, step.pathTiles, (tile) => {
    tile.isPath = true;
  });

  if (step.currentTile) {
    nextGrid[step.currentTile.row][step.currentTile.col].isCurrent = true;
  }

  return nextGrid;
};
