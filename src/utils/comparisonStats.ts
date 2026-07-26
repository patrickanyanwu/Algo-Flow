import { ALGORITHM_METADATA } from "./constants";
import { isEqual } from "./helpers";
import { AlgorithmType, ComparisonStats, TileType } from "./types";

export const createComparisonStats = ({
  algorithm,
  traversedTiles,
  path,
  endTile,
}: {
  algorithm: AlgorithmType;
  traversedTiles: TileType[];
  path: TileType[];
  endTile: TileType;
}): ComparisonStats => {
  const reachedTarget = traversedTiles.some((tile) => isEqual(tile, endTile));

  return {
    algorithm,
    visitedTiles: traversedTiles.length,
    pathLength: reachedTarget ? Math.max(path.length - 1, 0) : 0,
    reachedTarget,
    guaranteesShortestPath: ALGORITHM_METADATA[algorithm].guaranteesShortestPath,
  };
};
