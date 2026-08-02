import { MutableRefObject, useState } from "react";
import { usePathfinding } from "../hooks/usePathfinding";
import { useTile } from "../hooks/useTile";
import {
  VISUALIZATION_MODES,
  MAZES,
  PATHFINDING_ALGORITHMS,
  RUN_MODES,
  SPEEDS,
} from "../utils/constants";
import { resetGrid } from "../utils/resetGrid";
import {
  AlgorithmType,
  GridId,
  MazeType,
  RunMode,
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
import { createAlgorithmRunStats } from "../utils/algorithmRunStats";
import { runPathfindingSteps } from "../utils/runPathfindingSteps";
import { applyStepToGrid, clearStepGrid } from "../utils/stepGrid";
import {
  BsFillPlayFill,
  BsSkipBackwardFill,
  BsSkipForwardFill,
} from "react-icons/bs";
import { GrPowerReset } from "react-icons/gr";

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
    runMode,
    setRunMode,
    grid,
    setGrid,
    stepBaseGrid,
    setStepBaseGrid,
    stepSession,
    setStepSession,
    comparisonAlgorithm,
    setComparisonAlgorithm,
    comparisonGridA,
    setComparisonGridA,
    comparisonGridB,
    setComparisonGridB,
    setSingleStats,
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

  const getCleanSingleGrid = () =>
    clearStepGrid({
      baseGrid: stepBaseGrid ?? grid,
      startTile,
      endTile,
    });

  const clearStepSession = (restoreGrid = false) => {
    if (restoreGrid && stepSession) {
      setGrid(getCleanSingleGrid());
    }

    setStepBaseGrid(null);
    setStepSession(null);
  };

  const clearComparisonStats = () => {
    setComparisonStatsA(null);
    setComparisonStatsB(null);
  };

  const clearAllRunStats = () => {
    setSingleStats(null);
    clearComparisonStats();
  };

  const getActiveGridIds = (): GridId[] =>
    mode === "COMPARE" ? ["left", "right"] : ["single"];

  const handleModeChange = (nextMode: VisualizationMode) => {
    clearStepSession(true);
    setMode(nextMode);
    setIsGraphVisualized(false);
    clearAllRunStats();

    if (nextMode === "COMPARE") {
      syncComparisonGrids();
    }
  };

  const handleRunModeChange = (nextRunMode: RunMode) => {
    clearStepSession(true);
    setRunMode(nextRunMode);
    setIsGraphVisualized(false);
    clearAllRunStats();
  };

  const handleGenerateMaze = async (maze: MazeType) => {
    const gridIds = getActiveGridIds();
    const nextGrid = getCleanSingleGrid();

    clearStepSession(false);

    if (maze === "NONE") {
      setMaze(maze);
      resetGrid({ grid: nextGrid, startTile, endTile, gridIds });
      setGrid(nextGrid.slice());
      setComparisonGridA(cloneGridForRun(nextGrid, startTile, endTile));
      setComparisonGridB(cloneGridForRun(nextGrid, startTile, endTile));
      clearAllRunStats();
      setIsGraphVisualized(false);
      return;
    }

    setMaze(maze);
    setIsDisabled(true);
    isVisualizationRunningRef.current = true;
    await runMazeAlgorithm({
      maze,
      grid: nextGrid,
      startTile,
      endTile,
      setIsDisabled,
      speed,
      gridIds,
    });
    const newGrid = nextGrid.slice();
    setGrid(newGrid);
    setComparisonGridA(cloneGridForRun(newGrid, startTile, endTile));
    setComparisonGridB(cloneGridForRun(newGrid, startTile, endTile));
    clearAllRunStats();
    setIsGraphVisualized(false);
    isVisualizationRunningRef.current = false;
  };

  const handleSingleRun = () => {
    clearStepSession(false);

    if (isGraphVisualized) {
      setIsGraphVisualized(false);
      const resetSingleGrid = grid.slice();
      resetGrid({ grid: resetSingleGrid, startTile, endTile });
      setGrid(resetSingleGrid);
      setSingleStats(null);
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
    setSingleStats(
      createAlgorithmRunStats({
        algorithm,
        traversedTiles,
        path,
        endTile,
      })
    );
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

  const handleStartStepMode = () => {
    const baseGrid = getCleanSingleGrid();
    const steps = runPathfindingSteps({
      algorithm,
      grid: baseGrid,
      startTile,
      endTile,
    });

    setGrid(baseGrid);
    setStepBaseGrid(baseGrid);
    setStepSession({
      algorithm,
      steps,
      currentStepIndex: -1,
    });
    setSingleStats(null);
    setIsGraphVisualized(false);
  };

  const handleApplyStep = (nextStepIndex: number) => {
    if (!stepSession || !stepBaseGrid) {
      return;
    }

    const stepIndex = Math.max(
      -1,
      Math.min(nextStepIndex, stepSession.steps.length - 1)
    );

    if (stepIndex === -1) {
      setGrid(clearStepGrid({ baseGrid: stepBaseGrid, startTile, endTile }));
      setSingleStats(null);
      setStepSession({ ...stepSession, currentStepIndex: stepIndex });
      setIsGraphVisualized(false);
      return;
    }

    const step = stepSession.steps[stepIndex];
    setGrid(
      applyStepToGrid({
        baseGrid: stepBaseGrid,
        step,
        startTile,
        endTile,
      })
    );
    setSingleStats(
      createAlgorithmRunStats({
        algorithm: stepSession.algorithm,
        traversedTiles: step.visitedTiles,
        path: step.pathTiles,
        endTile,
      })
    );
    setStepSession({ ...stepSession, currentStepIndex: stepIndex });
    setIsGraphVisualized(stepIndex === stepSession.steps.length - 1);
  };

  const handleResetStepMode = () => {
    setGrid(getCleanSingleGrid());
    setStepBaseGrid(null);
    setStepSession(null);
    setSingleStats(null);
    setIsGraphVisualized(false);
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
      clearAllRunStats();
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
    clearAllRunStats();
    setComparisonStatsA(
      createAlgorithmRunStats({
        algorithm,
        traversedTiles: resultA.traversedTiles,
        path: resultA.path,
        endTile,
      })
    );
    setComparisonStatsB(
      createAlgorithmRunStats({
        algorithm: comparisonAlgorithm,
        traversedTiles: resultB.traversedTiles,
        path: resultB.path,
        endTile,
      })
    );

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

  const handleAlgorithmChange = (nextAlgorithm: AlgorithmType) => {
    clearStepSession(true);
    setAlgorithm(nextAlgorithm);
    setIsGraphVisualized(false);
    clearAllRunStats();
  };

  const handleComparisonAlgorithmChange = (nextAlgorithm: AlgorithmType) => {
    clearStepSession(true);
    setComparisonAlgorithm(nextAlgorithm);
    setIsGraphVisualized(false);
    clearComparisonStats();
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
              handleAlgorithmChange(e.target.value as AlgorithmType);
            }}
          />
          {mode === "COMPARE" ? (
            <Select
              label="Algorithm B"
              value={comparisonAlgorithm}
              isDisabled={isDisabled}
              options={PATHFINDING_ALGORITHMS}
              onChange={(e) => {
                handleComparisonAlgorithmChange(e.target.value as AlgorithmType);
              }}
            />
          ) : null}
          {mode === "SINGLE" ? (
            <Select
              label="Run"
              value={runMode}
              options={RUN_MODES}
              isDisabled={isDisabled}
              onChange={(e) => {
                handleRunModeChange(e.target.value as RunMode);
              }}
            />
          ) : null}
          {mode === "COMPARE" || runMode === "ANIMATE" ? (
            <Select
              label="Speed"
              value={speed}
              options={SPEEDS}
              isDisabled={isDisabled}
              onChange={(e) => {
                setSpeed(Number(e.target.value) as SpeedType);
              }}
            />
          ) : null}
          {mode === "SINGLE" && runMode === "STEP" ? (
            <StepControls
              isDisabled={isDisabled}
              stepSession={stepSession}
              onStart={handleStartStepMode}
              onPrevious={() =>
                handleApplyStep((stepSession?.currentStepIndex ?? 0) - 1)
              }
              onNext={() =>
                handleApplyStep((stepSession?.currentStepIndex ?? -1) + 1)
              }
              onReset={handleResetStepMode}
            />
          ) : (
            <PlayButton
              isDisabled={isDisabled}
              isGraphVisualized={isGraphVisualized}
              handlerRunVisualizer={handlerRunVisualizer}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function StepControls({
  isDisabled,
  stepSession,
  onStart,
  onPrevious,
  onNext,
  onReset,
}: {
  isDisabled: boolean;
  stepSession: ReturnType<typeof usePathfinding>["stepSession"];
  onStart: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
}) {
  const currentStep = stepSession ? stepSession.currentStepIndex + 1 : 0;
  const totalSteps = stepSession?.steps.length ?? 0;
  const canGoPrevious = Boolean(stepSession && stepSession.currentStepIndex >= 0);
  const canGoNext = Boolean(
    stepSession && stepSession.currentStepIndex < stepSession.steps.length - 1
  );

  if (!stepSession) {
    return (
      <StepButton
        label="Start step mode"
        isDisabled={isDisabled}
        onClick={onStart}
      >
        <BsFillPlayFill className="h-5 w-5" />
      </StepButton>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <StepButton
        label="Previous step"
        isDisabled={isDisabled || !canGoPrevious}
        onClick={onPrevious}
      >
        <BsSkipBackwardFill className="h-5 w-5" />
      </StepButton>
      <StepButton
        label="Next step"
        isDisabled={isDisabled || !canGoNext}
        onClick={onNext}
      >
        <BsSkipForwardFill className="h-5 w-5" />
      </StepButton>
      <StepButton
        label="Reset step mode"
        isDisabled={isDisabled}
        onClick={onReset}
      >
        <GrPowerReset className="h-5 w-5" />
      </StepButton>
      <div className="min-w-[8.5rem] whitespace-nowrap rounded-md bg-gray-800 px-3 py-2 text-center text-sm font-semibold text-gray-100">
        Step {currentStep} / {totalSteps}
      </div>
    </div>
  );
}

function StepButton({
  label,
  isDisabled,
  onClick,
  children,
}: {
  label: string;
  isDisabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={isDisabled}
      onClick={onClick}
      className="rounded-full bg-sky-500 p-2.5 text-white transition hover:bg-sky-600 focus:outline-none focus:ring focus:ring-sky-300 focus:ring-opacity-30 disabled:pointer-events-none disabled:opacity-50"
    >
      {children}
    </button>
  );
}
