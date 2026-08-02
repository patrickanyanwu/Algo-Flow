import { useRef, useState } from "react";
import { Grid } from "./components/Grid";
import {
  ColorKey,
  ExplainableAlgorithmPanel,
  LearningPanel,
} from "./components/LearningPanel";
import { ALGORITHM_METADATA, PATHFINDING_ALGORITHMS } from "./utils/constants";
import { PathfindingProvider } from "./context/PathfindingContext";
import { SpeedProvider } from "./context/SpeedContext";
import { TileProvider } from "./context/TileContext";
import { Nav } from "./components/Nav";
import { usePathfinding } from "./hooks/usePathfinding";
import { useTile } from "./hooks/useTile";
import { cloneGridForRun } from "./utils/helpers";
import { GridType } from "./utils/types";

function Visualizer() {
  const isVisualizationRunningRef = useRef(false);
  const [compareExplanation, setCompareExplanation] = useState<
    "A" | "B" | null
  >(null);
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
  const { startTile, endTile } = useTile();
  const activeStep =
    stepSession && stepSession.currentStepIndex >= 0
      ? stepSession.steps[stepSession.currentStepIndex]
      : null;

  const handleSingleGridChange = (nextGrid: GridType) => {
    setGrid(nextGrid);
    setSingleStats(null);
    setIsGraphVisualized(false);
  };

  const handleComparisonGridChange = (nextGrid: GridType) => {
    setGrid(nextGrid);
    setComparisonGridA(cloneGridForRun(nextGrid, startTile, endTile));
    setComparisonGridB(cloneGridForRun(nextGrid, startTile, endTile));
    setSingleStats(null);
    setComparisonStatsA(null);
    setComparisonStatsB(null);
    setIsGraphVisualized(false);
  };

  const compareExplanationAlgorithm =
    compareExplanation === "A"
      ? algorithm
      : compareExplanation === "B"
        ? comparisonAlgorithm
        : null;
  const compareExplanationAlgorithmName = compareExplanationAlgorithm
    ? PATHFINDING_ALGORITHMS.find(
        (option) => option.value === compareExplanationAlgorithm
      )?.name ?? compareExplanationAlgorithm
    : "";

  return (
    <div className="h-screen w-screen overflow-auto bg-[#131416]">
      <div className="flex min-h-screen flex-col">
        <Nav isVisualizationRunningRef={isVisualizationRunningRef} />
        {mode === "COMPARE" ? (
          <div className="flex flex-1 flex-col gap-3 px-4 py-5">
            <div className="mx-auto w-full max-w-[80rem]">
              <ColorKey />
            </div>
            {compareExplanationAlgorithm ? (
              <div className="mx-auto w-full max-w-[80rem] rounded-md border border-gray-700 bg-[#1b1d21] p-3">
                <p className="text-xs uppercase text-gray-400">
                  {compareExplanation === "A" ? "Algorithm A" : "Algorithm B"}{" "}
                  explanation
                </p>
                <p className="mt-1 font-semibold text-gray-100">
                  {compareExplanationAlgorithmName}
                </p>
                <p className="mt-2 text-sm leading-6 text-gray-100">
                  {
                    ALGORITHM_METADATA[compareExplanationAlgorithm]
                      .explanation
                  }
                </p>
              </div>
            ) : null}
            <div className="flex flex-col gap-5 2xl:flex-row 2xl:items-start 2xl:justify-center">
              <div className="flex min-w-fit flex-col items-center gap-3">
                <ExplainableAlgorithmPanel
                  label="Algorithm A"
                  algorithm={algorithm}
                  stats={comparisonStatsA}
                  isExplanationOpen={compareExplanation === "A"}
                  onExplanationToggle={() =>
                    setCompareExplanation((current) =>
                      current === "A" ? null : "A"
                    )
                  }
                />
                <Grid
                  gridId="left"
                  grid={comparisonGridA}
                  isVisualizationRunningRef={isVisualizationRunningRef}
                  onGridChange={handleComparisonGridChange}
                />
              </div>
              <div className="flex min-w-fit flex-col items-center gap-3">
                <ExplainableAlgorithmPanel
                  label="Algorithm B"
                  algorithm={comparisonAlgorithm}
                  stats={comparisonStatsB}
                  isExplanationOpen={compareExplanation === "B"}
                  onExplanationToggle={() =>
                    setCompareExplanation((current) =>
                      current === "B" ? null : "B"
                    )
                  }
                />
                <Grid
                  gridId="right"
                  grid={comparisonGridB}
                  isVisualizationRunningRef={isVisualizationRunningRef}
                  onGridChange={handleComparisonGridChange}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center gap-3 overflow-x-auto px-4 py-3">
            <LearningPanel
              algorithm={algorithm}
              stats={singleStats}
              stepMessage={activeStep?.message}
            />
            <Grid
              gridId="single"
              grid={grid}
              isVisualizationRunningRef={isVisualizationRunningRef}
              onGridChange={handleSingleGridChange}
              isCompact
              isDisabled={Boolean(stepSession)}
            />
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
