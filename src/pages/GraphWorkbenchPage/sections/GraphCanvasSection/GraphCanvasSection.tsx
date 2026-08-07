import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
} from "@xyflow/react";
import { Panel } from "../../../../components/ui";
import { getWeightedEdgeProps } from "../../graphUtils";
import { NODE_TYPES } from "./constants";
import { GraphCanvasSectionProps } from "./types";

export function GraphCanvasSection({
  canvasRef,
  nodes,
  edges,
  selectedLabel,
  isRunning,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onMarkCustomGraph,
  onSelectedElementChange,
}: GraphCanvasSectionProps) {
  return (
    <Panel className="relative min-h-[34rem] overflow-hidden p-0" ref={canvasRef}>
      <div className="absolute left-4 top-4 z-10 flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-2">
        <span className="rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/90 px-3 py-1 text-xs font-bold text-[rgb(var(--color-muted))] shadow-sm">
          Drag handles to connect
        </span>
        <span className="rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/90 px-3 py-1 text-xs font-bold text-[rgb(var(--color-muted))] shadow-sm">
          Selected: {selectedLabel}
        </span>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        onNodesChange={(changes) => {
          onMarkCustomGraph();
          onNodesChange(changes);
        }}
        onEdgesChange={(changes) => {
          onMarkCustomGraph();
          onEdgesChange(changes);
        }}
        onConnect={onConnect}
        onNodeClick={(_, node) =>
          onSelectedElementChange({ type: "node", id: node.id })
        }
        onEdgeClick={(_, edge) =>
          onSelectedElementChange({ type: "edge", id: edge.id })
        }
        onPaneClick={() => onSelectedElementChange(null)}
        nodesDraggable={!isRunning}
        nodesConnectable={!isRunning}
        elementsSelectable={!isRunning}
        defaultEdgeOptions={{
          type: "straight",
          ...getWeightedEdgeProps("default", 1),
        }}
        fitView
        className="graph-flow-canvas"
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1.4} />
        <Controls />
        <MiniMap
          pannable
          zoomable
          nodeStrokeWidth={3}
          className="hidden overflow-hidden rounded-md border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))] shadow-sm md:block"
        />
      </ReactFlow>
    </Panel>
  );
}
