import { AlgorithmRunStats, GridType, TileType } from "../utils/types";

export function createTile(overrides: Partial<TileType> = {}): TileType {
  return {
    row: 0,
    col: 0,
    isEnd: false,
    isWall: false,
    isPath: false,
    isCurrent: false,
    isFrontier: false,
    distance: Infinity,
    isTraversed: false,
    isStart: false,
    parent: null,
    ...overrides,
  };
}

export function createTestGrid(): GridType {
  return [
    [
      createTile({ row: 0, col: 0, isStart: true }),
      createTile({ row: 0, col: 1 }),
    ],
    [
      createTile({ row: 1, col: 0 }),
      createTile({ row: 1, col: 1, isEnd: true }),
    ],
  ];
}

export const bfsStats: AlgorithmRunStats = {
  algorithm: "BFS",
  visitedTiles: 4,
  pathLength: 3,
  reachedTarget: true,
  guaranteesShortestPath: true,
  targetStatus: "reached",
  timeComplexity: "O(V + E)",
  spaceComplexity: "O(V)",
};
