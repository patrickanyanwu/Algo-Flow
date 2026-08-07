import {
  Connection,
  EdgeChange,
  NodeChange,
} from "@xyflow/react";
import { Dispatch, MutableRefObject, SetStateAction } from "react";
import { GraphFlowEdge, GraphFlowNode, SelectedElement } from "../../types";

export type GraphCanvasSectionProps = {
  canvasRef: MutableRefObject<HTMLDivElement | null>;
  nodes: GraphFlowNode[];
  edges: GraphFlowEdge[];
  selectedLabel: string;
  isRunning: boolean;
  onNodesChange: (changes: NodeChange<GraphFlowNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<GraphFlowEdge>[]) => void;
  onConnect: (connection: Connection) => void;
  onMarkCustomGraph: () => void;
  onSelectedElementChange: Dispatch<SetStateAction<SelectedElement>>;
};
