import { BsNodePlus } from "react-icons/bs";
import { Panel } from "../../../../components/ui";
import { GraphSummarySectionProps } from "./types";

export function GraphSummarySection({
  lastResult,
  isRunning,
  metadata,
  stepSession = null,
  activeStep = null,
}: GraphSummarySectionProps) {
  const isStepping = Boolean(stepSession && activeStep && !lastResult);

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
      <Panel className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[rgb(var(--color-accent))]/15 text-[rgb(var(--color-accent))]">
            <BsNodePlus className="h-5 w-5" />
          </div>
          <div>
            <p className="app-subtle text-xs font-semibold uppercase">
              Run status
            </p>
            <h1 className="app-heading mt-1 text-xl font-bold">
              {lastResult
                ? lastResult.reachedTarget
                  ? "Target reached"
                  : "Target blocked"
                : isRunning
                  ? "Animating traversal"
                  : isStepping
                    ? "Stepping traversal"
                    : "Freeform Graph Workbench"}
            </h1>
            <p className="app-muted mt-2 text-sm leading-6">
              {lastResult
                ? `${lastResult.visitedNodeIds.length} nodes visited, ${lastResult.pathNodeIds.length} nodes in the final path, total cost ${lastResult.pathCost}.`
                : isStepping && activeStep
                  ? `${activeStep.visitedNodeIds.length} nodes visited so far. Use Next step to continue or Previous step to review.`
                : "Create nodes, connect them with edges, choose start and target, then animate the search."}
            </p>
            {activeStep?.message ? (
              <div className="mt-3 rounded-lg border border-[rgb(var(--color-warning))]/30 bg-[rgb(var(--color-warning))]/10 px-3 py-2">
                <p className="text-xs font-semibold uppercase text-[rgb(var(--color-warning))]">
                  Current step
                </p>
                <p className="mt-1 text-sm leading-6 text-[rgb(var(--color-text))]">
                  {activeStep.message}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </Panel>

      <Panel className="p-4">
        <p className="app-subtle text-xs font-semibold uppercase">
          Algorithm notes
        </p>
        <h2 className="app-heading mt-1 text-lg font-bold">
          {metadata.dataStructure}
        </h2>
        <p className="app-muted mt-2 text-sm leading-6">
          {metadata.explanation}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-[rgb(var(--color-surface-strong))] px-3 py-1">
            {metadata.timeComplexity}
          </span>
          <span className="rounded-full bg-[rgb(var(--color-surface-strong))] px-3 py-1">
            {metadata.spaceComplexity}
          </span>
        </div>
      </Panel>
    </div>
  );
}
