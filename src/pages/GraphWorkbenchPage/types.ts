import { Edge, Node } from "@xyflow/react";
import {
  GraphAlgorithmResult,
  GraphAnimationFrame,
  GraphEdgeData,
  GraphNodeData,
} from "../../lib/graph/types";

export type GraphFlowNode = Node<GraphNodeData, "graphNode">;
export type GraphFlowEdge = Edge<GraphEdgeData>;

export type SelectedElement =
  | { type: "node"; id: string }
  | { type: "edge"; id: string }
  | null;

export type GraphPresetId = "WEIGHTED_3" | "WEIGHTED_5" | "WEIGHTED_10";

export type GraphPreset = {
  id: GraphPresetId;
  name: string;
  startNodeId: string;
  targetNodeId: string;
  nodes: GraphFlowNode[];
  edges: GraphFlowEdge[];
};

export type GraphAlgorithmStep = GraphAnimationFrame & {
  pathNodeIds: string[];
  pathEdgeIds: string[];
  result: GraphAlgorithmResult | null;
  message: string;
};

export type GraphStepSession = {
  algorithm: GraphAlgorithmResult["algorithm"];
  steps: GraphAlgorithmStep[];
  currentStepIndex: number;
};
