import { useRef } from "react";
import { SiteNav } from "../../components/SiteNav";
import { PathfindingProvider } from "../../context/PathfindingContext";
import { SpeedProvider } from "../../context/SpeedContext";
import { TileProvider } from "../../context/TileContext";
import { usePathfinding } from "../../hooks/usePathfinding";
import { useTile } from "../../hooks/useTile";
import { cloneGridForRun } from "../../utils/helpers";
import { GridType, TileType } from "../../utils/types";
import { ComparisonVisualizerSection } from "./sections/ComparisonVisualizerSection/ComparisonVisualizerSection";
import { ControlRail } from "./sections/ControlRail/ControlRail";
import { SingleVisualizerSection } from "./sections/SingleVisualizerSection/SingleVisualizerSection";

const findSpecialTiles = (
  nextGrid: GridType,
  fallbackStartTile: TileType,
  fallbackEndTile: TileType
) => {
  const flatGrid = nextGrid.flat();
  return {
    nextStartTile: flatGrid.find((tile) => tile.isStart) ?? fallbackStartTile,
    nextEndTile: flatGrid.find((tile) => tile.isEnd) ?? fallbackEndTile,
  };
};

function Visualizer() {
  const isVisualizationRunningRef = useRef(false);
  const {
    mode,
    setGrid,
    setSingleStats,
    setComparisonGridA,
    setComparisonGridB,
    setComparisonStatsA,
    setComparisonStatsB,
    setIsGraphVisualized,
  } = usePathfinding();
  const { startTile, setStartTile, endTile, setEndTile } = useTile();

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
          <ComparisonVisualizerSection
            isVisualizationRunningRef={isVisualizationRunningRef}
            onGridChange={handleComparisonGridChange}
          />
        ) : (
          <SingleVisualizerSection
            isVisualizationRunningRef={isVisualizationRunningRef}
            onGridChange={handleSingleGridChange}
          />
        )}
      </div>
    </main>
  );
}

export function VisualizerPage() {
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
