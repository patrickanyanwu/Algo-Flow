import { Handle, NodeProps, Position } from "@xyflow/react";
import { GraphFlowNode } from "../../../../types";
import { NODE_STATUS_CLASSES } from "./constants";

export function GraphNode({ data, selected }: NodeProps<GraphFlowNode>) {
  return (
    <div
      className={`graph-node grid h-14 w-14 place-items-center rounded-full border-2 text-base font-extrabold shadow-lg transition ${NODE_STATUS_CLASSES[data.status]} ${
        selected ? "ring-4 ring-[rgb(var(--color-accent))]/35" : ""
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="graph-handle"
      />
      <span>{data.label}</span>
      <Handle
        type="source"
        position={Position.Right}
        className="graph-handle"
      />
    </div>
  );
}
