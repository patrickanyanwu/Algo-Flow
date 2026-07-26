import { MutableRefObject, useState } from "react";
import { usePathfinding } from "../hooks/usePathfinding";
import { useTile } from "../hooks/useTile";
import {
  VISUALIZATION_MODES,
  MAZES,
  PATHFINDING_ALGORITHMS,
  SPEEDS,
} from "../utils/constants";
import { resetGrid } from "../utils/resetGrid";
import {
  AlgorithmType,
  GridId,
  MazeType,
  SpeedType,
  VisualizationMode,
} from "../utils/types";
import { Select } from "./Select";
import { useSpeed } from "../hooks/useSpeed";
import { runMazeAlgorithm } from "../utils/runMazeAlgorithm";
import { PlayButton } from "./PlayButton";
import { runPathfindingAlgorithm } from "../utils/runPathfindingAlgorithm";
import { animatePath, getAnimationDuration } from "../utils/animatePath";
import { cloneGridForRun } from "../utils/helpers";
import { createComparisonStats } from "../utils/comparisonStats";

export function Nav({
  isVisualizationRunningRef,
}: {
  isVisualizationRunningRef: MutableRefObject<boolean>;
}) {
  const [isDisabled, setIsDisabled] = useState(false);
  const {
    mode,
    setMode,
    maze,
    setMaze,
    grid,
    setGrid,
    comparisonAlgorithm,
    setComparisonAlgorithm,
    comparisonGridA,
    setComparisonGridA,
    comparisonGridB,
    setComparisonGridB,
    setComparisonStatsA,
    setComparisonStatsB,
    isGraphVisualized,
    setIsGraphVisualized,
    algorithm,
    setAlgorithm,
  } = usePathfinding();
  const { startTile, endTile } = useTile();
  const { speed, setSpeed } = useSpeed();

  const syncComparisonGrids = () => {
    setComparisonGridA(cloneGridForRun(grid, startTile, endTile));
    setComparisonGridB(cloneGridForRun(grid, startTile, endTile));
  };

  const clearComparisonStats = () => {
    setComparisonStatsA(null);
    setComparisonStatsB(null);
  };

  const getActiveGridIds = (): GridId[] =>
    mode === "COMPARE" ? ["left", "right"] : ["single"];

  const handleModeChange = (nextMode: VisualizationMode) => {
    setMode(nextMode);
    setIsGraphVisualized(false);
    clearComparisonStats();

    if (nextMode === "COMPARE") {
      syncComparisonGrids();
    }
  };

  const handleGenerateMaze = async (maze: MazeType) => {
    const gridIds = getActiveGridIds();

    if (maze === "NONE") {
      setMaze(maze);
      resetGrid({ grid, startTile, endTile, gridIds });
      setGrid(grid.slice());
      setComparisonGridA(cloneGridForRun(grid, startTile, endTile));
      setComparisonGridB(cloneGridForRun(grid, startTile, endTile));
      clearComparisonStats();
      setIsGraphVisualized(false);
      return;
    }

    setMaze(maze);
    setIsDisabled(true);
    isVisualizationRunningRef.current = true;
    await runMazeAlgorithm({
      maze,
      grid,
      startTile,
      endTile,
      setIsDisabled,
      speed,
      gridIds,
    });
    const newGrid = grid.slice();
    setGrid(newGrid);
    setComparisonGridA(cloneGridForRun(newGrid, startTile, endTile));
    setComparisonGridB(cloneGridForRun(newGrid, startTile, endTile));
    clearComparisonStats();
    setIsGraphVisualized(false);
    isVisualizationRunningRef.current = false;
  };

  const handleSingleRun = () => {
    if (isGraphVisualized) {
      setIsGraphVisualized(false);
      const resetSingleGrid = grid.slice();
      resetGrid({ grid: resetSingleGrid, startTile, endTile });
      setGrid(resetSingleGrid);
      return;
    }

    const { traversedTiles, path } = runPathfindingAlgorithm({
      algorithm,
      grid,
      startTile,
      endTile,
    });

    animatePath({
      gridId: "single",
      traversedTiles,
      path,
      startTile,
      endTile,
      speed,
    });
    setIsDisabled(true);
    isVisualizationRunningRef.current = true;
    setTimeout(() => {
      const newGrid = grid.slice();
      setGrid(newGrid);
      setIsGraphVisualized(true);
      setIsDisabled(false);
      isVisualizationRunningRef.current = false;
    }, getAnimationDuration(traversedTiles.length, path.length, speed));
  };

  const handleCompareRun = () => {
    if (isGraphVisualized) {
      const resetGridA = cloneGridForRun(grid, startTile, endTile);
      const resetGridB = cloneGridForRun(grid, startTile, endTile);

      resetGrid({
        grid: resetGridA,
        startTile,
        endTile,
        gridIds: ["left"],
        keepWalls: true,
      });
      resetGrid({
        grid: resetGridB,
        startTile,
        endTile,
        gridIds: ["right"],
        keepWalls: true,
      });
      setComparisonGridA(resetGridA);
      setComparisonGridB(resetGridB);
      clearComparisonStats();
      setIsGraphVisualized(false);
      return;
    }

    const runGridA = cloneGridForRun(grid, startTile, endTile);
    const runGridB = cloneGridForRun(grid, startTile, endTile);

    resetGrid({
      grid: comparisonGridA,
      startTile,
      endTile,
      gridIds: ["left"],
      keepWalls: true,
    });
    resetGrid({
      grid: comparisonGridB,
      startTile,
      endTile,
      gridIds: ["right"],
      keepWalls: true,
    });

    const resultA = runPathfindingAlgorithm({
      algorithm,
      grid: runGridA,
      startTile,
      endTile,
    });
    const resultB = runPathfindingAlgorithm({
      algorithm: comparisonAlgorithm,
      grid: runGridB,
      startTile,
      endTile,
    });

    animatePath({
      gridId: "left",
      traversedTiles: resultA.traversedTiles,
      path: resultA.path,
      startTile,
      endTile,
      speed,
    });
    animatePath({
      gridId: "right",
      traversedTiles: resultB.traversedTiles,
      path: resultB.path,
      startTile,
      endTile,
      speed,
    });

    setIsDisabled(true);
    isVisualizationRunningRef.current = true;
    clearComparisonStats();

    const duration = Math.max(
      getAnimationDuration(
        resultA.traversedTiles.length,
        resultA.path.length,
        speed
      ),
      getAnimationDuration(
        resultB.traversedTiles.length,
        resultB.path.length,
        speed
      )
    );

    setTimeout(() => {
      setComparisonGridA(runGridA.slice());
      setComparisonGridB(runGridB.slice());
      setComparisonStatsA(
        createComparisonStats({
          algorithm,
          traversedTiles: resultA.traversedTiles,
          path: resultA.path,
          endTile,
        })
      );
      setComparisonStatsB(
        createComparisonStats({
          algorithm: comparisonAlgorithm,
          traversedTiles: resultB.traversedTiles,
          path: resultB.path,
          endTile,
        })
      );
      setIsGraphVisualized(true);
      setIsDisabled(false);
      isVisualizationRunningRef.current = false;
    }, duration);
  };

  const handlerRunVisualizer = () => {
    if (mode === "COMPARE") {
      handleCompareRun();
      return;
    }

    handleSingleRun();
  };

  return (
    <div className="flex items-center justify-center min-h-[4.5rem] border-b shadow-gray-600 sm:px-5 px-0">
      <div className="flex items-center lg:justify-between justify-center w-full max-w-[86rem]">
        <h1 className="lg:flex hidden w-[40%] text-2xl pl-1">
          AlgoFlow
        </h1>
        <div className="flex sm:items-end items-center justify-start sm:justify-between sm:flex-row flex-col sm:space-y-0 space-y-3 sm:py-0 py-4 sm:space-x-4">
          <Select
            label="Mode"
            value={mode}
            options={VISUALIZATION_MODES}
            isDisabled={isDisabled}
            onChange={(e) => {
              handleModeChange(e.target.value as VisualizationMode);
            }}
          />
          <Select
            label="Maze"
            value={maze}
            options={MAZES}
            isDisabled={isDisabled}
            onChange={(e) => {
              handleGenerateMaze(e.target.value as MazeType);
            }}
          />
          <Select
            label={mode === "COMPARE" ? "Algorithm A" : "Algorithm"}
            value={algorithm}
            isDisabled={isDisabled}
            options={PATHFINDING_ALGORITHMS}
            onChange={(e) => {
              setAlgorithm(e.target.value as AlgorithmType);
            }}
          />
          {mode === "COMPARE" ? (
            <Select
              label="Algorithm B"
              value={comparisonAlgorithm}
              isDisabled={isDisabled}
              options={PATHFINDING_ALGORITHMS}
              onChange={(e) => {
                setComparisonAlgorithm(e.target.value as AlgorithmType);
              }}
            />
          ) : null}
          <Select
            label="Speed"
            value={speed}
            options={SPEEDS}
            isDisabled={isDisabled}
            onChange={(e) => {
              setSpeed(Number(e.target.value) as SpeedType);
            }}
          />
          <PlayButton
            isDisabled={isDisabled}
            isGraphVisualized={isGraphVisualized}
            handlerRunVisualizer={handlerRunVisualizer}
          />
        </div>
      </div>
    </div>
  );
}
