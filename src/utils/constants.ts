import {
  AlgorithmMetadata,
  AlgorithmSelectType,
  AlgorithmType,
  MazeSelectType,
  RunModeSelectType,
  SpeedSelectType,
  VisualizationModeSelectType,
} from "./types";

export const MAX_ROWS = 39;
export const MAX_COLS = 49;

export const START_TILE_CONFIGURATION = {
  row: 1,
  col: 1,
  isEnd: false,
  isWall: false,
  isPath: false,
  isCurrent: false,
  isFrontier: false,
  distance: 0,
  isStart: false,
  isTraversed: false,
  parent: null,
};

export const END_TILE_CONFIGURATION = {
  row: MAX_ROWS - 2,
  col: MAX_COLS - 2,
  isEnd: false,
  isWall: false,
  isPath: false,
  isCurrent: false,
  isFrontier: false,
  distance: 0,
  isStart: false,
  isTraversed: false,
  parent: null,
};

export const TILE_STYLE =
  "lg:w-[17px] md:w-[15px] xs:w-[8px] w-[7px] lg:h-[17px] md:h-[15px] xs:h-[8px] h-[7px] border-t border-r border-sky-200";
export const TRAVERSED_TILE_STYLE = TILE_STYLE + " bg-cyan-500";
export const START_TILE_STYLE = TILE_STYLE + " bg-green-500";
export const END_TILE_STYLE = TILE_STYLE + " bg-red-600";
export const WALL_TILE_STYLE = TILE_STYLE + " bg-gray-200";
export const PATH_TILE_STYLE = TILE_STYLE + " bg-green-600";
export const FRONTIER_TILE_STYLE = TILE_STYLE + " bg-violet-500";
export const CURRENT_TILE_STYLE = TILE_STYLE + " bg-yellow-300";

export const MAZES: MazeSelectType[] = [
  { name: "No Maze", value: "NONE" },
  { name: "Binary Tree", value: "BINARY_TREE" },
  { name: "Recursive Division", value: "RECURSIVE_DIVISION" },
  { name: "Random Select", value: "RANDOM" },
];

export const MAZE_NAMES = MAZES.map((maze) => maze.value);

export const VISUALIZATION_MODES: VisualizationModeSelectType[] = [
  { name: "Single", value: "SINGLE" },
  { name: "Compare", value: "COMPARE" },
];

export const RUN_MODES: RunModeSelectType[] = [
  { name: "Animate", value: "ANIMATE" },
  { name: "Step", value: "STEP" },
];

export const PATHFINDING_ALGORITHMS: AlgorithmSelectType[] = [
  { name: "Dijkstra", value: "DIJKSTRA" },
  { name: "A-Star", value: "A_STAR" },
  { name: "Greedy Best First Search", value: "GREEDY" },
  { name: "Breadth First Search", value: "BFS" },
  { name: "Depth First Search", value: "DFS" },
];

export const ALGORITHM_METADATA: Record<AlgorithmType, AlgorithmMetadata> = {
  DIJKSTRA: {
    guaranteesShortestPath: true,
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V)",
    dataStructure: "Priority queue",
    explanation:
      "Dijkstra uses a priority queue to always expand the closest known tile first. Each neighbor gets a distance from the start, and shorter routes replace longer ones.",
  },
  A_STAR: {
    guaranteesShortestPath: true,
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V)",
    dataStructure: "Priority queue + heuristic",
    explanation:
      "A* uses a priority queue plus a Manhattan-distance heuristic. It combines the distance already traveled with an estimate to the target, so it usually searches toward the goal while preserving shortest-path correctness here.",
  },
  BFS: {
    guaranteesShortestPath: true,
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    dataStructure: "Queue",
    explanation:
      "Breadth-first search uses a queue to explore tiles in waves from the start. It checks every tile at the current distance before moving farther away.",
  },
  DFS: {
    guaranteesShortestPath: false,
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    dataStructure: "Stack",
    explanation:
      "Depth-first search uses a stack to follow one branch as far as it can before backtracking. It can reach the target quickly, but the route may not be shortest.",
  },
  GREEDY: {
    guaranteesShortestPath: false,
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V)",
    dataStructure: "Heuristic priority queue",
    explanation:
      "Greedy best-first search uses a heuristic priority queue to choose the tile that appears closest to the target. It can move fast, but it ignores the cost already paid.",
  },
};

export const SPEEDS: SpeedSelectType[] = [
  { name: "Slow", value: 2 },
  { name: "Medium", value: 1 },
  { name: "Fast", value: 0.5 },
];

export const SLEEP_TIME = 8;
export const EXTENDED_SLEEP_TIME = 30;
