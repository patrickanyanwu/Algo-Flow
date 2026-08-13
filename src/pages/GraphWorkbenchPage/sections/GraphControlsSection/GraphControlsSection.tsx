import {
  BsArrowCounterclockwise,
  BsBullseye,
  BsDiagram3,
  BsNodePlus,
  BsPlayFill,
  BsSignpost2,
  BsTrash,
} from "react-icons/bs";
import { Button } from "../../../../components/ui";
import { Select } from "../../../../components/Select";
import {
  GRAPH_PATHFINDING_ALGORITHMS,
  GRAPH_PRESET_OPTIONS,
  GRAPH_SPEEDS,
  MAX_EDGE_WEIGHT,
  MIN_EDGE_WEIGHT,
} from "../../constants";
import { RUN_MODES } from "../../../../utils/constants";
import { RunMode } from "../../../../utils/types";
import { StepControls } from "../../../VisualizerPage/sections/ControlRail/components/StepControls/StepControls";
import { getEdgeWeight } from "../../graphUtils";
import { GraphPresetId } from "../../types";
import { GraphControlsSectionProps } from "./types";

export function GraphControlsSection({
  selectedPresetId,
  isRunning,
  isStepModeActive,
  algorithm,
  runMode,
  speed,
  runDisabled,
  stepSession,
  selectedNode,
  selectedEdge,
  selectedElement,
  onCustomPresetSelect,
  onPresetApply,
  onAlgorithmChange,
  onRunModeChange,
  onSpeedChange,
  onCreateNode,
  onRun,
  onStartStepMode,
  onPreviousStep,
  onNextStep,
  onResetStepMode,
  onUpdateSpecialNode,
  onSelectedEdgeWeightChange,
  onResetRunState,
  onDeleteSelected,
  onClearGraph,
}: GraphControlsSectionProps) {
  return (
    <aside className="app-surface z-20 rounded-lg border p-3 shadow-sm shadow-slate-950/5 lg:h-[calc(100dvh-5.5rem)] lg:overflow-y-auto lg:p-4">
      <div className="grid gap-3">
        <Select
          label="Preset"
          value={selectedPresetId}
          options={GRAPH_PRESET_OPTIONS}
          isDisabled={isRunning || isStepModeActive}
          onChange={(event) => {
            const nextPresetId = event.target.value;
            if (nextPresetId === "CUSTOM") {
              onCustomPresetSelect();
              return;
            }

            onPresetApply(nextPresetId as GraphPresetId);
          }}
        />

        <Select
          label="Algorithm"
          value={algorithm}
          options={GRAPH_PATHFINDING_ALGORITHMS}
          isDisabled={isRunning || isStepModeActive}
          onChange={(event) => {
            onAlgorithmChange(event.target.value as typeof algorithm);
          }}
        />

        <Select
          label="Run Mode"
          value={runMode}
          options={RUN_MODES}
          isDisabled={isRunning}
          onChange={(event) =>
            onRunModeChange(event.target.value as RunMode)
          }
        />

        {runMode === "ANIMATE" ? (
          <Select
            label="Speed"
            value={speed}
            options={GRAPH_SPEEDS}
            isDisabled={isRunning}
            onChange={(event) =>
              onSpeedChange(Number(event.target.value) as typeof speed)
            }
          />
        ) : null}

        <Button
          type="button"
          variant="secondary"
          disabled={isRunning || isStepModeActive}
          onClick={onCreateNode}
          className="justify-start"
        >
          <BsNodePlus className="h-4 w-4" />
          Create Node
        </Button>

        <div>
          <p className="app-subtle ml-1 text-xs font-semibold uppercase">
            Action
          </p>
          <div className="mt-1 min-h-11 w-full min-w-0">
            {runMode === "STEP" ? (
              <StepControls
                isDisabled={isRunning || runDisabled}
                stepSession={stepSession}
                onStart={onStartStepMode}
                onPrevious={onPreviousStep}
                onNext={onNextStep}
                onReset={onResetStepMode}
              />
            ) : (
              <Button
                type="button"
                variant="primary"
                disabled={runDisabled}
                onClick={onRun}
                className="w-full rounded-full"
              >
                <BsPlayFill className="h-5 w-5" />
                Run Graph
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            disabled={!selectedNode || isRunning || isStepModeActive}
            onClick={() => onUpdateSpecialNode("start")}
          >
            <BsSignpost2 className="h-4 w-4" />
            Start
          </Button>
          <Button
            type="button"
            disabled={!selectedNode || isRunning || isStepModeActive}
            onClick={() => onUpdateSpecialNode("target")}
          >
            <BsBullseye className="h-4 w-4" />
            Target
          </Button>
        </div>

        <label className="grid gap-1 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface-strong))] p-3">
          <span className="app-subtle text-xs font-semibold uppercase">
            Edge Weight
          </span>
          <input
            type="number"
            min={MIN_EDGE_WEIGHT}
            max={MAX_EDGE_WEIGHT}
            step={1}
            value={selectedEdge ? getEdgeWeight(selectedEdge) : 1}
            disabled={!selectedEdge || isRunning || isStepModeActive}
            onChange={(event) =>
              onSelectedEdgeWeightChange(event.currentTarget.valueAsNumber)
            }
            className="min-h-11 rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] px-3 py-2 text-sm font-bold text-[rgb(var(--color-text))] outline-none transition focus:border-[rgb(var(--color-accent))] focus:ring-2 focus:ring-[rgb(var(--color-accent))]/25 disabled:pointer-events-none disabled:opacity-50"
          />
          <span className="app-muted text-xs leading-5">
            Select an edge to edit its traversal cost.
          </span>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <Button type="button" disabled={isRunning} onClick={onResetRunState}>
            <BsArrowCounterclockwise className="h-4 w-4" />
            Reset
          </Button>
          <Button
            type="button"
            variant="danger"
            disabled={!selectedElement || isRunning || isStepModeActive}
            onClick={onDeleteSelected}
          >
            <BsTrash className="h-4 w-4" />
            Delete
          </Button>
        </div>

        <Button
          type="button"
          variant="secondary"
          disabled={isRunning}
          onClick={onClearGraph}
          className="justify-start"
        >
          <BsDiagram3 className="h-4 w-4" />
          Clear Graph
        </Button>
      </div>
    </aside>
  );
}
