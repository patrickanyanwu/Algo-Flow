import { useRef } from "react";
import { Grid } from "./components/Grid";
import {
  ExplainableAlgorithmPanel,
  LearningPanel,
} from "./components/LearningPanel";
import { PathfindingProvider } from "./context/PathfindingContext";
import { SpeedProvider } from "./context/SpeedContext";
import { TileProvider } from "./context/TileContext";
import { Nav } from "./components/Nav";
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
    <div className="h-screen w-screen overflow-auto bg-[#131416]">
      <div className="flex min-h-screen flex-col">
        <Nav isVisualizationRunningRef={isVisualizationRunningRef} />
        {mode === "COMPARE" ? (
          <div className="flex flex-1 flex-col gap-3 px-4 py-5">
            <div className="flex flex-col gap-5 2xl:flex-row 2xl:items-start 2xl:justify-center">
              <div className="flex min-w-fit flex-col items-center gap-3">
                <div className="order-2 w-full md:order-1">
                  <ExplainableAlgorithmPanel
                    label="Algorithm A"
                    algorithm={algorithm}
                    stats={comparisonStatsA}
                  />
                </div>
                <div className="order-1 md:order-2">
                  <Grid
                    gridId="left"
                    grid={comparisonGridA}
                    isVisualizationRunningRef={isVisualizationRunningRef}
                    onGridChange={handleComparisonGridChange}
                  />
                </div>
              </div>
              <div className="flex min-w-fit flex-col items-center gap-3">
                <div className="order-2 w-full md:order-1">
                  <ExplainableAlgorithmPanel
                    label="Algorithm B"
                    algorithm={comparisonAlgorithm}
                    stats={comparisonStatsB}
                  />
                </div>
                <div className="order-1 md:order-2">
                  <Grid
                    gridId="right"
                    grid={comparisonGridB}
                    isVisualizationRunningRef={isVisualizationRunningRef}
                    onGridChange={handleComparisonGridChange}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center gap-3 overflow-x-auto px-4 py-3">
            <div className="order-2 w-full max-w-[58rem] md:order-1">
              <LearningPanel
                algorithm={algorithm}
                stats={singleStats}
                stepMessage={activeStep?.message}
              />
            </div>
            <div className="order-1 md:order-2">
              <Grid
                gridId="single"
                grid={grid}
                isVisualizationRunningRef={isVisualizationRunningRef}
                onGridChange={handleSingleGridChange}
                isCompact
                isDisabled={Boolean(stepSession)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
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

export default App;
