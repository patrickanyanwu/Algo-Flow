import { useRef } from "react";
import { ComparisonStatsPanel } from "./components/ComparisonStatsPanel";
import { Grid } from "./components/Grid";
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
  const {
    mode,
    grid,
    setGrid,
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

  const handleSingleGridChange = (nextGrid: GridType) => {
    setGrid(nextGrid);
    setIsGraphVisualized(false);
  };

  const handleComparisonGridChange = (nextGrid: GridType) => {
    setGrid(nextGrid);
    setComparisonGridA(cloneGridForRun(nextGrid, startTile, endTile));
    setComparisonGridB(cloneGridForRun(nextGrid, startTile, endTile));
    setComparisonStatsA(null);
    setComparisonStatsB(null);
    setIsGraphVisualized(false);
  };

  return (
    <div className="h-screen w-screen overflow-auto bg-[#131416]">
      <div className="flex min-h-screen flex-col">
        <Nav isVisualizationRunningRef={isVisualizationRunningRef} />
        {mode === "COMPARE" ? (
          <div className="flex flex-1 flex-col gap-5 px-4 py-5 2xl:flex-row 2xl:items-start 2xl:justify-center">
            <div className="flex min-w-fit flex-col items-center gap-3">
              <ComparisonStatsPanel label="Algorithm A" stats={comparisonStatsA} />
              <Grid
                gridId="left"
                grid={comparisonGridA}
                isVisualizationRunningRef={isVisualizationRunningRef}
                onGridChange={handleComparisonGridChange}
              />
            </div>
            <div className="flex min-w-fit flex-col items-center gap-3">
              <ComparisonStatsPanel label="Algorithm B" stats={comparisonStatsB} />
              <Grid
                gridId="right"
                grid={comparisonGridB}
                isVisualizationRunningRef={isVisualizationRunningRef}
                onGridChange={handleComparisonGridChange}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 justify-center overflow-x-auto px-4">
            <Grid
              gridId="single"
              grid={grid}
              isVisualizationRunningRef={isVisualizationRunningRef}
              onGridChange={handleSingleGridChange}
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
