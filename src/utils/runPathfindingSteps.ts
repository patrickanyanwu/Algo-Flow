import { getUntraversedNeighbors } from "./getUntraversedNeighbors";
import { cloneGridForRun, isEqual } from "./helpers";
import { initFunctionCost, initHeuristicCost } from "./heuristics";
import {
  AlgorithmStep,
  AlgorithmType,
  GridType,
  TileType,
} from "./types";

type QueuedTile = {
  tile: TileType;
  priority: number;
};

const getTileKey = (tile: TileType) => `${tile.row}-${tile.col}`;

const getTileLabel = (tile: TileType | null) =>
  tile ? `row ${tile.row + 1}, column ${tile.col + 1}` : "the grid";

const snapshotTiles = (tiles: TileType[]) => tiles.slice();

const getVisitedTiles = (grid: GridType) =>
  grid.flat().filter((tile) => tile.isTraversed);

const createStep = ({
  grid,
  currentTile,
  frontierTiles,
  pathTiles = [],
  phase = "searching",
  detail,
}: {
  grid: GridType;
  currentTile: TileType | null;
  frontierTiles: TileType[];
  pathTiles?: TileType[];
  phase?: AlgorithmStep["phase"];
  detail: string;
}): AlgorithmStep => ({
  currentTile,
  visitedTiles: getVisitedTiles(grid),
  frontierTiles: snapshotTiles(frontierTiles),
  pathTiles: snapshotTiles(pathTiles),
  phase,
  message: detail,
});

const getFrontierTiles = (queuedTiles: QueuedTile[]) => {
  const seen = new Set<string>();
  const frontierTiles: TileType[] = [];

  queuedTiles.forEach(({ tile }) => {
    const key = getTileKey(tile);
    if (!tile.isTraversed && !tile.isWall && !seen.has(key)) {
      seen.add(key);
      frontierTiles.push(tile);
    }
  });

  return frontierTiles;
};

const getSortedOpenSet = (openSet: QueuedTile[]) =>
  openSet.sort((a, b) => {
    if (a.priority === b.priority) {
      return a.tile.distance - b.tile.distance;
    }

    return a.priority - b.priority;
  });

const getPathFromEnd = (endTile: TileType, reachedTarget: boolean) => {
  if (!reachedTarget) {
    return [];
  }

  const path: TileType[] = [];
  let current: TileType | null = endTile;

  while (current) {
    path.unshift(current);
    current = current.parent;
  }

  return path;
};

const appendPathSteps = ({
  algorithm,
  grid,
  steps,
  path,
  reachedTarget,
}: {
  algorithm: AlgorithmType;
  grid: GridType;
  steps: AlgorithmStep[];
  path: TileType[];
  reachedTarget: boolean;
}) => {
  if (!reachedTarget) {
    steps.push(
      createStep({
        grid,
        currentTile: null,
        frontierTiles: [],
        phase: "path",
        detail:
          "The search is complete, but the target was blocked off from the start.",
      })
    );
    return steps;
  }

  const pathTiles: TileType[] = [];

  path.forEach((tile) => {
    pathTiles.push(tile);
    steps.push(
      createStep({
        grid,
        currentTile: tile,
        frontierTiles: [],
        pathTiles,
        phase: "path",
        detail: `${getAlgorithmName(
          algorithm
        )} traces parent links back to the start to reveal the final path.`,
      })
    );
  });

  return steps;
};

const getAlgorithmName = (algorithm: AlgorithmType) => {
  switch (algorithm) {
    case "DIJKSTRA":
      return "Dijkstra";
    case "A_STAR":
      return "A*";
    case "GREEDY":
      return "Greedy best-first search";
    case "DFS":
      return "DFS";
    case "BFS":
    default:
      return "BFS";
  }
};

const runBfsSteps = (
  grid: GridType,
  startTile: TileType,
  endTile: TileType
) => {
  const steps: AlgorithmStep[] = [];
  const start = grid[startTile.row][startTile.col];
  const target = grid[endTile.row][endTile.col];
  const queue: TileType[] = [start];
  const discovered = new Set<string>([getTileKey(start)]);

  start.distance = 0;

  while (queue.length > 0) {
    const current = queue.shift()!;

    if (current.isWall || current.isTraversed) {
      continue;
    }

    current.isTraversed = true;

    const neighbors = getUntraversedNeighbors(grid, current);
    neighbors.forEach((neighbor) => {
      const key = getTileKey(neighbor);
      if (!neighbor.isWall && !discovered.has(key)) {
        discovered.add(key);
        neighbor.distance = current.distance + 1;
        neighbor.parent = current;
        queue.push(neighbor);
      }
    });

    steps.push(
      createStep({
        grid,
        currentTile: current,
        frontierTiles: queue,
        detail: `BFS dequeues ${getTileLabel(
          current
        )}, then enqueues unvisited neighbors for the next wave.`,
      })
    );

    if (isEqual(current, target)) {
      break;
    }
  }

  return appendPathSteps({
    algorithm: "BFS",
    grid,
    steps,
    path: getPathFromEnd(target, target.isTraversed),
    reachedTarget: target.isTraversed,
  });
};

const runDfsSteps = (
  grid: GridType,
  startTile: TileType,
  endTile: TileType
) => {
  const steps: AlgorithmStep[] = [];
  const start = grid[startTile.row][startTile.col];
  const target = grid[endTile.row][endTile.col];
  const stack: TileType[] = [start];
  const discovered = new Set<string>([getTileKey(start)]);

  start.distance = 0;

  while (stack.length > 0) {
    const current = stack.pop()!;

    if (current.isWall || current.isTraversed) {
      continue;
    }

    current.isTraversed = true;

    const neighbors = getUntraversedNeighbors(grid, current);
    neighbors.forEach((neighbor) => {
      const key = getTileKey(neighbor);
      if (!neighbor.isWall && !discovered.has(key)) {
        discovered.add(key);
        neighbor.distance = current.distance + 1;
        neighbor.parent = current;
        stack.push(neighbor);
      }
    });

    steps.push(
      createStep({
        grid,
        currentTile: current,
        frontierTiles: stack,
        detail: `DFS pops ${getTileLabel(
          current
        )} from the stack, then pushes one layer of unvisited neighbors.`,
      })
    );

    if (isEqual(current, target)) {
      break;
    }
  }

  return appendPathSteps({
    algorithm: "DFS",
    grid,
    steps,
    path: getPathFromEnd(target, target.isTraversed),
    reachedTarget: target.isTraversed,
  });
};

const runDijkstraSteps = (
  grid: GridType,
  startTile: TileType,
  endTile: TileType
) => {
  const steps: AlgorithmStep[] = [];
  const start = grid[startTile.row][startTile.col];
  const target = grid[endTile.row][endTile.col];
  const openSet: QueuedTile[] = [{ tile: start, priority: 0 }];

  start.distance = 0;

  while (openSet.length > 0) {
    getSortedOpenSet(openSet);
    const { tile: current } = openSet.shift()!;

    if (current.isWall || current.isTraversed) {
      continue;
    }

    current.isTraversed = true;

    const neighbors = getUntraversedNeighbors(grid, current);
    neighbors.forEach((neighbor) => {
      if (neighbor.isWall || neighbor.isTraversed) {
        return;
      }

      const nextDistance = current.distance + 1;
      if (nextDistance < neighbor.distance) {
        neighbor.distance = nextDistance;
        neighbor.parent = current;
        openSet.push({ tile: neighbor, priority: nextDistance });
      }
    });

    steps.push(
      createStep({
        grid,
        currentTile: current,
        frontierTiles: getFrontierTiles(openSet),
        detail: `Dijkstra expands ${getTileLabel(
          current
        )}, the frontier tile with the lowest known distance from the start.`,
      })
    );

    if (isEqual(current, target)) {
      break;
    }
  }

  return appendPathSteps({
    algorithm: "DIJKSTRA",
    grid,
    steps,
    path: getPathFromEnd(target, target.isTraversed),
    reachedTarget: target.isTraversed,
  });
};

const runAStarSteps = (
  grid: GridType,
  startTile: TileType,
  endTile: TileType
) => {
  const steps: AlgorithmStep[] = [];
  const start = grid[startTile.row][startTile.col];
  const target = grid[endTile.row][endTile.col];
  const heuristicCost = initHeuristicCost(grid, target);
  const functionCost = initFunctionCost();
  const openSet: QueuedTile[] = [];

  start.distance = 0;
  functionCost[start.row][start.col] = heuristicCost[start.row][start.col];
  openSet.push({ tile: start, priority: functionCost[start.row][start.col] });

  while (openSet.length > 0) {
    getSortedOpenSet(openSet);
    const { tile: current } = openSet.shift()!;

    if (current.isWall || current.isTraversed) {
      continue;
    }

    current.isTraversed = true;

    const neighbors = getUntraversedNeighbors(grid, current);
    neighbors.forEach((neighbor) => {
      if (neighbor.isWall || neighbor.isTraversed) {
        return;
      }

      const tentativeDistance = current.distance + 1;
      const nextScore =
        tentativeDistance + heuristicCost[neighbor.row][neighbor.col];

      if (tentativeDistance < neighbor.distance) {
        neighbor.distance = tentativeDistance;
        neighbor.parent = current;
        functionCost[neighbor.row][neighbor.col] = nextScore;
        openSet.push({ tile: neighbor, priority: nextScore });
      }
    });

    steps.push(
      createStep({
        grid,
        currentTile: current,
        frontierTiles: getFrontierTiles(openSet),
        detail: `A* chooses ${getTileLabel(
          current
        )}, the tile with the lowest distance plus Manhattan heuristic score.`,
      })
    );

    if (isEqual(current, target)) {
      break;
    }
  }

  return appendPathSteps({
    algorithm: "A_STAR",
    grid,
    steps,
    path: getPathFromEnd(target, target.isTraversed),
    reachedTarget: target.isTraversed,
  });
};

const runGreedySteps = (
  grid: GridType,
  startTile: TileType,
  endTile: TileType
) => {
  const steps: AlgorithmStep[] = [];
  const start = grid[startTile.row][startTile.col];
  const target = grid[endTile.row][endTile.col];
  const heuristicCost = initHeuristicCost(grid, target);
  const openSet: QueuedTile[] = [
    { tile: start, priority: heuristicCost[start.row][start.col] },
  ];
  const discovered = new Set<string>([getTileKey(start)]);

  start.distance = 0;

  while (openSet.length > 0) {
    getSortedOpenSet(openSet);
    const { tile: current } = openSet.shift()!;

    if (current.isWall || current.isTraversed) {
      continue;
    }

    current.isTraversed = true;

    const neighbors = getUntraversedNeighbors(grid, current);
    neighbors.forEach((neighbor) => {
      const key = getTileKey(neighbor);
      if (neighbor.isWall || neighbor.isTraversed || discovered.has(key)) {
        return;
      }

      discovered.add(key);
      neighbor.distance = current.distance + 1;
      neighbor.parent = current;
      openSet.push({
        tile: neighbor,
        priority: heuristicCost[neighbor.row][neighbor.col],
      });
    });

    steps.push(
      createStep({
        grid,
        currentTile: current,
        frontierTiles: getFrontierTiles(openSet),
        detail: `Greedy best-first search chooses ${getTileLabel(
          current
        )}, the frontier tile that looks closest to the target.`,
      })
    );

    if (isEqual(current, target)) {
      break;
    }
  }

  return appendPathSteps({
    algorithm: "GREEDY",
    grid,
    steps,
    path: getPathFromEnd(target, target.isTraversed),
    reachedTarget: target.isTraversed,
  });
};

export const runPathfindingSteps = ({
  algorithm,
  grid,
  startTile,
  endTile,
}: {
  algorithm: AlgorithmType;
  grid: GridType;
  startTile: TileType;
  endTile: TileType;
}) => {
  const runGrid = cloneGridForRun(grid, startTile, endTile);

  switch (algorithm) {
    case "DFS":
      return runDfsSteps(runGrid, startTile, endTile);
    case "DIJKSTRA":
      return runDijkstraSteps(runGrid, startTile, endTile);
    case "A_STAR":
      return runAStarSteps(runGrid, startTile, endTile);
    case "GREEDY":
      return runGreedySteps(runGrid, startTile, endTile);
    case "BFS":
    default:
      return runBfsSteps(runGrid, startTile, endTile);
  }
};
