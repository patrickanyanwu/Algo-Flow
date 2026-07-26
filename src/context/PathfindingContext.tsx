import { ReactNode, createContext, useState } from "react";
import {
  AlgorithmType,
  ComparisonStats,
  GridType,
  MazeType,
  VisualizationMode,
} from "../utils/types";
import { cloneGridForRun, createGrid } from "../utils/helpers";
import {
  END_TILE_CONFIGURATION,
  START_TILE_CONFIGURATION,
} from "../utils/constants";
import { useSearchParams } from "../hooks/useSearchParams";

interface PathfindingContextInterface {
  mode: VisualizationMode;
  setMode: (mode: VisualizationMode) => void;
  algorithm: AlgorithmType;
  setAlgorithm: (algorithm: AlgorithmType) => void;
  comparisonAlgorithm: AlgorithmType;
  setComparisonAlgorithm: (algorithm: AlgorithmType) => void;
  maze: MazeType;
  setMaze: (maze: MazeType) => void;
  grid: GridType;
  setGrid: (grid: GridType) => void;
  comparisonGridA: GridType;
  setComparisonGridA: (grid: GridType) => void;
  comparisonGridB: GridType;
  setComparisonGridB: (grid: GridType) => void;
  comparisonStatsA: ComparisonStats | null;
  setComparisonStatsA: (stats: ComparisonStats | null) => void;
  comparisonStatsB: ComparisonStats | null;
  setComparisonStatsB: (stats: ComparisonStats | null) => void;
  isGraphVisualized: boolean;
  setIsGraphVisualized: (isGraphVisualized: boolean) => void;
}

export const PathfindingContext = createContext<
  PathfindingContextInterface | undefined
>(undefined);

export const PathfindingProvider = ({ children }: { children: ReactNode }) => {
  const { get, set } = useSearchParams();
  const initialGrid = createGrid(START_TILE_CONFIGURATION, END_TILE_CONFIGURATION);
  const [mode, setMode] = useState<VisualizationMode>(
    (get("mode") as VisualizationMode) || "SINGLE"
  );
  const [algorithm, setAlgorithm] = useState<AlgorithmType>(
    (get("algorithm") as AlgorithmType) || "BFS"
  );
  const [comparisonAlgorithm, setComparisonAlgorithm] =
    useState<AlgorithmType>((get("comparisonAlgorithm") as AlgorithmType) || "A_STAR");
  const [maze, setMaze] = useState<MazeType>(get("maze") as MazeType || "NONE");
  const [grid, setGrid] = useState<GridType>(initialGrid);
  const [comparisonGridA, setComparisonGridA] = useState<GridType>(
    cloneGridForRun(initialGrid, START_TILE_CONFIGURATION, END_TILE_CONFIGURATION)
  );
  const [comparisonGridB, setComparisonGridB] = useState<GridType>(
    cloneGridForRun(initialGrid, START_TILE_CONFIGURATION, END_TILE_CONFIGURATION)
  );
  const [comparisonStatsA, setComparisonStatsA] =
    useState<ComparisonStats | null>(null);
  const [comparisonStatsB, setComparisonStatsB] =
    useState<ComparisonStats | null>(null);
  const [isGraphVisualized, setIsGraphVisualized] = useState<boolean>(false);

  return (
    <PathfindingContext.Provider
      value={{
        mode,
        setMode: (mode: VisualizationMode) => {
          setMode(mode);
          set("mode", mode);
        },
        algorithm,
        setAlgorithm: (algorithm: AlgorithmType) => {
          setAlgorithm(algorithm);
          set("algorithm", algorithm);
        },
        comparisonAlgorithm,
        setComparisonAlgorithm: (algorithm: AlgorithmType) => {
          setComparisonAlgorithm(algorithm);
          set("comparisonAlgorithm", algorithm);
        },
        maze,
        setMaze: (maze: MazeType) => {
          setMaze(maze);
          set("maze", maze);
        },
        grid,
        setGrid,
        comparisonGridA,
        setComparisonGridA,
        comparisonGridB,
        setComparisonGridB,
        comparisonStatsA,
        setComparisonStatsA,
        comparisonStatsB,
        setComparisonStatsB,
        isGraphVisualized,
        setIsGraphVisualized,
      }}
    >
      {children}
    </PathfindingContext.Provider>
  );
};
