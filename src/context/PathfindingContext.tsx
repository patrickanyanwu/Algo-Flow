import { ReactNode, createContext, useState } from "react";
import {
  AlgorithmType,
  AlgorithmRunStats,
  GridType,
  MazeType,
  RunMode,
  StepSession,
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
  runMode: RunMode;
  setRunMode: (runMode: RunMode) => void;
  grid: GridType;
  setGrid: (grid: GridType) => void;
  stepBaseGrid: GridType | null;
  setStepBaseGrid: (grid: GridType | null) => void;
  stepSession: StepSession | null;
  setStepSession: (session: StepSession | null) => void;
  singleStats: AlgorithmRunStats | null;
  setSingleStats: (stats: AlgorithmRunStats | null) => void;
  comparisonGridA: GridType;
  setComparisonGridA: (grid: GridType) => void;
  comparisonGridB: GridType;
  setComparisonGridB: (grid: GridType) => void;
  comparisonStatsA: AlgorithmRunStats | null;
  setComparisonStatsA: (stats: AlgorithmRunStats | null) => void;
  comparisonStatsB: AlgorithmRunStats | null;
  setComparisonStatsB: (stats: AlgorithmRunStats | null) => void;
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
  const [runMode, setRunMode] = useState<RunMode>(
    (get("runMode") as RunMode) || "ANIMATE"
  );
  const [grid, setGrid] = useState<GridType>(initialGrid);
  const [stepBaseGrid, setStepBaseGrid] = useState<GridType | null>(null);
  const [stepSession, setStepSession] = useState<StepSession | null>(null);
  const [comparisonGridA, setComparisonGridA] = useState<GridType>(
    cloneGridForRun(initialGrid, START_TILE_CONFIGURATION, END_TILE_CONFIGURATION)
  );
  const [comparisonGridB, setComparisonGridB] = useState<GridType>(
    cloneGridForRun(initialGrid, START_TILE_CONFIGURATION, END_TILE_CONFIGURATION)
  );
  const [singleStats, setSingleStats] =
    useState<AlgorithmRunStats | null>(null);
  const [comparisonStatsA, setComparisonStatsA] =
    useState<AlgorithmRunStats | null>(null);
  const [comparisonStatsB, setComparisonStatsB] =
    useState<AlgorithmRunStats | null>(null);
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
        runMode,
        setRunMode: (runMode: RunMode) => {
          setRunMode(runMode);
          set("runMode", runMode);
        },
        grid,
        setGrid,
        stepBaseGrid,
        setStepBaseGrid,
        stepSession,
        setStepSession,
        singleStats,
        setSingleStats,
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
