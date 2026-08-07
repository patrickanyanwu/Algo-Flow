import { Grid } from "../../../../components/Grid";
import { ExplainableAlgorithmPanel } from "../../../../components/LearningPanel";
import { Panel } from "../../../../components/ui";
import { usePathfinding } from "../../../../hooks/usePathfinding";
import { ComparisonVisualizerSectionProps } from "./types";

export function ComparisonVisualizerSection({
  isVisualizationRunningRef,
  onGridChange,
}: ComparisonVisualizerSectionProps) {
  const {
    algorithm,
    comparisonAlgorithm,
    comparisonGridA,
    comparisonGridB,
    comparisonStatsA,
    comparisonStatsB,
  } = usePathfinding();

  return (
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
            onGridChange={onGridChange}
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
            onGridChange={onGridChange}
          />
        </div>
      </Panel>
    </div>
  );
}
