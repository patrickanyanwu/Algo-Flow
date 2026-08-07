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
import { getEdgeWeight } from "../../graphUtils";
import { GraphPresetId } from "../../types";
import { GraphControlsSectionProps } from "./types";

export function GraphControlsSection({
  selectedPresetId,
  isRunning,
  algorithm,
  speed,
  runDisabled,
  selectedNode,
  selectedEdge,
  selectedElement,
  onCustomPresetSelect,
  onPresetApply,
  onAlgorithmChange,
  onSpeedChange,
  onCreateNode,
  onRun,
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
          isDisabled={isRunning}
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
          isDisabled={isRunning}
          onChange={(event) => {
            onAlgorithmChange(event.target.value as typeof algorithm);
          }}
        />

        <Select
          label="Speed"
          value={speed}
          options={GRAPH_SPEEDS}
          isDisabled={isRunning}
          onChange={(event) =>
            onSpeedChange(Number(event.target.value) as typeof speed)
          }
        />

        <Button
          type="button"
          variant="secondary"
          disabled={isRunning}
          onClick={onCreateNode}
          className="justify-start"
        >
          <BsNodePlus className="h-4 w-4" />
          Create Node
        </Button>

        <Button
          type="button"
          variant="primary"
          disabled={runDisabled}
          onClick={onRun}
          className="rounded-full"
        >
          <BsPlayFill className="h-5 w-5" />
          Run Graph
        </Button>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            disabled={!selectedNode || isRunning}
            onClick={() => onUpdateSpecialNode("start")}
          >
            <BsSignpost2 className="h-4 w-4" />
            Start
          </Button>
          <Button
            type="button"
            disabled={!selectedNode || isRunning}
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
            disabled={!selectedEdge || isRunning}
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
            disabled={!selectedElement || isRunning}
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
