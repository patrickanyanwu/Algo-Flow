import { useRef } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Grid } from "./components/Grid";
import { ControlRail } from "./components/ControlRail";
import { LandingPage } from "./components/LandingPage";
import { SiteNav } from "./components/SiteNav";
import { GraphWorkbench } from "./components/graph/GraphWorkbench";
import {
  ExplainableAlgorithmPanel,
  LearningPanel,
} from "./components/LearningPanel";
import { Panel } from "./components/ui";
import { PathfindingProvider } from "./context/PathfindingContext";
import { SpeedProvider } from "./context/SpeedContext";
import { ThemeProvider } from "./context/ThemeContext";
import { TileProvider } from "./context/TileContext";
import { usePathfinding } from "./hooks/usePathfinding";
import { useTile } from "./hooks/useTile";
import { cloneGridForRun } from "./utils/helpers";
import { GridType, TileType } from "./utils/types";

const findSpecialTiles = (
  nextGrid: GridType,
  fallbackStartTile: TileType,
  fallbackEndTile: TileType
) => {
  const flatGrid = nextGrid.flat();
  return {
    nextStartTile:
      flatGrid.find((tile) => tile.isStart) ?? fallbackStartTile,
    nextEndTile: flatGrid.find((tile) => tile.isEnd) ?? fallbackEndTile,
  };
};

function Visualizer() {
  const isVisualizationRunningRef = useRef(false);
  const {
    mode,
    algorithm,
    comparisonAlgorithm,
    grid,
    setGrid,
    stepSession,
    singleStats,
    setSingleStats,
    comparisonGridA,
    setComparisonGridA,
    comparisonGridB,
    setComparisonGridB,
    comparisonStatsA,
    comparisonStatsB,
    setComparisonStatsA,
    setComparisonStatsB,
    setIsGraphVisualized,
  } = usePathfinding();
  const { startTile, setStartTile, endTile, setEndTile } = useTile();
  const activeStep =
    stepSession && stepSession.currentStepIndex >= 0
      ? stepSession.steps[stepSession.currentStepIndex]
      : null;

  const handleSingleGridChange = (nextGrid: GridType) => {
    const { nextStartTile, nextEndTile } = findSpecialTiles(
      nextGrid,
      startTile,
      endTile
    );

    setStartTile(nextStartTile);
    setEndTile(nextEndTile);
    setGrid(nextGrid);
    setSingleStats(null);
    setIsGraphVisualized(false);
  };

  const handleComparisonGridChange = (nextGrid: GridType) => {
    const { nextStartTile, nextEndTile } = findSpecialTiles(
      nextGrid,
      startTile,
      endTile
    );

    setStartTile(nextStartTile);
    setEndTile(nextEndTile);
    setGrid(nextGrid);
    setComparisonGridA(cloneGridForRun(nextGrid, nextStartTile, nextEndTile));
    setComparisonGridB(cloneGridForRun(nextGrid, nextStartTile, nextEndTile));
    setSingleStats(null);
    setComparisonStatsA(null);
    setComparisonStatsB(null);
    setIsGraphVisualized(false);
  };

  return (
    <main className="min-h-dvh overflow-x-hidden bg-[rgb(var(--color-app))] text-[rgb(var(--color-text))]">
      <SiteNav />
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full flex-col gap-4 px-3 py-3 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:px-4 lg:py-3">
        <ControlRail isVisualizationRunningRef={isVisualizationRunningRef} />
        {mode === "COMPARE" ? (
          <div className="grid min-w-0 gap-4 xl:h-[calc(100dvh-5.5rem)] xl:grid-cols-2">
            <Panel className="flex min-w-0 flex-col gap-3 overflow-hidden p-3 sm:p-4 xl:grid xl:min-h-0 xl:grid-rows-[auto_minmax(0,1fr)]">
              <div className="order-2 xl:order-none">
                <ExplainableAlgorithmPanel
                  label="Algorithm A"
                  algorithm={algorithm}
                  stats={comparisonStatsA}
                />
              </div>
              <div className="pathfinding-grid-fit order-1 grid min-h-0 content-start justify-items-center overflow-hidden rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-3 xl:order-none xl:self-start">
                <Grid
                  gridId="left"
                  grid={comparisonGridA}
                  isVisualizationRunningRef={isVisualizationRunningRef}
                  onGridChange={handleComparisonGridChange}
                />
              </div>
            </Panel>
            <Panel className="flex min-w-0 flex-col gap-3 overflow-hidden p-3 sm:p-4 xl:grid xl:min-h-0 xl:grid-rows-[auto_minmax(0,1fr)]">
              <div className="order-2 xl:order-none">
                <ExplainableAlgorithmPanel
                  label="Algorithm B"
                  algorithm={comparisonAlgorithm}
                  stats={comparisonStatsB}
                />
              </div>
              <div className="pathfinding-grid-fit order-1 grid min-h-0 content-start justify-items-center overflow-hidden rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-3 xl:order-none xl:self-start">
                <Grid
                  gridId="right"
                  grid={comparisonGridB}
                  isVisualizationRunningRef={isVisualizationRunningRef}
                  onGridChange={handleComparisonGridChange}
                />
              </div>
            </Panel>
          </div>
        ) : (
          <div className="grid min-w-0 gap-4 lg:h-[calc(100dvh-5.5rem)] lg:grid-rows-[auto_minmax(0,1fr)]">
            <div className="w-full min-w-0">
              <LearningPanel
                algorithm={algorithm}
                stats={singleStats}
                stepMessage={activeStep?.message}
              />
            </div>
            <Panel className="grid min-h-0 w-full min-w-0 grid-rows-[auto_minmax(0,1fr)] overflow-hidden p-3 sm:p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="app-subtle text-xs font-semibold uppercase">
                    Interactive Grid
                  </p>
                  <h1 className="app-heading text-xl font-bold">
                    Pathfinding Workbench
                  </h1>
                </div>
                <p className="app-muted text-sm">
                  Drag start/target or draw walls before running.
                </p>
              </div>
              <div
                className={`pathfinding-grid-fit grid min-h-0 content-start justify-items-center overflow-auto lg:self-start ${
                  stepSession ? "pathfinding-grid-fit-step" : ""
                }`}
              >
                <div className="inline-flex min-w-max rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-2 sm:p-3">
                  <Grid
                    gridId="single"
                    grid={grid}
                    isVisualizationRunningRef={isVisualizationRunningRef}
                    onGridChange={handleSingleGridChange}
                    isDisabled={Boolean(stepSession)}
                  />
                </div>
              </div>
            </Panel>
          </div>
        )}
      </div>
    </main>
  );
}

function VisualizerProviders() {
  return (
    <PathfindingProvider>
      <TileProvider>
        <SpeedProvider>
          <Visualizer />
        </SpeedProvider>
      </TileProvider>
    </PathfindingProvider>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/visualizer" element={<VisualizerProviders />} />
        <Route path="/graph" element={<GraphWorkbench />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
