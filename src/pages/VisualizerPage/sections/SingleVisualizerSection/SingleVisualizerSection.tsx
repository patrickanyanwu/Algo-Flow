import { Grid } from "../../../../components/Grid";
import { LearningPanel } from "../../../../components/LearningPanel";
import { Panel } from "../../../../components/ui";
import { usePathfinding } from "../../../../hooks/usePathfinding";
import { SingleVisualizerSectionProps } from "./types";

export function SingleVisualizerSection({
  isVisualizationRunningRef,
  onGridChange,
}: SingleVisualizerSectionProps) {
  const { algorithm, grid, stepSession, singleStats } = usePathfinding();
  const activeStep =
    stepSession && stepSession.currentStepIndex >= 0
      ? stepSession.steps[stepSession.currentStepIndex]
      : null;

  return (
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
              onGridChange={onGridChange}
              isDisabled={Boolean(stepSession)}
            />
          </div>
        </div>
      </Panel>
    </div>
  );
}
