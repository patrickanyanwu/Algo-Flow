export type AlgorithmType = "DIJKSTRA" | "A_STAR" | "BFS" | "DFS" | "GREEDY";
export interface AlgorithmSelectType {
  name: string;
  value: AlgorithmType;
}

export type VisualizationMode = "SINGLE" | "COMPARE";

export interface VisualizationModeSelectType {
  name: string;
  value: VisualizationMode;
}

export type RunMode = "ANIMATE" | "STEP";

export interface RunModeSelectType {
  name: string;
  value: RunMode;
}

export type MazeType = "NONE" | "BINARY_TREE" | "RECURSIVE_DIVISION" | "RANDOM";

export interface MazeSelectType {
  name: string;
  value: MazeType;
}

export type TileType = {
  row: number;
  col: number;
  isEnd: boolean;
  isWall: boolean;
  isPath: boolean;
  isCurrent: boolean;
  isFrontier: boolean;
  distance: number;
  isTraversed: boolean;
  isStart: boolean;
  parent: TileType | null;
};

export type GridType = TileType[][];

export type SpeedType = 2 | 1 | 0.5;

export interface SpeedSelectType {
  name: string;
  value: SpeedType;
}

export type GridId = "single" | "left" | "right";

export interface AlgorithmMetadata {
  guaranteesShortestPath: boolean;
  timeComplexity: string;
  spaceComplexity: string;
  dataStructure: string;
  explanation: string;
}

export interface AlgorithmRunStats {
  algorithm: AlgorithmType;
  visitedTiles: number;
  pathLength: number;
  reachedTarget: boolean;
  targetStatus?: "searching" | "reached" | "blocked";
  guaranteesShortestPath: boolean;
  timeComplexity: string;
  spaceComplexity: string;
}

export type AlgorithmStepPhase = "searching" | "path";

export interface AlgorithmStep {
  currentTile: TileType | null;
  visitedTiles: TileType[];
  frontierTiles: TileType[];
  pathTiles: TileType[];
  phase: AlgorithmStepPhase;
  message: string;
}

export interface StepSession {
  algorithm: AlgorithmType;
  steps: AlgorithmStep[];
  currentStepIndex: number;
}
