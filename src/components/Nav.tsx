import {
  MutableRefObject,
  MouseEvent,
  PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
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
import { cloneGridForRun, isEqual } from "../utils/helpers";
import { createAlgorithmRunStats } from "../utils/algorithmRunStats";
import { runPathfindingSteps } from "../utils/runPathfindingSteps";
import { applyStepToGrid, clearStepGrid } from "../utils/stepGrid";
import {
  BsChatDots,
  BsChevronDown,
  BsFillPlayFill,
  BsHouse,
  BsJournalText,
  BsSkipBackwardFill,
  BsSkipForwardFill,
} from "react-icons/bs";
import { GrPowerReset } from "react-icons/gr";
import { FeedbackModal } from "./FeedbackModal";
import { GuidesModal } from "./GuidesModal";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "./ui";

const STEP_HOLD_DELAY_MS = 260;
const STEP_HOLD_REPEAT_MS = 70;

export function Nav({
  isVisualizationRunningRef,
}: {
  isVisualizationRunningRef: MutableRefObject<boolean>;
}) {
  const [isDisabled, setIsDisabled] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isGuidesOpen, setIsGuidesOpen] = useState(false);
  const [showFeedbackSuccess, setShowFeedbackSuccess] = useState(false);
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

    const runGrid = cloneGridForRun(grid, startTile, endTile);
    const { traversedTiles, path } = runPathfindingAlgorithm({
      algorithm,
      grid: runGrid,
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
        targetStatus: "searching",
      })
    );
    setIsDisabled(true);
    isVisualizationRunningRef.current = true;
    setTimeout(() => {
      setGrid(runGrid.slice());
      setSingleStats(
        createAlgorithmRunStats({
          algorithm,
          traversedTiles,
          path,
          endTile,
        })
      );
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
    const isFinalStep = stepIndex === stepSession.steps.length - 1;
    const hasReachedTarget = step.visitedTiles.some((tile) =>
      isEqual(tile, endTile)
    );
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
        targetStatus: isFinalStep
          ? hasReachedTarget
            ? "reached"
            : "blocked"
          : "searching",
      })
    );
    setStepSession({ ...stepSession, currentStepIndex: stepIndex });
    setIsGraphVisualized(isFinalStep);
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
        targetStatus: "searching",
      })
    );
    setComparisonStatsB(
      createAlgorithmRunStats({
        algorithm: comparisonAlgorithm,
        traversedTiles: resultB.traversedTiles,
        path: resultB.path,
        endTile,
        targetStatus: "searching",
      })
    );

    const durationA = getAnimationDuration(
      resultA.traversedTiles.length,
      resultA.path.length,
      speed
    );
    const durationB = getAnimationDuration(
      resultB.traversedTiles.length,
      resultB.path.length,
      speed
    );
    const duration = Math.max(durationA, durationB);

    setTimeout(() => {
      setComparisonGridA(runGridA.slice());
      setComparisonStatsA(
        createAlgorithmRunStats({
          algorithm,
          traversedTiles: resultA.traversedTiles,
          path: resultA.path,
          endTile,
        })
      );
    }, durationA);

    setTimeout(() => {
      setComparisonGridB(runGridB.slice());
      setComparisonStatsB(
        createAlgorithmRunStats({
          algorithm: comparisonAlgorithm,
          traversedTiles: resultB.traversedTiles,
          path: resultB.path,
          endTile,
        })
      );
    }, durationB);

    setTimeout(() => {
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

  const handleFeedbackSuccess = () => {
    setIsFeedbackOpen(false);
    setShowFeedbackSuccess(true);
  };

  useEffect(() => {
    if (!showFeedbackSuccess) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setShowFeedbackSuccess(false);
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [showFeedbackSuccess]);

  const renderControls = () => (
    <div className="grid gap-3">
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
          label="Run Mode"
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
      <div>
        <p className="app-subtle ml-1 text-xs font-semibold uppercase">
          Action
        </p>
        <div className="mt-1 min-h-11 w-full min-w-0">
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
      <div className="grid gap-2 pt-1">
        <Button
          type="button"
          variant="secondary"
          onClick={() => setIsGuidesOpen(true)}
          className="w-full justify-start"
        >
          <BsJournalText className="h-4 w-4" />
          Guides
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => setIsFeedbackOpen(true)}
          className="w-full justify-start"
        >
          <BsChatDots className="h-4 w-4" />
          Feedback
        </Button>
      </div>
      <ThemeToggle />
    </div>
  );

  return (
    <aside className="app-surface sticky top-3 z-20 rounded-lg border p-3 shadow-sm shadow-slate-950/5 lg:h-[calc(100dvh-1.5rem)] lg:overflow-y-auto lg:p-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-3 rounded-md focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40"
        >
          <img
            src="/Allgoflow-logo.png"
            alt="AlgoFlow"
            className="h-10 w-10 rounded-md object-cover"
          />
          <div>
            <p className="app-heading text-base font-bold">AlgoFlow</p>
            <p className="app-subtle text-xs">Learning workbench</p>
          </div>
        </Link>
        <Link
          to="/"
          aria-label="Back to home"
          title="Back to home"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] text-[rgb(var(--color-muted))] transition hover:text-[rgb(var(--color-text))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/40 lg:hidden"
        >
          <BsHouse className="h-4 w-4" />
        </Link>
      </div>

      <details className="mt-4" open>
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 text-sm font-bold lg:hidden">
          Controls
          <BsChevronDown className="h-4 w-4" />
        </summary>
        <div className="mt-3 lg:mt-0">{renderControls()}</div>
      </details>

      <GuidesModal
        isOpen={isGuidesOpen}
        onClose={() => setIsGuidesOpen(false)}
      />
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        onSuccess={handleFeedbackSuccess}
      />
      {showFeedbackSuccess ? (
        <div
          role="alert"
          className="feedback-success-alert fixed left-1/2 top-4 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-md border border-green-400/40 bg-green-500 px-4 py-3 text-center text-sm font-semibold text-white shadow-2xl"
        >
          Feedback sent successfully.
        </div>
      ) : null}
    </aside>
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
      <div className="grid w-full min-w-0 gap-2">
        <Button
          type="button"
          variant="primary"
          disabled={isDisabled}
          onClick={onStart}
          className="rounded-full"
        >
          <BsFillPlayFill className="h-5 w-5" />
          Start Step
        </Button>
        <div className="min-h-11 min-w-0 truncate rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 text-center text-sm font-semibold text-[rgb(var(--color-text))]">
          Step 0 / 0
        </div>
      </div>
    );
  }

  return (
    <div className="grid w-full min-w-0 grid-cols-3 gap-2">
      <StepButton
        label="Previous step"
        isDisabled={isDisabled || !canGoPrevious}
        onClick={onPrevious}
        repeatOnHold
      >
        <BsSkipBackwardFill className="h-5 w-5" />
      </StepButton>
      <StepButton
        label="Next step"
        isDisabled={isDisabled || !canGoNext}
        onClick={onNext}
        repeatOnHold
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
      <div className="col-span-3 min-h-11 min-w-0 truncate rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] px-3 py-2 text-center text-sm font-semibold text-[rgb(var(--color-text))]">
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
  repeatOnHold = false,
}: {
  label: string;
  isDisabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
  repeatOnHold?: boolean;
}) {
  const holdDelayRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);
  const didRepeatRef = useRef(false);
  const onClickRef = useRef(onClick);

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  const stopHoldRepeat = useCallback((resetRepeatFlag = false) => {
    if (holdDelayRef.current) {
      window.clearTimeout(holdDelayRef.current);
      holdDelayRef.current = null;
    }

    if (holdIntervalRef.current) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }

    if (resetRepeatFlag) {
      didRepeatRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (isDisabled) {
      stopHoldRepeat(true);
    }
  }, [isDisabled, stopHoldRepeat]);

  useEffect(() => {
    return () => stopHoldRepeat(true);
  }, [stopHoldRepeat]);

  const startHoldRepeat = (event: PointerEvent<HTMLButtonElement>) => {
    if (
      !repeatOnHold ||
      isDisabled ||
      (event.pointerType === "mouse" && event.button !== 0)
    ) {
      return;
    }

    stopHoldRepeat(true);
    event.currentTarget.setPointerCapture(event.pointerId);

    holdDelayRef.current = window.setTimeout(() => {
      didRepeatRef.current = true;
      onClickRef.current();
      holdIntervalRef.current = window.setInterval(() => {
        onClickRef.current();
      }, STEP_HOLD_REPEAT_MS);
    }, STEP_HOLD_DELAY_MS);
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (didRepeatRef.current) {
      event.preventDefault();
      didRepeatRef.current = false;
      return;
    }

    onClick();
  };

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={isDisabled}
      onClick={handleClick}
      onPointerDown={startHoldRepeat}
      onPointerUp={() => stopHoldRepeat()}
      onPointerLeave={() => stopHoldRepeat(true)}
      onPointerCancel={() => stopHoldRepeat(true)}
      className="mx-auto inline-flex h-11 w-11 touch-none items-center justify-center rounded-full bg-[rgb(var(--color-accent))] p-0 text-white transition hover:bg-[rgb(var(--color-accent-strong))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--color-accent))]/35 disabled:pointer-events-none disabled:opacity-50"
    >
      {children}
    </button>
  );
}
