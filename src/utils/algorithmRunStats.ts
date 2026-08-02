import { ALGORITHM_METADATA } from "./constants";
import { isEqual } from "./helpers";
import { AlgorithmRunStats, AlgorithmType, TileType } from "./types";

export const createAlgorithmRunStats = ({
  algorithm,
  traversedTiles,
  path,
  endTile,
}: {
  algorithm: AlgorithmType;
  traversedTiles: TileType[];
  path: TileType[];
  endTile: TileType;
}): AlgorithmRunStats => {
  const metadata = ALGORITHM_METADATA[algorithm];
  const reachedTarget = traversedTiles.some((tile) => isEqual(tile, endTile));

  return {
    algorithm,
    visitedTiles: traversedTiles.length,
    pathLength: reachedTarget ? Math.max(path.length - 1, 0) : 0,
    reachedTarget,
    guaranteesShortestPath: metadata.guaranteesShortestPath,
    timeComplexity: metadata.timeComplexity,
    spaceComplexity: metadata.spaceComplexity,
  };
};
